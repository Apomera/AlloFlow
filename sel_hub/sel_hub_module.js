// sel_hub_module.js — v1.0.0
// SEL Hub (Social-Emotional Learning) — plugin-only architecture
// All tools load as separate CDN-hashed files via window.SelHub.registerTool()
// Modeled after stem_lab_module.js but designed plugin-first (no inline tools).
(function () {
  if (window.AlloModules && window.AlloModules.SelHub) { console.log('[CDN] SelHub already loaded, skipping duplicate'); } else {
  // ── Hub translator (2026-09-28) ──
  // window.SelHub.t is the host's t, published on every hub render. It returns
  // undefined for an unregistered key and the standalone default echoes the
  // key, so both fall back to the English passed in. Table text (catalog,
  // guidance, pathways, ...) uses keys derived from ids; translated copies keep
  // their English (labelEn/descEn) for label matching and English-word search.
  var __alloT = function (key, fallback) {
    var fn = (window.SelHub && typeof window.SelHub.t === 'function') ? window.SelHub.t : null;
    var v = null;
    if (fn) { try { v = fn(key); } catch (e) { v = null; } }
    return (typeof v === 'string' && v && v !== key) ? v : fallback;
  };
  var _selHasOwn = Object.prototype.hasOwnProperty;
  function AdvisoryPanel(props) {
    var React = window.React || require('react');
    var h = React.createElement;
    var expanded = React.useState(false), host = React.useRef(null);
    var currentTool = React.useRef(props.openTool);
    currentTool.current = props.openTool;
    React.useEffect(function () {
      if (!expanded[0] || !host.current) return;
      var slot = host.current, cleanup, styles;
      function show() {
        var scope = window.AlloSelScopeSequence30Wk;
        if (cleanup || !scope || !scope.mount) return;
        styles = document.createElement('style');
        styles.textContent = scope.styles;
        document.head.appendChild(styles);
        cleanup = scope.mount(slot, function (id, label) { currentTool.current(id, label); });
      }
      window.addEventListener('alloflow:advisory-ready', show);
      show();
      if (!cleanup && window.__alloLazyAdvisory) window.__alloLazyAdvisory();
      var timeout = window.setTimeout(function () {
        if (!cleanup) slot.textContent = 'Advisory materials did not load. Close and reopen to try again, or use the Focus & Calm-Down Tools page in Packets.';
      }, 12000);
      return function () {
        window.clearTimeout(timeout);
        window.removeEventListener('alloflow:advisory-ready', show);
        if (cleanup) cleanup();
        if (styles) styles.remove();
      };
    }, [expanded[0]]);
    return h('div', { 'data-sel-scope-30wk': 'true', style: { marginBottom: 14 } },
      h('button', { type: 'button', 'data-sel-scope-toggle': 'true', 'aria-expanded': expanded[0],
        'aria-controls': 'sel-scope-30wk-body', onClick: function () { expanded[1](!expanded[0]); },
        style: { width: '100%', minHeight: 48, textAlign: 'start', color: props.theme.text, background: props.theme.bgSoft,
          border: '1px solid ' + props.theme.border, fontWeight: 700, padding: 12, borderRadius: 8, cursor: 'pointer' }
      }, (expanded[0] ? '− ' : '+ ') + 'Advisory slides and guides · 30 weeks / 12 weeks of regulation practice'),
      h('div', { id: 'sel-scope-30wk-body', ref: host, hidden: !expanded[0] }, expanded[0] ? 'Getting advisory materials…' : null));
  }
  var _selIsSafeKey = function (k) { return typeof k === 'string' && k.length > 0 && k !== '__proto__' && k !== 'constructor' && k !== 'prototype'; };
  var _selJsonReviver = function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; };
  var _selFallbackAudioCtx = null;
  function _selIsGlobalMuted() {
    try {
      if (typeof window.__alloIsGlobalMuted === 'function') return !!window.__alloIsGlobalMuted();
      return window._alloGlobalMute === true;
    } catch (_) { return false; }
  }
  // Usable AI? True for a blocked host fn too if checked by typeof alone (2026-11-03 AI-off sweep; Wave 82B fail-closed standardization).
  var _selAiUsable = function (kind, fn) {
    try {
      if (typeof fn !== 'function' || fn._alloQrBlocked === true) return false;
      if (typeof window !== 'undefined') {
        if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return false;
        var qr = window.__alloQrStudentMode;
        if (qr === true || (qr && typeof qr === 'object' && (qr.active === true || qr.aiDisabled === true || qr.aiPolicy === 'off' || qr.allowAi === false || qr.aiEnabled === false))) return false;
        var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
        if (mp && (mp.enabled === false || mp.allowAi === false || mp.aiEnabled === false || mp.disabled === true || mp.mode === 'disabled' || mp.mode === 'off' || (Array.isArray(mp.connections) && mp.connections.length === 0))) return false;
        var sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
        if (sp && (sp.allowAi === false || sp.aiEnabled === false || sp.aiDisabled === true || (typeof sp.isAiHidden === 'function' && sp.isAiHidden()) || (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed(kind || 'text')))) return false;
        if (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable(kind || 'text', fn)) return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  };
  // Device-voice fallback whenever cloud TTS returns no playable audio (offline, keyless, QR-blocked, or student AI off).
  var _selStudentDeviceVoice = function (text, rate) {
    try { if (typeof window.__alloIsGlobalMuted === 'function' ? window.__alloIsGlobalMuted() : window._alloGlobalMute) return false; } catch (_) {}
    try { if (JSON.parse(window.localStorage.getItem('alloflow_ai_config') || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }).ttsProvider === 'off') return false; } catch (_) {}
    var synth = window.speechSynthesis;
    var phrase = String(text == null ? '' : text).trim();
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined' || !phrase) return false;
    try {
      var u = new SpeechSynthesisUtterance(phrase);
      u.lang = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en';
      var r = Number(rate) > 0 ? Number(rate) : (Number(window.__alloPlaybackRate) || 1);
      u.rate = Math.max(0.5, Math.min(2, r));
      if (typeof window.__alloVoiceVolume === 'number' && isFinite(window.__alloVoiceVolume)) u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
      synth.cancel();
      synth.speak(u);
      return true;
    } catch (_) { return false; }
  };
  // Tools whose core loop is AI: not offered without it.
  // Empty since 2026-11-04: Conflict Theater (scripted scenes) and Culture Explorer (Culture Card) play without AI.
  var _SEL_AI_ONLY_TOOLS = {};
  // Card copy for tools whose card promises AI; shown when AI is off.
  var _SEL_NO_AI_DESC = { sociallab: 'Practice social scenarios in scripted conversations: choose what to say and see how others react.', conflicttheater: 'Practice a fictional conflict in scripted scenes: choose what to say and see how each person reacts, or write your own scene. For practice only; do not use it to mediate active harm.' };
  var _selFill = function (text, params) {
    var out = String(text == null ? '' : text);
    Object.keys(params || {}).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
    return out;
  };
  var _selKeySlug = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); };
  var _selLocFields = function (prefix, obj, fields) {
    if (!obj) return obj;
    var out = Object.assign({}, obj);
    fields.forEach(function (f) { if (typeof obj[f] === 'string' && obj[f]) out[f] = __alloT(prefix + '.' + f, obj[f]); });
    return out;
  };
  var _selCategories = function () {
    return SEL_CATEGORIES.map(function (c) { return Object.assign(_selLocFields('sel.hub.category_info.' + c.id, c, ['label', 'desc']), { labelEn: c.label }); });
  };
  var _selLocTool = function (tool) {
    if (!tool || !tool.id) return tool;
    var out = Object.assign({}, tool, { labelEn: tool.label, descEn: tool.desc });
    if (tool.category) {
      // A catalog section header shares its words with a category chip; one key serves both.
      var cat = SEL_CATEGORIES.filter(function (c) { return String(c.label).toLowerCase() === String(tool.label).toLowerCase(); })[0];
      out.label = cat ? __alloT('sel.hub.category_info.' + cat.id + '.label', tool.label) : __alloT('sel.hub.category.' + String(tool.id).replace(/^_cat_/, ''), tool.label);
      return out;
    }
    out.label = __alloT('sel.hub.tool.' + tool.id + '.label', tool.label);
    if (tool.desc) out.desc = __alloT('sel.hub.tool.' + tool.id + '.desc', tool.desc);
    return out;
  };
  var _selGuidanceFor = function (id) {
    var g = SEL_TOOL_GUIDANCE[id];
    if (!g) return {};
    var out = Object.assign({}, g);
    if (g.mode) out.mode = __alloT('sel.hub.guidance_mode.' + _selKeySlug(g.mode), g.mode);
    if (g.note) out.note = __alloT('sel.hub.guidance.' + id + '.note', g.note);
    if (g.boundary) out.boundary = __alloT('sel.hub.guidance.' + id + '.boundary', g.boundary);
    return out;
  };
  // ── Shared "engaged" definition (2026-07-27, quest contract) ────────────────
  // timeSpent quests here accrued on a bare 30s interval with NO visibility and
  // NO interaction check — a backgrounded tab earned SEL quest credit outright,
  // the weakest of the three engines that offer "spend N minutes". Now it uses
  // the same definition as the directions `time` goal and STEM Lab: visible tab
  // AND interacted with inside the timeout.
  //
  // Prefer, in order: the live host probe → the loaded quest contract's constant
  // → a local literal (SEL tools can run without the host). The conformance
  // battery pins every literal equal to the contract's.
  var _SEL_ENGAGEMENT_TIMEOUT_MS = 180000; // must equal AlloQuestContract.ENGAGEMENT_TIMEOUT_MS
  var _selLastInteractionAt = Date.now();
  try {
    ['click', 'keydown', 'scroll', 'mousemove'].forEach(function (evt) {
      window.addEventListener(evt, function () { _selLastInteractionAt = Date.now(); }, { passive: true });
    });
  } catch (e) {}
  function _selEngagementTimeout() {
    var c = (typeof window !== 'undefined') && window.AlloQuestContract;
    if (c && typeof c.ENGAGEMENT_TIMEOUT_MS === 'number') return c.ENGAGEMENT_TIMEOUT_MS;
    return _SEL_ENGAGEMENT_TIMEOUT_MS;
  }
  function _selIsEngaged() {
    var probe = (typeof window !== 'undefined') && window.__alloEngagement;
    if (probe && typeof probe.isEngaged === 'function') {
      try { return !!probe.isEngaged(); } catch (e) {}
    }
    if (typeof document !== 'undefined' && document.hidden) return false;
    return (Date.now() - _selLastInteractionAt) < _selEngagementTimeout();
  }

  // WCAG 2.4.3: Focus management for modal dialogs
  var _alloFocusTrigger = null;
  var _alloLastToolCardId = null;
  function alloSaveFocus() { _alloFocusTrigger = document.activeElement; }
  function alloRestoreFocus() {
    if (_alloFocusTrigger && typeof _alloFocusTrigger.focus === 'function') {
      try { _alloFocusTrigger.focus(); _alloFocusTrigger = null; return true; } catch(e) {}
    }
    _alloFocusTrigger = null;
    return false;
  }
  function alloFocusSelHubStart() {
    try {
      var target = document.querySelector('[data-sel-focus="educators"], [aria-label="For Educators: how to use this Hub responsibly"]')
        || document.querySelector('[data-sel-focus="theme"], [aria-label="Toggle theme (light / dark / high contrast)"]')
        || document.querySelector('[data-sel-focus="close"], [aria-label="Close SEL Hub"]');
      if (target && target.focus) target.focus();
    } catch (e) {}
  }
  function alloRestoreOrFocusSelHubStart() {
    setTimeout(function() {
      if (!alloRestoreFocus()) alloFocusSelHubStart();
    }, 0);
  }
  function alloFocusStationNameInput() {
    setTimeout(function() {
      try {
        var input = document.getElementById('sel-station-name-input');
        if (input && input.focus) input.focus();
      } catch (e) {}
    }, 50);
  }
  function alloFocusToolStart() {
    var origin = document.activeElement;
    setTimeout(function() {
      try {
        // Do not steal focus if the learner already moved into the new view.
        var active = document.activeElement;
        if (active && active !== origin && active !== document.body && active.isConnected) return;
        var target = document.querySelector('[data-sel-focus="back-tool"], [aria-label="Back to SEL tools"]')
          || document.querySelector('[data-sel-focus="back-header"], [aria-label="Back to tools"]')
          || document.querySelector('[data-sel-focus="back-error"], [aria-label="Back to Tools"]');
        if (target && target.focus) target.focus();
      } catch (e) {}
    }, 60);
  }
  function alloFocusToolCard(toolId) {
    setTimeout(function() {
      try {
        var id = toolId || _alloLastToolCardId;
        var target = null;
        if (id) {
          var cards = document.querySelectorAll('[data-sel-tool-card-id]');
          for (var i = 0; i < cards.length; i++) {
            if (cards[i].getAttribute('data-sel-tool-card-id') === id) { target = cards[i]; break; }
          }
        }
        if (!target) target = document.querySelector('[data-sel-focus="search"], [aria-label="Search SEL tools"]');
        if (target && target.focus) target.focus();
      } catch (e) {}
    }, 80);
  }


    // ── SelHub Plugin Registry ──
    // Initialize before plugins load so they can register immediately.
    // Plugins (sel_tool_*.js) call window.SelHub.registerTool(id, config)
    // Student-facing wayfinding shared by the registry shell and hub component.
    // Keeping the data here makes safety boundaries available before any render.
    var SEL_TOOL_GUIDANCE = {
      zones: { mode: 'Start here', note: 'Name what is happening before choosing a strategy.' },
      emotions: { mode: 'Name it', note: 'Build precise feeling words and notice intensity.' },
      coping: { mode: 'Calm now', note: 'Try one body or grounding strategy, then notice what changed.' },
      mindfulness: { mode: 'Calm now', note: 'A low-writing pause for breathing, attention, or body awareness.' },
      somaticReset: { mode: 'Body reset', note: 'Choose a body area, then try a short stillness, breathing, or gentle movement practice. A compact keyboard-accessible picker keeps every visual manageable on small screens. Visuals include a Flowing Wave that pairs IN · RISE with a solid line and round marker, OUT · SETTLE with a dotted line and diamond marker, and PAUSED with pause bars; a Petal Bloom that pairs IN · OPEN with solid petal outlines and a round center, OUT · SOFTEN with dotted outlines and a diamond center, and PAUSED with center pause bars; a Grounding Horizon that pairs IN · RISE with a solid sun outline and circle center, OUT · SETTLE with a dotted sun outline and diamond center, and PAUSED with sun pause bars; a predictable direction-marked linear path with direct IN and OUT labels, round IN and diamond OUT targets, an active-origin trail, and an outlined next destination; and a two-part Breath Orbit with solid and dotted phase arcs that become bolder while active, a matching phase-patterned center ring, direct IN and OUT labels, a paused-state center symbol, an outlined next-handoff station, a phase-shaped clockwise marker, a shape-coded cadence map, and screen-reader phase cues. Students can sample one breath of motion before the timer starts, then enlarge, still, or turn off the guide. In Quiet View, the enlarged visual becomes a keyboard- and touch-operable start/pause control. The countdown can be hidden; guidance words can be full, phase-only, or hidden; and breath counts and number ratings are optional.', boundary: 'This is not treatment or diagnosis. Keep movement small and pain-free; stop for pain, dizziness, or numbness and tell a trusted adult or health professional.' },
      anxietyToolkit: { mode: 'Make a plan', note: 'Sort worry from action and choose one practical next step.' },
      windowOfTolerance: { mode: 'Understand patterns', note: 'Map arousal signs and supports over time; it is not a diagnosis.' },
      stressBucket: { mode: 'Make a plan', note: 'Look at pressures and supports together, including pressures outside your control.' },
      bigFeelings: { mode: 'Understand patterns', note: 'Use anger as information and plan a safer pause or repair.' },
      conflict: { mode: 'Practice repair', note: 'Best for low-stakes or hypothetical conflict practice.', boundary: 'If there are threats, coercion, bullying, abuse, or an unsafe power difference, pause and involve a trusted adult instead of negotiating alone.' },
      conflicttheater: { mode: 'Role-play', note: 'Beta immersive practice with fictional characters; do not use it to mediate active harm.', boundary: 'Real threats, abuse, or bullying need adult support and a safety response, not a role-play exercise.' },
      restorativeCircle: { mode: 'Facilitated group', note: 'Use with established circle norms and an adult facilitator.', boundary: 'Do not use a circle to pressure someone into public disclosure or to handle active safety risk.' },
      strengths: { mode: 'Reflect', note: 'Open-ended strengths reflection with no score, rank, or diagnosis.' },
      viaStrengths: { mode: 'Reflect', note: 'A self-sort for reflection, not the official VIA survey or a psychometric result.' },
      perma: { mode: 'Reflect', note: 'A wellbeing snapshot to prompt conversation, not a mental-health assessment.' },
      advocacy: { mode: 'Practice speaking up', note: 'General scripts and rehearsal for expressing needs and asking for support.' },
      selfAdvocacy: { mode: 'Make a support plan', note: 'Use for concrete IEP, 504, accommodation, disclosure, or school-support planning.' },
      crisiscompanion: { mode: 'Urgent support', note: 'A support guide for you or a friend; it is not a crisis screener or a substitute for an adult.', boundary: 'If anyone may be in immediate danger or may act on thoughts of self-harm, stop here and contact a trusted adult or emergency/crisis support now.' },
      safety: { mode: 'Get support', note: 'Learn boundaries and trusted-adult steps; this is not a test of whether a situation is safe.', boundary: 'If you are in immediate danger or someone is hurting you, stop and contact a trusted adult or emergency support now.' },
      griefLoss: { mode: 'Move gently', note: 'A private companion for grief and loss; skip anything that feels too much.', boundary: 'If grief feels unbearable, you feel unsafe, or someone else is at risk, involve a trusted adult or crisis support.' },
      traumaPsychoed: { mode: 'Learn, not diagnose', note: 'Psychoeducation about trauma responses; not a screener or treatment.', boundary: 'You do not need to disclose trauma here. Pause and seek a trusted adult or counselor if content brings up something unsafe.' },
      substancePsychoed: { mode: 'Learn and get support', note: 'Harm-reduction information and reflection; not a screener or permission to use substances.', boundary: 'Do not use this tool for an overdose or urgent medical situation; contact emergency help or a trusted adult.' },
      healthyRelationships: { mode: 'Check boundaries', note: 'Explore consent and relationship patterns without labeling a person or relationship.', boundary: 'If a relationship includes threats, coercion, or violence, seek adult help; do not confront someone alone.' },
      identitySupport: { mode: 'Explore identity', note: 'Affirming reflection and community support; sharing is optional.', boundary: 'Keep personal information private and involve a trusted adult if you feel unsafe.' },
      bodyStory: { mode: 'Practice body respect', note: 'Body appreciation and media literacy; not weight-loss or eating-disorder assessment.', boundary: 'If food, body image, or exercise feels unsafe or consuming, talk with a trusted adult or health professional.' },
      genogram: { mode: 'Map carefully', note: 'Personal family reflection; not a clinical assessment and sharing is optional.', boundary: 'Skip family details that feel unsafe or private; ask a trusted adult for support.' },
      sensoryRegulation: { mode: 'Understand needs', note: 'Build a sensory profile and accommodations; not a diagnosis.', boundary: 'Choose supports that feel safe; share accommodations only when you want to.' }
    };

    // A SEL tool or the safety layer that loads before the hub creates a small placeholder
    // window.SelHub (a registry, plus the safety layer's functions). Install the real hub
    // over it and keep everything already attached, so the hub can load on demand.
    var __alloSelHubShim = (window.SelHub && !window.SelHub._standardShellTools) ? window.SelHub : null;
    if (!window.SelHub || __alloSelHubShim) {
      window.SelHub = {
        _registry: {},
        _order: [],
        _standardShellTools: {
          zones: {
            time: '5-8 min',
            purpose: 'Name your current zone and choose a regulation strategy that fits.',
            next: 'Check your zone, choose one strategy, then save if you want to revisit it.'
          },
          coping: {
            time: '3-10 min',
            purpose: 'Choose a coping strategy and practice it once with a clear stopping point.',
            next: 'Pick one body-based or grounding strategy, try it, then notice whether it helped.'
          },
          journal: {
            time: '5-12 min',
            purpose: 'Write a private reflection and notice patterns you may want to keep.',
            next: 'Choose a prompt, write honestly, and save or export before closing.'
          },
          emotions: {
            time: '4-8 min',
            purpose: 'Build emotional vocabulary and name what you are feeling with more precision.',
            next: 'Pick a feeling, rate its intensity, then choose one word that fits best.'
          },
          mindfulness: {
            time: '2-10 min',
            purpose: 'Pause, breathe, and practice attention without needing to write anything.',
            next: 'Choose one short practice, follow it through, then notice what changed.'
          },
          somaticReset: {
            time: '3-8 min',
            purpose: 'Use a private body-zone check-in to choose a short, chair-friendly reset.',
            next: 'Choose a body area, try one stillness, breath, or gentle movement option, then notice what changed.'
          },
          thoughtRecord: {
            time: '8-15 min',
            purpose: 'Slow down a difficult thought and look for a more balanced view.',
            next: 'Name the situation, rate the feeling, then test the thought against evidence.'
          },
          anxietyToolkit: {
            time: '5-12 min',
            purpose: 'Sort worry, reduce anxiety intensity, and choose a practical next step.',
            next: 'Pick the worry that is loudest, try one strategy, then save the plan if it helps.'
          },
          sleep: {
            time: '4-10 min',
            purpose: 'Notice sleep barriers and choose one rest habit to try next.',
            next: 'Check what is getting in the way, choose one small change, then revisit later.'
          },
          goals: {
            time: '5-10 min',
            purpose: 'Turn an intention into a concrete, realistic next action.',
            next: 'Write one goal, choose a first step, and save the plan before closing.'
          },
          friendship: {
            time: '5-10 min',
            purpose: 'Think through friendship needs, belonging, and peer choices.',
            next: 'Choose one friendship situation and identify one kind next move.'
          },
          conflict: {
            time: '6-12 min',
            purpose: 'Understand a conflict and prepare a repair-focused response.',
            next: 'Name what happened, consider both sides, then choose one repair action.'
          },
          safety: {
            time: '8-15 min',
            purpose: 'Create a practical safety plan and identify trusted supports.',
            next: 'Add warning signs, coping steps, and people to contact; save before closing.'
          },
          crisiscompanion: {
            time: '3-10 min',
            purpose: 'Use a structured support path when emotions feel urgent or unsafe.',
            next: 'Choose the closest support option and involve a trusted adult or crisis service when needed.'
          },
          conflicttheater: {
            time: '8-15 min',
            purpose: 'Practice a fictional conflict scene and test restorative language without treating the tool as mediation.',
            next: 'Choose a fictional scene, try one response, and debrief what would need adult support in real life.'
          },
          restorativeCircle: {
            time: '15-30 min',
            purpose: 'Plan or facilitate a restorative group process with clear norms and adult guidance.',
            next: 'Set the circle agreements first, then choose a prompt; never require public disclosure.'
          },
          strengths: {
            time: '5-10 min',
            purpose: 'Reflect on strengths and growth areas without producing a score or diagnosis.',
            next: 'Pick the strengths that feel like you, then find one real moment from this trimester that shows each one.'
          },
          viaStrengths: {
            time: '8-15 min',
            purpose: 'Use a VIA-inspired self-sort as a reflection activity, not a formal assessment.',
            next: 'Sort the strengths, notice patterns, and write one example that grounds the result.'
          },
          perma: {
            time: '8-15 min',
            purpose: 'Take a reflective wellbeing snapshot across PERMA domains plus Health.',
            next: 'Use the snapshot to choose a conversation or small experiment, not to label yourself.'
          },
          advocacy: {
            time: '5-12 min',
            purpose: 'Practice everyday language for expressing needs and asking for support.',
            next: 'Choose a situation, draft a short ask, and decide who could help.'
          },
          selfAdvocacy: {
            time: '10-20 min',
            purpose: 'Build a concrete school-support plan for IEP, 504, accommodations, or disclosure choices.',
            next: 'Choose one support need, gather your questions, and identify a trusted adult to involve.'
          },
          // Added 2026-09-13 for the Crew Launch path: the eight linked tools that showed the
          // generic "Complete one small step" line now say what the first step is.
          crewProtocols: {
            time: '10-20 min',
            next: 'Browse by purpose, pick one protocol for today, then note in My Crew plan when you will run it.'
          },
          perspective: {
            time: '6-12 min',
            next: 'Pick a situation, take the other view first, then say what you would do differently.'
          },
          windowOfTolerance: {
            time: '8-12 min',
            next: 'Add one sign to each of your three zones, then use Check in to place today.'
          },
          sensoryRegulation: {
            time: '8-15 min',
            next: 'Start with What is sensory?, then mark the systems that are loud or quiet for you.'
          },
          execfunction: {
            time: '5-10 min',
            next: 'Go to Start and pick one launch move for today, then Hold to choose your capture spot.'
          },
          growthmindset: {
            time: '5-10 min',
            next: 'Open Reframe It, write the fixed thought, and turn it into a specific, workable one.'
          },
          dearMan: {
            time: '8-12 min',
            next: 'Write your ask in one sentence, draft the seven steps, then rehearse it once.'
          },
          howlTracker: {
            time: '5-10 min',
            next: 'Log a Pulse, then do the Weekly check-in: rate each HOWL and add one specific example.'
          },
          // Weeks 7 to 12 of the Crew Launch link five more tools.
          peersupport: {
            time: '5-10 min',
            next: 'Pick two open questions you could ask a friend, then try one on a fictional situation in the practice tab.'
          },
          upstander: {
            time: '8-12 min',
            next: 'Read the courage ladder in Moves and pick the two smallest moves you could actually make this week.'
          },
          digitalWellbeing: {
            time: '8-12 min',
            next: 'Do the Self-Check honestly, then choose one habit from the Toolkit and one boundary you set ahead of time.'
          },
          teamwork: {
            time: '8-12 min',
            next: 'Look at Roles, then write a Communication Plan for a real group: who does what, where, and by when.'
          }
        },
        registerTool: function(id, config) {
          if (!_selIsSafeKey(id) || !config || typeof config !== 'object') return;
          config.id = id;
          config.ready = config.ready !== false;
          // Normalize legacy field-name aliases + defaults (see stem_lab_module.js for rationale)
          if (!config.label) config.label = config.title || config.name || id;
          if (!config.desc) config.desc = config.description || '';
          if (!config.color) config.color = 'slate';
          if (!config.category) config.category = 'general';
          this._registry[id] = config;
          if (this._order.indexOf(id) === -1) this._order.push(id);
          console.log('[SelHub] Registered tool: ' + id);
        },
        getRegisteredTools: function() {
          var self = this;
          return this._order.map(function(id) { return (_selIsSafeKey(id) && _selHasOwn.call(self._registry, id)) ? self._registry[id] : null; }).filter(Boolean);
        },
        isRegistered: function(id) { return _selIsSafeKey(id) && _selHasOwn.call(this._registry, id) && !!this._registry[id]; },
        // Exposed so the crisis-routing behaviour can be tested directly, and so
        // any future surface that takes free-text search can reuse the same list.
        matchesCrisisVocabulary: function(query) { return _selQueryIsCrisis(query); },
        crisisVocabulary: function() { return _selCrisisTerms.slice(); },
        _wrapStandardToolShell: function(id, tool, content, ctx) {
          if (!ctx || !ctx.React) return content;
          var h = ctx.React.createElement;
          var meta = _selLocFields('sel.hub.shell.' + id, (this._standardShellTools && this._standardShellTools[id]) || {}, ['time', 'purpose', 'next']);
          var palette = (ctx.theme && ctx.theme.palette) || ctx.themePalette || {};
          var isDark = !!((ctx.theme && ctx.theme.isDark) || ctx.isDark);
          var isContrast = !!((ctx.theme && ctx.theme.isContrast) || ctx.isContrast);
          var title = __alloT('sel.hub.tool.' + id + '.label', tool.label || tool.title || tool.name || id);
          var icon = tool.icon || '*';
          var category = tool.category ? String(tool.category).replace(/[-_]/g, ' ') : __alloT('sel.hub.ui.sel_practice', 'SEL practice');
          category = category.charAt(0).toUpperCase() + category.slice(1);
          var _catLoc = tool.category && _selCategories().find(function (c) { return c.id === tool.category; });
          if (_catLoc) category = _catLoc.label;
          var surface = isContrast ? '#000000' : (isDark ? '#111827' : '#f8fafc');
          var headerBg = isContrast ? '#000000' : (isDark ? '#0f172a' : '#ffffff');
          var border = palette.border || (isContrast ? '#ffff00' : (isDark ? '#334155' : '#e2e8f0'));
          var text = palette.text || (isContrast ? '#ffff00' : (isDark ? '#f8fafc' : '#0f172a'));
          var muted = palette.textMuted || (isContrast ? '#ffff00' : (isDark ? '#cbd5e1' : '#64748b'));
          var accent = palette.accent || '#7c3aed';
          var accentText = palette.accentText || (isContrast ? '#000000' : '#ffffff');
          var purpose = meta.purpose || (tool.desc ? __alloT('sel.hub.tool.' + id + '.desc', tool.desc) : '') || tool.description || __alloT('sel.hub.ui.default_purpose', 'Practice one SEL skill with care.');
          if (purpose.length > 180) purpose = purpose.slice(0, 177).replace(/\s+\S*$/, '') + '...';
          var nextStep = meta.next || __alloT('sel.hub.ui.default_next', 'Complete one small step, then decide whether to save.');
          var guidance = _selGuidanceFor(id);
          // Width comes from the hub's reactive viewport state so these pills
          // re-evaluate on resize / rotation like the rest of the header. The
          // raw innerWidth read is only a fallback for callers whose ctx
          // predates the field (the render-smoke stub, an un-rebuilt host).
          var shellIsCompact = (typeof ctx.isCompact === 'boolean')
            ? ctx.isCompact
            : (typeof window !== 'undefined' && window.innerWidth < 720);
          var savePolicy = (typeof ctx.getSavePolicy === 'function') ? ctx.getSavePolicy(id) : {
            checkpointLabel: __alloT('sel.hub.ui.private_checkpoint', 'Private checkpoint'),
            sharePacketLabel: __alloT('sel.hub.ui.share_packet_eligible', 'Share Packet eligible')
          };

          function requestSave() {
            if (ctx.props && typeof ctx.props.onExportRequested === 'function') {
              try { if (ctx.props.onExportRequested() === false) return; } catch (e) { return; }
            } else {
              try { window.dispatchEvent(new CustomEvent('alloflow-sel-export-requested', { detail: { source: 'sel-tool-shell', toolId: id } })); } catch (e) {}
            }
            if (typeof ctx.addToast === 'function') ctx.addToast(__alloT('sel.hub.ui.saving_preparing', 'Preparing to save your SEL work...'), 'info');
            if (typeof ctx.announceToSR === 'function') ctx.announceToSR(_selFill(__alloT('sel.hub.ui.save_requested', 'Save requested for {title}'), { title: title }));
          }

          function goBack() {
            if (typeof ctx.setSelHubTool === 'function') ctx.setSelHubTool(null);
            if (typeof ctx.announceToSR === 'function') ctx.announceToSR(__alloT('sel.hub.ui.returned_to_grid', 'Returned to tool grid'));
            alloFocusToolCard(id);
          }

          function pill(label) {
            return h('span', {
              style: {
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 28,
                padding: '5px 9px',
                borderRadius: 8,
                border: '1px solid ' + border,
                color: muted,
                background: isContrast ? '#000000' : (isDark ? '#0b1120' : '#f8fafc'),
                fontSize: 12,
                fontWeight: 800,
                whiteSpace: 'nowrap'
              }
            }, label);
          }

          return h('section', {
            'data-sel-standard-shell': id,
            onKeyDown: this._tablistKeyNav,
            style: {
              background: surface,
              color: text,
              minHeight: '100%',
              display: 'flex',
              flexDirection: 'column'
            }
          },
            h('div', {
              style: {
                background: headerBg,
                borderBottom: '1px solid ' + border,
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap'
              }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: '1 1 300px' } },
                h('button', {
                  type: 'button',
                  onClick: goBack,
                  'data-sel-focus': 'back-tool',
                  'aria-label': __alloT('sel.hub.ui.back_to_sel_tools', 'Back to SEL tools'),
                  style: {
                    minWidth: 40,
                    height: 40,
                    borderRadius: 8,
                    border: '1px solid ' + border,
                    background: isContrast ? '#000000' : (isDark ? '#111827' : '#ffffff'),
                    color: text,
                    cursor: 'pointer',
                    fontSize: 18,
                    fontWeight: 900
                  }
                }, '\u2190'),
                h('div', {
                  'aria-hidden': 'true',
                  style: {
                    width: 40,
                    height: 40,
                    borderRadius: 8,
                    background: accent,
                    color: accentText,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 20,
                    flex: '0 0 auto'
                  }
                }, icon),
                h('div', { style: { minWidth: 0 } },
                  h('div', { style: { color: muted, fontSize: 12, fontWeight: 800, marginBottom: 2 } }, category),
                  h('h3', { style: { margin: 0, color: text, fontSize: 20, lineHeight: 1.2, fontWeight: 900 } }, title)
                )
              ),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' } },
                pill(meta.time || __alloT('sel.hub.ui.sel_practice', 'SEL practice')),
                !shellIsCompact && pill(savePolicy.checkpointLabel || __alloT('sel.hub.ui.private_checkpoint', 'Private checkpoint')),
                !shellIsCompact && pill(savePolicy.sharePacketLabel || __alloT('sel.hub.ui.share_packet_eligible', 'Share Packet eligible')),
                h('button', {
                  type: 'button',
                  onClick: requestSave,
                  'aria-label': __alloT('sel.hub.ui.export_now_aria', 'Export SEL project file now'),
                  style: {
                    minHeight: 36,
                    borderRadius: 8,
                    border: '1px solid ' + accent,
                    background: accent,
                    color: accentText,
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 900,
                    padding: '7px 12px'
                  }
                }, __alloT('sel.hub.ui.export_now', 'Export now'))
              )
            ),
            h('div', {
              style: {
                padding: '10px 16px',
                display: 'flex',
                gap: 14,
                flexWrap: 'wrap',
                borderBottom: '1px solid ' + border,
                background: isContrast ? '#000000' : (isDark ? '#111827' : '#f8fafc')
              }
            },
              h('p', { style: { margin: 0, flex: '1 1 260px', color: text, fontSize: 13, lineHeight: 1.5 } },
                h('strong', { style: { color: muted, marginRight: 6 } }, __alloT('sel.hub.ui.purpose', 'Purpose')),
                purpose
              ),
              h('p', { style: { margin: 0, flex: '1 1 260px', color: text, fontSize: 13, lineHeight: 1.5 } },
                h('strong', { style: { color: muted, marginRight: 6 } }, __alloT('sel.hub.ui.next_step', 'Next step')),
                nextStep
              ),
              h('p', { style: { margin: 0, flex: '1 1 260px', color: text, fontSize: 13, lineHeight: 1.5 } },
                h('strong', { style: { color: muted, marginRight: 6 } }, __alloT('sel.hub.ui.saved_work', 'Saved work')),
                __alloT('sel.hub.ui.checkpoints_private', 'Tool checkpoints stay on this device unless you save a project file or choose them for a Share Packet.')
              ),
              guidance.boundary && h('div', { role: 'note', style: { flex: '1 1 100%', padding: '9px 11px', borderRadius: 8, border: '1px solid ' + (isContrast ? '#ffff00' : '#f59e0b'), background: isContrast ? '#000000' : (isDark ? '#2e2410' : '#fffbeb'), color: isContrast ? '#ffff00' : (isDark ? '#fde68a' : '#78350f'), fontSize: 12, lineHeight: 1.45 } },
                h('strong', null, __alloT('sel.hub.ui.use_with_care_label', 'Use with care:') + ' '), guidance.boundary)
            ),
            h('div', { style: { padding: 16, minWidth: 0, flex: '1 1 auto' } }, content)
          );
        },
        // ── Reduced motion: an accommodation must not depend on which tool you opened ──
        // Eleven inline `animation:` declarations live in compassion (floating
        // hearts) and growthmindset (growing bars, sparkles). An inline style beats
        // a stylesheet rule, so only an `!important` rule can stand them down — and
        // the only such rule in the hub was injected by growthmindset's own render.
        // A student who never opened Growth Mindset got no accommodation anywhere,
        // and one who did got it app-wide as a side effect. This installs it for
        // every SEL tool, scoped to the tool shells so nothing outside the hub is
        // touched. Render-time and idempotent, matching the existing doctrine that
        // merely loading a tool script must not mutate document.head.
        _injectMotionCSS: function() {
          if (typeof document === 'undefined' || !document.head) return;
          if (document.getElementById('sel-hub-reduced-motion')) return;
          var scope = '[data-sel-tool-shell], [data-sel-standard-shell]';
          var style = document.createElement('style');
          style.id = 'sel-hub-reduced-motion';
          style.textContent = [
            '@media (prefers-reduced-motion: reduce) {',
            '  ' + scope + ', ' + scope.replace(/(\[[^\]]+\])/g, '$1 *') + ',',
            '  ' + scope.replace(/(\[[^\]]+\])/g, '$1 *::before') + ', ' + scope.replace(/(\[[^\]]+\])/g, '$1 *::after') + ' {',
            '    animation-duration: 0.01ms !important;',
            '    animation-iteration-count: 1 !important;',
            '    transition-duration: 0.01ms !important;',
            '    scroll-behavior: auto !important;',
            '  }',
            '}'
          ].join('\n');
          document.head.appendChild(style);
        },
        // ── Tab bars: honour the contract the role announces ──
        // 66 SEL tool tab bars declare role="tablist" / role="tab". That tells a
        // screen-reader user "use the arrow keys to move between tabs", and 54 of
        // them never handled a key, so the arrows did nothing. Rather than patch
        // each tool, the host shell listens once, on the wrapper every tool
        // renders inside: Left/Right (Up/Down for a vertical list) move focus to
        // the previous/next tab of the SAME tablist, wrapping; Home/End jump to
        // the ends. Focus moves and activation stays with Enter/Space on the
        // native button (manual activation), so arrowing past a tab never fires
        // that tab's onClick side effects (timers stopped, sounds, saves).
        // A tool that handles its own keys calls preventDefault first and this
        // stays out of its way.
        _tablistKeyNav: function(e) {
          if (!e || e.defaultPrevented) return;
          var k = e.key;
          var t = e.target;
          if (!t || !t.getAttribute || t.getAttribute('role') !== 'tab') return;
          var list = t.closest ? t.closest('[role="tablist"]') : null;
          if (!list) return;
          var vertical = list.getAttribute('aria-orientation') === 'vertical';
          var isRtl = false;
          try {
            isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(list).direction === 'rtl')
              || !!(list.closest && list.closest('[dir="rtl"]'))
              || (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl');
          } catch (_) {}
          var prev = vertical ? 'ArrowUp' : (isRtl ? 'ArrowRight' : 'ArrowLeft');
          var next = vertical ? 'ArrowDown' : (isRtl ? 'ArrowLeft' : 'ArrowRight');
          if (k !== prev && k !== next && k !== 'Home' && k !== 'End') return;
          var tabs = Array.prototype.filter.call(list.querySelectorAll('[role="tab"]'), function(el) {
            return el.closest('[role="tablist"]') === list && !el.disabled && el.getAttribute('aria-disabled') !== 'true';
          });
          var i = tabs.indexOf(t);
          if (i < 0 || tabs.length < 2) return;
          var n = k === next ? (i + 1) % tabs.length
                : k === prev ? (i - 1 + tabs.length) % tabs.length
                : k === 'Home' ? 0 : tabs.length - 1;
          e.preventDefault();
          try { tabs[n].focus(); } catch (err) {}
        },
        renderTool: function(id, ctx) {
          var tool = (_selIsSafeKey(id) && _selHasOwn.call(this._registry, id)) ? this._registry[id] : null;
          if (!tool || !tool.render) return null;
          this._injectMotionCSS();
          var hasReact = ctx && ctx.React;
          var useStandardShell = hasReact && tool.standardShell !== false;
          var needsDarkShell = tool.lightBackground !== true && hasReact;
          var shellIsContrast = !!(ctx && (ctx.isContrast || (ctx.theme && ctx.theme.isContrast)));
          // Published so shared renderers that only receive (h, band) — the 988
          // resource footer in sel_safety_layer, mounted from ~14 call sites —
          // can still pick a skin that matches the surface they land on.
          this._themeFlags = { isDark: needsDarkShell || !!(ctx && ctx.isDark), isContrast: shellIsContrast };
          var renderCtx = ctx;
          if (needsDarkShell && ctx) {
            var shellTheme = Object.assign({}, ctx.theme || {}, { isDark: true });
            renderCtx = Object.assign({}, ctx, { isDark: true, theme: shellTheme });
          }
          var rendered;
          try { rendered = tool.render(renderCtx); }
          catch(e) {
            console.error('[SelHub] Error rendering ' + id, e);
            // A bare `return null` here showed the student an EMPTY SCREEN with
            // no explanation and no way back. Their saved work still exists —
            // say so, and always give them the door out.
            if (!hasReact) return null;
            var _h = ctx.React.createElement;
            return _h('div', {
              role: 'alert',
              style: {
                padding: '28px 24px', margin: 16, borderRadius: 12,
                background: shellIsContrast ? '#000000' : '#1e293b',
                border: '2px solid ' + (shellIsContrast ? '#ffff00' : '#f59e0b'),
                color: shellIsContrast ? '#ffff00' : '#e2e8f0',
                maxWidth: 560, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center'
              }
            },
              _h('div', { 'aria-hidden': 'true', style: { fontSize: 32, marginBottom: 10 } }, '\uD83D\uDEE0\uFE0F'),
              _h('h2', { style: { margin: '0 0 8px', fontSize: 18, fontWeight: 800 } },
                __alloT('sel.hub.ui.tool_open_failed_title', 'This tool could not open')),
              _h('p', { style: { margin: '0 0 6px', fontSize: 14, lineHeight: 1.55 } },
                __alloT('sel.hub.ui.tool_open_failed_body', 'Something in the saved information for this activity did not load. This is not something you did wrong.')),
              _h('p', { style: { margin: '0 0 16px', fontSize: 14, lineHeight: 1.55, fontWeight: 700 } },
                __alloT('sel.hub.ui.saved_work_kept', 'Your saved work has not been deleted.')),
              _h('button', {
                type: 'button',
                onClick: function() {
                  if (ctx && typeof ctx.setSelHubTool === 'function') ctx.setSelHubTool(null);
                },
                style: {
                  minHeight: 44, padding: '10px 20px', borderRadius: 8, cursor: 'pointer',
                  border: '1px solid ' + (shellIsContrast ? '#ffff00' : '#38bdf8'),
                  background: shellIsContrast ? '#000000' : '#0369a1',
                  color: shellIsContrast ? '#ffff00' : '#ffffff',
                  fontSize: 14, fontWeight: 800
                }
              }, '\u2190 ' + __alloT('sel.hub.ui.back_to_hub', 'Back to the SEL Hub')),
              _h('p', { style: { margin: '14px 0 0', fontSize: 12, opacity: 0.85 } },
                __alloT('sel.hub.ui.tell_teacher', 'If this keeps happening, tell your teacher which activity it was.'))
            );
          }
          if (rendered == null) return null;
          var body = rendered;
          // ── WCAG dark-shell auto-wrap ──
          // Same vulnerability + fix as STEM Lab's host-level wrap. 69 of 70
          // SEL tools (audit May 2026) hardcode dark-mode text colors that
          // would fail WCAG AA on the default light SEL Hub host page
          // (#86efac on white = 1.6:1, need 4.5:1).
          //
          // Zero of the 70 tools use the _t theme palette this module provides
          // (audit confirmed). Migration to theme-aware would be 70 tools ×
          // dozens of color refs each = thousands of edits. A single host-
          // level dark shell achieves the same fix in one place.
          //
          // Opt out by setting `lightBackground: true` in registerTool config
          // (intended for any future tool that genuinely needs a light surface).
          if (needsDarkShell) {
            body = ctx.React.createElement('div', {
              style: {
                // High contrast is NOT overridden above (only isDark is), so a tool
                // whose remap checks isContrast first does render its HC palette.
                // The surface underneath it has to follow, or HC chrome ends up
                // wrapping a slate-900 body — black/yellow content on #0f172a.
                background: shellIsContrast ? '#000000' : '#0f172a',
                color: shellIsContrast ? '#ffff00' : '#e2e8f0',
                borderRadius: useStandardShell ? 8 : 12,
                minHeight: useStandardShell ? 520 : 'calc(100vh - 32px)',
                overflow: 'hidden'
              },
              'data-sel-tool-shell': id,
              onKeyDown: this._tablistKeyNav
            }, rendered);
          }
          if (useStandardShell) return this._wrapStandardToolShell(id, tool, body, ctx);
          return body;
        }
      };
    }
    if (__alloSelHubShim && window.SelHub !== __alloSelHubShim) {
      Object.keys(__alloSelHubShim).forEach(function (key) {
        if (!_selIsSafeKey(key) || key === '_registry' || key === '_order' || window.SelHub[key] !== undefined) return;
        window.SelHub[key] = __alloSelHubShim[key];
      });
      var __alloSelShimRegistry = __alloSelHubShim._registry || {};
      var __alloSelShimOrder = Array.isArray(__alloSelHubShim._order) && __alloSelHubShim._order.length
        ? __alloSelHubShim._order.slice() : Object.keys(__alloSelShimRegistry);
      __alloSelShimOrder.forEach(function (id) {
        if (!_selIsSafeKey(id) || !_selHasOwn.call(__alloSelShimRegistry, id)) return;
        var cfg = __alloSelShimRegistry[id];
        if (cfg && !_selHasOwn.call(window.SelHub._registry, id)) { try { window.SelHub.registerTool(id, cfg); } catch (e) {} }
      });
    }
    window.SelHub.isAiUsable = _selAiUsable;
    function _selStudentStorage() {
      try {
        if (typeof window !== 'undefined' && (
          (typeof window.__alloShouldSuppressLearnerDeviceStorage === 'function' && window.__alloShouldSuppressLearnerDeviceStorage()) ||
          Boolean(window.__alloQrStudentMode) || window.__alloStudentView === true || window.__alloStudentMode === true ||
          window.__alloSharedDevice === true || window.__alloStudentAiDisabled === true ||
          (window.__alloDeviceVault && typeof window.__alloDeviceVault.isSharedDevice === 'function' && window.__alloDeviceVault.isSharedDevice())
        )) {
          return window.sessionStorage;
        }
        return window.localStorage;
      } catch (_) { return null; }
    }
    window.SelHub.studentStorage = _selStudentStorage;
    function _selIsCanvasHost() {
      try {
        if (typeof window === 'undefined') return false;
        if (window._isCanvasEnv) return true;
        var h = String((window.location && window.location.hostname) || '').toLowerCase();
        return /(^|\.)usercontent\.goog$/.test(h) || /\.googleusercontent\.com$/.test(h);
      } catch (_) { return false; }
    }
    if (typeof window.SelHub.speakFallback !== 'function') {
      window.SelHub.speakFallback = function (text, opts) {
        opts = opts || {};
        try {
          if (typeof window.__alloIsTtsOff === 'function' && window.__alloIsTtsOff()) return false;
          if (typeof window.__alloIsTtsDisabled === 'function' && window.__alloIsTtsDisabled()) return false;
        } catch (_) {}
        return _selStudentDeviceVoice(text, opts.rate);
      };
    }
    if (typeof window.SelHub.printCurrentPage !== 'function') {
      window.SelHub.printCurrentPage = function (fallbackTitle) {
        if (!_selIsCanvasHost()) {
          try {
            if (typeof window.print === 'function') { window.print(); return true; }
          } catch (_) {}
        }
        if (typeof window.SelHub.printDoc === 'function') {
          try {
            window.SelHub.printDoc({ title: fallbackTitle || 'SEL Hub Reflection', sections: [{ heading: fallbackTitle || 'Summary', paragraphs: ['(printed from SEL Hub)'] }] });
            return true;
          } catch (_) {}
        }
        try {
          var title = String(fallbackTitle || 'SEL Hub Reflection').slice(0, 120);
          var root = (typeof document !== 'undefined' && (document.querySelector('[data-sel-tool]') || document.body)) || null;
          var bodyText = root ? String(root.innerText || root.textContent || '').trim() : '';
          var esc = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
          var blob = new Blob(['<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; object-src \'none\';"><title>' + esc(title) + '</title></head><body><h1>' + esc(title) + '</h1><pre style="white-space:pre-wrap;font-family:system-ui,sans-serif">' + esc(bodyText) + '</pre></body></html>'], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = 'sel-hub-reflection.html';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 2000);
          return true;
        } catch (_) {}
        return false;
      };
    }

    // ── SelToolDataManager ──
    // Bridge for individual sel_tool_*.js plugins that previously only
    // wrote to localStorage and ctx.toolData. localStorage is wiped between
    // Canvas sessions; ctx.toolData lives in React state and dies with the
    // hub unmount. Neither survives a project save→load round-trip on its
    // own. The manager mirrors per-tool state into window.__alloflowSelToolData
    // so the host's executeSaveFile can serialize it into the project JSON
    // (which DOES survive Canvas), and re-hydrates from that slot on
    // 'alloflow-sel-tooldata-restored' so tools refresh after a load.
    //
    // Existing tools keep working: ctx.update() / ctx.updateMulti() in
    // sel_hub_module.js already feed selToolData → window.__alloflowSelToolData
    // via the React.useEffect mirror below. The manager exposes a flatter API
    // for tools that want explicit get/set without going through ctx, and
    // optionally mirrors a per-tool localStorage key so legacy code paths
    // that read localStorage directly still see restored values.
    if (!window.SelToolDataManager) {
      window.SelToolDataManager = {
        // Get the full slice for a tool, or {} if missing. Reads from the
        // window slot (populated by hub state on every change), so this is
        // safe to call before the hub mounts.
        get: function (toolId) {
          try {
            if (!_selIsSafeKey(toolId)) return {};
            var all = window.__alloflowSelToolData || {};
            return (_selHasOwn.call(all, toolId) && all[toolId]) || {};
          } catch (e) { return {}; }
        },
        // Set one key for one tool. Writes to the window slot AND fires an
        // event the hub uses to sync its React state. Tools should still
        // prefer ctx.update() when they have a ctx in scope — this is the
        // fallback for tools that need to persist outside a render.
        set: function (toolId, key, val) {
          try {
            if (!_selIsSafeKey(toolId) || !_selIsSafeKey(key)) return;
            var all = window.__alloflowSelToolData || {};
            var slot = Object.assign({}, (_selHasOwn.call(all, toolId) && all[toolId]) || {});
            slot[key] = val;
            var patch = {}; patch[toolId] = slot;
            window.__alloflowSelToolData = Object.assign({}, all, patch);
            window.dispatchEvent(new CustomEvent('alloflow-sel-tooldata-changed', { detail: { toolId: toolId, key: key } }));
          } catch (e) {}
        },
        // Same as set() but for a batch of keys.
        merge: function (toolId, obj) {
          try {
            if (!_selIsSafeKey(toolId)) return;
            var all = window.__alloflowSelToolData || {};
            var slot = Object.assign({}, (_selHasOwn.call(all, toolId) && all[toolId]) || {});
            if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
              Object.keys(obj).forEach(function (k) { if (_selIsSafeKey(k)) slot[k] = obj[k]; });
            }
            var patch = {}; patch[toolId] = slot;
            window.__alloflowSelToolData = Object.assign({}, all, patch);
            window.dispatchEvent(new CustomEvent('alloflow-sel-tooldata-changed', { detail: { toolId: toolId, key: '*' } }));
          } catch (e) {}
        },
        // Register a legacy localStorage key for a tool. The host's load
        // handler uses _lsKey on each tool slot to mirror restored values
        // back to localStorage, so tools that read localStorage on mount
        // (e.g. sel_tool_voicedetective.js STORAGE_KEY = 'alloSelVoiceDetective')
        // still see the restored state.
        bindLegacyKey: function (toolId, lsKey) {
          try {
            if (!_selIsSafeKey(toolId) || typeof lsKey !== 'string' || !lsKey) return;
            var all = window.__alloflowSelToolData || {};
            var slot = Object.assign({}, (_selHasOwn.call(all, toolId) && all[toolId]) || {});
            slot._lsKey = lsKey;
            // Student sessions read sessionStorage rather than shared localStorage so
            // reflections and tool state never persist across shared classroom devices.
            var _isStudentSession = false;
            try {
              _isStudentSession = (typeof window !== 'undefined' && (window.__alloStudentView === true || Boolean(window.__alloQrStudentMode)));
            } catch (e) {}
            var _bindStore = _isStudentSession ? (typeof sessionStorage !== 'undefined' ? sessionStorage : null) : (typeof localStorage !== 'undefined' ? localStorage : null);
            try { slot._lsValue = JSON.parse((_bindStore ? _bindStore.getItem(lsKey) : null) || 'null', _selJsonReviver); } catch (e) {}
            var patch = {}; patch[toolId] = slot;
            window.__alloflowSelToolData = Object.assign({}, all, patch);
          } catch (e) {}
        }
      };
    }

    // ── Dev-only diagnostic ──
    // Gated behind window.DEBUG. Logs which SEL persistence keys are wired
    // into the host save pipeline (i.e. have a window.__alloflow* slot the
    // host's executeSaveFile reads) versus which only live in localStorage
    // and will be silently lost in Canvas. Call from console:
    //   window.DEBUG = true; alloflowSelSaveDiagnostic();
    if (typeof window.alloflowSelSaveDiagnostic !== 'function') {
      window.alloflowSelSaveDiagnostic = function () {
        if (!window.DEBUG) return;
        var checks = [
          { label: 'SEL engagement (streak + toolUsage)', winSlot: '__alloflowSelEngagement', lsKeys: ['alloflow_sel_streak', 'alloflow_sel_tool_usage'] },
          { label: 'SEL stations',                       winSlot: '__alloflowSelStations',   lsKeys: ['alloflow_sel_stations'] },
          { label: 'SEL quest progress',                 winSlot: '__alloflowSelProgress',   lsKeys: ['alloflow_sel_station_progress'] },
          { label: 'SEL per-tool data',                  winSlot: '__alloflowSelToolData',   lsKeys: [] }
        ];
        var rows = checks.map(function (c) {
          var hasWin  = typeof window[c.winSlot] !== 'undefined' && window[c.winSlot] !== null;
          var lsState = c.lsKeys.map(function (k) {
            var v = null; try { v = localStorage.getItem(k); } catch (e) {}
            return { key: k, present: v !== null && v !== '' };
          });
          return {
            slot: c.label,
            windowSlot: c.winSlot,
            inSavePayload: hasWin ? 'YES' : 'NO  (host save will skip)',
            localStorageKeys: lsState
          };
        });
        try { console.group('[alloflowSelSaveDiagnostic]'); } catch (e) {}
        try { console.table(rows.map(function (r) { return { slot: r.slot, inSave: r.inSavePayload, winSlot: r.windowSlot }; })); } catch (e) { console.log(rows); }
        rows.forEach(function (r) {
          try { console.log(r.slot + ' localStorage:', r.localStorageKeys); } catch (e) {}
        });
        try { console.groupEnd(); } catch (e) {}
        return rows;
      };
    }

    // ── WCAG 2.1 AA: Accessibility CSS ──
    if (!document.getElementById('sel-a11y-css')) {
      var selA11yStyle = document.createElement('style');
      selA11yStyle.id = 'sel-a11y-css';
      selA11yStyle.textContent = [
        '@media (prefers-reduced-motion: reduce) { .fixed.inset-0 *, .fixed.inset-0 *::before, .fixed.inset-0 *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }',
        '.fixed.inset-0 button:focus-visible, .fixed.inset-0 input:focus-visible, .fixed.inset-0 textarea:focus-visible, .fixed.inset-0 select:focus-visible, .fixed.inset-0 [tabindex]:focus-visible { outline: 2px solid #8b5cf6 !important; outline-offset: 2px !important; border-radius: 4px; }',
        '@media (forced-colors: active) {',
        '  [role="dialog"][aria-label="SEL Hub"], [role="dialog"][aria-label="SEL Hub"] :not(svg):not(svg *):not(canvas):not(img) { background: Canvas !important; color: CanvasText !important; border-color: CanvasText !important; box-shadow: none !important; text-shadow: none !important; }',
        '  [role="dialog"][aria-label="SEL Hub"] button, [role="dialog"][aria-label="SEL Hub"] [role="tab"] { background: ButtonFace !important; color: ButtonText !important; border-color: ButtonText !important; forced-color-adjust: auto; }',
        '  [role="dialog"][aria-label="SEL Hub"] button *, [role="dialog"][aria-label="SEL Hub"] [role="tab"] * { background: transparent !important; color: inherit !important; }',
        '  [role="dialog"][aria-label="SEL Hub"] button[aria-pressed="true"], [role="dialog"][aria-label="SEL Hub"] [role="tab"][aria-selected="true"] { background: Highlight !important; color: HighlightText !important; border-color: Highlight !important; }',
        '  [role="dialog"][aria-label="SEL Hub"] input, [role="dialog"][aria-label="SEL Hub"] select, [role="dialog"][aria-label="SEL Hub"] textarea { background: Field !important; color: FieldText !important; border-color: CanvasText !important; forced-color-adjust: auto; }',
        '  [role="dialog"][aria-label="SEL Hub"] a { color: LinkText !important; forced-color-adjust: auto; }',
        '  [role="dialog"][aria-label="SEL Hub"] :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; }',
        '}',
      ].join('\n');
      document.head.appendChild(selA11yStyle);
    }

    // ── CASEL 5 Competency Categories ──
    // Tools are organized into categories that draw on CASEL but expand
    // beyond it. CASEL's "Self-Management" has been split into more
    // pedagogically precise framings (Self-Regulation for arousal/emotion
    // work; Self-Direction for agency/goal work), and three additional
    // categories have been added (Inner Work, Care of Self, Stewardship)
    // to make room for contemplative, relational, and community-oriented
    // tools without forcing them into the individualist-managerial frame.
    // ── Crisis vocabulary ──
    // Module scope, not render scope: this is a fixed list, and keeping it out
    // here is what lets it be exercised directly rather than only through a
    // rendered catalog. These words do not merely rank a card higher, they
    // surface the support panel above the results, so a student typing them is
    // never left reading a grid. Kept deliberately short and unambiguous: a
    // false positive costs one extra line of text, not a false alarm.
    var _selCrisisTerms = [
      'suicide', 'suicidal', 'kill myself', 'killing myself', 'want to die', 'wanna die', 'end it',
      'end my life', 'ending my life', 'take my own life', 'self harm', 'selfharm', 'hurt myself',
      'hurting myself', 'harm myself', 'harming myself', 'cut myself', 'cutting', 'overdose',
      'no reason to live', 'better off dead', 'hopeless', 'kms', 'unalive myself', 'hang myself',
      'shoot myself', 'burn myself', 'not safe at home', 'he hits me', 'she hits me', 'beats me'
    ];
    function _selNormalizeCrisisInput(raw) {
      var s = String(raw || '').slice(0, 20000);
      try { s = s.normalize('NFKC'); } catch (e) {}
      s = s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '');
      try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
      return s.replace(/[\u2018\u2019\u02BC\uFF07]/g, "'").replace(/\s+/g, ' ').toLowerCase().trim();
    }
    function _selScanCriticalText(raw) {
      var q = _selNormalizeCrisisInput(raw);
      if (q.length < 3) return { triggered: false, matchedTerm: null };
      try {
        if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
          var scan = window.SelHub.scanForCrisis(q);
          if (scan && scan.triggered) return { triggered: true, matchedTerm: scan.matchedTerm || 'crisis phrase' };
        }
        var checker = typeof window !== 'undefined' && (
          (window.__alloShared && window.__alloShared.SafetyContentChecker)
          || window.SafetyContentChecker
          || (window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker))
        );
        if (checker && typeof checker.check === 'function') {
          var res = checker.check(q);
          var flags = Array.isArray(res) ? res : (res && typeof res === 'object' ? [res] : []);
          var hit = flags.find(function (f) {
            return f && (
              f.severity === 'critical' || f.severity === 'crisis' || f.level === 'critical'
              || f.category === 'self_harm' || f.category === 'harm_to_others' || f.category === 'abuse_disclosure'
              || f.blocked === true || f.crisis === true
            );
          });
          if (hit) return { triggered: true, matchedTerm: hit.match || hit.category || 'crisis phrase' };
        }
      } catch (e) {}
      return { triggered: false, matchedTerm: null };
    }
    function _selQueryIsCrisis(query) {
      var q = _selNormalizeCrisisInput(query);
      if (q.length < 3) return false;
      if (_selScanCriticalText(q).triggered) return true;
      for (var i = 0; i < _selCrisisTerms.length; i++) {
        if (q.indexOf(_selCrisisTerms[i]) !== -1) return true;
      }
      return false;
    }

    var SEL_CATEGORIES = [
      { id: 'self-awareness',             label: 'Self-Awareness',             icon: '\uD83E\uDDE0', desc: 'Recognizing emotions, strengths, and areas for growth' },
      { id: 'self-regulation',            label: 'Self-Regulation',            icon: '\uD83C\uDFAF', desc: 'Regulating emotions, arousal, attention; coping practice' },
      { id: 'self-direction',             label: 'Self-Direction',             icon: '\uD83E\uDDED', desc: 'Goal-setting, agency, executive function, growth mindset' },
      { id: 'inner-work',                 label: 'Inner Work',                 icon: '\uD83E\uDDD8', desc: 'Contemplative and reflective practices' },
      { id: 'care-of-self',               label: 'Care of Self',               icon: '\uD83E\uDD7A', desc: 'Self-compassion, relational self-care' },
      { id: 'social-awareness',           label: 'Social Awareness',           icon: '\uD83E\uDD1D', desc: 'Empathy, perspective-taking, and appreciating diversity' },
      { id: 'relationship-skills',        label: 'Relationship Skills',        icon: '\uD83D\uDCAC', desc: 'Communication, teamwork, and conflict resolution' },
      { id: 'responsible-decision-making', label: 'Responsible Decision-Making', icon: '\u2696\uFE0F', desc: 'Ethical choices, evaluating consequences, and problem-solving' },
      { id: 'stewardship',                label: 'Stewardship',                icon: '\uD83C\uDF31', desc: 'Caring for community, justice, land, and the future' }
    ];

    // ── SEL Pathways (Curated Learning Sequences — equivalent to STEM Lab Stations) ──
    // Teachers can use these presets or create custom ones.
    // Each pathway filters the tool grid to show only relevant tools.
    // BEGIN SEL TOOL LEARNING GUIDES
    var SEL_TOOL_GUIDES = {
  "advocacy": {
    "purpose": "Prepare a clear request for something that helps you participate.",
    "model": "A learner says, \"An example would help me begin. Could you show one?\" The request names a need and a useful change.",
    "practice": "Use a fictional task. Name its barrier, one requested support, and someone who could help.",
    "reflect": "What makes the request specific? What if the first person cannot help?",
    "transfer": "Rehearse a shorter version using words, a drawing, or AAC.",
    "boundary": "A clear request does not guarantee agreement. Responsibility for access does not rest only with the learner."
  },
  "anxietyToolkit": {
    "purpose": "Separate a worry from a practical question or support you can act on.",
    "model": "A character worries about a new classroom. They cannot know the whole day in advance, but can ask for a map and meeting point.",
    "practice": "Choose a fictional worry. Identify one fact, one uncertainty, and one possible support.",
    "reflect": "Which part needs information, and which cannot be settled right now?",
    "transfer": "Choose a person or resource to consult about a similar uncertainty.",
    "boundary": "This is educational practice, not diagnosis or a requirement to confront feared situations alone."
  },
  "behavioralActivation": {
    "purpose": "Plan a manageable activity and notice whether its size and supports fit.",
    "model": "A character puts paper nearby and tries one small sketch instead of planning a finished picture.",
    "practice": "Plan a brief activity with a first action, available materials, and an easier version.",
    "reflect": "What helped you begin, regardless of whether your mood changed?",
    "transfer": "Keep, shrink, replace, or pause the activity based on what you noticed.",
    "boundary": "Completion and ratings do not measure recovery. This planner is not a course of therapy."
  },
  "bigFeelings": {
    "purpose": "Distinguish feeling angry from deciding what to do next.",
    "model": "A character feels angry about interruptions. They pause the discussion and ask for help protecting their work time.",
    "practice": "Using a fictional interruption, name a possible need and a response that protects people and belongings.",
    "reflect": "What could change in the setting, as well as in the response?",
    "transfer": "Practice one request for space or support that fits another setting.",
    "boundary": "Anger is not a character flaw. Practice does not excuse harm or require negotiating when unsafe."
  },
  "bodyStory": {
    "purpose": "Examine body-related messages through comfort, access, and respect.",
    "model": "An advertisement suggests only one body type belongs in a sport. A character asks whose bodies and participation options are missing.",
    "practice": "Choose a fictional media message. Separate what it shows from what it asks viewers to believe.",
    "reflect": "How could the message include more bodies without ranking them?",
    "transfer": "Identify a change to a message, space, or activity that would improve inclusion.",
    "boundary": "No measurements, appearance judgments, food records, or personal body disclosure are needed."
  },
  "careConstellations": {
    "purpose": "Explore care as something people give, receive, and arrange together.",
    "model": "A character gets a lift from a neighbor and helps a sibling find a book. These are forms of care, not debts to balance.",
    "practice": "Map two fictional care connections. Describe the help and whether it is wanted and available.",
    "reflect": "Is anyone expected to give more than they can?",
    "transfer": "Practice asking about someone's capacity before offering or requesting help.",
    "boundary": "Care is not a score or an obligation to stay in a harmful relationship. Roles can replace names."
  },
  "careerCompass": {
    "purpose": "Use interests to generate career questions and possible experiences.",
    "model": "A character enjoys organizing an event. They explore several planning roles rather than treating an interest code as a job assignment.",
    "practice": "Compare two roles connected to an interest. List a question about each role's work, preparation, or accessibility.",
    "reflect": "What experience would test your assumptions?",
    "transfer": "Prepare a question for an interview or find a first-person account of the work.",
    "boundary": "A self-check does not determine ability or future opportunity. Career information needs current local verification."
  },
  "circlesOfSupport": {
    "purpose": "Describe support without ranking your worth by your network.",
    "model": "A character lists a friend for shared interests and a staff member for arranging access. Each offers a different kind of support.",
    "practice": "Create a fictional map with two people or roles and describe their possible support.",
    "reflect": "Does closeness match availability? Who could help arrange missing support?",
    "transfer": "Choose a practical question about reaching a support person.",
    "boundary": "There is no ideal number of people in a circle. Paid support and chosen relationships can both matter."
  },
  "civicAction": {
    "purpose": "Connect an issue with a feasible, informed action.",
    "model": "A club notices an inaccessible event notice. It asks affected students what format would work and proposes a revision.",
    "practice": "Choose a school-level issue. Identify who is affected, whose input is missing, and one proportionate action.",
    "reflect": "Would the action address the barrier? Who should help decide?",
    "transfer": "Plan how to seek support and check whether the change helped.",
    "boundary": "Public advocacy and personal disclosure are optional. A learner is not responsible for solving structural injustice alone."
  },
  "community": {
    "purpose": "Explore belonging through curiosity about experiences and shared spaces.",
    "model": "A celebration assumes everyone follows one tradition. A character asks what choices would help people participate.",
    "practice": "Use a fictional event. Identify an assumption and a question that invites varied experiences.",
    "reflect": "Does the question avoid making one person speak for a whole group?",
    "transfer": "Try an inclusive invitation or access question in a future group plan.",
    "boundary": "Cultural labels do not predict an individual's beliefs, needs, or behavior."
  },
  "compassion": {
    "purpose": "Respond to a mistake with accuracy, care, and a useful next step.",
    "model": "Instead of \"I ruin everything,\" a character tries \"I missed this step; I can ask what to repair and what help I need.\"",
    "practice": "Rewrite a fictional harsh judgment into a specific description plus a supportive action.",
    "reflect": "Does the wording acknowledge the problem without attacking the person?",
    "transfer": "Keep a phrase you could offer after a small mistake.",
    "boundary": "Compassion does not require denying harm, feeling positive, or forgiving another person."
  },
  "conflict": {
    "purpose": "Compare safe ways to handle a low-stakes disagreement.",
    "model": "Two characters want the quiet work area. They describe their needs and consider turns, another location, or asking for help.",
    "practice": "Rehearse one neutral description, one listening question, and two possible arrangements.",
    "reflect": "Which needs does each option meet? Is anyone pressured to agree?",
    "transfer": "Choose a phrase for checking agreement and revisiting an arrangement.",
    "boundary": "Use fictional, low-stakes disagreements. Bullying, coercion, or danger call for support, not equal-responsibility negotiation."
  },
  "conflicttheater": {
    "purpose": "Practice mediation questions in a fictional disagreement.",
    "model": "A mediator asks, \"What would each of you want understood before suggesting a solution?\"",
    "practice": "Choose a fictional scene. Separate each character's statement from your assumptions before replying.",
    "reflect": "Which question made space for different perspectives? What remained unresolved?",
    "transfer": "Rehearse one clarification question for an everyday disagreement.",
    "boundary": "AI characters are simulations, not interpretations of real people. Do not use this activity to mediate abuse or danger."
  },
  "coping": {
    "purpose": "Compare comfortable supports and notice their fit.",
    "model": "Breath focus feels uncomfortable to a character. They choose to look at a still object or ask for a quieter place instead.",
    "practice": "Read one strategy before deciding whether to try, adapt, observe, or skip it.",
    "reflect": "Did it feel helpful, unchanged, or uncomfortable? What setting or support mattered?",
    "transfer": "Choose an alternative and a way to stop or ask for help.",
    "boundary": "No strategy works for everyone. Stop uncomfortable practice; calm is not a completion requirement."
  },
  "costBenefit": {
    "purpose": "Compare choices across time and from more than one viewpoint.",
    "model": "Joining a club could offer connection, but takes time a character needs for another responsibility.",
    "practice": "Name short-term and longer-term benefits and costs of a fictional choice, including effects on others.",
    "reflect": "Which predictions are uncertain? What information could change the comparison?",
    "transfer": "Identify a question to answer before deciding and when to review the choice.",
    "boundary": "Counting items in boxes does not determine the right decision. Consent and safety cannot always be traded against convenience."
  },
  "crewProtocols": {
    "purpose": "Choose a group structure that fits a purpose and preserves participation choices.",
    "model": "A facilitator models passing and offers drawing or listening before inviting spoken contributions.",
    "practice": "Plan a protocol's purpose, instructions, response choices, and ways to pause or pass.",
    "reflect": "Who might be excluded by timing, language, or format?",
    "transfer": "Try one access adjustment and ask participants whether it helped.",
    "boundary": "A group protocol is not permission to demand disclosure or make peers responsible for handling a crisis."
  },
  "crisiscompanion": {
    "purpose": "Locate support and understand the limits of a peer-support role.",
    "model": "A practice phrase is, \"You matter to me. Let's get someone who can help us with this.\"",
    "practice": "For learning, locate the tool's help options and identify a trusted adult or service you could contact.",
    "reflect": "What would help you reach support? What is outside a friend's responsibility?",
    "transfer": "Keep a help-seeking phrase or identify where support information is available.",
    "boundary": "If support is needed now, use immediate-help options rather than finishing this guide. This activity is not emergency monitoring."
  },
  "cultureExplorer": {
    "purpose": "Ask specific cultural questions and evaluate how answers are represented.",
    "model": "A learner asks about a community's celebration in a named place and time, then seeks an account from that community.",
    "practice": "Choose a focused question. Identify whose voice an answer represents and what needs checking.",
    "reflect": "Could it flatten differences within a community or confuse past and present?",
    "transfer": "Check one claim using a community-authored source before sharing it.",
    "boundary": "AI descriptions, images, and audio can be inaccurate or stereotyped. No generated example represents an entire culture."
  },
  "dearMan": {
    "purpose": "Build an assertive request while considering choice and safety.",
    "model": "A character says, \"The instructions moved quickly. Could I have them in writing so I can begin?\"",
    "practice": "Use a fictional ask. Separate the observable situation, your need, and a specific request.",
    "reflect": "Which parts make the request understandable? What could remain flexible?",
    "transfer": "Rehearse a short version and backup request in words, writing, or AAC.",
    "boundary": "The script does not require eye contact, a particular voice, or negotiating away a boundary. It cannot guarantee agreement."
  },
  "decisions": {
    "purpose": "Compare options, likely effects, and missing information before acting.",
    "model": "A character finds an uncredited image and considers seeking permission, finding a licensed image, or making their own.",
    "practice": "Name two options for a fictional decision, who they affect, and one uncertainty.",
    "reflect": "Which consequence is likely, which is only possible, and what could you check?",
    "transfer": "Plan a pause question for a similar choice.",
    "boundary": "An activity score or AI suggestion is not proof that a choice is ethical in every context."
  },
  "digitalWellbeing": {
    "purpose": "Consider whether a digital habit serves your needs and boundaries.",
    "model": "A character values friend messages but finds notifications interrupting rest. They explore a quieter setting.",
    "practice": "Identify what is useful, what gets in the way, and an adjustable setting or boundary in a fictional situation.",
    "reflect": "Could a change preserve needed connection or accessibility?",
    "transfer": "Plan one reversible change and a time to review it.",
    "boundary": "Screen time alone does not describe wellbeing. This self-check is not a diagnosis; unsafe online behavior may need adult support."
  },
  "disabilityVoices": {
    "purpose": "Learn from disabled people's accounts while attending to differences between voices.",
    "model": "A learner asks of an advocate's account, \"What barrier are they naming, and what change are they asking for?\"",
    "practice": "Summarize one argument in your own words and identify its original source and context.",
    "reflect": "What assumption did it challenge? Where might another disabled person disagree?",
    "transfer": "Connect an access issue to a concrete classroom or community change.",
    "boundary": "One advocate cannot represent all disabled people. A short quote is not a complete position."
  },
  "ecomap": {
    "purpose": "Explore how settings and systems support or strain participation.",
    "model": "School offers a fictional learner friendship and a noisy lunch space. One connection can contain support and strain.",
    "practice": "Map one fictional system and describe flows of time, help, demands, or resources.",
    "reflect": "What could the system change, rather than asking only the individual to cope?",
    "transfer": "Name an access question or resource to discuss with a support person.",
    "boundary": "A map is a selected perspective, not a clinical assessment or a complete picture of a system."
  },
  "emotions": {
    "purpose": "Build feeling vocabulary while leaving room for uncertainty and mixtures.",
    "model": "Starting a new activity, a character says, \"I might be curious and nervous at the same time.\"",
    "practice": "Compare two feeling words for a fictional situation. Explain why either might fit.",
    "reflect": "What context would distinguish the words? Could neither fit?",
    "transfer": "Use a word, picture, or \"not sure\" to begin a future check-in.",
    "boundary": "Faces, body language, and ratings do not reveal another person's feelings with certainty."
  },
  "ethicalReasoning": {
    "purpose": "Explain a decision through reasons, stakeholder perspectives, and tradeoffs.",
    "model": "A club compares equal funding shares with extra support for members facing access barriers.",
    "practice": "Compare two approaches to a fictional dilemma and explain whose needs each prioritizes.",
    "reflect": "What does your preferred approach overlook? What fact could change your position?",
    "transfer": "Practice giving a reason and acknowledging uncertainty in a discussion.",
    "boundary": "An argument or quiz score is not a measure of moral worth. Reasonable disagreement may remain."
  },
  "execfunction": {
    "purpose": "Match a task barrier with a practical external support.",
    "model": "A partner helps a character turn \"work on the assignment\" into \"open the instructions and mark one question.\"",
    "practice": "Identify whether starting, remembering, sequencing, or estimating time is the immediate barrier in a fictional task.",
    "reflect": "Does the support reduce that barrier or simply ask for more effort?",
    "transfer": "Try a cue, checklist, model, or support request and review its fit.",
    "boundary": "Task difficulty is not laziness. Strategies do not replace needed accommodations or support."
  },
  "friendship": {
    "purpose": "Practice invitations, reciprocity, and boundaries without requiring closeness.",
    "model": "A character invites someone to a game and says, \"Okay, you're welcome another time,\" when they decline.",
    "practice": "Rehearse an invitation and responses to yes, no, and not now using a fictional pair.",
    "reflect": "Does each person have a real choice? What shows interest without pressure?",
    "transfer": "Choose a respectful way to check availability before an invitation.",
    "boundary": "Friendship is not earned by compliance. Ending contact or seeking support can be appropriate when boundaries are ignored."
  },
  "genogram": {
    "purpose": "Use a family map to organize chosen information and questions.",
    "model": "A fictional map leaves an unknown relationship unfilled instead of guessing or forcing a standard family shape.",
    "practice": "Map a small fictional family or use roles. Mark what is known, unknown, or intentionally private.",
    "reflect": "What does the map show, and what would be unfair to infer?",
    "transfer": "Formulate a question or support need, only if sharing feels appropriate.",
    "boundary": "Family structure does not establish causes, diagnoses, or future behavior. You may skip family history entirely."
  },
  "goals": {
    "purpose": "Connect a meaningful goal to a manageable action and useful supports.",
    "model": "A learner replaces \"get better at reading\" with \"try a short section with audio and notice what helps.\"",
    "practice": "For a fictional goal, name a first step, a support, and a way to notice what happened.",
    "reflect": "Would you keep, change, shrink, or pause the step?",
    "transfer": "Choose when to revisit the plan and what help to request.",
    "boundary": "Checked steps, ratings, and XP are activity records, not measures of learning or worth."
  },
  "griefLoss": {
    "purpose": "Explore ways people can make room for loss and receive support.",
    "model": "A fictional character sometimes wants to remember a lost pet and sometimes wants an ordinary activity. Both preferences can be acknowledged.",
    "practice": "Read one reflection or support option and choose whether to explore, use fiction, or pass.",
    "reflect": "Does it allow different feelings and timing?",
    "transfer": "Identify a comforting routine or someone who can listen without requiring a particular response.",
    "boundary": "There is no required sequence or deadline for grief. No personal loss story is needed here."
  },
  "growthmindset": {
    "purpose": "Connect learning with strategies, feedback, access, and realistic next steps.",
    "model": "A character says, \"This explanation did not work for me. I can ask for a different example and try one part.\"",
    "practice": "Replace a fictional all-or-nothing statement with a specific difficulty and possible change in approach.",
    "reflect": "What support is needed beyond effort? Would changing the task or taking a break help?",
    "transfer": "Choose a feedback question that helps decide what to try next.",
    "boundary": "Growth does not mean unlimited improvement through effort alone. Barriers and support needs are real."
  },
  "healthyRelationships": {
    "purpose": "Identify consent, respect, and access to support in relationship situations.",
    "model": "A character declines to share a private message. A respectful response accepts the boundary without punishment.",
    "practice": "Compare a response that respects a fictional boundary with one that adds pressure.",
    "reflect": "Can the person change their mind freely? Who could help if the boundary is ignored?",
    "transfer": "Rehearse a support-seeking question or locate help information.",
    "boundary": "A checklist cannot establish safety. Coercion or danger should not become a shared negotiation task."
  },
  "howlTracker": {
    "purpose": "Connect a work-and-learning self-rating to evidence and conditions.",
    "model": "A learner says, \"I contributed more when I had questions ahead of time.\" The support matters alongside the rating.",
    "practice": "Describe an example of a work-and-learning habit and a condition that helped or hindered it.",
    "reflect": "Would a different setting change the rating? What does the number leave out?",
    "transfer": "Choose a support or small practice to discuss at a future check-in.",
    "boundary": "Ratings are contextual self-reports, not fixed traits or measures of obedience."
  },
  "identitySupport": {
    "purpose": "Explore language and support while keeping identity and disclosure self-directed.",
    "model": "A character is unsure which label fits and learns more without deciding or telling anyone today.",
    "practice": "Explore a term or support option. Note a question, using a fictional example if preferred.",
    "reflect": "Does the information allow uncertainty and self-description?",
    "transfer": "Identify a trusted resource or a boundary about what stays private.",
    "boundary": "No label, coming-out step, or disclosure is required. Others cannot determine your identity from an activity."
  },
  "journal": {
    "purpose": "Notice context, supports, and possible next steps through reflection.",
    "model": "A learner writes, \"The room was loud. A quieter seat helped me start. Next time I can ask before the task.\"",
    "practice": "Choose a prompt or fictional event. Record only useful detail, or respond away from the form.",
    "reflect": "What helped, what remains uncertain, and what needs adapting?",
    "transfer": "Revisit a note in a similar situation and keep or revise the plan.",
    "boundary": "A mood trend is not a complete account of wellbeing. An activity note differs from a saved or shared project copy."
  },
  "landPlace": {
    "purpose": "Connect learning about place with accountable, locally informed care.",
    "model": "Before acting, a group learns who is responsible for a local space and what its stewards request.",
    "practice": "Choose a question about history, ecology, or the present and identify whose knowledge could inform it.",
    "reflect": "Whose voice is missing? Would the action help or mainly signal good intentions?",
    "transfer": "Find a locally led source or organization and learn what support it asks for.",
    "boundary": "No community speaks for all Indigenous peoples. A land acknowledgment does not complete a responsibility."
  },
  "maps": {
    "purpose": "Explore a person's aspirations, strengths, needs, and first steps with their direction.",
    "model": "A fictional learner discusses a hope and support need while passing on a prompt about difficult experiences.",
    "practice": "Start with one chosen prompt. Connect an aspiration to a needed support or resource.",
    "reflect": "Whose priorities drive the plan? Can the person revise or decline it?",
    "transfer": "Choose an agreed question or small action for a planning conversation.",
    "boundary": "A worksheet is not a facilitated planning process. Personal history or feared futures need not be disclosed."
  },
  "mindfulness": {
    "purpose": "Practice choosing and returning attention in a comfortable way.",
    "model": "A character notices a sound, becomes distracted, and returns to looking at an object without calling distraction failure.",
    "practice": "Read a practice and choose a comfortable focus, an observation-only version, or a pass.",
    "reflect": "What was noticing attention shifts like? Did the focus fit?",
    "transfer": "Choose a brief attention practice or another support for a future pause.",
    "boundary": "Eyes may stay open and movement is allowed. Stop uncomfortable exercise; stillness or calm is not proof of success."
  },
  "motivationalInterviewing": {
    "purpose": "Practice listening that supports a person's own reasons and choices.",
    "model": "A listener says, \"You want more time with friends, and changing the routine feels difficult,\" then checks their understanding.",
    "practice": "For a fictional change, write an open question and a reflection that does not push a preferred answer.",
    "reflect": "Is there room for mixed feelings and deciding not to change?",
    "transfer": "Use a permission question before offering ideas in a conversation.",
    "boundary": "These skills do not make someone a counselor and should not be used to steer others covertly."
  },
  "onePageProfile": {
    "purpose": "Describe what matters to a person and what useful support looks like.",
    "model": "A profile says, \"Give me written steps and time for a question,\" instead of \"needs to focus more.\"",
    "practice": "For a fictional person, write a strength, a priority, and a concrete support instruction.",
    "reflect": "Could someone act on the wording? Has the person approved sharing it?",
    "transfer": "Review the profile with its owner before a transition or handoff.",
    "boundary": "The person chooses content and audience. A profile should not become a fixed label or replace asking them."
  },
  "orientations": {
    "purpose": "Compare philosophical responses while recognizing contexts and limits.",
    "model": "Two perspectives on a busy life emphasize personal choices and responsibilities to others. A learner examines what each highlights.",
    "practice": "Compare two presented responses to one question. Restate each fairly before evaluating it.",
    "reflect": "What does each illuminate or leave out? What would a fuller source add?",
    "transfer": "Use one question from the comparison to examine a future choice.",
    "boundary": "Brief summaries cannot represent whole traditions. Indigenous perspectives need grounding in named communities and sources."
  },
  "path": {
    "purpose": "Connect a hoped-for direction with supports and a near-term action.",
    "model": "A character imagines joining a training program, then works backward to access, transport, and a first visit.",
    "practice": "For a fictional future direction, name a support, an unknown, and a near-term action.",
    "reflect": "Does the action depend on someone else's agreement or resources?",
    "transfer": "Decide who to consult and when to revise the plan.",
    "boundary": "A future map is an invitation to plan, not a prediction or promise. Priorities can change."
  },
  "peersupport": {
    "purpose": "Offer attentive listening and connect someone with further help when needed.",
    "model": "A peer asks, \"Would you like me to listen or help find someone to talk to?\" without promising secrecy.",
    "practice": "Practice an open question, a reflection, and a support-seeking phrase using a fictional situation.",
    "reflect": "Did the response check understanding before offering advice? Where are the peer's limits?",
    "transfer": "Identify an adult or support route a peer could help someone reach.",
    "boundary": "Peers are not responsible for counseling or keeping someone safe alone. Immediate concerns take priority over practice."
  },
  "perma": {
    "purpose": "Explore areas of experience without reducing wellbeing to a score.",
    "model": "A character reports connection in a club and difficulty resting. Both can coexist without becoming a judgment about their life.",
    "practice": "Choose a domain. Give a fictional example of a support and a barrier within it.",
    "reflect": "What does a rating capture, and what context would you add?",
    "transfer": "Choose an accessible opportunity or support to explore in that domain.",
    "boundary": "This adapted self-check is not a clinical measure or a requirement to feel positive in every domain."
  },
  "perspective": {
    "purpose": "Separate observation from interpretation and ask about missing context.",
    "model": "A classmate has not replied. A character considers being busy, missing the message, or needing space as possible explanations.",
    "practice": "Name an observable fact, two plausible interpretations, and a respectful question about a fictional scene.",
    "reflect": "How could you check an interpretation without demanding private information?",
    "transfer": "Use \"I noticed... I wondered...\" for an appropriate clarification.",
    "boundary": "Perspective-taking is not mind-reading. Understanding a viewpoint does not require agreeing with harmful behavior."
  },
  "practiceJourneys": {
    "purpose": "Trace how communication choices affect an unfolding group project.",
    "model": "A fictional team clarifies roles, then revisits them when a member's availability changes.",
    "practice": "Try one encounter and explain a choice. Notice what the next encounter adds.",
    "reflect": "What information did you have then? What might you revise now?",
    "transfer": "Name one group-project question to use before a real task begins.",
    "boundary": "Pilot outcomes and AI narration are simulated consequences, not predictions of people or scores of social ability."
  },
  "quietQuestions": {
    "purpose": "Explore an open question without rushing to a final answer.",
    "model": "A character asks, \"When can I ask for help?\" Their answer changes after a different classroom experience.",
    "practice": "Choose a question and notice an example, counterexample, or further question. A brief thought or a pass is enough.",
    "reflect": "Did context change your thinking? Is leaving the question open useful?",
    "transfer": "Return at a time you choose and notice what differs.",
    "boundary": "No insight, belief, daily streak, or week-long commitment is required for your own inquiry."
  },
  "restorativeCircle": {
    "purpose": "Plan a voluntary conversation about participation, needs, and repair.",
    "model": "A facilitator explains the purpose, models passing, and asks how participants want to contribute.",
    "practice": "Plan a fictional community-building circle with an invitation, neutral prompt, pass option, and closing check.",
    "reflect": "Who has power? What makes participation meaningfully voluntary?",
    "transfer": "Identify a facilitation support or access adjustment before using a circle.",
    "boundary": "A circle does not replace safeguarding. No one must forgive, disclose harm, or meet someone who harmed them."
  },
  "safety": {
    "purpose": "Practice recognizing a boundary and asking for help.",
    "model": "A character says, \"I do not want that photo shared,\" then asks a trusted adult for help when ignored.",
    "practice": "For a fictional scenario, identify a boundary phrase and a support person or route.",
    "reflect": "What if the first person does not help?",
    "transfer": "Rehearse another help request using words, pointing, writing, signing, or AAC.",
    "boundary": "A child is not responsible for preventing another person's harmful actions. Help-seeking does not require perfect words."
  },
  "selfAdvocacy": {
    "purpose": "Prepare a school-support question while deciding what to disclose.",
    "model": "A learner asks, \"These instructions are hard to access. Who can help arrange another format?\" and chooses which details to include.",
    "practice": "Name a fictional school-task barrier, requested change, and person to consult.",
    "reflect": "What information is necessary, and what can stay private?",
    "transfer": "Prepare a meeting question and a follow-up if the answer is unclear.",
    "boundary": "This is educational, not individualized legal advice. Procedures and supports need checking in the person's setting."
  },
  "sensoryRegulation": {
    "purpose": "Connect sensory preferences or barriers to changes in an activity or setting.",
    "model": "A character finds a buzzing light distracting and asks about another workspace rather than trying to endure it.",
    "practice": "Identify a sensory feature in a fictional environment and an adjustable support.",
    "reflect": "Would it improve access? What would you ask rather than assume about someone else's needs?",
    "transfer": "Plan a low-pressure support request or comparison.",
    "boundary": "A sensory profile is not a diagnosis. Preferences can change; no one should endure discomfort for practice."
  },
  "sfbt": {
    "purpose": "Notice a manageable preferred difference and conditions that already help.",
    "model": "A character cannot imagine everything solved but describes one easier morning with written steps ready.",
    "practice": "Describe a small observable difference and a fictional time when part of it was possible.",
    "reflect": "What support mattered? Does a scale number need a concrete explanation?",
    "transfer": "Choose a small next step or a question for someone who can help.",
    "boundary": "Future-focused questions do not mean problems are imaginary or that structural barriers yield to optimism."
  },
  "sleep": {
    "purpose": "Notice rest patterns, barriers, and supports without judging a person by a diary.",
    "model": "A shared room and family responsibilities affect a character's evening. They separate possible changes from needs for help.",
    "practice": "Use a fictional day or chosen entry. Separate an observation from a guess about its cause.",
    "reflect": "Which conditions are within the person's control, and which require support?",
    "transfer": "Plan a question or feasible adjustment to review later.",
    "boundary": "A diary does not diagnose a condition. Use the tool's age-aware guidance and support information beyond planning."
  },
  "social": {
    "purpose": "Practice communication that allows different ways to listen and respond.",
    "model": "A character says, \"I am listening even when I look away. Could you give me a moment to answer?\"",
    "practice": "Rehearse a greeting, clarification, or turn-taking phrase in a fictional exchange using a suitable response mode.",
    "reflect": "Does the exchange allow processing time and communication differences?",
    "transfer": "Choose a way to signal interest or ask for clarification without forcing eye contact.",
    "boundary": "There is no single correct body language, voice, or social style. Mutual understanding matters more than performing a norm."
  },
  "sociallab": {
    "purpose": "Compare social responses and explain why they might fit.",
    "model": "A fictional classmate asks to join a project. One reply welcomes them and asks what role or support would help.",
    "practice": "Compare two replies to a scenario, including a boundary or clarification request.",
    "reflect": "What assumptions does each make? Could another response be equally reasonable?",
    "transfer": "Rehearse an adaptable phrase for a similar low-stakes situation.",
    "boundary": "AI roleplay and answer keys cannot establish what a real person thinks or prescribe one correct social identity."
  },
  "somaticReset": {
    "purpose": "Choose whether a body-awareness or attention practice fits this moment.",
    "model": "A character decides movement does not fit today and chooses stillness or observing the instructions.",
    "practice": "Read an option before choosing to try, adapt, or skip. Keep the stop control available.",
    "reflect": "Was it comfortable, unchanged, or unhelpful? What would you change?",
    "transfer": "Keep a comfortable option and an alternative for a future pause.",
    "boundary": "Sensations and before/after entries are not diagnoses. Stop if uncomfortable; bodily change is not required."
  },
  "sourcesOfStrength": {
    "purpose": "Identify available supports and gaps others can help address.",
    "model": "A character names a mentor but is unsure how to access a service. The gap becomes a question, not a failing.",
    "practice": "Explore a support area using fictional people or roles. Describe available help and uncertainty.",
    "reflect": "Is support accessible when needed? Who could address a gap?",
    "transfer": "Choose a question about reaching a person, activity, or service.",
    "boundary": "This map is not delivery of the evaluated program and does not assess risk or replace urgent support."
  },
  "strengths": {
    "purpose": "Connect a strength word to an example, context, and support.",
    "model": "A character explains ideas clearly when they have preparation time and a visual example.",
    "practice": "Describe a fictional action showing a strength and a condition that helps it appear.",
    "reflect": "Could the strength look different elsewhere? What would help it develop?",
    "transfer": "Name a small opportunity to use the strength with suitable support.",
    "boundary": "A strength label is not a fixed identity or ranking. Needing help does not cancel a strength."
  },
  "stressBucket": {
    "purpose": "Distinguish demands, supports, and changes needed in the environment.",
    "model": "A learner has several deadlines and little quiet space. They consider a break and asking about a deadline adjustment.",
    "practice": "List one fictional demand, one support, and one change requiring another person's help.",
    "reflect": "Which demands cannot be removed by an individual coping strategy?",
    "transfer": "Choose a support request or adjustment to revisit later.",
    "boundary": "The bucket is a metaphor, not a capacity measurement. Overload is not evidence of failure to cope."
  },
  "substancePsychoed": {
    "purpose": "Build information literacy and identify support routes for substance-related questions.",
    "model": "A character hears a confident claim and asks what source supports it and who could answer safely.",
    "practice": "Choose an educational topic without sharing personal use. Identify a question and a qualified source or support route.",
    "reflect": "What needs checking, and when is professional help more appropriate than peer advice?",
    "transfer": "Keep a question for a trusted adult or qualified service.",
    "boundary": "This is not screening or personalized medical advice. Urgent concerns need immediate help rather than a learning exercise."
  },
  "teamwork": {
    "purpose": "Plan roles, communication, and access for different ways of contributing.",
    "model": "A team asks about strengths, availability, and needed supports before dividing a project.",
    "practice": "For a fictional task, agree responsibilities and a way to ask for help or change roles.",
    "reflect": "Is work distributed fairly, including less visible work? Who might be excluded?",
    "transfer": "Choose a check-in question and a time to revisit responsibilities.",
    "boundary": "Roles are flexible, not personality types. Equal participation does not require identical contributions."
  },
  "thoughtRecord": {
    "purpose": "Distinguish a situation, an interpretation, and what evidence supports.",
    "model": "A character thinks, \"One unanswered question means I am bad at this.\" They notice one difficulty does not establish overall ability.",
    "practice": "Separate fact from thought in a low-stakes fictional event, then consider a more precise interpretation.",
    "reflect": "Does the alternative fit evidence without denying a real barrier or harm?",
    "transfer": "Choose a question such as \"What else do I know?\" for later reflection.",
    "boundary": "The aim is accuracy, not forced positive thinking. This exercise does not replace support or therapy."
  },
  "tipp": {
    "purpose": "Read about options and safety notes before deciding whether a practice fits.",
    "model": "A character reads instructions and chooses to ask for support rather than try an unfamiliar body-based technique.",
    "practice": "Locate the tool's safety information and stop options. Observing or choosing another support is a valid first step.",
    "reflect": "What would you need to know about fit before choosing an option?",
    "transfer": "Identify an alternative support and someone to ask if unsure.",
    "boundary": "Follow the activity's specific precautions. This guide is not medical clearance; do not delay urgent help to finish it."
  },
  "transitions": {
    "purpose": "Separate what changes, what stays available, and what needs clarification.",
    "model": "A character joins a new class. The room changes, but written directions and a known contact can still help.",
    "practice": "Name one fictional change, one continuing support, and one question.",
    "reflect": "Which uncertainty can be clarified now? What needs a backup plan?",
    "transfer": "Choose a first-day support or a question to ask beforehand.",
    "boundary": "People respond differently to change. Readiness or positivity is not required to make a useful plan."
  },
  "traumaPsychoed": {
    "purpose": "Learn support principles without identifying or disclosing personal trauma.",
    "model": "A fictional classroom offers predictable instructions, choices, and a pause without requiring an explanation.",
    "practice": "Explore a principle in the material and a classroom practice that could express it.",
    "reflect": "Would the practice increase choice and predictability? How would you check its fit?",
    "transfer": "Identify an environmental or communication change to discuss with an educator.",
    "boundary": "This is psychoeducation, not screening or trauma processing. Reactions cannot establish someone's history or diagnosis."
  },
  "upstander": {
    "purpose": "Compare safe support options when someone is targeted.",
    "model": "A witness gets a trusted adult and checks in privately with the targeted person instead of escalating a confrontation.",
    "practice": "Identify a support action, a help route, and a reason direct intervention could be unsafe in a fictional scene.",
    "reflect": "Does it center the targeted person's wishes and safety?",
    "transfer": "Rehearse asking for help and offering support without demanding a response.",
    "boundary": "No learner must confront someone or take risks. Adults and institutions share responsibility for responding."
  },
  "valuesCommittedAction": {
    "purpose": "Distinguish an ongoing value from a goal and choose a fitting action.",
    "model": "A character values inclusion and asks whether a meeting format works for everyone, rather than pursuing a perfect inclusion score.",
    "practice": "Compare two small actions expressing a fictional value.",
    "reflect": "Which fits the setting and resources? Are values in tension?",
    "transfer": "Choose a manageable action and a way to reflect on its effects.",
    "boundary": "Values are self-chosen directions, not a ranked list of what people should care about."
  },
  "viaStrengths": {
    "purpose": "Use strength terms as prompts rather than fixed test results.",
    "model": "A character values curiosity and recalls asking a useful question, while noticing time pressure makes questions harder.",
    "practice": "Choose a strength, an example, and a situation where another strength could balance it.",
    "reflect": "What does the example support, and what is too much to infer from a ranking?",
    "transfer": "Choose an opportunity to use or develop the strength with support.",
    "boundary": "This adapted self-sort is not the authoritative VIA survey or a validated assessment of character."
  },
  "voicedetective": {
    "purpose": "Notice vocal cues while keeping interpretations tentative.",
    "model": "A short phrase can sound different with context, fatigue, accent, or recording conditions. A listener considers more than one meaning.",
    "practice": "Compare a sample's words and audible features. Offer a possible interpretation and a question to check it.",
    "reflect": "What did you hear, and what did you infer? What is missing?",
    "transfer": "Use clarification rather than treating tone as proof in real conversations.",
    "boundary": "Voice alone cannot establish emotion, honesty, or intent. Learners can explore context and wording without completing an audio task."
  },
  "wheelOfLife": {
    "purpose": "Explore life areas and choose which deserve attention on your terms.",
    "model": "A character values creative time but wants more accessible social opportunities. Uneven ratings suggest questions, not failure.",
    "practice": "Explain a fictional rating for one chosen domain.",
    "reflect": "What does the chart omit? Does the person want this domain to change?",
    "transfer": "Choose a question or support instead of maximizing every score.",
    "boundary": "The wheel is a reflection aid, not a validated wellbeing test. A balanced chart is not a required goal."
  },
  "windowOfTolerance": {
    "purpose": "Use a metaphor to explore activation and support without labeling a person.",
    "model": "A fictional learner feels overloaded in one setting and better able to participate when expectations and noise change.",
    "practice": "Identify a possible sign and environmental support in one part of the model using fictional details.",
    "reflect": "Does the model fit, or are important experiences missing?",
    "transfer": "Choose a support to discuss or another way to describe the experience.",
    "boundary": "The zones are a metaphor, not a diagnosis or a way to read another person's internal state."
  },
  "zones": {
    "purpose": "Use zone words or colors to describe possible feelings and support needs.",
    "model": "A character feels tired and worried together. They choose a useful description and ask for a manageable first step.",
    "practice": "Compare two zone descriptions for a fictional situation, or choose unsure. Name a possible support.",
    "reflect": "Does the color help, or would a word, picture, or another description work better?",
    "transfer": "Practice a support request tied to the situation rather than a demand to change color.",
    "boundary": "No zone makes someone good or bad. Reaching green is not a condition for inclusion or support."
  }
};
    // END SEL TOOL LEARNING GUIDES

    var SEL_PATHWAYS = [
      { id: 'morning_check', name: 'Morning Check-In', icon: '\uD83C\uDF05', desc: 'Start the day with a mood check, breathing, and goal setting', tools: ['zones', 'mindfulness', 'goals', 'journal'], casel: 'self-awareness' },
      { id: 'calm_down', name: 'Calm Down Corner', icon: '\uD83E\uDDD8', desc: 'Regulation strategies for when emotions run high', tools: ['zones', 'coping', 'mindfulness', 'somaticReset'], casel: 'self-management' },
      { id: 'conflict_unit', name: 'Conflict Resolution Unit', icon: '\u2696\uFE0F', desc: 'Practice resolving disagreements and building repair skills', tools: ['conflict', 'conflicttheater', 'perspective', 'social', 'restorativeCircle'], casel: 'relationship-skills' },
      { id: 'empathy_week', name: 'Empathy & Perspective Week', icon: '\uD83D\uDC53', desc: 'Build empathy through perspective-taking and cultural awareness', tools: ['perspective', 'emotions', 'community', 'cultureExplorer'], casel: 'social-awareness' },
      { id: 'decision_making', name: 'Decision-Making Deep Dive', icon: '\uD83E\uDD14', desc: 'Practice ethical reasoning and responsible choices', tools: ['decisions', 'ethicalReasoning', 'safety'], casel: 'responsible-decision-making' },
      { id: 'self_discovery', name: 'Self-Discovery Journey', icon: '\u2728', desc: 'Explore who you are — strengths, emotions, and growth mindset', tools: ['strengths', 'emotions', 'growthmindset', 'compassion', 'advocacy'], casel: 'self-awareness' },
      { id: 'friendship', name: 'Friendship & Social Skills', icon: '\uD83E\uDD1D', desc: 'Build healthy friendships and communication skills', tools: ['social', 'friendship', 'teamwork', 'peersupport'], casel: 'relationship-skills' },
      { id: 'transitions', name: 'Navigating Change', icon: '\uD83C\uDF31', desc: 'Support students through life transitions and new experiences', tools: ['transitions', 'coping', 'journal', 'goals'], casel: 'self-management' },
    ];

    // SAFE practice cycle: purpose, model, active rehearsal, reflection and transfer.
    // These are invitations, never an assessment of a learner's emotional state.
    var SEL_PATHWAY_PRACTICE = {
      morning_check: { goal: 'Notice what you need and choose one manageable next step.', model: 'I feel restless. I can try a stretch, then choose the first part of my task.', practice: 'Name a feeling, point to a choice, or quietly notice. Try one support and choose a small goal.', reflect: 'What did you notice? What would you keep or change?', transfer: 'When the next lesson starts, I can try ____. If I need help, I can ask ____.' },
      calm_down: { goal: 'Explore a support that fits your body and this moment.', model: 'Breathing practice does not feel helpful today. I can try looking around the room or ask for company.', practice: 'Choose just one comfortable strategy. Sitting, watching, or taking a break are valid options.', reflect: 'Did it help, feel the same, or feel uncomfortable? You can stop or choose another way.', transfer: 'When I notice ____, I can try ____ or ask ____ for support.' },
      conflict_unit: { goal: 'Consider perspectives and rehearse a respectful response to an everyday disagreement.', model: 'We both want the same material. I can ask what you need, explain my need, and suggest taking turns.', practice: 'Use a made-up, low-stakes disagreement. Rehearse one listening question and one possible next step.', reflect: 'Whose needs did the response address? What might need changing?', transfer: 'In a safe disagreement, I can ____. For threats, bullying, or coercion, I can ask a trusted adult for help.' },
      empathy_week: { goal: 'Explore another perspective without assuming you know how someone feels.', model: 'They are quiet. They might be tired or thinking; I can ask instead of deciding for them.', practice: 'Use a fictional example. Name two possible perspectives and a respectful question you could ask.', reflect: 'What do you know, and what are you guessing? How could you check?', transfer: 'Before making an assumption this week, I can ask ____.' },
      decision_making: { goal: 'Compare choices by their effects on yourself and others.', model: 'Before posting a group photo, I can ask permission and consider who might see it.', practice: 'Choose a made-up decision. Compare two options, possible effects, and someone who could help.', reflect: 'What information is missing? Is there a safer or fairer option?', transfer: 'Before I decide about ____, I can pause to check ____.' },
      self_discovery: { goal: 'Recognize a strength and choose a way to use it with support.', model: 'I ask useful questions. I can use that strength when a task is unclear and ask for an example.', practice: 'Choose a strength that fits you, or a fictional character. Give one example of it in action.', reflect: 'What helped that strength show up? What support would make the next step possible?', transfer: 'I can use ____ when ____. A person or resource that could help is ____.' },
      friendship: { goal: 'Practice communication that respects your needs and other people\'s boundaries.', model: 'I can invite someone to join us and accept their choice if they say no.', practice: 'Rehearse an invitation, a listening question, or a respectful boundary. Speaking, writing, or AAC all count.', reflect: 'Did each person have a real choice? What could make the interaction more welcoming?', transfer: 'In a safe interaction this week, I can try ____ and notice ____.' },
      transitions: { goal: 'Identify what is changing, what can stay steady, and one source of support.', model: 'A new class feels uncertain. I can find the room beforehand and ask who can help.', practice: 'Choose a real or fictional change. Name one uncertainty, one steady support, and one small next step.', reflect: 'Which part is within your control? What help or accommodation would be useful?', transfer: 'Before the change, I can ____. If the plan needs to change, I can ____.' }
    };

    // Authored examples, not age norms or a developmental assessment.
    var SEL_PATHWAY_EXAMPLES = {
  "morning_check": [
    "A character is starting a busy school day. Model: \"I can point to a feeling and choose one thing to start.\" Try choosing a picture, a word, or a small first action.",
    "A student arrives after a noisy bus ride. Model: \"I need a quieter start; I can ask for a minute and choose the first task.\" Rehearse an ask and an alternative if quiet space is unavailable.",
    "A student is balancing coursework and an after-school responsibility. Model: \"My energy is limited; I can choose one priority and ask about flexibility.\" Compare two realistic supports and their tradeoffs."
  ],
  "calm_down": [
    "A character finds the room too noisy. Model: \"I can look at something still or ask for a quieter spot.\" Try or point to one comfortable option; a grown-up can model it first.",
    "A student feels overloaded before group work. Model: \"Breathing does not fit today; I can try looking around or ask for space.\" Compare two options without requiring a calmer feeling.",
    "A student has little recovery time between commitments. Model: \"I can notice my limits and adjust the setting or ask for support.\" Plan an option that fits the setting and a backup if it does not help."
  ],
  "conflict_unit": [
    "Two fictional characters want the same marker. Model: \"Can we take turns, or find another marker?\" Rehearse one request and listen to a possible answer.",
    "A fictional project group disagrees about who does which task. Model: \"What does each person need to contribute?\" Compare two fair arrangements and rehearse a listening question.",
    "A fictional team disagrees about credit for shared work. Model: \"Let us describe contributions and agree on fair credit.\" Consider roles and power, then rehearse a response and when to involve support."
  ],
  "empathy_week": [
    "A character does not join a game. Model: \"Maybe they want to watch. I can ask.\" Think of two possibilities and practice a question instead of guessing.",
    "A classmate gives a short reply in a fictional chat. Model: \"I do not know their reason yet.\" Separate an observation from an assumption and suggest a respectful question.",
    "A fictional team interprets a missed deadline differently. Model: \"We may have different constraints or expectations.\" Compare perspectives, identify missing context, and plan how to check it without demanding private information."
  ],
  "decision_making": [
    "A character finds a lost pencil case. Model: \"I can give it to a trusted grown-up.\" Compare two choices and who each might affect.",
    "A fictional group wants to share a photo. Model: \"Let us ask everyone pictured before posting.\" Compare consent, audience, and what could happen next.",
    "A fictional club must choose how to use limited funds. Model: \"Who benefits, who is left out, and what do we still need to know?\" Compare two options, tradeoffs, and a way to revisit the decision."
  ],
  "self_discovery": [
    "A character asks useful questions while building a tower. Model: \"Asking helped us learn.\" Point to or draw one strength in action and a person who could help next.",
    "A fictional student notices they explain ideas well to a partner. Model: \"That strength shows up when I have preparation time.\" Give an example and name a support that helps it appear.",
    "A fictional student considers a new role. Model: \"My strengths depend on context, and I can keep learning.\" Connect a strength to evidence from an experience, a growth area, and a realistic support."
  ],
  "friendship": [
    "A character invites someone to play. Model: \"Would you like to join? It is okay to say no.\" Rehearse an invitation and a kind response to either answer.",
    "A fictional friend wants an immediate reply during homework. Model: \"I care about our friendship, and I will reply later.\" Practice a boundary that leaves both people a real choice.",
    "A fictional friendship group has different expectations about time and privacy. Model: \"Let us name what we can offer and what we want kept private.\" Rehearse a boundary and consider consent and reciprocity."
  ],
  "transitions": [
    "A character is moving to a new classroom. Model: \"I can find the door and ask who will help.\" Draw or point to one thing that changes and one support that stays.",
    "A fictional student is joining an unfamiliar club. Model: \"I can ask what to expect and plan a first visit.\" Name one uncertainty, one available support, and a backup plan.",
    "A fictional student is preparing for a new school, job, or training program. Model: \"I can separate what I control from what requires support.\" Plan a first step, an accommodation or question, and when to review the plan."
  ]
};

    var SEL_TEACHER_TOOL_META = {
      zones: { time: '5-8 min', format: 'Solo or group', cue: 'Useful first check-in before any sharing.' },
      emotions: { time: '5-8 min', format: 'Solo or pair', cue: 'Good vocabulary warm-up.' },
      coping: { time: '3-10 min', format: 'Solo or group', cue: 'Best for a regulation reset.' },
      mindfulness: { time: '2-10 min', format: 'Whole class', cue: 'Low-writing regulation option.' },
      somaticReset: { time: '3-8 min', format: 'Solo or whole class', cue: 'The compact visual picker keeps every guide available without a dense button grid. The Breath Orbit pairs solid and dotted arcs with a bolder active phase, a matching solid-or-dotted center ring, and direct IN and OUT labels; its center switches from a dot to pause bars when paused, and its outlined diamond or ring identifies the next phase handoff, while its round-or-diamond clockwise marker, handoff diamond, return ring, short inhale bars, and hollow exhale dots keep phase and optional count legible without color. Let students sample one breath of motion before the timer, or choose Still. Offer full, phase-only, or hidden guidance words. Quiet View makes the enlarged visual a direct start/pause control. The Flowing Wave uses IN · RISE with a solid line and round marker, OUT · SETTLE with a dotted line and diamond marker, and pause bars for a paused session. The Petal Bloom uses IN · OPEN with solid petal outlines and a round center, OUT · SOFTEN with dotted outlines and a diamond center, and center pause bars for a paused session. The Grounding Horizon uses IN · RISE with a solid sun outline and circle center, OUT · SETTLE with a dotted sun outline and diamond center, and sun pause bars when paused. The Breath Path uses a round IN target, diamond OUT target, active-origin trail, and outlined next destination so direction does not depend on color. Offer screen-reader phase cues, plus hidden-countdown, hidden-guidance, still-motion, no-visual, natural-breathing, and no-number choices; never require ratings or explanations of body sensations.' },
      journal: { time: '5-12 min', format: 'Solo', cue: 'Private reflection. Sharing should be optional.' },
      goals: { time: '5-10 min', format: 'Solo or advisory', cue: 'Good closing step after reflection.' },
      conflict: { time: '8-12 min', format: 'Pair or small group', cue: 'Preview norms before role-play.' },
      restorativeCircle: { time: '15-30 min', format: 'Circle', cue: 'Use with established circle norms.' },
      peersupport: { time: '8-15 min', format: 'Pair practice', cue: 'Strong for listening-skills rehearsal.' },
      perspective: { time: '6-12 min', format: 'Pair or group', cue: 'Good empathy bridge before discussion.' },
      digitalWellbeing: { time: '8-15 min', format: 'Solo or advisory', cue: 'Useful before phone or AI norms.' },
      sleep: { time: '5-10 min', format: 'Solo', cue: 'Good for health advisory units.' },
      safety: { time: '8-15 min', format: 'Solo', cue: 'Preview first; avoid forced disclosure.', sensitive: true },
      crisiscompanion: { time: '3-10 min', format: 'Solo', cue: 'For urgent support skills, not a class assignment.', sensitive: true },
      griefLoss: { time: '10-20 min', format: 'Solo', cue: 'Preview first; use opt-out alternatives.', sensitive: true },
      identitySupport: { time: '8-15 min', format: 'Solo', cue: 'Use with privacy and opt-out care.', sensitive: true },
      traumaPsychoed: { time: '8-15 min', format: 'Solo or educator-guided', cue: 'Psychoeducation only; offer opt-out and a trusted-adult path.', sensitive: true },
      substancePsychoed: { time: '8-15 min', format: 'Solo or health lesson', cue: 'Preview harm-reduction framing and provide adult/medical supports.', sensitive: true },
      healthyRelationships: { time: '10-20 min', format: 'Solo or health lesson', cue: 'Preview consent and safety language; never require personal disclosure.', sensitive: true },
      bodyStory: { time: '8-15 min', format: 'Solo', cue: 'Body-respect framing; offer opt-out and avoid weight-focused discussion.', sensitive: true },
      genogram: { time: '10-20 min', format: 'Solo', cue: 'Family reflection only; sharing should be optional.', sensitive: true },
      sensoryRegulation: { time: '8-15 min', format: 'Solo or support planning', cue: 'Use identity-affirming language and let students choose what to share.', sensitive: true }
    };

    var SEL_TEACHER_LAUNCH_PLANS = [
      {
        id: 'advisory_checkin',
        name: 'Morning advisory check-in',
        icon: '\uD83C\uDF05',
        time: '10-15 min',
        format: 'Whole class',
        focus: 'Mood, breath, one next step',
        studentView: 'Students privately check their zone, try a regulation option, then choose one need for the day or pass.',
        teacherMove: 'Model the pass option first. Invite one-word or color sharing only after private practice.',
        privacyBoundary: 'No journal text is collected; students decide later whether any checkpoint enters a Share Packet.',
        tools: ['zones', 'mindfulness', 'goals', 'journal'],
        note: 'Begin with a private zone check, then offer breathing or goal-setting. Students may share one word, a color, or pass.',
        quests: [
          { type: 'manualComplete', toolRef: 'first', label: 'Complete a private check-in', params: {} },
          { type: 'freeResponse', toolId: null, label: 'Name one thing you need today', params: { prompt: 'What is one thing that would help you have a steadier day?', selfCheck: true } }
        ]
      },
      {
        id: 'calm_reset',
        name: 'Five-minute calm reset',
        icon: '\uD83E\uDDD8',
        time: '5-8 min',
        format: 'Whole class or calm corner',
        focus: 'Body regulation',
        studentView: 'Students notice their current body state and choose one calm-body practice.',
        teacherMove: 'Keep the routine low-talk and time-boxed. Offer movement, breathing, or quiet alternatives.',
        privacyBoundary: 'Students can save a checkpoint for themselves; no one has to explain why they needed a reset.',
        tools: ['zones', 'coping', 'mindfulness', 'somaticReset'],
        note: 'Keep this low-talk. Students choose one regulation practice and notice what changed.',
        quests: [
          { type: 'manualComplete', toolRef: 'first', label: 'Check your current zone', params: {} },
          { type: 'manualComplete', toolRef: 'last', label: 'Try one calm-body practice', params: {} }
        ]
      },
      {
        id: 'repair_routine',
        name: 'Post-conflict repair routine',
        icon: '\u2696\uFE0F',
        time: '15-25 min',
        format: 'Small group or advisory',
        focus: 'Perspective, repair, next action',
        studentView: 'Students can use a real, hypothetical, or teacher-provided scenario to practice repair language.',
        teacherMove: 'Set repair norms first and avoid public confession. Pause if the situation needs adult mediation.',
        privacyBoundary: 'Students choose what to share; private conflict reflections should not become class evidence.',
        tools: ['conflict', 'perspective', 'restorativeCircle', 'peersupport'],
        note: 'Use after norms are set. Keep focus on repair language, not public confession.',
        quests: [
          { type: 'manualComplete', toolRef: 'first', label: 'Map the conflict or perspective', params: {} },
          { type: 'freeResponse', toolId: null, label: 'Draft a repair statement', params: { prompt: 'Use a fictional, safe disagreement. Rehearse a response that names a need, considers an impact, and offers one next step. Speaking, drawing, signing, or AAC are welcome.', selfCheck: true } }
        ]
      },
      {
        id: 'digital_reset',
        name: 'Digital wellbeing mini-lesson',
        icon: '\uD83D\uDCF1',
        time: '12-20 min',
        format: 'Advisory or health',
        focus: 'Phone, sleep, AI and boundaries',
        studentView: 'Students review habits, choose one boundary to test, and keep the reason private if they want.',
        teacherMove: 'Frame as habit design, not a phone audit. Avoid asking students to disclose screenshots or usage data.',
        privacyBoundary: 'Students can share a boundary goal, but personal sleep, phone, or AI details stay optional.',
        tools: ['digitalWellbeing', 'sleep', 'mindfulness'],
        note: 'Frame as habit design, not a phone audit. Students choose one boundary to try.',
        quests: [
          { type: 'manualComplete', toolRef: 'first', label: 'Choose one digital habit to adjust', params: {} },
          { type: 'freeResponse', toolId: null, label: 'Name one boundary to test', params: { prompt: 'What is one phone, sleep, or AI boundary you want to test this week?', selfCheck: true } }
        ]
      }
    ];

    // ── Grade-Level Complexity Helpers ──
    // Tools call these to adapt vocabulary, scenario depth, and abstraction.
    // gradeLevel comes from the parent app (e.g. "K", "3rd Grade", "6-8", "9-12").
    function gradeBand(gradeLevel) {
      if (!gradeLevel) return 'elementary';
      var g = String(gradeLevel).toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (/pre|kinder|^k/.test(g)) return 'elementary';
      // The leading grade number decides: /^[k012]/ once read 10th, 11th and 12th as elementary.
      var n = parseInt(g, 10);
      if (!isNaN(n)) return n <= 5 ? 'elementary' : n <= 8 ? 'middle' : 'high';
      if (/middle/.test(g)) return 'middle';
      if (/elementary|primary/.test(g)) return 'elementary';
      return 'high'; // high school, college, adult
    }

    // ── For-Educators content (inlined from FOR_EDUCATORS.md) ──
    // Inlined because Gemini Canvas blocks window.fetch() to relative paths;
    // the file at sel_hub/FOR_EDUCATORS.md is the canonical source and this
    // const must be kept in sync when that file is edited. See CHANGE 3.
    var FOR_EDUCATORS_MD = [
      "# For Educators: Using the SEL Hub Responsibly",
      "",
      "A practical guide to what this tool is, how student data flows through it, and what you need to set up before you hand it to a class.",
      "",
      "> **Guide status:** Responsible-use reference, reviewed November 23, 2026. Product behavior, AI-service terms, crisis resources, and district requirements can change; verify the current release and your approved deployment before student use.",
      "",
      "---",
      "",
      "## 1. What this Hub is — and what it isn't",
      "",
      "**What it is:**",
      "- A **formative practice space** for social-emotional skills: noticing emotions, naming them, practicing regulation strategies, reflecting on choices.",
      "- A **conversation starter** between you and a student, or between a student and a caregiver.",
      "- A **low-stakes sandbox** where students can rehearse before situations get hard.",
      "",
      "**What it is not:**",
      "- Not a validated **assessment instrument**. The activities aren't normed, scored against a reference population, or psychometrically reliable.",
      "- Not a **clinical screener** for depression, anxiety, ADHD, trauma, suicidality, or anything else. Nothing a student does here should appear in a referral, an IEP present-levels statement, or a tiered-intervention decision as evidence.",
      "- Not a **counseling substitute**. If a student needs a counselor, they need a counselor.",
      "- Not a **behavior surveillance tool**. There is no teacher dashboard tracking who clicked what.",
      "",
      "If a colleague treats Hub activity as data for a high-stakes decision, gently push back. The tool isn't built for that, and pretending it is harms students.",
      "",
      "---",
      "",
      "## 2. How student data works",
      "",
      "The Hub is designed for local-first use, but **local-first does not mean ephemeral in every runtime**. Canvas, Desktop, exported files, browser storage, and school-hosted live sessions have different persistence and network behavior. Treat each approved deployment as its own data-flow review.",
      "",
      "**Understand the active mode:**",
      "- A solo activity can keep answers and progress in the browser tab, while preferences, safety flags, or recovery data may use browser storage. Closing a tab may discard unsaved activity state, but it is not proof of secure deletion.",
      "- A local solo session does not create an AlloFlow account. Optional AI calls send the current prompt and relevant student text to the configured AI service. A school-hosted live session (not available in Gemini Canvas) saves a progress record to the session database about once a minute; it carries no safety-flag information.",
      "- Educators generally cannot retrieve an unsaved solo activity after the fact. Exported files, AI-service records, browser storage, and school-controlled live-session records are separate artifacts and must follow district policy.",
      "",
      "**The sneakernet save/load pattern:**",
      "- If a student wants to keep their work, they click **Export** (or **Save Progress**). The Hub generates a **JSON file** and downloads it to the student's own device.",
      "- That file lives in their Downloads folder — or wherever they save it — on their personal or school-issued device. The export action itself does not upload the file, but a student can later place it in Drive, email, or another service.",
      "- To resume later, the student opens the Hub fresh and clicks **Import**, then selects the JSON file from their device. The Hub reads it back into memory and they pick up where they left off.",
      "- This is called \"sneakernet\" because the data moves only when a human physically carries it (on a USB stick, a Drive folder they choose, an email attachment, etc.). The default Hub save/load path does not upload it to an AlloFlow-operated database.",
      "",
      "**What gets saved into the JSON:**",
      "- Reflections the student typed.",
      "- Activity progress and choices.",
      "- Any tags or check-ins the student created during the session.",
      "",
      "**What the exported JSON is designed not to add:**",
      "- A separate student-name field, unless the student typed identifying information into a response.",
      "- Unrelated work from other students or activities.",
      "- A new AlloFlow account or cloud profile.",
      "",
      "Inspect an example export from the current release before deployment. Do not infer what an AI provider, browser, network, or school-hosted service logs from what the local export contains.",
      "",
      "**Practical implication for you:**",
      "- If a student says \"I lost my work\" and they did not Export, assume the activity is not recoverable through the normal classroom workflow. Frame this expectation upfront without promising that every technical trace has been erased.",
      "- If a student emails you their JSON, treat it like any other student-generated document under your district's records policies. You are now the custodian of that file.",
      "",
      "---",
      "",
      "## 3. AI features and student safety",
      "",
      "Some Hub activities can use a generative AI helper for things like rephrasing a reflection, suggesting coping strategies, or generating a practice scenario. This piece needs careful setup.",
      "",
      "**The runtime and account context:**",
      "- AlloFlow can run with Gemini Canvas, another configured cloud AI service, or a local model. Opening the Hub in Canvas does not by itself prove which contractual protections, retention settings, or age rules apply.",
      "- Google states that Gemini access and data protections for school accounts depend on the Workspace edition and administrator configuration. Access must be enabled by the institution's administrator, and feature availability can differ by age, service, and license.",
      "- Before student use, ask the Workspace administrator to confirm the exact organizational unit, whether Gemini Apps is a core or additional service for that account, the displayed data-protection status, activity retention, Connected Apps settings, minimum-age rules, and any notice or consent required by district policy.",
      "- **You cannot bypass an account or administrator restriction from inside the Hub.** If the approved AI service is unavailable, use the non-AI activities or a district-approved alternative.",
      "",
      "**What gets sent to the AI model when a student uses an AI feature:**",
      "- The specific prompt the activity generates (e.g., \"rephrase this reflection in a calmer tone: [student text]\").",
      "- The student's free-text input for that prompt.",
      "",
      "**Check the actual prompt and mode:**",
      "- Free text can contain identifying information even when the Hub does not require a name.",
      "- Depending on the activity, the prompt may include scenario context or earlier turns. Inspect the configured activity before describing its data flow to students.",
      "- Do not infer an AI provider's retention or logging behavior from the Hub's local export format.",
      "",
      "**Practical guidance:**",
      "- Tell students explicitly: \"When you use the AI helper, it sees what you type into that box. Don't put your full name, address, phone number, or anyone else's private information in there.\"",
      "- Model this yourself in the first session.",
      "",
      "---",
      "",
      "## 4. Crisis-flag handling",
      "",
      "Before classroom use, trigger the safety flow in the current release, verify the displayed phone/text resources for your country or region, and confirm exactly what the teacher receives in solo and live-session modes. A software flag is not crisis monitoring and must never replace the school's response protocol.",
      "",
      "The Hub has a **safety layer** that watches for language suggesting a student may be in crisis — self-harm, suicidal ideation, abuse disclosures, severe distress.",
      "",
      "**What the student may see:**",
      "- Depending on the activity and safety path, the Hub can show support guidance or a crisis-resource panel encouraging contact with a trusted adult.",
      "- Do not promise that every flagged input pauses an activity or opens the same modal. Test each activity you plan to use, including its non-AI fallback.",
      "- The current US-oriented resource panels include **988** (Suicide & Crisis Lifeline, call or text) and **741741** (Crisis Text Line, text HOME); verify local relevance before classroom use.",
      "",
      "**What you, the teacher, can and cannot do:**",
      "- There is no teacher safety summary, and a flag is not a conversation transcript. This does not mean the text leaves no trace: browser flags can contain excerpts, and activity state, exports, and AI-service records have separate retention behavior.",
      "- **In every mode, including a live web session**: nothing about a flag reaches you, administrators, or the vendor — no alert, no flag count, no list of which students saw the modal. Flags stay on the student's device. The student sees crisis resources in the moment; adult follow-up depends entirely on someone telling you.",
      "- For the record: each flag does write a small entry (category plus a ~100-character excerpt) to the **browser's local storage on the student's device**. Treat those excerpts as sensitive data on a shared device. Closing the tab does not clear browser storage; review the current Data & privacy controls and your deployment retention procedures.",
      "- The in-app consent screen tells students the same story in every mode: the app **cannot notify an adult on its own**, and they should tell a trusted adult directly.",
      "",
      "**What you should do:**",
      "- If a student tells you the modal appeared, treat that as a disclosure and follow your building's standard crisis-response protocol — typically: stay with the student, contact the counselor or designated mental health staff, do not leave them alone, document per your district's reporting requirements.",
      "- Do **not** rely on the Hub to surface at-risk students for you. It sends you no alert in any mode. Your eyes, your relationship with the student, and your colleagues' observations are still the actual safety net.",
      "- Before launching the Hub with a class, confirm you know who to call when a student is in crisis and how fast they can respond.",
      "",
      "---",
      "",
      "## 5. Parent notification",
      "",
      "The Hub's data flow depends on the approved mode: solo activity state may stay local, exports create files, optional AI sends the current prompt to the configured service, and live sessions save progress summaries to the session database (no safety-flag information, and no safety alerts to the teacher). Families deserve a description of the mode students will actually use. Norms vary by district; this is a starting template, not a substitute for approved district language.",
      "",
      "**Sample parent letter (copy and adapt):**",
      "",
      "> Dear families,",
      ">",
      "> This year, our class will occasionally use an online tool called the SEL Hub. It offers short activities to help students notice their feelings, practice coping strategies, and reflect on social situations.",
      ">",
      "> A few things to know:",
      ">",
      "> - **It is not a test or assessment.** Nothing students do in the Hub is graded or recorded in their school file.",
      "> - **No AlloFlow student account.** The Hub does not create an AlloFlow login for your child. Unsaved solo activity work is normally not recoverable through the classroom workflow; exports, browser storage, AI use, and live sessions are handled as described in our district-approved setup.",
      "> - **Optional AI helper.** Some activities can send the text entered into that activity to our district-approved AI service to suggest words or coping ideas. Our technology team has reviewed the service, account type, data protections, retention, and age requirements. [Replace this sentence with your district's approved description, or state that AI features are turned off.]",
      "> - **Safety support built in.** Some activities can show support guidance when concerning language is detected. Detection is not guaranteed, and the Hub does not alert staff, so it is not a substitute for telling a trusted adult directly. [Describe the support route and locally appropriate resources verified for your approved setup.]",
      ">",
      "> If you'd prefer your child opt out of Hub activities, or if you have questions, please reach out. I'm happy to walk you through what students will see.",
      "",
      "**Add to your AUP / class syllabus:**",
      "- A line naming the SEL Hub as a tool used in class.",
      "- A statement that it is formative, not assessed, not a screener.",
      "- A pointer to the parent contact for opt-out.",
      "",
      "**Suggested timing:**",
      "- Send the notice **before** the first session, not after.",
      "- Re-send or link it at the start of any term where you reintroduce the tool.",
      "- Keep the opt-out easy and ungated — no form fees, no required meeting.",
      "",
      "---",
      "",
      "## 6. Verification checklist",
      "",
      "Before you use the Hub with students, walk through this list:",
      "",
      "- [ ] **AUP check.** Confirm your district's Acceptable Use Policy permits classroom use of third-party SEL tools, and that this tool is covered (either by name or by category).",
      "- [ ] **AI-service confirmation.** Ask IT to verify the exact AI backend, organizational unit, license/service status, age access, data-protection indicator, activity retention, Connected Apps, and district approval. If any point is unclear, plan to use the Hub without AI features.",
      "- [ ] **Parent notice sent.** Either the letter above (adapted) or your district's standard family-communication channel — sent before students start.",
      "- [ ] **Opt-out path clear.** You know how a parent can decline, and you have a non-tech alternative activity ready.",
      "- [ ] **Crisis-response protocol ready.** You know who to contact, how fast they respond, and where the student should be while you wait.",
      "- [ ] **Student orientation done.** Students know (a) their work disappears unless they Export, (b) the AI helper sees what they type, and (c) the 988/741741 modal exists and how to use it.",
      "- [ ] **Your own boundaries set.** You've decided what you will and won't ask students to share in reflections, and what you'll do with any JSONs they send you.",
      "",
      "---",
      "",
      "## 7. Limitations to be honest about",
      "",
      "The Hub is genuinely useful for what it's designed for. It is also genuinely limited. Tell students and colleagues the truth:",
      "",
      "- **It does not replace counseling.** A student working through grief, trauma, or chronic anxiety needs a trained mental-health professional, not a web activity.",
      "- **It does not screen for anything.** It cannot tell you which students are depressed, suicidal, anxious, neurodivergent, abused, or anything else. Activities that look diagnostic are practice scaffolds, not instruments.",
      "- **It does not produce IEP-quality data.** Nothing from a Hub session belongs in present-levels, goal-progress monitoring, or evaluation reports. If you need progress data, use validated tools.",
      "- **It cannot verify a student's emotional state.** A student can click \"I feel great\" while feeling terrible, or vice versa. Treat self-report as one data point among many — and a weak one.",
      "- **It is not a substitute for relationships.** The reason SEL works in schools is that adults notice, name, and respond to what kids are going through. The Hub can rehearse vocabulary. It cannot care about your students. You can.",
      "",
      "If you keep that frame, the Hub is a useful piece of a thoughtful SEL practice. If you let it drift into \"assessment,\" \"screener,\" or \"early-warning system,\" it will quietly cause harm. Use it like a journal prompt or a role-play card — supportive, formative, low-stakes — and it will earn its place in your room.",
      "",
      "---",
      "",
      "## Current sources to verify before deployment",
      "",
      "- [Google: Use Gemini Apps with a work or school account](https://support.google.com/gemini/answer/14620100?co=DASHER._Family%3DEducation) — account access and data protections vary by Workspace edition.",
      "- [Google: What you need to sign in to Gemini Apps](https://support.google.com/gemini/answer/13278668) — current school-account access and administrator requirements.",
      "- [Google: Gemini Apps Privacy Hub](https://support.google.com/gemini/answer/13594961) — current activity, retention, and privacy disclosures.",
      "- [988 Suicide & Crisis Lifeline](https://988lifeline.org/) and [Crisis Text Line](https://www.crisistextline.org/) — verify current contact methods and adapt for your country or region.",
      "",
      "Record the date, reviewer, deployment, and policy decision whenever this guide is approved for student use.",
      "",
      "## Choosing, adapting, and recovering practice",
      "",
      "Use **Help me choose an activity** to choose a goal, time for a first step, and response format. These suggestions use the selected options; they do not assess a learner's feelings. A two-minute first step is not a promise that the entire activity takes two minutes. Thinking, speaking, drawing, signing, or AAC away from a form are valid ways to practice; they do not automatically fill or submit that form.",
      "",
      "Each pathway offers elementary, middle-school, and high-school examples. Learners and educators can switch the example level and adapt the context, language, and support. The examples are authored scaffolds, not developmental norms or an assessment of ability. Model a small action, invite rehearsal, ask what helped or needs changing, and identify a possible next use. Use fictional situations and keep personal disclosure optional.",
      "",
      "**Research labels describe the underlying approach.** Evidence for a therapy, framework, or full school program does not automatically transfer to an app activity inspired by it. Check the cited research, study populations, setting, required support, and outcomes before selecting activities. The hub's labels do not establish effectiveness of its digital adaptations. See [CASEL's program selection guidance](https://schoolguide.casel.org/focus-area-3/school/adopt-an-evidence-based-program-for-sel/) and [CAST's choice and autonomy guidance](https://udlguidelines.cast.org/engagement/interests-identities/choice-autonomy/).",
      "",
      "Station builder drafts are stored on the current device for recovery. Resume an unfinished draft before starting another, or discard it. **Cancel discards the draft.** Save it as a station to include it in the data available to a project save. Undo for removed steps lasts while the draft is open; undo for station removal lasts while the hub is mounted. Restoring a station keeps its existing practice records. A full SEL data reset clears recovery state too.",
      "",
      "The **Saving and sharing** panel reports failures for hub stations, station notes, checkpoints, portfolio artifacts, and authoring drafts. It does not verify every input in every individual tool. A failed local save can leave an older copy on the device. Keep the hub open, retry, and use the main app's project-save flow. A save request is not confirmation that a file was written. Drafts remain device-local until saved as stations. Live sessions and optional AI have separate data flows; review the Share Packet preview before sharing.",
      "",
      "",
      "## Tool-specific learning guides",
      "",
      "Each of the 72 tools has an optional **Learning guide and ways to practice** panel. It names a learning purpose, gives a worked example, and suggests one first step. Open **Reflect and use it elsewhere** for a tool-specific reasoning question and possible transfer to another setting. **Adapt the practice together** offers ways to simplify, deepen, or contextualize the example. These prompts support discussion or practice away from a form; they do not submit work, award completion, or change an activity's own criteria.",
      "",
      "Model one small action, invite a response mode that fits the learner, then discuss what the example shows and leaves uncertain. Use fictional situations and keep personal disclosure optional. Follow each tool's own content notices, safety information, and age guidance. Immediate help takes priority over a learning guide. The new guides add instructional support; they do not validate every existing activity, assessment-like display, clinical claim, or AI response.",
      "",
      "The structure draws on [CASEL's guidance for explicit SEL instruction](https://schoolguide.casel.org/focus-area-3/classroom/explicit-sel-instruction/) and [CAST's choice and autonomy guidance](https://udlguidelines.cast.org/engagement/interests-identities/choice-autonomy/). Those sources inform the design, not evidence that these digital guides are effective. Examples need local educator and learner review for language, culture, context, and access."
    ].join('\n');

    // ── Minimal markdown-to-HTML-element converter ──
    // Handles: headers (#, ##, ###), bold (**...**), italics (*...*),
    // unordered lists (- ...), blockquotes (> ...), horizontal rules (---),
    // checklist items (- [ ]), and paragraph wrapping. Renders as React
    // elements (no dangerouslySetInnerHTML — XSS-safe by construction).
    function _selRenderMarkdown(React, md) {
      var h = React.createElement;
      var lines = String(md || '').split('\n');
      var blocks = [];
      var i = 0;
      function renderInline(text) {
        // Split on **bold** then *italic*; return an array of strings + elements.
        var parts = [text];
        // Bold
        var nextParts = [];
        parts.forEach(function(part) {
          if (typeof part !== 'string') { nextParts.push(part); return; }
          var pieces = part.split(/(\*\*[^*]+\*\*)/g);
          pieces.forEach(function(p) {
            if (/^\*\*[^*]+\*\*$/.test(p)) {
              nextParts.push(h('strong', { key: 'b' + nextParts.length }, p.slice(2, -2)));
            } else if (p) {
              nextParts.push(p);
            }
          });
        });
        parts = nextParts;
        // Italics (single *)
        nextParts = [];
        parts.forEach(function(part) {
          if (typeof part !== 'string') { nextParts.push(part); return; }
          var pieces = part.split(/(\*[^*]+\*)/g);
          pieces.forEach(function(p) {
            if (/^\*[^*]+\*$/.test(p)) {
              nextParts.push(h('em', { key: 'i' + nextParts.length }, p.slice(1, -1)));
            } else if (p) {
              nextParts.push(p);
            }
          });
        });
        return nextParts;
      }
      while (i < lines.length) {
        var line = lines[i];
        // Horizontal rule
        if (/^---+\s*$/.test(line)) {
          blocks.push(h('hr', { key: 'b' + blocks.length, style: { border: 'none', borderTop: '1px solid #cbd5e1', margin: '16px 0' } }));
          i++; continue;
        }
        // Headers
        var hMatch = /^(#{1,6})\s+(.+)$/.exec(line);
        if (hMatch) {
          var level = hMatch[1].length;
          var sizes = [0, 22, 18, 16, 15, 14, 13];
          var weights = [0, 800, 800, 700, 700, 700, 700];
          var marginTops = [0, 20, 18, 14, 12, 10, 8];
          blocks.push(h('h' + Math.min(level, 6), {
            key: 'b' + blocks.length,
            style: { fontSize: sizes[level], fontWeight: weights[level], marginTop: marginTops[level], marginBottom: 8 }
          }, renderInline(hMatch[2])));
          i++; continue;
        }
        // Blockquote (consume consecutive > lines)
        if (/^>\s?/.test(line)) {
          var quoteLines = [];
          while (i < lines.length && /^>\s?/.test(lines[i])) {
            quoteLines.push(lines[i].replace(/^>\s?/, ''));
            i++;
          }
          blocks.push(h('blockquote', {
            key: 'b' + blocks.length,
            style: { borderLeft: '3px solid #94a3b8', paddingLeft: 12, margin: '12px 0', color: '#475569', fontStyle: 'italic' }
          }, quoteLines.map(function(ql, qi) {
            if (!ql.trim()) return h('br', { key: 'qbr' + qi });
            return h('div', { key: 'qln' + qi, style: { marginBottom: 4 } }, renderInline(ql));
          })));
          continue;
        }
        // Unordered list (consume consecutive - lines)
        if (/^-\s+/.test(line)) {
          var listItems = [];
          while (i < lines.length && /^-\s+/.test(lines[i])) {
            var raw = lines[i].replace(/^-\s+/, '');
            // Checklist item: "[ ] text" or "[x] text"
            var checkMatch = /^\[([ xX])\]\s+(.*)$/.exec(raw);
            if (checkMatch) {
              var checked = checkMatch[1].toLowerCase() === 'x';
              listItems.push(h('li', {
                key: 'li' + listItems.length,
                style: { listStyle: 'none', marginBottom: 4 }
              }, h('span', { 'aria-hidden': 'true', style: { marginRight: 6 } }, checked ? '☑' : '☐'), renderInline(checkMatch[2])));
            } else {
              listItems.push(h('li', {
                key: 'li' + listItems.length,
                style: { marginBottom: 4 }
              }, renderInline(raw)));
            }
            i++;
          }
          blocks.push(h('ul', {
            key: 'b' + blocks.length,
            style: { paddingLeft: 22, margin: '8px 0' }
          }, listItems));
          continue;
        }
        // Blank line
        if (!line.trim()) {
          i++; continue;
        }
        // Paragraph (consume consecutive non-blank, non-special lines)
        var paraLines = [];
        while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|>\s?|-\s+|---+\s*$)/.test(lines[i])) {
          paraLines.push(lines[i]);
          i++;
        }
        // A bare "# " is no heading and stops the loop above, so move past it here.
        if (paraLines.length === 0) { paraLines.push(lines[i]); i++; }
        if (paraLines.length > 0) {
          blocks.push(h('p', {
            key: 'b' + blocks.length,
            style: { margin: '8px 0', lineHeight: 1.55 }
          }, renderInline(paraLines.join(' '))));
        }
      }
      return blocks;
    }


    // ── SEL tool links (2026-09-13) ─────────────────────────────────────────
    // A pack, a FAQ answer, or any rendered markdown can name a Hub tool as a
    // plain link: [Emotion Zones](#sel-hub/zones). The host markdown renderer
    // keeps `#` hrefs (and adds target=_blank), so without this handler the
    // link would open a blank tab. This module loads at boot for every role,
    // so it owns ONE capture-phase document listener; the hub component is
    // only mounted while open, so an always-mounted surface (the history
    // panel) lends the open setter through window.__alloSelHubOpener. The
    // requested tool waits in window.__alloSelHubPendingTool until the hub
    // mounts and the tool has registered. Nothing here touches the host.
    // The active station id, kept while the page lives. The hub component only
    // exists while open, so React state alone forgets the station every time
    // the student closes the hub; localStorage covers a reload, this covers a
    // device where storage is blocked.
    var _selActiveStationMemo = null;

    // ─── EL Education primer (2026-09-13) ─────────────────────────────────
    // The Crew packs and two tools use EL Education's words (Crew, HOWL) as if
    // everyone knows them. This is the one place the words are defined, with
    // sources a teacher can open. docs/EL_CREW_PRIMER.md carries the long form.
    if (!window.SelHub.elPrimer) {
      window.SelHub.elPrimer = {
        summary: 'New to Crew or HOWLs? Start here',
        terms: [
          { term: 'EL Education', text: 'A national school model (formerly Expeditionary Learning) that grew out of Outward Bound and Harvard in the early 1990s: long project-based expeditions, character assessed alongside academics, and a regular community structure called Crew.' },
          { term: 'Crew', text: 'EL\u2019s word for advisory: a small group of students and one adult who meet regularly to check in, set and review goals, build community, and work through what is hard. Behind it is Kurt Hahn\u2019s line, \u201cWe are crew, not passengers.\u201d' },
          { term: 'HOWLs', text: 'Habits of Work and Learning: character and learning habits many schools teach and reflect on separately from academic grades. A common three-habit set uses student-voiced statements: Respect (\u201cI am a respectful member of my school community\u201d), Responsibility (\u201cI take responsibility for my success as a learner\u201d), and Perseverance (\u201cI persevere to produce high quality work\u201d). Other EL schools name four habits.' },
          { term: 'Protocols and learning targets', text: 'Protocols are the structured formats Crew and classes use to talk, reflect and repair (circles, fishbowls, tuning). Learning targets are EL\u2019s \u201cI can\u201d goal statements.' }
        ],
        links: [
          { label: 'EL Education: Crew', url: 'https://www.eleducation.org/crew' },
          { label: 'EL Education Core Practice: Building the Culture and Structure of Crew', url: 'https://www.eleducation.org/core-practices/culture-and-character/building-the-culture-and-structure-of-crew/' },
          { label: 'EL Education Core Practice: Fostering Habits of Character', url: 'https://www.eleducation.org/core-practices/culture-and-character/fostering-habits-of-character/' },
          { label: 'EL Education Core Practices, complete list', url: 'https://www.eleducation.org/resources/core-practices-a-complete-list-with-links-to-each-practice/' }
        ]
      };
      // renderElPrimer(h, { fg, bg, bd, open }) -> a collapsed <details>. fg/bg/bd are the
      // calling tool's theme mappers (hex -> hex); without them the text inherits.
      window.SelHub.renderElPrimer = function (h, opts) {
        var o = opts || {};
        var fg = typeof o.fg === 'function' ? o.fg : function (x) { return x; };
        var bg = typeof o.bg === 'function' ? o.bg : function (x) { return x; };
        var bd = typeof o.bd === 'function' ? o.bd : function (x) { return x; };
        var p = window.SelHub.elPrimer;
        return h('details', { 'data-el-primer': 'true', open: !!o.open, style: { margin: '0 0 12px', padding: '4px 12px', borderRadius: 10, border: '1px solid ' + bd('#334155'), background: bg('#0f172a'), color: fg('#e2e8f0') } },
          h('summary', { style: { minHeight: 44, display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: 14, fontWeight: 700 } }, '\uD83E\uDDED ' + p.summary),
          h('dl', { style: { margin: '4px 0 8px', fontSize: 13, lineHeight: 1.55 } }, p.terms.map(function (t) {
            return h('div', { key: t.term, style: { marginBottom: 8 } },
              h('dt', { style: { fontWeight: 800, color: fg('#f1f5f9') } }, t.term),
              h('dd', { style: { margin: 0, color: fg('#cbd5e1') } }, t.text));
          })),
          h('div', { style: { fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, color: fg('#94a3b8'), marginBottom: 4 } }, 'Read more'),
          h('ul', { style: { margin: '0 0 8px', paddingLeft: 18, fontSize: 13, lineHeight: 1.6 } }, p.links.map(function (l) {
            return h('li', { key: l.url }, h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer', style: { color: fg('#7dd3fc'), display: 'inline-block', minHeight: 24 } }, l.label, h('span', { className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' } }, ' (opens in a new tab)')));
          })),
          h('p', { style: { margin: '0 0 8px', fontSize: 11, color: fg('#94a3b8') } }, 'The EL Education pages are linked as the organisation\u2019s own pages on each topic. Schools adapt Crew and habit names to fit their own community.')
        );
      };
    }

    // ─── Copy to clipboard (2026-09-13) ───────────────────────────────────
    // Gemini Canvas blocks navigator.clipboard by permissions policy, so a tool
    // that calls it directly fails on every click there; on a page without the
    // API the call throws. The shell publishes window.alloCopyText (Clipboard
    // API, then execCommand). This is the one path SEL tools use: shell helper,
    // then the API, then execCommand; resolves true or false, never throws.
    // ─── Teacher-written practice scenes (2026-11-04) ─────────────────────
    // One implementation for every tool that plays AdventureOffline stories:
    // station.toolConfig[toolId] = { version: 1, scenes: [{ id, story, intro }] }.
    // scenesFrom re-checks on every read, so only valid scenes reach students.
    // bind() gives a tool the student list and, only when ctx.setToolConfig
    // exists, the teacher editor. Each tool plays a scene in its own player, so
    // its reflection box, safety check and XP are the same as its built-in
    // scripts. Students make no AI calls: only the editor can draft with AI.
    if (!window.SelHub.teacherScenes) {
      window.SelHub.teacherScenes = (function () {
        var MAX = 10;
        var KEY_PREFIX = 'teacher:';
        var CONTENT_STANDARD = 'Content standard: realistic, age-appropriate, non-judgemental; restorative and strengths framing; no shaming endings; no clinical or diagnostic language; inclusive made-up names, never real students; less helpful choices model common mistakes (blaming, dismissing), never ones that correctly name harm; never quote slurs. Every choice shows how the other person reacts, and every ending closes with a short "What worked:" debrief.';
        // Draft requests still in flight, per tool: Cancel drops the reply.
        var pendingDraft = {};

        function starter() {
          var row = function (id, choices) {
            return { id: id, text: '', ending: !choices, choices: (choices || []).map(function (to) { return { label: '', to: to }; }) };
          };
          return { version: 1, title: '', start: 's1', scenes: [row('s1', ['s2', 's3']), row('s2'), row('s3')] };
        }
        // Minimal check for a host without AdventureOffline: start exists, links resolve, an ending exists.
        function basicValid(story) {
          if (!story || !Array.isArray(story.scenes) || !story.scenes.length) return false;
          var ids = Object.create(null);
          story.scenes.forEach(function (s) { if (s && typeof s.id === 'string' && s.id) ids[s.id] = s; });
          if (typeof story.start !== 'string' || !ids[story.start]) return false;
          return story.scenes.some(function (s) { return s && s.ending; }) && story.scenes.every(function (s) {
            return s && s.id && String(s.text || '').trim() && (s.ending || (Array.isArray(s.choices) && s.choices.length && s.choices.every(function (c) { return c && c.label && typeof c.to === 'string' && ids[c.to]; })));
          });
        }
        function scenesFrom(cfg, AO) {
          var list = cfg && typeof cfg === 'object' && Array.isArray(cfg.scenes) ? cfg.scenes : [];
          var seen = Object.create(null);
          return list.slice(0, MAX).map(function (raw, i) {
            var src = raw && typeof raw === 'object' ? raw : {};
            var story = AO && typeof AO.normalize === 'function' ? AO.normalize(src.story) : (src.story && typeof src.story === 'object' ? src.story : null);
            var ok = !!story && (AO && typeof AO.validate === 'function' ? AO.validate(story).ok : basicValid(story));
            var id = (typeof src.id === 'string' && src.id) ? src.id.slice(0, 60) : 'ts_' + i;
            return { id: id, key: KEY_PREFIX + id, story: story, ok: ok, intro: typeof src.intro === 'string' ? src.intro.slice(0, 600) : '', title: (story && story.title) || '', aiDrafted: src.aiDrafted === true };
          }).filter(function (s) { if (seen[s.id]) return false; seen[s.id] = true; return true; });
        }
        function aiUsable(ctx, fn) {
          if (ctx.aiAvailable === false) return false;
          return _selAiUsable('text', fn);
        }
        // Dark-base hexes, remapped for the host theme. A tool may pass its own fg/bg/bd.
        function themeMappers(theme) {
          var th = theme || {}, hc = !!th.isContrast, light = !hc && !th.isDark;
          var FGL = { '#f1f5f9': '#0f172a', '#e2e8f0': '#1e293b', '#cbd5e1': '#334155', '#94a3b8': '#475569', '#7dd3fc': '#075985', '#fde68a': '#92400e' };
          var BGL = { '#1e293b': '#ffffff', '#0f172a': '#f8fafc' };
          var BDL = { '#334155': '#cbd5e1', '#475569': '#64748b', '#14b8a6': '#0f766e' };
          return {
            hc: hc,
            fg: function (x) { return hc ? '#ffff00' : (light ? (FGL[x] || x) : x); },
            bg: function (x) { return hc ? '#000000' : (x === '#14b8a6' ? '#0f766e' : (light ? (BGL[x] || x) : x)); },
            bd: function (x) { return hc ? '#ffff00' : (light ? (BDL[x] || x) : x); }
          };
        }

        // o: { ctx, h, toolId, d, set(patch), announce, theme, fg, bg, bd, attr, idBase, copy,
        //      openPatch, closePatch, aiTopic, aiExtra, ideaPrefix, review, editorNote, extraChecks }
        function bind(o) {
          var ctx = o.ctx, h = o.h, d = o.d || {}, set = o.set, toolId = o.toolId;
          var AO = (window.AlloModules && window.AlloModules.AdventureOffline) || null;
          var tr = typeof ctx.t === 'function' ? ctx.t : function (k) { return k; };
          var tx = function (key, fb) { var v = null; try { v = tr(key); } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
          var say = function (msg) { if (typeof o.announce === 'function') { try { o.announce(msg); } catch (_) {} } };
          var ownTheme = typeof o.fg !== 'function';
          var themed = ownTheme ? themeMappers(o.theme || ctx.theme) : { hc: false, fg: o.fg, bg: o.bg, bd: o.bd || function (x) { return x; } };
          var fg = themed.fg, bg = themed.bg, bd = themed.bd;
          var th = o.theme || ctx.theme || {};
          var aoTheme = th.isContrast ? 'contrast' : (th.isDark ? 'dark' : 'light');
          var attr = o.attr || 'ts-';
          var idBase = o.idBase || ('ts-' + toolId);
          var da = function (name, value) { var a = {}; a['data-' + attr + 'teacher-' + name] = value; return a; };
          var copy = o.copy || {};
          var reviewOn = o.review !== false;
          var callGemini = ctx.callGemini;
          var aiOn = aiUsable(ctx, callGemini);

          var cfg = (ctx.toolConfig && typeof ctx.toolConfig === 'object') ? ctx.toolConfig[toolId] : null;
          var all = scenesFrom(cfg, AO);
          var ready = all.filter(function (s) { return s.ok; });
          var canAuthor = typeof ctx.setToolConfig === 'function';
          var from = tx('sel.conflicttheater.teacher.from', 'From your teacher');

          var card = { background: bg('#1e293b'), border: '1px solid ' + bd('#334155'), borderRadius: 12, padding: 14, marginBottom: 12 };
          var btn = { minHeight: 44, padding: '9px 16px', borderRadius: 10, border: '1px solid ' + bd('#475569'), background: 'transparent', color: fg('#e2e8f0'), fontSize: 13, fontWeight: 700, cursor: 'pointer' };
          var btnMain = Object.assign({}, btn, { border: themed.hc ? '2px solid #ffff00' : 'none', background: bg('#14b8a6'), color: fg('#fff') });
          var btnSmall = Object.assign({}, btn, { minHeight: 32, padding: '4px 12px', fontSize: 12 });
          var dim = function (style, off) { return (off && ownTheme) ? Object.assign({}, style, { opacity: 0.6, cursor: 'not-allowed' }) : style; };

          function byKey(key) {
            if (typeof key !== 'string' || key.indexOf(KEY_PREFIX) !== 0) return null;
            var id = key.slice(KEY_PREFIX.length);
            return ready.filter(function (s) { return s.id === id; })[0] || null;
          }
          function renderList(opts) {
            if (!ready.length) return null;
            var onPlay = opts && opts.onPlay;
            return h('section', Object.assign(da('scenes', 'true'), { 'aria-labelledby': idBase + '-teacher-scenes-title', style: { marginBottom: 14 } }),
              h('h3', { id: idBase + '-teacher-scenes-title', style: { fontSize: 14, fontWeight: 800, color: fg('#f1f5f9'), margin: '0 0 8px' } }, '📌 ' + from),
              h('div', { role: 'list', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 } },
                ready.map(function (ts) {
                  var ends = ts.story.scenes.filter(function (s) { return s.ending; }).length;
                  return h('button', Object.assign(da('play', ts.id), { key: ts.id, role: 'listitem', 'aria-label': from + ': ' + (ts.title || ts.id),
                    onClick: function () { if (typeof onPlay === 'function') onPlay(ts); },
                    style: { textAlign: 'left', padding: 12, borderRadius: 12, border: '2px solid ' + bd('#14b8a6'), background: bg('#1e293b'), color: fg('#e2e8f0'), cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 6 } }),
                    h('div', { style: { fontSize: 13, fontWeight: 800, color: fg('#f1f5f9') } }, ts.title || from),
                    ts.intro ? h('p', { style: { fontSize: 11, color: fg('#cbd5e1'), margin: 0, lineHeight: 1.5 } }, ts.intro.length > 140 ? ts.intro.slice(0, 140) + '...' : ts.intro) : null,
                    h('div', { style: { fontSize: 10, color: fg('#94a3b8'), textTransform: 'uppercase', letterSpacing: '0.05em' } }, from + ' · ' + ends + ' ' + tx('sel.conflicttheater.teacher.endings', 'endings'))
                  );
                })
              )
            );
          }
          function write(list, msg) {
            var clean = list.map(function (s) { return { id: s.id, story: s.story, intro: s.intro || '', aiDrafted: s.aiDrafted === true, updatedAt: s.updatedAt || new Date().toISOString() }; });
            var ok = ctx.setToolConfig(toolId, clean.length ? { version: 1, scenes: clean } : null);
            var note = ok !== false ? msg : tx('sel.conflicttheater.teacher.save_failed', 'The scene could not be saved. Try a shorter scene.');
            set({ tsNotice: note });
            say(note);
            return ok !== false;
          }
          function openEditor(draft) {
            set(Object.assign({ tsDraft: draft, tsPreview: false, tsNotice: '', tsConfirmRemove: null }, o.openPatch || {}));
          }
          function closeEditor() {
            delete pendingDraft[toolId];
            set(Object.assign({ tsDraft: null, tsPreview: false }, o.closePatch || {}));
          }
          function renderAuthor() {
            if (!canAuthor) {
              if (ctx.isTeacherView !== true) return null;
              return h('p', Object.assign(da('hint', 'true'), { style: { fontSize: 11, color: fg('#94a3b8'), margin: '0 0 12px', textAlign: 'center', lineHeight: 1.5 } }),
                copy.station_hint || tx('sel.teacherScenes.station_hint', 'To give students your own scenes that work without AI, start an SEL Station that includes this tool, then open it here.'));
            }
            return h('section', Object.assign(da('author', 'true'), { 'aria-labelledby': idBase + '-teacher-author-title', style: Object.assign({}, card, { borderColor: bd('#14b8a6') }) }),
              h('h3', { id: idBase + '-teacher-author-title', style: { fontSize: 14, fontWeight: 800, color: fg('#f1f5f9'), margin: '0 0 6px' } }, '🧑‍🏫 ' + tx('sel.conflicttheater.teacher.author_title', 'Teacher: scenes for this station')),
              h('p', { style: { fontSize: 12, color: fg('#cbd5e1'), margin: '0 0 8px', lineHeight: 1.5 } }, tx('sel.conflicttheater.teacher.author_hint', 'Students play these first, beside the built-in scenes, with no AI. A scene reaches students only when it passes the story check.')),
              d.tsNotice ? h('p', { role: 'status', style: { fontSize: 12, fontWeight: 700, color: fg('#7dd3fc'), margin: '0 0 8px' } }, d.tsNotice) : null,
              all.length ? h('ul', { style: { listStyle: 'none', padding: 0, margin: '0 0 8px', display: 'grid', gap: 6 } }, all.map(function (ts) {
                return h('li', { key: ts.id, style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, fontSize: 13, color: fg('#e2e8f0') } },
                  h('span', { style: { flex: 1, fontWeight: 700 } }, (ts.title || ts.id) + ' · ' + (ts.ok ? tx('sel.conflicttheater.teacher.ready', 'students can play it') : tx('sel.conflicttheater.teacher.not_ready', 'needs fixing before students see it'))),
                  h('button', Object.assign(da('edit', ts.id), { onClick: function () { openEditor({ id: ts.id, story: ts.story, intro: ts.intro, aiDrafted: ts.aiDrafted }); }, style: btnSmall }), tx('sel.conflicttheater.teacher.edit', 'Edit')),
                  h('button', Object.assign(da('remove', ts.id), { onClick: function () {
                    if (d.tsConfirmRemove !== ts.id) { set({ tsConfirmRemove: ts.id }); return; }
                    if (write(all.filter(function (x) { return x.id !== ts.id; }), tx('sel.conflicttheater.teacher.removed', 'Scene removed.'))) set({ tsConfirmRemove: null });
                  }, style: btnSmall }), d.tsConfirmRemove === ts.id ? tx('sel.conflicttheater.teacher.remove_confirm', 'Remove for everyone?') : tx('sel.conflicttheater.teacher.remove', 'Remove'))
                );
              })) : null,
              h('button', Object.assign(da('new', 'true'), { disabled: all.length >= MAX, onClick: function () { openEditor({ story: starter(), intro: '' }); }, style: dim(btnMain, all.length >= MAX) }), '+ ' + tx('sel.conflicttheater.teacher.new', 'Write a scene'))
            );
          }
          function reviewChecks() {
            return [
              { id: 'read', text: tx('sel.teacherScenes.check_read', 'I read every scene and every choice.') },
              { id: 'standard', text: tx('sel.teacherScenes.check_standard', 'It is realistic and age-appropriate, with no shaming endings, diagnoses or slurs.') },
              { id: 'names', text: tx('sel.teacherScenes.check_names', 'Every name is made up, and nothing points to a real student or family.') }
            ].concat(Array.isArray(o.extraChecks) ? o.extraChecks : []);
          }
          function renderEditor() {
            var draft = (d.tsDraft && typeof d.tsDraft === 'object') ? d.tsDraft : { story: starter(), intro: '' };
            var canEdit = !!(AO && typeof AO.Editor === 'function' && typeof AO.normalize === 'function' && typeof AO.validate === 'function');
            var draftStory = canEdit ? AO.normalize(draft.story) : null;
            // The editor gets the raw draft (normalize trims, which would eat a typed trailing space).
            var editorStory = draft.story && Array.isArray(draft.story.scenes) && draft.story.scenes.every(function (s) { return s && Array.isArray(s.choices); }) ? draft.story : draftStory;
            var draftOk = !!draftStory && AO.validate(draftStory).ok;
            // An AI draft needs the teacher's review before it can be saved; hand-written scenes do not.
            var needsReview = reviewOn && draft.aiDrafted === true;
            var checks = (draft.checks && typeof draft.checks === 'object') ? draft.checks : {};
            var checkList = needsReview ? reviewChecks() : [];
            var reviewed = checkList.every(function (c) { return checks[c.id] === true; });
            var canSave = draftOk && reviewed;
            var door = null;
            if (!aiOn) { try { door = typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway('text', tr) : null; } catch (e) { door = null; } }
            var Notice = (!aiOn && typeof window.AlloAiSetupNotice === 'function') ? window.AlloAiSetupNotice : null;
            var setDraft = function (patch) { set({ tsDraft: Object.assign({}, draft, patch) }); };
            var aiFailed = function () { return tx('sel.conflicttheater.teacher.ai_failed', 'The AI draft could not be used. Write the scene yourself or try again.'); };
            var draftWithAi = function () {
              var idea = String(draft.idea || '').replace(/<\s*\/?\s*UNTRUSTED_[A-Z0-9_-]*[^>]*>/gi, '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ').trim();
              if (!aiUsable(ctx, callGemini) || !canEdit || typeof AO.generate !== 'function' || d.tsBusy || !idea) return;
              var token = {};
              pendingDraft[toolId] = token;
              set({ tsBusy: true, tsNotice: tx('sel.conflicttheater.teacher.ai_busy', 'Drafting the scene…') });
              Promise.resolve().then(function () {
                var _rawLang = String((ctx && (ctx.outputLanguage || ctx.language)) || (typeof window !== 'undefined' && (window.__alloOutputLanguage || window.__alloAppLanguage)) || 'English').trim();
                var _draftLang = (_rawLang && _rawLang.toLowerCase() !== 'all selected languages')
                  ? _rawLang
                  : (String((typeof window !== 'undefined' && window.__alloAppLanguage) || 'English').trim() || 'English');
                return AO.generate({ callGemini: callGemini, topic: o.aiTopic || 'a realistic everyday situation a student practises handling', gradeLevel: ctx.gradeLevel || '', language: _draftLang,
                  customInstructions: CONTENT_STANDARD + (o.aiExtra ? ' ' + o.aiExtra : ''), sourceText: (o.ideaPrefix || "Teacher's idea for the scene: ") + idea.slice(0, 1500), continueLabel: 'Continue' });
              }).then(function (result) {
                if (pendingDraft[toolId] !== token) { set({ tsBusy: false }); return; }
                delete pendingDraft[toolId];
                if (result && result.story && result.story.scenes && result.story.scenes.length) {
                  set({ tsBusy: false, tsPreview: false, tsDraft: Object.assign({}, draft, { story: result.story, aiDrafted: true, checks: {} }),
                    tsNotice: result.validation && result.validation.ok ? tx('sel.conflicttheater.teacher.ai_done', 'AI draft ready. Read every scene and edit it before you save.') : tx('sel.conflicttheater.teacher.ai_partial', 'The AI draft still has problems. Fix them below, or try again.') });
                } else {
                  set({ tsBusy: false, tsNotice: aiFailed() });
                }
              }).catch(function () {
                if (pendingDraft[toolId] !== token) { set({ tsBusy: false }); return; }
                delete pendingDraft[toolId];
                set({ tsBusy: false, tsNotice: aiFailed() });
              });
            };
            var save = function () {
              if (!canSave) return;
              var id = draft.id || ('ts_' + Date.now().toString(36));
              var entry = { id: id, story: draftStory, intro: String(draft.intro || '').slice(0, 600), aiDrafted: draft.aiDrafted === true, updatedAt: new Date().toISOString() };
              var exists = all.some(function (s) { return s.id === id; });
              var next = exists ? all.map(function (s) { return s.id === id ? entry : s; }) : all.concat([entry]).slice(-MAX);
              if (write(next, tx('sel.conflicttheater.teacher.saved', 'Scene saved. Students in this station can play it now.'))) closeEditor();
            };
            var field = { width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 10, border: '1px solid ' + bd('#475569'), background: bg('#0f172a'), color: fg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', resize: 'vertical' };
            var label = { display: 'block', fontSize: 12, fontWeight: 800, color: fg('#f1f5f9') };
            var aiOff = !aiOn || !canEdit || !!d.tsBusy || !String(draft.idea || '').trim();
            return h('div', Object.assign(da('editor', 'true'), { style: { padding: 16, maxWidth: 820, margin: '0 auto' } }),
              h('div', { style: { textAlign: 'center', marginBottom: 12 } },
                h('button', { type: 'button', onClick: closeEditor, style: Object.assign({}, btn, { minHeight: 32, padding: '4px 12px', fontSize: 11, color: fg('#94a3b8') }) }, '← ' + tx('sel.conflicttheater.teacher.cancel', 'Cancel')),
                h('h2', { id: idBase + '-teacher-edit-heading', style: { fontSize: 20, fontWeight: 800, color: fg('#f1f5f9'), margin: '10px 0 4px' } }, '🧑‍🏫 ' + (copy.editor_title || tx('sel.teacherScenes.editor_title', 'Write a practice scene')))
              ),
              h('div', { style: card },
                h('p', { style: { margin: '0 0 6px', fontSize: 12, color: fg('#cbd5e1'), lineHeight: 1.6 } }, copy.guide || tx('sel.teacherScenes.guide', 'Write a realistic everyday situation with made-up names. Less helpful choices show common mistakes, like blaming or brushing feelings off. Every choice shows what happens next. End with at least two endings, each with a short "What worked:" debrief. Keep it restorative: no shaming endings, no diagnoses, never quote slurs.')),
                o.editorNote ? h('p', Object.assign(da('note', 'true'), { role: 'note', style: { margin: '6px 0', padding: 10, borderRadius: 10, border: '2px solid ' + bd('#14b8a6'), fontSize: 12, fontWeight: 700, color: fg('#f1f5f9'), lineHeight: 1.6 } }), o.editorNote) : null,
                h('label', { htmlFor: idBase + '-ts-intro', style: Object.assign({}, label, { margin: '8px 0 4px' }) }, tx('sel.conflicttheater.teacher.intro_label', 'Setup students read first (optional)')),
                h('textarea', { id: idBase + '-ts-intro', rows: 2, maxLength: 600, value: draft.intro || '', onChange: function (e) { setDraft({ intro: e.target.value }); }, style: field })
              ),
              h('div', { style: card },
                h('label', { htmlFor: idBase + '-ts-idea', style: Object.assign({}, label, { marginBottom: 4 }) }, copy.idea_label || tx('sel.teacherScenes.idea_label', 'Optional: describe the situation and let AI draft the scenes')),
                h('textarea', { id: idBase + '-ts-idea', rows: 2, maxLength: 1500, value: draft.idea || '', onChange: function (e) { setDraft({ idea: e.target.value }); }, style: field }),
                h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 8 } },
                  h('button', Object.assign(da('ai', 'true'), { disabled: aiOff, 'aria-busy': d.tsBusy ? 'true' : undefined, title: door && door.disabled ? door.title : undefined, onClick: draftWithAi, style: dim(btnMain, aiOff) }), '✨ ' + tx('sel.conflicttheater.teacher.ai_draft', 'Draft with AI, then edit')),
                  Notice ? h('div', da('ai-setup', 'true'), h(Notice, { t: tr })) : null
                ),
                draft.aiDrafted ? h('p', { style: { margin: '8px 0 0', fontSize: 12, color: fg('#fde68a'), lineHeight: 1.5 } }, tx('sel.conflicttheater.teacher.ai_review', 'Parts of this scene were drafted by AI. Read every scene and choice against the content standard before you save.')) : null
              ),
              d.tsNotice ? h('p', { role: 'status', style: { fontSize: 12, fontWeight: 700, color: fg('#7dd3fc'), margin: '0 0 10px' } }, d.tsNotice) : null,
              !canEdit ? h('div', Object.assign(da('editor-loading', 'true'), { role: 'status', style: Object.assign({}, card, { fontSize: 13, color: fg('#cbd5e1') }) }), tx('sel.conflicttheater.teacher.editor_loading', 'The scene editor is still loading. Try again in a moment.'))
                : (d.tsPreview && draftOk
                  ? h(AO.Player, { key: 'ts-preview', story: draftStory, t: tr, theme: aoTheme, onExit: function () { set({ tsPreview: false }); } })
                  : h('div', { style: Object.assign({}, card, { background: 'transparent' }) }, h(AO.Editor, { story: editorStory, t: tr, onChange: function (next) { setDraft({ story: next }); } }))),
              checkList.length ? h('fieldset', Object.assign(da('review', 'true'), { style: Object.assign({}, card, { marginTop: 12, marginBottom: 0 }) }),
                h('legend', { style: { fontSize: 12, fontWeight: 800, color: fg('#f1f5f9'), padding: '0 6px' } }, tx('sel.teacherScenes.check_legend', 'Before students see this AI draft')),
                checkList.map(function (c) {
                  return h('label', { key: c.id, style: { display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12, color: fg('#e2e8f0'), lineHeight: 1.5, marginTop: 6, cursor: 'pointer' } },
                    h('input', Object.assign(da('check', c.id), { type: 'checkbox', checked: checks[c.id] === true, style: { marginTop: 3 }, onChange: function (e) { var nc = Object.assign({}, checks); nc[c.id] = e.target.checked; setDraft({ checks: nc }); } })),
                    h('span', null, c.text));
                })
              ) : null,
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 } },
                canEdit ? h('button', Object.assign(da('preview', 'true'), { 'aria-pressed': d.tsPreview ? 'true' : 'false', disabled: !draftOk, onClick: function () { set({ tsPreview: !d.tsPreview }); }, style: dim(btn, !draftOk) }), tx('sel.conflicttheater.teacher.preview', 'Preview')) : null,
                h('button', Object.assign(da('save', 'true'), { disabled: !canSave, onClick: save, style: dim(btnMain, !canSave) }), tx('sel.conflicttheater.teacher.save', 'Save for students')),
                !draftOk && canEdit ? h('span', { style: { fontSize: 12, color: fg('#94a3b8'), alignSelf: 'center' } }, tx('sel.conflicttheater.teacher.save_hint', 'Fix the story checklist above to save.'))
                  : (draftOk && !reviewed ? h('span', { style: { fontSize: 12, color: fg('#94a3b8'), alignSelf: 'center' } }, tx('sel.teacherScenes.review_hint', 'Tick each check to save this AI draft.')) : null)
              )
            );
          }
          // The editor while a teacher is writing; otherwise the student list, then the teacher's entry.
          function renderSection(opts) {
            if (canAuthor && d.tsDraft && typeof d.tsDraft === 'object') return renderEditor();
            var list = renderList(opts), author = renderAuthor();
            return (list || author) ? h('div', da('section', 'true'), list, author) : null;
          }
          // For a tool with tabs: a pointer from any other tab to the teacher's scenes.
          function renderJump(opts) {
            if (!ready.length) return null;
            return h('div', { style: { padding: '8px 12px 0', textAlign: 'center' } },
              h('button', Object.assign(da('jump', 'true'), { type: 'button', onClick: opts && opts.onOpen, style: Object.assign({}, btnSmall, { borderColor: bd('#14b8a6'), background: bg('#1e293b'), color: fg('#f1f5f9') }) }), '📌 ' + from + ' (' + ready.length + ')'));
          }
          function renderIntro(scene) {
            return scene && scene.intro ? h('p', Object.assign(da('intro', 'true'), { style: { background: bg('#1e293b'), border: '1px solid ' + bd('#334155'), borderRadius: 12, padding: 14, margin: '0 0 12px', fontSize: 13, color: fg('#e2e8f0'), lineHeight: 1.6, whiteSpace: 'pre-wrap' } }), scene.intro) : null;
          }
          return {
            all: all, ready: ready, from: from, canAuthor: canAuthor,
            editing: canAuthor && !!(d.tsDraft && typeof d.tsDraft === 'object'),
            byKey: byKey, renderList: renderList, renderAuthor: renderAuthor, renderEditor: renderEditor,
            renderSection: renderSection, renderJump: renderJump, renderIntro: renderIntro
          };
        }
        return { MAX: MAX, KEY_PREFIX: KEY_PREFIX, CONTENT_STANDARD: CONTENT_STANDARD, starter: starter, basicValid: basicValid, scenesFrom: scenesFrom, bind: bind };
      })();
    }

    if (!window.SelHub.copyText) {
      window.SelHub.copyText = function (text) {
        var str = text == null ? '' : String(text);
        function viaExec() {
          var prevFocus = document && document.activeElement;
          var ta = null;
          try {
            ta = document.createElement('textarea');
            ta.value = str; ta.setAttribute('readonly', ''); ta.setAttribute('aria-hidden', 'true');
            ta.style.cssText = 'position:fixed;left:-9999px;top:0';
            document.body.appendChild(ta); ta.select();
            var ok = document.execCommand && document.execCommand('copy');
            return !!ok;
          } catch (e) { return false; } finally {
            if (ta && ta.parentNode) { try { ta.parentNode.removeChild(ta); } catch (_) {} }
            if (prevFocus && typeof prevFocus.focus === 'function') { try { prevFocus.focus(); } catch (_) {} }
          }
        }
        try {
          if (typeof window.alloCopyText === 'function') {
            return Promise.resolve(window.alloCopyText(str)).then(function (ok) { return !!ok; }, function () { return viaExec(); });
          }
          if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            return navigator.clipboard.writeText(str).then(function () { return true; }, function () { return viaExec(); });
          }
        } catch (e) {}
        return Promise.resolve(viaExec());
      };
      // The line a tool shows when copyText resolves false.
      window.SelHub.COPY_UNAVAILABLE = 'Copy is not available here. Select the text and press Ctrl+C (or long-press on a phone).';
    }

    if (!window.SelHub.toolLinks) {
      var _selToolLinkRe = /^#sel-hub(?:\/([A-Za-z0-9_-]{1,64}))?\/?(?:\?([A-Za-z0-9_=&.:-]{0,200}))?$/;
      var toolLinks = {
        EVENT: 'alloflow:sel-hub-open-tool',
        PENDING_TTL_MS: 20000,
        // After the host reports a file loaded, how long to wait for it to
        // register before calling it a failed start.
        LOADED_GRACE_MS: 1500,
        // '#sel-hub/zones' -> 'zones'; '#sel-hub' -> '' (the tool grid); anything else -> null.
        // A '?station=<id>' query is allowed after either form and read by station().
        parse: function (href) {
          if (typeof href !== 'string') return null;
          var hash = href.indexOf('#') >= 0 ? href.slice(href.indexOf('#')) : '';
          var m = _selToolLinkRe.exec(hash.trim());
          if (!m) return null;
          if (m[1] && !_selIsSafeKey(m[1])) return null;
          return m[1] || '';
        },
        // '#sel-hub/zones?station=sel_station_crew_launch_zones' -> that station id;
        // no query, or no station in it -> null. The id must match a station the
        // project carries (History panel > SEL Stations); nothing is guessed from
        // tool membership, because stations from earlier packs stay on the device.
        station: function (href) {
          if (typeof href !== 'string') return null;
          var hash = href.indexOf('#') >= 0 ? href.slice(href.indexOf('#')) : '';
          var m = _selToolLinkRe.exec(hash.trim());
          if (!m || !m[2]) return null;
          var parts = m[2].split('&');
          for (var i = 0; i < parts.length; i++) {
            var kv = parts[i].split('=');
            if (kv[0] === 'station' && kv[1] && _selIsSafeKey(kv[1])) return kv[1];
          }
          return null;
        },
        href: function (toolId, stationId) {
          var out = '#sel-hub/' + String(toolId || '').replace(/[^A-Za-z0-9_-]/g, '');
          var st = String(stationId || '').replace(/[^A-Za-z0-9_.:-]/g, '');
          return st ? out + '?station=' + st : out;
        },
        // Ask the app to open the hub at a tool. Returns true when an opener
        // was available; the pending record is written either way so a hub
        // that mounts later still lands on the tool.
        open: function (toolId, label, stationId) {
          var id = typeof toolId === 'string' ? toolId : '';
          var st = typeof stationId === 'string' ? stationId : '';
          try { window.__alloSelHubPendingTool = (id || st) ? { toolId: id, label: label || '', stationId: st, at: Date.now() } : null; } catch (e) {}
          try { window.dispatchEvent(new CustomEvent(toolLinks.EVENT, { detail: { toolId: id, label: label || '', stationId: st } })); } catch (e) {}
          var opener = window.__alloSelHubOpener;
          if (typeof opener !== 'function') return false;
          try { opener(id); } catch (e) { return false; }
          return true;
        },
        // Read-and-clear, only when the tool can actually be shown. A tool
        // that has not registered yet stays pending until PENDING_TTL_MS.
        consumePending: function () {
          var p = window.__alloSelHubPendingTool;
          if (!p || typeof p !== 'object' || (!p.toolId && !p.stationId)) return null;
          var st = typeof p.stationId === 'string' ? p.stationId : '';
          var age = Date.now() - (Number(p.at) || 0);
          if (!p.toolId) { window.__alloSelHubPendingTool = null; return { toolId: '', label: p.label || '', stationId: st, status: 'ready' }; }
          if (window.SelHub.isRegistered(p.toolId)) { window.__alloSelHubPendingTool = null; return { toolId: p.toolId, label: p.label || '', stationId: st, status: 'ready' }; }
          // Ask the host loader what actually happened. It knows within a
          // second or two when a school filter blocks the file; without this
          // the student waited out the whole TTL and then read a false "not
          // available" with no way to retry.
          var hs = null;
          try {
            if (typeof window.__alloGetSelPluginState === 'function') hs = window.__alloGetSelPluginState(p.toolId);
          } catch (e) { hs = null; }
          var out = { toolId: p.toolId, label: p.label || '', stationId: st };
          if (hs && hs.status === 'error') {
            window.__alloSelHubPendingTool = null;
            out.status = 'failed';
            out.error = hs.error || '';
            return out;
          }
          // Downloaded but never registered: the file ran and threw, or
          // returned early. Registration happens while the script executes,
          // so a short grace after load is plenty.
          if (hs && hs.status === 'loaded' && hs.finishedAt && Date.now() - hs.finishedAt > toolLinks.LOADED_GRACE_MS) {
            window.__alloSelHubPendingTool = null;
            out.status = 'failed';
            out.error = __alloT('sel.hub.ui.load_did_not_start', 'The tool downloaded but did not start.');
            return out;
          }
          // The host settles every request within its own timeout, so while
          // it still reports "loading" keep waiting -- capped, in case it
          // never reports at all.
          var stillLoading = hs && hs.status === 'loading';
          if (age > toolLinks.PENDING_TTL_MS && (!stillLoading || age > toolLinks.PENDING_TTL_MS * 2)) {
            window.__alloSelHubPendingTool = null;
            out.status = hs ? 'failed' : 'unknown';
            if (hs) out.error = __alloT('sel.hub.ui.load_too_long', 'The tool took too long to load.');
            return out;
          }
          out.status = 'waiting';
          return out;
        },
        handleClick: function (event) {
          try {
            var target = event && event.target;
            if (!target || typeof target.closest !== 'function') return false;
            var a = target.closest('a[href]');
            if (!a) return false;
            var id = toolLinks.parse(a.getAttribute('href'));
            if (id === null) return false;
            event.preventDefault();
            event.stopPropagation();
            toolLinks.open(id, (a.textContent || '').trim().slice(0, 80), toolLinks.station(a.getAttribute('href')) || '');
            return true;
          } catch (e) { return false; }
        }
      };
      window.SelHub.toolLinks = toolLinks;
      try { document.addEventListener('click', toolLinks.handleClick, true); } catch (e) {}
    }

    window.AlloModules = window.AlloModules || {};
    window.AlloModules.SelHub = function SelHubModal(props) {
      // Tools probe this name as a text checker; a non-object argument is never props, so stop before any hook.
      if (!props || typeof props !== 'object') return null;
      var React = (typeof window !== 'undefined' && window.React) || require('react');
      var h = React.createElement;

      // ── Props from parent app ──
      var showSelHub      = props.showSelHub;
      var setShowSelHub   = props.setShowSelHub;
      var selHubTab       = props.selHubTab || 'explore';
      var setSelHubTab    = props.setSelHubTab;
      var selHubTool      = props.selHubTool || null;
      var setSelHubTool   = props.setSelHubTool;
      var addToast        = props.addToast;
      var gradeLevel      = props.gradeLevel || '5th Grade';
      var callGemini      = props.callGemini;
      var callTTS         = props.callTTS;
      var callImagen      = props.callImagen;
      var callGeminiVision = props.callGeminiVision;
      var _selAiOn        = _selAiUsable('text', callGemini);
      var _selToolNeedsMissingAi = function (id) { return !_selAiOn && !!_SEL_AI_ONLY_TOOLS[id]; };
      var onSafetyFlag    = props.onSafetyFlag || null; // connects to main app's handleAiSafetyFlag
      var studentCodename = props.studentCodename || 'student';
      var selectedVoice   = props.selectedVoice || null;
      // Drives renderSafetyDisclosure: tells AI-coach intros whether the
      // conversation is truly private (solo) or visible to a hosting
      // teacher (live session). No surveillance happens in solo mode.
      var activeSessionCode = props.activeSessionCode || null;
      // Station Builder, launch plans and station editing are for teachers. A host
      // that predates this prop passes nothing, and undefined keeps the old behavior.
      var selTeacherView = props.isTeacherMode !== false && !props.isIndependentMode && !props.isParentMode && !(typeof window !== 'undefined' && (window.__alloStudentView === true || Boolean(window.__alloQrStudentMode)));
      var t               = props.t || function(k) { return k; };

      // Publish the translator for the SHARED safety layer. Its render
      // functions take (h, band) and are called from ~100 sites across the
      // SEL tools, so they have no ctx to read `t` from. Assigning it here --
      // beside elPrimer / copyText / toolLinks above -- lets the crisis
      // banner and modal translate without touching a single call site.
      // NOTE: the default `t` above ECHOES THE KEY, so consumers must pass an
      // English fallback; sel_safety_layer.js does this via _sT().
      try { window.SelHub = window.SelHub || {}; window.SelHub.t = t; } catch (e) {}

      // Lucide icons from parent
      var ArrowLeft    = props.ArrowLeft;
      var X            = props.X;
      var Sparkles     = props.Sparkles;
      var Heart        = props.Heart;
      var GripVertical = props.GripVertical;

      // ── Hub-Level State ──
      // Start from the window slot, not {}: the host renders the hub only while
      // it is open, so it remounts on every open, and a project loaded while it
      // was closed has already put the student's tool data there. From {} the
      // mirror effect below overwrote that data before anything read it.
      var _selToolData  = React.useState(function () { try { var w = window.__alloflowSelToolData; return (w && typeof w === 'object' && !Array.isArray(w)) ? w : {}; } catch (e) { return {}; } });
      var selToolData   = _selToolData[0];
      var setSelToolData = _selToolData[1];

      var _selToolSearch  = React.useState('');
      var selToolSearch   = _selToolSearch[0];
      var setSelToolSearch = _selToolSearch[1];
      var _lastSearchCrisisRef = React.useRef('');
      var _stationCrisisFlaggedRef = React.useRef({});
      React.useEffect(function () {
        var crit = _selScanCriticalText(selToolSearch);
        if (!crit.triggered) {
          _lastSearchCrisisRef.current = '';
          return;
        }
        var sig = String(crit.matchedTerm || '') + ':' + selToolSearch.trim().slice(0, 60).toLowerCase();
        if (_lastSearchCrisisRef.current === sig) return;
        _lastSearchCrisisRef.current = sig;
        if (typeof onSafetyFlag === 'function') {
          try {
            onSafetyFlag({
              category: 'self_harm',
              match: crit.matchedTerm || 'crisis search',
              severity: 'critical',
              source: 'sel_hub_search',
              context: String(selToolSearch || '').slice(0, 100),
              timestamp: new Date().toISOString(),
              aiGenerated: false
            });
          } catch (e) {}
        }
      }, [selToolSearch, onSafetyFlag]);

      // Category filter (CASEL competencies)
      var _selCategoryFilter = React.useState(null); // null = show all
      var selCategoryFilter = _selCategoryFilter[0];
      var setSelCategoryFilter = _selCategoryFilter[1];

      // SEL Pathway state (teacher-configured curated sequences)
      var _selPathway = React.useState(null); // { name, tools[], objectives[] }
      var activePathway = _selPathway[0];
      var setActivePathway = _selPathway[1];
      var _selPathwayProgress = React.useState({});
      var pathwayProgress = _selPathwayProgress[0];
      var setPathwayProgress = _selPathwayProgress[1];
      // Optional self-checks last only for this pathway session; no text or scores.
      var _selPathwayCheck = React.useState({});
      var pathwayCheck = _selPathwayCheck[0];
      var setPathwayCheck = _selPathwayCheck[1];

      var _saveHealth = React.useState({});
      var saveHealth = _saveHealth[0], setSaveHealth = _saveHealth[1];
      var _projectSaveNotice = React.useState('');
      var projectSaveNotice = _projectSaveNotice[0], setProjectSaveNotice = _projectSaveNotice[1];
      // Every non-teacher session (student, QR student, independent, or parent)
      // routes personal SEL reflections, checkpoints, Share Packets, and usage to
      // sessionStorage so shared classroom devices never leak prior learners' data.
      var _selUseSessionStorage = !selTeacherView;
      function _selTargetStorage(key) {
        if (_selUseSessionStorage && (key === 'alloflow_sel_snapshots' || key === 'alloflow_student_artifacts' || key === 'alloflow_sel_station_progress' || key === 'alloflow_sel_tool_usage' || key === 'alloflow_sel_streak' || key === 'alloflow_sel_active_station' || key === 'alloflow_sel_stations')) {
          try { if (typeof sessionStorage !== 'undefined' && sessionStorage) return sessionStorage; } catch (e) {}
          return null;
        }
        try { if (typeof localStorage !== 'undefined' && localStorage) return localStorage; } catch (e) {}
        return null;
      }
      function writeLocalSel(key, value, remove) {
        var ok = true;
        try {
          var targetStore = _selTargetStorage(key);
          if (!targetStore) ok = false;
          else if (remove) targetStore.removeItem(key);
          else targetStore.setItem(key, JSON.stringify(value));
        } catch (e) { ok = false; }
        setSaveHealth(function (prev) { if (prev[key] === ok) return prev; var next = Object.assign({}, prev); next[key] = ok; return next; });
        return ok;
      }
      var _chooseNeed = React.useState('reset');
      var chooseNeed = _chooseNeed[0], setChooseNeed = _chooseNeed[1];
      var _chooseTime = React.useState('5');
      var chooseTime = _chooseTime[0], setChooseTime = _chooseTime[1];
      var _chooseResponse = React.useState('any');
      var chooseResponse = _chooseResponse[0], setChooseResponse = _chooseResponse[1];
      var _exampleBand = React.useState(gradeBand(gradeLevel));
      var exampleBand = _exampleBand[0], setExampleBand = _exampleBand[1];

      // Tool snapshots (save/load)
      var _selSnapshots = React.useState(function () {
        try {
          if (typeof window !== 'undefined' && Array.isArray(window.__alloflowSelSnapshots)) {
            return window.__alloflowSelSnapshots;
          }
        } catch (e) {}
        try {
          var snapStore = _selTargetStorage('alloflow_sel_snapshots');
          var raw = JSON.parse((snapStore ? snapStore.getItem('alloflow_sel_snapshots') : null) || '[]', _selJsonReviver);
          return Array.isArray(raw) ? raw : [];
        } catch (e) { return []; }
      });
      var selSnapshots  = _selSnapshots[0];
      var setSelSnapshots = _selSnapshots[1];

      function _readStudentArtifacts() {
        try {
          if (typeof window !== 'undefined' && Array.isArray(window.__alloflowStudentArtifacts)) {
            return window.__alloflowStudentArtifacts;
          }
        } catch (e) {}
        try {
          var artStore = _selTargetStorage('alloflow_student_artifacts');
          var rawArtifacts = JSON.parse((artStore ? artStore.getItem('alloflow_student_artifacts') : null) || '[]', _selJsonReviver);
          return Array.isArray(rawArtifacts) ? rawArtifacts : [];
        } catch (e) { return []; }
      }
      var _studentArtifacts = React.useState(_readStudentArtifacts);
      var studentArtifacts = _studentArtifacts[0];
      var setStudentArtifacts = _studentArtifacts[1];

      // XP system
      var _selXp = React.useState(0);
      var selXp  = _selXp[0];
      var setSelXp = _selXp[1];

      // Plugin-load progress tick — bumped by the allo-plugins-changed event the
      // lazy-loader fires after each sel_tool_*.js script finishes registering.
      // Forces the tile grid to re-render as plugins stream in on first hub-open.
      // The tool whose module failed to load, so the grid can say why and
      // offer a retry. A toast cannot carry a button.
      var _selLoadFailureState = React.useState(null);
      var selLoadFailure = _selLoadFailureState[0];
      var setSelLoadFailure = _selLoadFailureState[1];
      var _pluginProgress = React.useState(0);
      var _setPluginProgressTick = _pluginProgress[1];
      React.useEffect(function() {
        var cancelled = false;
        var handler = function(e) {
          if (e && e.detail && e.detail.label !== 'Sel') return;
          // Defer out of any in-progress React render (dispatchEvent runs
          // listeners synchronously): a direct setState here during a host
          // render trips "Cannot update a component while rendering". The tick
          // only refreshes the tile grid as plugins stream in — a microtask
          // defer is imperceptible and render-safe. Mirrors the StemLab fix.
          Promise.resolve().then(function() { if (!cancelled) _setPluginProgressTick(function(t) { return t + 1; }); });
        };
        window.addEventListener('allo-plugins-changed', handler);
        return function() { cancelled = true; window.removeEventListener('allo-plugins-changed', handler); };
      }, []);
      // A tool can be selected before its module has loaded: by another tool (the Anxiety Toolkit
      // sends a student who is not safe to Crisis Companion), by the host, or by a restored session.
      // Only a card click used to request the module, so those waited on "Loading tool..." forever.
      React.useEffect(function () {
        if (!selHubTool) return;
        if (_selToolNeedsMissingAi(selHubTool)) { if (typeof setSelHubTool === 'function') setSelHubTool(null); return; }
        try {
          if (window.SelHub && window.SelHub.isRegistered(selHubTool)) return;
          if (typeof window.__alloEnsureSelPluginLoaded === 'function') window.__alloEnsureSelPluginLoaded(selHubTool);
        } catch (e) {}
      }, [selHubTool]);

      var _viewportWidthState = React.useState(function() {
        try { return window.innerWidth || 1024; } catch (e) { return 1024; }
      });
      var viewportWidth = _viewportWidthState[0];
      var setViewportWidth = _viewportWidthState[1];
      React.useEffect(function() {
        function onResize() {
          try { setViewportWidth(window.innerWidth || 1024); } catch (e) {}
        }
        window.addEventListener('resize', onResize);
        return function() { window.removeEventListener('resize', onResize); };
      }, []);
      var isCompact = viewportWidth < 720;
      var isMidWidth = viewportWidth < 980;
      // The AlloBot floats above this dialog (z 10000 vs 9999) and parks at the top right, where the
      // header's buttons end: at its default spot it covered Close SEL Hub completely, so a click on
      // the X opened the bot's voice settings. While the bot overlaps the header, the header leaves
      // that side free. Measured, not assumed: the student can drag the bot anywhere, or hide it.
      var _botClearState = React.useState(null);
      var botClear = _botClearState[0]; var setBotClear = _botClearState[1];
      var _selHeaderRef = React.useRef(null);
      React.useEffect(function () {
        if (!showSelHub) { setBotClear(null); return; }
        function measure() {
          var next = null;
          try {
            var hdr = _selHeaderRef.current;
            var bot = document.querySelector('[data-allobot-control-surface="true"]');
            if (hdr && bot) {
              var hr = hdr.getBoundingClientRect();
              var box = null;
              // The control ring sits outside the bot's own box.
              [bot].concat(Array.prototype.slice.call(bot.querySelectorAll('button'))).forEach(function (el) {
                var r = el.getBoundingClientRect();
                if (!r.width || !r.height) return;
                box = box ? { l: Math.min(box.l, r.left), r: Math.max(box.r, r.right), t: Math.min(box.t, r.top), b: Math.max(box.b, r.bottom) } : { l: r.left, r: r.right, t: r.top, b: r.bottom };
              });
              if (box && box.t < hr.bottom && box.b > hr.top && box.l < hr.right && box.r > hr.left) {
                next = (box.l + box.r) / 2 > (hr.left + hr.right) / 2
                  ? { side: 'right', px: Math.ceil(hr.right - box.l) + 8 }
                  : { side: 'left', px: Math.ceil(box.r - hr.left) + 8 };
              }
            }
          } catch (e) { next = null; }
          setBotClear(function (prev) {
            if (!prev && !next) return prev;
            if (prev && next && prev.side === next.side && Math.abs(prev.px - next.px) < 4) return prev;
            return next;
          });
        }
        measure();
        var timer = setInterval(measure, 1000);
        window.addEventListener('resize', measure);
        return function () { clearInterval(timer); window.removeEventListener('resize', measure); };
      }, [showSelHub]);

      // ── CHANGE 1: Ephemerality explainer state ──
      // Surfaces a first-run modal explaining that work is lost without Export.
      // Re-shows after 20 min of active use with no export. SessionStorage
      // tracks whether the user has dismissed it this session; an activity
      // timestamp ref + 60-sec interval handles the re-prompt.
      var _showEphemeralExplainer = React.useState(false);
      var showEphemeralExplainer = _showEphemeralExplainer[0];
      var setShowEphemeralExplainer = _showEphemeralExplainer[1];
      var _lastActivityRef = React.useRef(Date.now());
      var _lastExportRef = React.useRef((function() {
        try {
          var saved = Number(sessionStorage.getItem('alloflow_sel_last_export_at'));
          if (saved > 0) return saved;
        } catch (e) {}
        return 0;
      })());

      // ── CHANGE 2: Unsaved-changes indicator state ──
      // True when any tool/snapshot/artifact/xp state has changed since the last
      // export. Cleared on alloflow-sel-exported event. Suppressed for the
      // first render so a fresh hub-open doesn't immediately flag dirty.
      var _isDirty = React.useState(false);
      var isDirty = _isDirty[0];
      var setIsDirty = _isDirty[1];
      var _showDirtyTooltip = React.useState(false);
      var showDirtyTooltip = _showDirtyTooltip[0];
      var setShowDirtyTooltip = _showDirtyTooltip[1];
      var _firstRenderRef = React.useRef(true);

      // ── CHANGE 3: For-Educators modal state ──
      var _showForEducators = React.useState(false);
      var showForEducators = _showForEducators[0];
      var setShowForEducators = _showForEducators[1];
      var _showClearSelConfirm = React.useState(false);
      var showClearSelConfirm = _showClearSelConfirm[0];
      var setShowClearSelConfirm = _showClearSelConfirm[1];
      function closeClearSelConfirm() {
        setShowClearSelConfirm(false);
        setTimeout(function() {
          var clearButton = document.getElementById('sel-clear-all-data-button');
          if (clearButton && clearButton.focus) clearButton.focus();
        }, 0);
      }
      var _showSharePacket = React.useState(false);
      var showSharePacket = _showSharePacket[0];
      var setShowSharePacket = _showSharePacket[1];
      var _packetSelections = React.useState({});
      var packetSelections = _packetSelections[0];
      var setPacketSelections = _packetSelections[1];
      var _packetSavedNotice = React.useState('');
      var packetSavedNotice = _packetSavedNotice[0];
      var setPacketSavedNotice = _packetSavedNotice[1];
      var _activeSharePacketArtifactId = React.useState(null);
      var activeSharePacketArtifactId = _activeSharePacketArtifactId[0];
      var setActiveSharePacketArtifactId = _activeSharePacketArtifactId[1];

      // Listen for export events fired by either the parent app or our own
      // Export-now CTA. Clears dirty + resets the 20-min idle-export timer.
      React.useEffect(function() {
        function onExported() {
          setProjectSaveNotice('The host reported a completed project save. Unfinished station drafts remain on this device.');
          setIsDirty(false);
          _lastExportRef.current = Date.now();
          try { sessionStorage.setItem('alloflow_sel_last_export_at', String(Date.now())); } catch (e) {}
        }
        window.addEventListener('alloflow-sel-exported', onExported);
        // Also treat the host's project-save event as an export.
        window.addEventListener('alloflow-project-saved', onExported);
        return function() {
          window.removeEventListener('alloflow-sel-exported', onExported);
          window.removeEventListener('alloflow-project-saved', onExported);
        };
      }, []);

      // First-run ephemeral explainer: show on hub open if never seen.
      // Teachers remember dismissal in localStorage (once per device); students keep sessionStorage for shared devices.
      React.useEffect(function() {
        if (!showSelHub) return;
        var seen = false;
        try { seen = sessionStorage.getItem('alloflow_sel_seen_ephemeral_explainer') === '1'; } catch (e) {}
        if (!seen && selTeacherView) {
          try { seen = localStorage.getItem('alloflow_sel_seen_ephemeral_explainer') === '1'; } catch (e) {}
        }
        if (!seen) setShowEphemeralExplainer(true);
      }, [showSelHub, selTeacherView]);

      // Track user activity (pointer / key / touch) so the 20-min idle
      // check measures *active* use, not wall-clock time.
      React.useEffect(function() {
        if (!showSelHub) return;
        function bump() { _lastActivityRef.current = Date.now(); }
        window.addEventListener('pointerdown', bump, { passive: true });
        window.addEventListener('keydown', bump, { passive: true });
        window.addEventListener('touchstart', bump, { passive: true });
        return function() {
          window.removeEventListener('pointerdown', bump);
          window.removeEventListener('keydown', bump);
          window.removeEventListener('touchstart', bump);
        };
      }, [showSelHub]);

      // 60-sec interval: if 20+ min of active use has elapsed with no export
      // and the explainer isn't already open, re-surface it.
      React.useEffect(function() {
        if (!showSelHub) return;
        var TWENTY_MIN = 20 * 60 * 1000;
        var interval = setInterval(function() {
          // Never inside an activity: it popped up mid-journal and took the student's focus.
          if (showEphemeralExplainer || selHubTool) return;
          var now = Date.now();
          var sinceActivity = now - _lastActivityRef.current;
          var sinceExport = now - (_lastExportRef.current || 0);
          // Active in the last 60 sec AND no export in 20 min
          if (sinceActivity < 60000 && sinceExport > TWENTY_MIN) {
            alloSaveFocus(); // "Got it" returns focus here, not to For Educators
            setShowEphemeralExplainer(true);
          }
        }, 60000);
        return function() { clearInterval(interval); };
      }, [showSelHub, showEphemeralExplainer, selHubTool]);

      // Tab-trap + ESC for the ephemeral explainer, For-Educators modal, and share packet builder.
      React.useEffect(function() {
        if (!showEphemeralExplainer && !showForEducators && !showClearSelConfirm && !showSharePacket) return;
        function onKey(e) {
          if (e.key === 'Escape') {
            if (showClearSelConfirm) { closeClearSelConfirm(); }
            else if (showSharePacket) { setShowSharePacket(false); alloRestoreOrFocusSelHubStart(); }
            else if (showForEducators) { setShowForEducators(false); alloRestoreOrFocusSelHubStart(); }
            else if (showEphemeralExplainer) {
              setShowEphemeralExplainer(false);
              var _dismissNow = Date.now();
              try {
                sessionStorage.setItem('alloflow_sel_seen_ephemeral_explainer', '1');
                if (selTeacherView) localStorage.setItem('alloflow_sel_seen_ephemeral_explainer', '1');
                sessionStorage.setItem('alloflow_sel_last_export_at', String(_dismissNow));
              } catch (err) {}
              _lastActivityRef.current = _dismissNow;
              _lastExportRef.current = _dismissNow;
              alloRestoreOrFocusSelHubStart();
            }
            return;
          }
          if (e.key === 'Tab') {
            var modalId = showClearSelConfirm ? 'sel-clear-data-confirm-modal' : (showSharePacket ? 'sel-share-packet-modal' : (showForEducators ? 'sel-for-educators-modal' : 'sel-ephemeral-explainer-modal'));
            var modal = document.getElementById(modalId);
            if (!modal) return;
            var allCandidates = modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
            var focusable = Array.prototype.filter.call(allCandidates, function(el) {
              if (!el || el.hidden || el.getAttribute('aria-hidden') === 'true') return false;
              if (el.closest && el.closest('[hidden], [inert]')) return false;
              return (el.offsetParent !== null) || (typeof el.getClientRects === 'function' && el.getClientRects().length > 0);
            });
            if (focusable.length === 0) return;
            var first = focusable[0];
            var last = focusable[focusable.length - 1];
            if (!modal.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
            else if (e.shiftKey && (document.activeElement === first || document.activeElement === modal)) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          }
        }
        document.addEventListener('keydown', onKey);
        // Focus the primary action on open.
        var focusTimer = setTimeout(function() {
          var modalId = showClearSelConfirm ? 'sel-clear-data-confirm-modal' : (showSharePacket ? 'sel-share-packet-modal' : (showForEducators ? 'sel-for-educators-modal' : 'sel-ephemeral-explainer-modal'));
          var modal = document.getElementById(modalId);
          if (modal) {
            var primary = modal.querySelector('[data-primary-action]') || modal.querySelector('button');
            if (primary) { try { primary.focus(); } catch (e2) {} }
          }
        }, 50);
        return function() { clearTimeout(focusTimer); document.removeEventListener('keydown', onKey); };
      }, [showEphemeralExplainer, showForEducators, showClearSelConfirm, showSharePacket]);

      function awardSelXP(amount) {
        var pts = amount || 5;
        setSelXp(function(prev) { return prev + pts; });
        if (typeof addToast === 'function') addToast('+' + pts + ' SEL XP!', 'success');
      }

      function getSelXP() { return selXp; }

      // ── SEL Stations (custom teacher-authored bundles, parallel to STEM Lab Stations) ──
      // Pulls from props.activeStation when parent passes one (e.g. clicked from sidebar).
      // Otherwise use the station library for the current teacher or learner session.
      var SEL_QUEST_TYPES = [
        { id: 'xpThreshold',    label: 'Earn SEL XP',     icon: '⭐', paramLabel: 'XP Target', defaultVal: 30, unit: 'XP' },
        { id: 'timeSpent',      label: 'Spend Time',      icon: '⏱', paramLabel: 'Minutes',   defaultVal: 5,  unit: 'min' },
        { id: 'freeResponse',   label: 'Reflection',      icon: '✍️', paramLabel: 'Min Characters', defaultVal: 30, unit: 'chars' },
        { id: 'manualComplete', label: 'Mark Complete',   icon: '✅', paramLabel: '',          defaultVal: '', unit: '' }
      ];

      var _savedStations = React.useState(function () {
        // Read the same storage the project importer writes. A learner's session
        // must not read or replace the teacher's device library. The window slot
        // also covers a newly opened file when storage is blocked or full.
        var slot = window.__alloflowSelStations;
        if (_selUseSessionStorage && Array.isArray(slot)) return slot;
        var fromStorage = null;
        try {
          var stationStore = _selTargetStorage('alloflow_sel_stations');
          fromStorage = JSON.parse((stationStore && stationStore.getItem('alloflow_sel_stations')) || 'null', _selJsonReviver);
        } catch (e) { fromStorage = null; }
        if (Array.isArray(fromStorage) && fromStorage.length) return fromStorage;
        if (Array.isArray(slot) && slot.length) return slot;
        return Array.isArray(fromStorage) ? fromStorage : [];
      });
      var savedStations = _savedStations[0]; var setSavedStations = _savedStations[1];

      // ── Engagement state: daily streak + per-tool usage counts ──
      // Persistence model:
      //   1. localStorage works in normal browsers AND within a single
      //      Canvas session — but Canvas wipes localStorage between sessions.
      //   2. The host's executeSaveFile / handleLoadProject pipeline picks up
      //      `window.__alloflowSelEngagement` and serializes it into the
      //      project JSON, which IS preserved across Canvas sessions.
      //   3. On mount we prefer the window slot (means a project was just
      //      loaded), then fall back to localStorage. We mirror every change
      //      back to both so the next save round-trip and the next session
      //      both work.
      function _selReadInitial() {
        try {
          if (typeof window !== 'undefined' && window.__alloflowSelEngagement) {
            return window.__alloflowSelEngagement;
          }
        } catch (e) {}
        var streak = { count: 0, longest: 0, lastDate: null };
        var toolUsage = {};
        try {
          var streakStore = _selTargetStorage('alloflow_sel_streak');
          var rawS = JSON.parse((streakStore ? streakStore.getItem('alloflow_sel_streak') : null) || '{}', _selJsonReviver);
          if (rawS && typeof rawS === 'object' && !Array.isArray(rawS)) {
            streak = { count: Number(rawS.count) || 0, longest: Number(rawS.longest) || 0, lastDate: rawS.lastDate || null };
          }
        } catch (e) {}
        try {
          var usageStore = _selTargetStorage('alloflow_sel_tool_usage');
          var parsedUsage = JSON.parse((usageStore ? usageStore.getItem('alloflow_sel_tool_usage') : null) || '{}', _selJsonReviver);
          toolUsage = (parsedUsage && typeof parsedUsage === 'object' && !Array.isArray(parsedUsage)) ? parsedUsage : {};
        } catch (e) {}
        return { streak: streak, toolUsage: toolUsage };
      }
      var _selInitial = _selReadInitial();
      var _selStreak = React.useState(_selInitial.streak || { count: 0, longest: 0, lastDate: null });
      var selStreak = _selStreak[0]; var setSelStreak = _selStreak[1];

      var _selToolUsage = React.useState(_selInitial.toolUsage || {});
      var selToolUsage = _selToolUsage[0]; var setSelToolUsage = _selToolUsage[1];

      // Mark dirty when the learner's work changes (after first render).
      // selToolUsage is left out on purpose: it only counts tool opens, so it
      // made "Unsaved changes" appear the moment a tool was opened. It is still
      // kept: trackToolOpen writes localStorage, the next effect fills the save slot.
      React.useEffect(function() {
        if (_firstRenderRef.current) {
          _firstRenderRef.current = false;
          return;
        }
        setIsDirty(true);
      }, [selToolData, selSnapshots, studentArtifacts, selXp]);

      // Mirror state changes to the window slot so the host save flow can
      // serialize it into the project JSON. The _ts stamp lets the host
      // skip emitting a SEL block when nothing has changed.
      React.useEffect(function () {
        try {
          window.__alloflowSelEngagement = { streak: selStreak, toolUsage: selToolUsage, _ts: Date.now() };
        } catch (e) {}
      }, [selStreak, selToolUsage]);

      // Persist tool snapshots locally and mirror them to the host save slot.
      React.useEffect(function () {
        writeLocalSel('alloflow_sel_snapshots', selSnapshots || []);
        try { window.__alloflowSelSnapshots = Array.isArray(selSnapshots) ? selSnapshots : []; } catch (e) {}
      }, [selSnapshots]);

      // Shared student-authored artifacts registry. SEL writes share packets;
      // AlloHaven reads the registry as a read-only portfolio shelf.
      React.useEffect(function () {
        var artifacts = Array.isArray(studentArtifacts) ? studentArtifacts : [];
        writeLocalSel('alloflow_student_artifacts', artifacts);
        try {
          window.__alloflowStudentArtifacts = artifacts;
          window.dispatchEvent(new CustomEvent('alloflow-student-artifacts-changed', { detail: { source: 'sel_hub' } }));
        } catch (e) {}
      }, [studentArtifacts]);

      // Hot-reload from a project JSON load mid-session: misc_handlers
      // dispatches this event after writing window.__alloflowSelEngagement.
      React.useEffect(function () {
        function onRestore() {
          try {
            var w = window.__alloflowSelEngagement || {};
            setSelStreak(w.streak || { count: 0, longest: 0, lastDate: null });
            setSelToolUsage(w.toolUsage || {});
          } catch (e) {}
        }
        window.addEventListener('alloflow-sel-engagement-restored', onRestore);
        return function () { window.removeEventListener('alloflow-sel-engagement-restored', onRestore); };
      }, []);

      // Same hot-reload path for saved tool snapshots.
      React.useEffect(function () {
        function onSnapshotRestore() {
          try {
            var w = window.__alloflowSelSnapshots;
            setSelSnapshots(Array.isArray(w) ? w : []);
          } catch (e) {}
        }
        window.addEventListener('alloflow-sel-snapshots-restored', onSnapshotRestore);
        return function () { window.removeEventListener('alloflow-sel-snapshots-restored', onSnapshotRestore); };
      }, []);

      React.useEffect(function () {
        function onStudentArtifactsRestore() {
          try {
            var w = window.__alloflowStudentArtifacts;
            if (Array.isArray(w)) setStudentArtifacts(w);
          } catch (e) {}
        }
        window.addEventListener('alloflow-student-artifacts-restored', onStudentArtifactsRestore);
        window.addEventListener('alloflow-student-artifacts-changed', onStudentArtifactsRestore);
        return function () {
          window.removeEventListener('alloflow-student-artifacts-restored', onStudentArtifactsRestore);
          window.removeEventListener('alloflow-student-artifacts-changed', onStudentArtifactsRestore);
        };
      }, []);

      // The active station survives closing the hub (module memo) and a reload
      // (localStorage). A Crew self-check is a week-long commitment, and the
      // time step only counts while the station is active, so a student who
      // comes back on Thursday must find the station where they left it.
      // "Exit station", or the station's record being removed, clears it.
      var _activeStationId = React.useState(function () {
        var id = _selActiveStationMemo;
        if (!id) { try { var activeStore = _selTargetStorage('alloflow_sel_active_station'); id = (activeStore ? activeStore.getItem('alloflow_sel_active_station') : null) || null; } catch (e) { id = null; } }
        if (typeof id !== 'string' || !id) return null;
        var list = _savedStations[0];
        return Array.isArray(list) && list.some(function (st) { return st && st.id === id; }) ? id : null;
      });
      var activeStationId = _activeStationId[0]; var setActiveStationId = _activeStationId[1];
      var _stationResumedRef = React.useRef(!!activeStationId);
      React.useEffect(function () {
        _selActiveStationMemo = activeStationId || null;
        try {
          var activeStore = _selTargetStorage('alloflow_sel_active_station');
          if (activeStore) {
            if (activeStationId) activeStore.setItem('alloflow_sel_active_station', activeStationId);
            else activeStore.removeItem('alloflow_sel_active_station');
          }
        } catch (e) {}
      }, [activeStationId]);
      React.useEffect(function () {
        if (activeStationId && !savedStations.some(function (st) { return st && st.id === activeStationId; })) setActiveStationId(null);
      }, [savedStations, activeStationId]);
      var activeStation = (function () {
        if (!activeStationId) return null;
        return savedStations.find(function (s) { return s.id === activeStationId; }) || null;
      })();
      // A station may declare the grade its tools were written for (a Crew Launch pack is 6-8).
      // While it is active the hub hands tools that grade, not the app-wide setting, which stays
      // '5th Grade' until a teacher changes it and also drives text leveling elsewhere.
      var toolGradeLevel = (activeStation && typeof activeStation.gradeLevel === 'string' && activeStation.gradeLevel.trim()) || gradeLevel;
      React.useEffect(function () { setExampleBand(gradeBand(toolGradeLevel)); }, [toolGradeLevel]);

      var _questProgress = React.useState(function () {
        // localStorage first; the host's window slot when storage is blocked or
        // empty (misc_handlers writes both on project load; see savedStations).
        var fromStorage = null;
        try { var progStore = _selTargetStorage('alloflow_sel_station_progress'); fromStorage = JSON.parse((progStore ? progStore.getItem('alloflow_sel_station_progress') : null) || 'null', _selJsonReviver); } catch (e) { fromStorage = null; }
        if (fromStorage && typeof fromStorage === 'object' && !Array.isArray(fromStorage) && Object.keys(fromStorage).length) return fromStorage;
        var slot = window.__alloflowSelProgress;
        if (slot && typeof slot === 'object' && !Array.isArray(slot) && Object.keys(slot).length) return slot;
        return fromStorage && typeof fromStorage === 'object' && !Array.isArray(fromStorage) ? fromStorage : {};
      });
      var questProgress = _questProgress[0]; var setQuestProgress = _questProgress[1];

      // Builder state — only used in teacher mode
      var _builderOpen = React.useState(false);
      var builderOpen = _builderOpen[0]; var setBuilderOpen = _builderOpen[1];
      var _builderName = React.useState('');
      var builderName = _builderName[0]; var setBuilderName = _builderName[1];
      var _builderNote = React.useState('');
      var builderNote = _builderNote[0]; var setBuilderNote = _builderNote[1];
      var _builderTools = React.useState({});
      var builderTools = _builderTools[0]; var setBuilderTools = _builderTools[1];
      var _builderQuests = React.useState([]);
      var builderQuests = _builderQuests[0]; var setBuilderQuests = _builderQuests[1];

      var _recoverableDraft = React.useState(function () {
        try {
          var draft = JSON.parse(localStorage.getItem('alloflow_sel_builder_draft') || 'null', _selJsonReviver);
          if (!draft || draft.version !== 1 || typeof draft.name !== 'string' || typeof draft.note !== 'string' || !draft.tools || Array.isArray(draft.tools) || typeof draft.tools !== 'object' || !Array.isArray(draft.quests)) return null;
          if (!draft.quests.every(function (q) { return q && typeof q.qid === 'string' && typeof q.type === 'string'; })) return null;
          return draft;
        } catch (e) { return null; }
      });
      var recoverableDraft = _recoverableDraft[0], setRecoverableDraft = _recoverableDraft[1];
      // ★The Custom Stations panel used `open={builderOpen || recoverableDraft
      // || savedStations.length > 0}` with no onToggle. `open` is CONTROLLED in
      // React, so once a teacher with no saved stations opened the builder and
      // cancelled, all three went false, the panel was forced shut, and the
      // "+ Build a Custom Station" button inside it became unreachable — a
      // click on the summary opened the DOM element but the next render slammed
      // it closed again. This records the teacher's own toggle so their choice
      // survives a re-render; the three signals below still FORCE it open.
      var _stationsPanelOpen = React.useState(false);
      var stationsPanelOpen = _stationsPanelOpen[0], setStationsPanelOpen = _stationsPanelOpen[1];
      // Same pattern for the catalog's two folds (2026-11-23): "More ways to explore"
      // (Help me choose, skill areas, pathways), its inner skill-area fold, and the
      // teacher-only "Teacher tools" fold (launch plans + Custom SEL Stations).
      var _selMoreWaysOpen = React.useState(false);
      var selMoreWaysOpen = _selMoreWaysOpen[0], setSelMoreWaysOpen = _selMoreWaysOpen[1];
      var _selBrowseAreaOpen = React.useState(false);
      var selBrowseAreaOpen = _selBrowseAreaOpen[0], setSelBrowseAreaOpen = _selBrowseAreaOpen[1];
      var _selTeacherToolsOpen = React.useState(false);
      var selTeacherToolsOpen = _selTeacherToolsOpen[0], setSelTeacherToolsOpen = _selTeacherToolsOpen[1];
      var _selScopeOpen = React.useState(false);
      var selScopeOpen = _selScopeOpen[0], setSelScopeOpen = _selScopeOpen[1];
      var _selScopeBand = React.useState(function () {
        var gb = gradeBand(toolGradeLevel);
        return gb === 'elementary' ? 'K-5' : gb === 'high' ? '9-12' : '6-8';
      });
      var selScopeBand = _selScopeBand[0], setSelScopeBand = _selScopeBand[1];
      var _selScopeWeek = React.useState(1);
      var selScopeWeek = _selScopeWeek[0], setSelScopeWeek = _selScopeWeek[1];
      var _selScopeLang = React.useState('en');
      var selScopeLang = _selScopeLang[0], setSelScopeLang = _selScopeLang[1];
      var _selScopeRev = React.useState(0);
      var selScopeRev = _selScopeRev[0], setSelScopeRev = _selScopeRev[1];
      function _ensureSelScopeScript() {
        if (window.AlloSelScopeSequence30Wk && typeof window.AlloSelScopeSequence30Wk.getLesson === 'function') {
          return Promise.resolve(window.AlloSelScopeSequence30Wk);
        }
        return new Promise(function (resolve) {
          try {
            var existing = document.querySelector('script[data-allo-sel-scope="1"]');
            if (existing) {
              existing.addEventListener('load', function () { setSelScopeRev(function (n) { return n + 1; }); resolve(window.AlloSelScopeSequence30Wk || null); });
              existing.addEventListener('error', function () { resolve(null); });
              return;
            }
            var sc = document.createElement('script');
            sc.src = 'packets_sel_scope_sequence.js';
            sc.async = true;
            sc.setAttribute('data-allo-sel-scope', '1');
            sc.onload = function () { setSelScopeRev(function (n) { return n + 1; }); resolve(window.AlloSelScopeSequence30Wk || null); };
            sc.onerror = function () { resolve(null); };
            (document.head || document.body).appendChild(sc);
          } catch (_) { resolve(null); }
        });
      }
      function _downloadSelScopeHtml(htmlStr, fileName) {
        try {
          var blob = new Blob([htmlStr], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 5000);
          if (typeof addToast === 'function') addToast('Saved ' + fileName, 'success');
        } catch (_) {}
      }
      var _builderUndo = React.useState([]);
      var builderUndo = _builderUndo[0], setBuilderUndo = _builderUndo[1];
      var _removedStations = React.useState([]);
      var removedStations = _removedStations[0], setRemovedStations = _removedStations[1];
      var stationRemovalOrder = React.useRef([]);
      var draftRemovalPending = React.useRef(false);
      React.useEffect(function () {
        if (!builderOpen) return;
        draftRemovalPending.current = false;
        var draft = { version: 1, name: builderName, note: builderNote, tools: builderTools, quests: builderQuests };
        var savedDraft = writeLocalSel('alloflow_sel_builder_draft', draft);
        if (savedDraft) setRecoverableDraft(draft);
      }, [builderOpen, builderName, builderNote, builderTools, builderQuests]);
      function discardBuilderDraft() {
        // Only hold the recovery prompt when a real storage backend exists and
        // deletion actually failed; when storage is unavailable (e.g. sandboxed
        // iframe), nothing was persisted to disk, so clearing must not trap the
        // builder behind an undismissable banner.
        var draftStore = _selTargetStorage('alloflow_sel_builder_draft');
        if (draftStore) {
          draftRemovalPending.current = !writeLocalSel('alloflow_sel_builder_draft', null, true);
          if (!draftRemovalPending.current) setRecoverableDraft(null);
        } else {
          draftRemovalPending.current = false;
          setRecoverableDraft(null);
        }
        setBuilderOpen(false); setBuilderName(''); setBuilderNote(''); setBuilderTools({}); setBuilderQuests([]); setBuilderUndo([]);
        _builderToolConfigRef.current = null;
        // Cancelling returns to the panel the builder was opened FROM, so keep
        // it expanded. Without this a teacher with no saved stations cancels
        // into a collapsed panel and cannot find "Build a Custom Station".
        setStationsPanelOpen(true);
      }
      function restoreBuilderDraft() {
        if (!recoverableDraft) return;
        setBuilderName(recoverableDraft.name); setBuilderNote(recoverableDraft.note);
        setBuilderTools(recoverableDraft.tools); setBuilderQuests(prepareBuilderSteps(recoverableDraft.quests));
        setBuilderUndo([]); setBuilderOpen(true); alloFocusStationNameInput();
        announceToSR('Authoring draft restored.');
      }
      function removeBuilderSteps(ids) {
        var removed = [];
        builderQuests.forEach(function (q, index) { if (ids.indexOf(q.qid) >= 0) removed.push({ step: q, index: index }); });
        if (!removed.length) return;
        setBuilderUndo(function (prev) { return prev.concat([removed]); });
        setBuilderQuests(function (prev) { return prev.filter(function (q) { return ids.indexOf(q.qid) < 0; }); });
        announceToSR('Steps removed. Undo is available while this draft is open.');
      }
      function undoBuilderRemoval() {
        var removed = builderUndo[builderUndo.length - 1];
        if (!removed) return;
        setBuilderQuests(function (prev) {
          var next = prev.slice();
          removed.forEach(function (item) {
            if (!next.some(function (q) { return q.qid === item.step.qid; })) next.splice(Math.min(item.index, next.length), 0, item.step);
          });
          return next;
        });
        setBuilderUndo(function (prev) { return prev.slice(0, -1); });
        announceToSR('Removed steps restored; later edits are kept.');
        setTimeout(function () { var el = document.querySelector('[data-builder-step-id] > summary'); if (el) el.focus(); }, 0);
      }
      var builderStepCounter = React.useRef(0);
      function prepareBuilderSteps(steps) {
        return steps.map(function (q) {
          return Object.assign({}, q, {
            qid: 'draft_' + Date.now() + '_' + (++builderStepCounter.current),
            params: Object.assign({}, q.params || {})
          });
        });
      }
      // Teacher content a copied station carries (station.toolConfig, see _selSetStationToolConfig).
      var _builderToolConfigRef = React.useRef(null);
      function adaptStationCopy(station) {
        if (builderOpen || recoverableDraft) return;
        _builderToolConfigRef.current = station.toolConfig && typeof station.toolConfig === 'object' && !Array.isArray(station.toolConfig) ? station.toolConfig : null;
        setBuilderUndo([]);
        var selected = {};
        (station.tools || []).forEach(function (id) { selected[id] = true; });
        alloSaveFocus();
        setBuilderName(station.name + ' — adapted');
        setBuilderNote(station.teacherNote || '');
        setBuilderTools(selected);
        setBuilderQuests(prepareBuilderSteps(station.quests || []));
        setBuilderOpen(true);
        announceToSR('Station copy ready to adapt. The original station and its progress are kept.');
        alloFocusStationNameInput();
      }
      function updateBuilderStep(qid, patch) {
        setBuilderQuests(function (prev) {
          return prev.map(function (q) { return q.qid === qid ? Object.assign({}, q, patch) : q; });
        });
      }
      function moveBuilderStep(qid, direction) {
        setBuilderQuests(function (prev) {
          var next = prev.slice();
          var index = next.findIndex(function (q) { return q.qid === qid; });
          var target = index + direction;
          if (index < 0 || target < 0 || target >= next.length) return prev;
          next.splice(target, 0, next.splice(index, 1)[0]);
          return next;
        });
        announceToSR('Practice step moved ' + (direction < 0 ? 'earlier.' : 'later.'));
      }
      function moveBuilderTool(id, direction) {
        setBuilderTools(function (prev) {
          var ids = Object.keys(prev).filter(function (key) { return prev[key]; });
          var index = ids.indexOf(id), target = index + direction;
          if (index < 0 || target < 0 || target >= ids.length) return prev;
          ids.splice(target, 0, ids.splice(index, 1)[0]);
          var next = {};
          ids.forEach(function (key) { next[key] = true; });
          return next;
        });
        announceToSR('Activity moved ' + (direction < 0 ? 'earlier.' : 'later.'));
      }

      // Persist saved stations to the scoped store and to the window slot the
      // host save pipeline reads. Without the window mirror, executeSaveFile
      // can't include stations in the project JSON, so they vanish whenever
      // Canvas wipes localStorage between sessions.
      React.useEffect(function () {
        writeLocalSel('alloflow_sel_stations', savedStations);
        try { window.__alloflowSelStations = savedStations; } catch (e) {}
      }, [savedStations]);

      // Persist quest progress to localStorage AND to the window slot. Same
      // Canvas-survival reason as savedStations above.
      React.useEffect(function () {
        writeLocalSel('alloflow_sel_station_progress', questProgress);
        try { window.__alloflowSelProgress = questProgress; } catch (e) {}
      }, [questProgress]);

      // Hot-reload from a project JSON load mid-session for SEL stations:
      // misc_handlers dispatches this after writing window.__alloflowSelStations.
      React.useEffect(function () {
        function onStationsRestore() {
          try {
            var w = window.__alloflowSelStations;
            setSavedStations(Array.isArray(w) ? w : []);
          } catch (e) {}
        }
        window.addEventListener('alloflow-sel-stations-restored', onStationsRestore);
        return function () { window.removeEventListener('alloflow-sel-stations-restored', onStationsRestore); };
      }, []);

      // Same hot-reload for quest progress.
      React.useEffect(function () {
        function onProgressRestore() {
          try {
            var w = window.__alloflowSelProgress;
            setQuestProgress(w && typeof w === 'object' && !Array.isArray(w) ? w : {});
          } catch (e) {}
        }
        window.addEventListener('alloflow-sel-progress-restored', onProgressRestore);
        return function () { window.removeEventListener('alloflow-sel-progress-restored', onProgressRestore); };
      }, []);

      // Hot-reload for per-tool state. The hub keeps an aggregate selToolData
      // state object that gets pushed into ctx.toolData for each tool render.
      // When a project loads, window.__alloflowSelToolData has the full map
      // keyed by toolId — pull it into React state so the next render of any
      // open tool sees its restored slice.
      React.useEffect(function () {
        function onToolDataRestore() {
          try {
            var w = window.__alloflowSelToolData;
            setSelToolData(w && typeof w === 'object' && !Array.isArray(w) ? w : {});
          } catch (e) {}
        }
        window.addEventListener('alloflow-sel-tooldata-restored', onToolDataRestore);
        window.addEventListener('alloflow-sel-tooldata-changed', onToolDataRestore);
        return function () {
          window.removeEventListener('alloflow-sel-tooldata-restored', onToolDataRestore);
          window.removeEventListener('alloflow-sel-tooldata-changed', onToolDataRestore);
        };
      }, []);

      // Mirror the hub's aggregate per-tool state into the window slot the
      // host save pipeline reads. Same Canvas-survival pattern as the
      // engagement / stations / progress mirrors above.
      React.useEffect(function () {
        try { window.__alloflowSelToolData = selToolData; } catch (e) {}
      }, [selToolData]);

      // ── Daily streak tick ──
      // When the SEL Hub opens on a new calendar day, increment the streak
      // (or reset to 1 if the gap is > 1 day). Same-day re-opens are no-ops.
      React.useEffect(function () {
        if (!showSelHub) return;
        var today = new Date().toDateString();
        if (selStreak.lastDate === today) return;
        var newCount = 1;
        if (selStreak.lastDate) {
          var diffMs = new Date(today).getTime() - new Date(selStreak.lastDate).getTime();
          var diffDays = Math.round(diffMs / 86400000);
          if (diffDays === 1) newCount = (Number(selStreak.count) || 0) + 1;
        }
        var next = { count: newCount, longest: Math.max(newCount, Number(selStreak.longest) || 0), lastDate: today };
        setSelStreak(next);
        try { var streakStore = _selTargetStorage('alloflow_sel_streak'); if (streakStore) streakStore.setItem('alloflow_sel_streak', JSON.stringify(next)); } catch (e) {}
      }, [showSelHub]);

      // Helper: record a tool-open event so we can surface "Continue" and
      // "New" indicators. Called from the tool-card click handler.
      function trackToolOpen(toolId) {
        if (!_selIsSafeKey(toolId)) return;
        setSelToolUsage(function (prev) {
          var prior = (_selHasOwn.call(prev, toolId) && prev[toolId]) || { count: 0 };
          var next = Object.assign({}, prev);
          next[toolId] = { count: (Number(prior.count) || 0) + 1, lastUsed: Date.now() };
          try { var usageStore = _selTargetStorage('alloflow_sel_tool_usage'); if (usageStore) usageStore.setItem('alloflow_sel_tool_usage', JSON.stringify(next)); } catch (e) {}
          return next;
        });
      }

      function openSelToolById(toolId, label) {
        if (!_selIsSafeKey(toolId) || _selToolNeedsMissingAi(toolId)) return;
        if (window.SelHub && window.SelHub.isRegistered(toolId)) {
          _alloLastToolCardId = toolId;
          trackToolOpen(toolId);
          setSelHubTool(toolId);
          announceToSR('Opened ' + (label || toolId));
          alloFocusToolStart();
          if (activePathway && activePathway.tools && activePathway.tools.indexOf(toolId) >= 0) {
            setPathwayProgress(function(prev) {
              var n = Object.assign({}, prev);
              n[toolId] = true;
              return n;
            });
          }
        } else {
          // The tool's module is fetched on demand (2026-09-20), so an
          // unregistered tool usually means "not requested yet", not "broken".
          // Ask for it; the pending-tool watcher opens it once it registers.
          // Without this request the card was a dead end: the old code toasted
          // "is loading..." at a file nothing had asked for, on every click.
          var requested = false;
          try {
            if (typeof window.__alloEnsureSelPluginLoaded === 'function') {
              requested = window.__alloEnsureSelPluginLoaded(toolId);
            }
          } catch (e) { requested = false; }
          if (requested) {
            // Write the pending record directly rather than via toolLinks.open():
            // that helper also dispatches the open event and calls the host
            // opener, which would re-enter the hub we are already inside.
            try {
              window.__alloSelHubPendingTool = {
                toolId: toolId, label: label || '', stationId: '', at: Date.now()
              };
            } catch (e) {}
          }
          if (typeof addToast === 'function') {
            // Only promise a load we actually started. If the loader is absent
            // (an older host, or a tool with no module), saying "loading" is a
            // lie the student waits on.
            addToast(requested
              ? _selFill(__alloT('sel.hub.ui.tool_opening', '{name} is opening...'), { name: label || __alloT('sel.hub.ui.this_sel_tool', 'This SEL tool') })
              : _selFill(__alloT('sel.hub.ui.tool_open_retry', '{name} could not be opened. Try again, or pick another tool.'), { name: label || __alloT('sel.hub.ui.this_sel_tool', 'This SEL tool') }),
              requested ? 'info' : 'error');
          }
        }
      }


      // Consume a tool requested through a #sel-hub/<toolId> link (see
      // window.SelHub.toolLinks). Runs when the hub opens, when a link fires
      // while the hub is already open, and as plugins stream in (a link can be
      // clicked before its tool has registered).
      var _pluginProgressTick = _pluginProgress[0];

      // A link can also name the station the pack carries (?station=<id>), so a
      // student who clicks a tool in the pack's directions lands with the Crew
      // steps and reflection showing, not only the tool. Refs, because the
      // click listener below is bound once per hub open and must see the
      // stations a project load added since (misc_handlers writes localStorage
      // and the window slot, then fires alloflow-sel-stations-restored, which
      // replaces savedStations above).
      var _savedStationsRef = React.useRef(savedStations); _savedStationsRef.current = savedStations;
      var _activeStationIdRef = React.useRef(activeStationId); _activeStationIdRef.current = activeStationId;
      function activateStationFromLink(stationId) {
        if (!stationId) return false;
        var list = Array.isArray(_savedStationsRef.current) ? _savedStationsRef.current : [];
        var found = null;
        for (var i = 0; i < list.length; i++) { if (list[i] && list[i].id === stationId) { found = list[i]; break; } }
        if (!found) {
          if (typeof addToast === 'function') addToast(__alloT('sel.hub.ui.station_link_missing', 'This link names a station that is not in this project. Load the pack that carries it, or start one from SEL Stations in the History panel.'), 'info');
          return false;
        }
        if (_activeStationIdRef.current !== stationId) {
          setActiveStationId(stationId);
          setActivePathway(null); setPathwayProgress({});
          announceToSR(_selFill(__alloT('sel.hub.ui.started_station', 'Started station {name}'), { name: found.name }));
          if (typeof addToast === 'function') addToast('\uD83D\uDCCC ' + found.name + ' started', 'success');
        }
        return true;
      }

      React.useEffect(function () {
        if (!showSelHub || !window.SelHub || !window.SelHub.toolLinks) return undefined;
        var links = window.SelHub.toolLinks;
        function settle() {
          var p = links.consumePending();
          if (!p) return;
          // Since lazy loading (2026-09-20) a tool's file is fetched only when
          // something asks for it, and a pack link only waited for the tool to
          // register, so the tool never loaded (20 s, then "not available").
          // Ask for it here. The host loader ignores a repeat request while one
          // is in flight or done, so the once-a-second re-check costs nothing.
          if (p.status === 'waiting' && p.toolId) {
            try { if (typeof window.__alloEnsureSelPluginLoaded === 'function') window.__alloEnsureSelPluginLoaded(p.toolId); } catch (e) {}
            return;
          }
          if (p.status === 'ready') {
            if (p.toolId) openSelToolById(p.toolId, p.label);
            if (p.stationId) activateStationFromLink(p.stationId);
          } else if (p.status === 'failed') {
            setSelLoadFailure({ toolId: p.toolId, label: p.label || p.toolId, error: p.error || '' });
            if (typeof announceToSR === 'function') announceToSR(_selFill(__alloT('sel.hub.ui.tool_could_not_open', '{name} could not open.'), { name: p.label || p.toolId }) + ' ' + (p.error || ''));
            if (p.stationId) activateStationFromLink(p.stationId);
          } else if (p.status === 'unknown') {
            // No loader state at all: the id is not a tool this hub carries,
            // which is the one case where "not available" is true.
            if (typeof addToast === 'function') addToast(_selFill(__alloT('sel.hub.ui.tool_not_available', '{name} is not available in this SEL Hub.'), { name: p.label || p.toolId }), 'error');
            if (p.stationId) activateStationFromLink(p.stationId);
          }
          if (p.status === 'ready') setSelLoadFailure(null);
        }
        settle();
        function onOpenTool() { Promise.resolve().then(settle); }
        window.addEventListener(links.EVENT, onOpenTool);
        var poll = null;
        var pending = window.__alloSelHubPendingTool;
        if (pending && pending.toolId) {
          // Re-check once a second until the pending record clears. This
          // replaces a one-shot "TTL from now" timer that every re-run of this
          // effect re-armed -- each other tool that finished loading pushed
          // the deadline back, to 30 s in a replay. consumePending measures age
          // from the CLICK, so polling cannot drift, and it also catches a file
          // that loads but never registers, which fires no further event.
          poll = setInterval(function () {
            if (!window.__alloSelHubPendingTool) { clearInterval(poll); poll = null; return; }
            settle();
          }, 1000);
        }
        return function () {
          window.removeEventListener(links.EVENT, onOpenTool);
          if (poll) clearInterval(poll);
        };
      }, [showSelHub, _pluginProgressTick]);

      // Sync activeStation prop from parent (e.g. resource-history click).
      React.useEffect(function () {
        if (props.activeStation && props.activeStation.id) {
          setActiveStationId(props.activeStation.id);
          // If parent passed a station we don't have in localStorage, persist it.
          setSavedStations(function (prev) {
            var list = Array.isArray(prev) ? prev : [];
            return list.some(function (s) { return s && s.id === props.activeStation.id; }) ? list : list.concat([props.activeStation]);
          });
        }
      }, [props.activeStation && props.activeStation.id]);

      React.useEffect(function() {
        if (!activeStationId || !showSelHub) return;
        setActivePathway(null);
        // Resumed from the last visit: the guide is on screen, but the student
        // opened the hub, not the station, so focus stays where the hub puts it.
        if (_stationResumedRef.current) { _stationResumedRef.current = false; return; }
        var timer = setTimeout(function() {
          var guide = document.getElementById('sel-active-station-guide');
          if (guide) { guide.focus(); guide.scrollIntoView({ block: 'start' }); }
        }, 50);
        return function() { clearTimeout(timer); };
      }, [activeStationId, showSelHub]);

      // Tick a "time spent" timer every 30s while a tool is active (for timeSpent quests).
      React.useEffect(function () {
        if (!activeStation || !selHubTool) return;
        var timeQuests = (activeStation.quests || []).filter(function (q) { return q.type === 'timeSpent' && q.toolId === selHubTool; });
        if (timeQuests.length === 0) return;
        var TICK_MS = 30000;
        var interval = setInterval(function () {
          if (!_selIsEngaged()) return; // hidden or idle — not time spent
          setQuestProgress(function (prev) {
            var next = Object.assign({}, prev);
            var sp = Object.assign({}, next[activeStation.id] || {});
            timeQuests.forEach(function (q) {
              var qp = Object.assign({}, sp[q.qid] || {});
              qp.timeAccumMs = (qp.timeAccumMs || 0) + TICK_MS;
              sp[q.qid] = qp;
            });
            next[activeStation.id] = sp;
            return next;
          });
        }, TICK_MS);
        return function () { clearInterval(interval); };
        // activeStation is in deps so a teacher-edit to the quest list refreshes
        // the captured timeQuests instead of relying on a stale closure.
      }, [selHubTool, activeStationId, activeStation]);

      // Auto-evaluate xpThreshold + timeSpent quests on relevant changes.
      React.useEffect(function () {
        if (!activeStation || !activeStation.quests) return;
        setQuestProgress(function (prev) {
          var sp = Object.assign({}, prev[activeStation.id] || {});
          var changed = false;
          activeStation.quests.forEach(function (q) {
            var qp = Object.assign({}, sp[q.qid] || {});
            if (qp.complete || qp.passed) return;
            var done = false;
            if (q.type === 'xpThreshold') {
              done = selXp >= (q.params && q.params.threshold || 30);
            } else if (q.type === 'timeSpent') {
              done = (qp.timeAccumMs || 0) >= (q.params && q.params.minutes || 5) * 60000;
            } else if (q.type === 'freeResponse') {
              done = q.params && q.params.selfCheck
                ? !!qp.markedComplete
                : String(qp.response || '').trim().length >= (q.params && q.params.minLength || 30);
            } else if (q.type === 'manualComplete') {
              done = !!qp.markedComplete;
            }
            if (done && !qp.complete) {
              qp.complete = true;
              qp.completedAt = new Date().toISOString();
              sp[q.qid] = qp;
              changed = true;
            }
          });
          if (!changed) return prev;
          var next = Object.assign({}, prev);
          next[activeStation.id] = sp;
          return next;
        });
      }, [selXp, activeStation, questProgress]);

      function _selQuestAutoLabel(type, toolId, params) {
        var toolName = 'this hub';
        if (_selIsSafeKey(toolId) && window.SelHub && window.SelHub._registry && _selHasOwn.call(window.SelHub._registry, toolId) && window.SelHub._registry[toolId]) {
          toolName = window.SelHub._registry[toolId].name || toolId;
        }
        switch (type) {
          case 'xpThreshold':    return 'Earn ' + ((params && params.threshold) || 30) + ' SEL XP overall';
          case 'timeSpent':      return 'Spend ' + ((params && params.minutes) || 5) + ' minutes in ' + toolName;
          case 'freeResponse':   return (params && params.prompt) || 'Write a reflection';
          case 'manualComplete': return 'Complete the activity in ' + toolName;
          default: return 'Complete a quest';
        }
      }

      // ── Teacher content for tools (2026-11-04) ──
      // station.toolConfig = { [toolId]: plain JSON } rides the station everywhere it
      // goes (project file both modes, AlloPack selStations, Canvas recovery), so a tool
      // in an active station reads ctx.toolConfig[toolId] with no AI. Only the teacher
      // view of a station that includes the tool can write it; null clears it.
      var SEL_TOOL_CONFIG_MAX = 400000;
      function _selStationToolConfigMap(station) {
        var map = station && station.toolConfig;
        return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
      }
      function _selSetStationToolConfig(stationId, toolId, cfg) {
        if (!stationId || !_selIsSafeKey(toolId)) return false;
        var clean = null;
        if (cfg != null) {
          try {
            var raw = JSON.stringify(cfg);
            if (!raw || raw.length > SEL_TOOL_CONFIG_MAX) return false;
            clean = JSON.parse(raw, _selJsonReviver);
          } catch (e) { return false; }
          if (!clean || typeof clean !== 'object' || Array.isArray(clean)) return false;
        }
        setSavedStations(function (prev) {
          return (Array.isArray(prev) ? prev : []).map(function (st) {
            if (!st || st.id !== stationId) return st;
            var map = Object.assign({}, _selStationToolConfigMap(st));
            if (clean) map[toolId] = clean; else delete map[toolId];
            var next = Object.assign({}, st, { updatedAt: new Date().toISOString() });
            if (Object.keys(map).length) next.toolConfig = map; else delete next.toolConfig;
            return next;
          });
        });
        return true;
      }

      // Re-entrancy guard: a fast double-click on Save would otherwise create
      // two stations with different Date.now() ids but identical content.
      var _savingStation = React.useRef(false);
      function _saveBuilderAsStation() {
        if (_savingStation.current) return;
        var selectedToolIds = Object.keys(builderTools).filter(function (k) { return builderTools[k]; });
        if (selectedToolIds.length === 0) {
          if (typeof addToast === 'function') addToast('Pick at least one tool first', 'info');
          return;
        }
        if (builderQuests.some(function (q) { return q.type === 'timeSpent' && selectedToolIds.indexOf(q.toolId) < 0; })) {
          announceToSR('Choose a related activity for every timed step, or switch it to a learner self-check.');
          return;
        }
        _savingStation.current = true;
        try {
          var station = {
            id: 'sel_station_' + Date.now(),
            name: (builderName.trim() || 'Custom SEL Station'),
            tools: selectedToolIds,
            teacherNote: builderNote,
            quests: builderQuests.map(function (q, i) {
              return Object.assign({}, q, { qid: q.qid || ('q_' + i + '_' + Date.now()), label: (q.label || '').trim() || ('Practice step ' + (i + 1)), toolId: selectedToolIds.indexOf(q.toolId) >= 0 ? q.toolId : null });
            }),
            createdAt: new Date().toISOString(),
            source: 'sel-hub-builder'
          };
          var carriedConfig = _builderToolConfigRef.current;
          if (carriedConfig) {
            var keptConfig = {};
            selectedToolIds.forEach(function (id) { if (carriedConfig[id] && typeof carriedConfig[id] === 'object') keptConfig[id] = carriedConfig[id]; });
            if (Object.keys(keptConfig).length) station.toolConfig = keptConfig;
          }
          setSavedStations(function (prev) { return (Array.isArray(prev) ? prev : []).concat([station]); });
          setActiveStationId(station.id);
          // Reset builder
          discardBuilderDraft();
          if (typeof addToast === 'function') addToast('SEL Station saved!', 'success');
          announceToSR('Custom SEL Station saved and activated.');
          // Surface to parent so the resource sidebar can show it.
          if (typeof props.onSaveStation === 'function') props.onSaveStation(station);
        } finally {
          _savingStation.current = false;
        }
      }

      // ── Accessibility Helpers ──
      function announceToSR(msg) {
        var el = document.getElementById('sel-sr-announce');
        if (el) { el.textContent = msg; }
      }

      // Sound helper.
      //
      // Use the ONE shared context, not a local of this component.
      //
      // `var _selAudioCtx = null;` lived inside SelHubModal, so it was
      // re-declared on every RENDER of the hub - not merely every mount - and
      // the next beep constructed a fresh AudioContext that nothing ever
      // closed. WebKit refuses a fifth live context and Chromium a seventh;
      // past that the constructor throws, the bare catch below swallows it,
      // and the hub's chimes are silent for the rest of the session with
      // nothing reported. The identical bug in the STEM hub was fixed at
      // 7b536c8e5; this is the same code, in the sibling hub.
      //
      // window.StemLab.audioContext() is the host getter the 2026-09-14 tool
      // sweep introduced: one context, resumed when suspended, with close()
      // neutered so no caller can silence the others. It lives on StemLab
      // only because that is where the sweep put it, and both hubs are loaded
      // eagerly at boot (AlloFlowANTI.txt), so it is always present here. The
      // fallback keeps stub harnesses that define no getter working.
      function selBeep(freq, dur, vol) {
        try {
          var muted = (typeof _selIsGlobalMuted === 'function')
            ? _selIsGlobalMuted()
            : (typeof window !== 'undefined' && (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : window._alloGlobalMute === true));
          if (muted) return;
          var ctx = (window.StemLab && typeof window.StemLab.audioContext === 'function')
            ? window.StemLab.audioContext()
            : (function () {
                var cached = (typeof _selFallbackAudioCtx !== 'undefined') ? _selFallbackAudioCtx : window.__alloSelFallbackAudioCtx;
                if (cached && cached.state !== 'closed') return cached;
                var created = new (window.AudioContext || window.webkitAudioContext)();
                if (typeof _selFallbackAudioCtx !== 'undefined') _selFallbackAudioCtx = created;
                else window.__alloSelFallbackAudioCtx = created;
                return created;
              })();
          if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
            try { var res = ctx.resume(); if (res && typeof res.catch === 'function') res.catch(function () {}); } catch (_) {}
          }
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.frequency.value = freq; osc.type = 'sine';
          gain.gain.value = vol || 0.12;
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (dur || 0.15));
          osc.start(); osc.stop(ctx.currentTime + (dur || 0.15));
        } catch (e) { }
      }
      function selCelebrate() {
        selBeep(523, 0.15, 0.14);
        setTimeout(function() { selBeep(659, 0.15, 0.14); }, 100);
        setTimeout(function() { selBeep(784, 0.25, 0.16); }, 200);
      }

      // ── Keyboard Navigation ──
      React.useEffect(function() {
        function handleKeyDown(e) {
          if (!showSelHub) return;
          // One Escape, one step back: a dialog (the hub's or a tool's) that handled it
          // already; closing the tool or hub as well ejected students mid-activity.
          if (e.key === 'Escape') {
            if (e.isComposing || e.keyCode === 229) return;
            if (e.defaultPrevented || showEphemeralExplainer || showForEducators || showClearSelConfirm || showSharePacket) return;
            // Focus in a host dialog over the hub (the project Save) owns this Escape.
            var hubRoot = document.querySelector('[role="dialog"][aria-label="SEL Hub"]');
            var focused = document.activeElement;
            if (hubRoot && focused && focused !== document.body && !hubRoot.contains(focused)) return;
            if (selHubTool) { setSelHubTool(null); announceToSR(__alloT('sel.hub.ui.returned_to_grid', 'Returned to tool grid')); alloFocusToolCard(selHubTool); }
            else { setShowSelHub(false); }
          }
          if (e.altKey && !e.ctrlKey && !e.metaKey) {
            // Not while typing (Option+Backspace deletes a word on macOS), and by key code
            // (Option+B types a symbol on macOS, so e.key is not 'b').
            var typing = document.activeElement && (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable);
            if (selHubTool && !typing && (e.key === 'Backspace' || e.code === 'KeyB')) { e.preventDefault(); var fromTool = selHubTool; setSelHubTool(null); announceToSR(__alloT('sel.hub.ui.returned_to_grid', 'Returned to tool grid')); alloFocusToolCard(fromTool); }
          }
        }
        document.addEventListener('keydown', handleKeyDown);
        return function() { document.removeEventListener('keydown', handleKeyDown); };
      }, [showSelHub, showEphemeralExplainer, showForEducators, showClearSelConfirm, showSharePacket, selHubTool]);

      // The hub is a full-screen aria-modal dialog, but only its inner dialogs kept focus: after its
      // last control Tab went to <body> and on to the page hidden behind it, and closing it left focus
      // on <body>. Two focus guards (the dialog's first and last children) wrap Tab around, and focus
      // goes back to whatever opened the hub.
      React.useEffect(function () {
        if (!showSelHub) return;
        var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]';
        function hubEl() { return document.querySelector('[role="dialog"][aria-label="SEL Hub"]'); }
        function focusEdge(hub, last) {
          var list = Array.prototype.slice.call(hub.querySelectorAll(FOCUSABLE)).filter(function (el) {
            return !el.hasAttribute('data-sel-focus-guard') && el.getAttribute('tabindex') !== '-1';
          });
          if (last) list.reverse();
          for (var i = 0; i < list.length; i++) {
            try { list[i].focus(); } catch (e) {}
            // A control that is hidden (or inside a closed <details>) refuses focus: try the next.
            if (document.activeElement === list[i]) return true;
          }
          return false;
        }
        var wasInside = false;
        function onFocusIn(e) {
          var hub = hubEl(); var t = e.target;
          if (!hub || !t) return;
          var guard = t.getAttribute && t.getAttribute('data-sel-focus-guard');
          if (guard && hub.contains(t)) {
            // From inside, reaching a guard means Tab ran off that end: wrap. From outside: come in.
            focusEdge(hub, guard === 'start' ? wasInside : !wasInside);
            return;
          }
          wasInside = hub.contains(t);
        }
        var opener = document.activeElement;
        var openHub = hubEl();
        if (!opener || opener === document.body || (openHub && openHub.contains(opener))) opener = null;
        document.addEventListener('focusin', onFocusIn, true);
        return function () {
          document.removeEventListener('focusin', onFocusIn, true);
          setTimeout(function () {
            try {
              var a = document.activeElement;
              // Only when focus was lost with the hub; a place the student chose since is left alone.
              if (opener && opener.isConnected && (!a || a === document.body || !a.isConnected)) opener.focus();
            } catch (e) {}
          }, 0);
        };
      }, [showSelHub]);

      // ── Reduced motion preference ──
      var _reduceMotion = false;
      try { _reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e) {}

      // ── Theme detection (reads parent app's CSS class) ──
      var isDark = false, isContrast = false;
      try {
        isDark = !!document.querySelector('.theme-dark');
        isContrast = !!document.querySelector('.theme-contrast');
      } catch(e) {}
      var _t = {
        bg:       isContrast ? '#000000' : isDark ? '#0f172a' : '#f8fafc',
        bgCard:   isContrast ? '#000000' : isDark ? '#1e293b' : '#ffffff',
        bgInput:  isContrast ? '#000000' : isDark ? '#1e293b' : '#ffffff',
        border:   isContrast ? '#ffff00' : isDark ? '#64748b' : '#94a3b8',
        text:     isContrast ? '#ffff00' : isDark ? '#f1f5f9' : '#0f172a',
        textMuted:isContrast ? '#ffff00' : isDark ? '#94a3b8' : '#64748b',
        headerBg: isContrast ? '#000000' : isDark ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' : 'linear-gradient(135deg, #4338ca 0%, #3730a3 100%)',
        headerText: isContrast ? '#ffff00' : '#f1f5f9',
        btnBg:    isContrast ? '#000000' : isDark ? '#334155' : '#e2e8f0',
        btnText:  isContrast ? '#00ff00' : isDark ? '#f1f5f9' : '#334155',
        btnBorder:isContrast ? '2px solid #00ff00' : isDark ? 'none' : 'none',
        accent:   isContrast ? '#00ff00' : '#7c3aed',
        accentText: isContrast ? '#000000' : '#ffffff',
        bgSoft:   isContrast ? '#000000' : isDark ? '#111827' : '#f8fafc',
        bgRaised: isContrast ? '#000000' : isDark ? '#111827' : '#ffffff',
        bgDisabled: isContrast ? '#000000' : isDark ? '#172033' : '#f1f5f9',
        accentSoftBg: isContrast ? '#000000' : isDark ? 'rgba(124,58,237,0.2)' : '#f5f3ff',
        accentSoftText: isContrast ? '#00ff00' : isDark ? '#ddd6fe' : '#6d28d9',
        successText: isContrast ? '#00ff00' : '#0f766e',
        dangerText: isContrast ? '#ff6b6b' : '#b91c1c',
        warningText: isContrast ? '#ffff00' : isDark ? '#fbbf24' : '#92400e',
        pinkAccent: isContrast ? '#ff7ab6' : '#db2777',
        pinkText: isContrast ? '#ff7ab6' : '#be185d',
        onPink: isContrast ? '#000000' : '#ffffff'
      };
      // One look for every hub fold header: native disclosure marker (list-item, flips when open),
      // palette colours. top = outer fold (More ways to explore, Teacher tools); inset = details pads its sides.
      function _selFoldSummaryStyle(top, inset) {
        return { display: 'list-item', minHeight: 44, boxSizing: 'border-box', padding: inset ? '12px 0' : '12px', cursor: 'pointer', fontSize: top ? 15 : 14, fontWeight: top ? 800 : 700, lineHeight: 1.4, color: _t.text, background: _t.bgCard };
      }

      // ══════════════════════════════════════════════════════════════
      // ── Tool Catalog ──
      // All SEL tools are defined here for the grid display.
      // The actual rendering is handled by the plugin registry.
      // Category headers use { category: true } like STEM Lab.
      // ══════════════════════════════════════════════════════════════
      var _allSelTools = [
        // ── Self-Awareness ──
        { id: '_cat_SelfAwareness', icon: '\uD83E\uDDE0', label: 'Self-Awareness', desc: '', color: 'slate', category: true },
        { id: 'zones',       icon: '\uD83D\uDEA6', label: 'Emotion Zones', desc: 'Identify your zone (blue, green, yellow, red) and explore strategies to self-regulate.', color: 'emerald', recommendedRange: 'K-12' },
        { id: 'emotions',    icon: '\uD83D\uDE0A', label: 'Emotion Explorer',    desc: 'Build emotional vocabulary — identify, name, and rate the intensity of feelings.', color: 'blue', recommendedRange: 'K-8' },
        { id: 'strengths',   icon: '\u2B50',       label: 'Strengths Finder',    desc: 'Discover and reflect on personal strengths, talents, and growth areas.', color: 'amber', recommendedRange: 'K-12' },
        { id: 'viaStrengths', icon: '\uD83C\uDF1F', label: 'VIA Strengths',     desc: 'A simplified self-sort of the 24 VIA Character Strengths (Peterson and Seligman, 2004), with 6 virtues and identification of signature strengths. For the authoritative free survey, go to viacharacter.org. Reflective practice, not psychometric.', color: 'amber', recommendedRange: '6-12' },
        { id: 'wheelOfLife', icon: '\uD83D\uDEDE', label: 'Wheel of Life',      desc: 'Spider chart of 8 life domains, each rated 1 to 10. A self-portrait of where life is full and where it is thin right now. From the coaching tradition (Meyer 1960s; Co-Active Coaching). Heuristic; not a validated psychometric.', color: 'amber', recommendedRange: '5-12' },
        { id: 'perma',       icon: '\uD83C\uDF3B', label: 'PERMA Wellbeing',    desc: 'Self-check on the five PERMA domains plus a Health reflection: Positive emotion, Engagement, Relationships, Meaning, Accomplishment, and Health. 24 items, bar-chart result, per-domain reflection. From Seligman; pairs with VIA Strengths.', color: 'amber', recommendedRange: '5-12' },

        // Self-Regulation (was Self-Management; split to give arousal/emotion tools their own home)
        { id: '_cat_SelfRegulation', icon: '\uD83C\uDFAF', label: 'Self-Regulation', desc: '', color: 'slate', category: true },
        { id: 'coping',      icon: '\uD83E\uDDE8', label: 'Coping Toolkit',      desc: 'Explore and practice coping strategies — breathing, grounding, movement, and more.', color: 'teal', recommendedRange: 'K-12' },
        { id: 'windowOfTolerance', icon: '\uD83E\uDE9F', label: 'Window of Tolerance', desc: 'Trauma-informed self-awareness visual. Three arousal zones (hyperarousal, window, hypoarousal). Map your personal signs of each zone, your triggers, and the practices that bring you back. Based on Siegel (1999); standard in trauma-informed schools.', color: 'teal', recommendedRange: '6-12' },
        { id: 'stressBucket', icon: '\uD83E\uDEA3', label: 'Stress Bucket',        desc: 'A capacity visual. Stressors pour in; coping practices drain out. See whether your inflow and outflow are balanced. CBT-tradition tool (Brabban and Turkington 2002), used across NHS IAPT and Mind UK. Honest about structural stressors.', color: 'teal', recommendedRange: '6-12' },
        { id: 'tipp',        icon: '\uD83C\uDD98', label: 'TIPP',                desc: 'Four DBT crisis-survival skills (Temperature, Intense exercise, Paced breathing, Paired muscle relaxation) for ACUTE distress. Down-regulates the body in 30 seconds to 10 minutes before you try to think your way out. Foundational DBT Distress Tolerance skill (Linehan).', color: 'red', recommendedRange: '5-12' },
        { id: 'anxietyToolkit', icon: '\uD83E\uDEE7', label: 'Anxiety Toolkit', desc: 'CBT-based skills for working with anxiety: psychoeducation, the worry tree (productive vs unproductive worry), scheduled worry time, decatastrophizing, grounding skills, and a personal patterns inventory. From Beck Institute, AACAP, ADAA. Pairs with Window of Tolerance and Stress Bucket.', color: 'cyan', recommendedRange: '5-12' },
        { id: 'sleep',       icon: '\uD83D\uDE34', label: 'Sleep & Rest',        desc: 'Adolescent sleep is a public-health crisis. AAP-recommended 8-10 hours is rarely met. Psychoeducation, self-check, 8 common barriers + what works for each, and a sleep diary. From AAP, CDC, NSF, Carskadon research.', color: 'indigo', recommendedRange: '5-12' },
        { id: 'sensoryRegulation', icon: '\uD83C\uDF08', label: 'Sensory Regulation', desc: 'Neurodiversity-affirming tool for understanding your own sensory processing across the 8 sensory systems. Build a personal profile, plan a sensory diet, identify school accommodations. Identity-first language; built on Ayres / Dunn / autistic-led scholarship.', color: 'orange', recommendedRange: '6-12' },
        { id: 'bigFeelings', icon: '\uD83D\uDD25', label: 'Big Feelings (Anger)', desc: 'Anger-specific psychoeducation and skill-building. Anger as information, not the problem; reactive aggression as the trap. Built on the CBT-for-anger tradition (Lochman\'s Coping Power for younger students, Feindler\'s anger-control training for teens). Hassle log, trigger inventory, the choice point, personalized cool-downs.', color: 'orange', recommendedRange: '6-12' },
        { id: 'substancePsychoed', icon: '\u2697\uFE0F', label: 'Substance Use', desc: 'Harm-reduction psychoeducation about substances (alcohol, cannabis, nicotine, opioids, stimulants, benzos, hallucinogens). Adolescent brain risks. Naloxone education. NOT a screener, NOT abstinence-only. Strong SAMHSA referral. MI-aligned reflection space.', color: 'slate', recommendedRange: '6-12' },
        { id: 'behavioralActivation', icon: '\uD83D\uDCC5', label: 'Behavioral Activation', desc: 'Plan small activities, do them, rate them for mastery (felt competent) and pleasure (enjoyed). Notice what fits and choose a manageable next step. This planning activity draws on behavioral activation; it does not deliver or evaluate a course of therapy.', color: 'emerald', recommendedRange: '6-12' },
        // Inner Work (contemplative + reflective practice)
        { id: '_cat_InnerWork', icon: '\uD83E\uDDD8', label: 'Inner Work', desc: '', color: 'slate', category: true },
        { id: 'mindfulness', icon: '\uD83E\uDDD8', label: 'Mindfulness Corner',  desc: 'Guided breathing exercises, body scans, and mindfulness activities.', color: 'purple', recommendedRange: 'K-12' },
        { id: 'quietQuestions', icon: '\uD83C\uDF12', label: 'Quiet Questions',  desc: 'Weekly inner inquiry practice. Sit with one open-ended question for a full week. 20 rotating queries across attention, longing, difficulty, connection, and becoming. Inspired by Quaker query tradition; secular and non-prescriptive.', color: 'purple', recommendedRange: '5-12' },
        { id: 'orientations', icon: '\uD83D\uDCDC', label: 'Orientations',      desc: 'Ways of Living, Compared. Eight philosophical traditions (Daoism, Zen, Stoicism, Existentialism, Confucian ethics, Ubuntu, Indigenous relationality, Care Ethics) compared on big life questions. Non-prescriptive; each tradition has an honest "what it cannot do well" panel.', color: 'purple', recommendedRange: '6-12' },
        { id: 'thoughtRecord', icon: '\uD83D\uDCD3', label: 'CBT Thought Record', desc: 'The 7-column thought record from Cognitive Behavioral Therapy. Walk through a hard moment: situation, emotion, automatic thought, evidence for and against, balanced thought, emotion re-rating. Saves entries over time. From Beck, Burns, Padesky.', color: 'purple', recommendedRange: '5-12' },
        { id: 'costBenefit', icon: '\uD83E\uDDEE', label: 'Cost-Benefit Grid',  desc: 'A 2x2 decision-making grid from Dialectical Behavior Therapy. Short-term and long-term pros and cons of a decision, side by side. Useful when emotion is pushing for one option. From Linehan.', color: 'purple', recommendedRange: '5-12' },
        { id: 'sfbt',        icon: '\uD83D\uDD2D', label: 'Solution-Focused',   desc: 'Solution-Focused Brief Therapy: the Miracle Question, Scaling, Exception-finding, and Compliments. Looks forward instead of backward, asks what is already working. Widely used in US school counseling. From de Shazer and Berg.', color: 'purple', recommendedRange: '5-12' },
        // Care of Self (self-compassion, relational self-care)
        { id: '_cat_CareOfSelf', icon: '\uD83E\uDD7A', label: 'Care of Self', desc: '', color: 'slate', category: true },
        { id: 'careConstellations', icon: '\uD83C\uDF0C', label: 'Care Constellations', desc: 'A relational map of who cares for you and who you care for. Refuses the individualist or consumerist "self-care" frame. Includes a substantive philosophical view on Care of Self vs Self-Care (Foucault, Greek epimeleia heautou, Audre Lorde, eudaimonic vs hedonic).', color: 'rose', recommendedRange: '5-12' },
        { id: 'ecomap',      icon: '\uD83D\uDD78\uFE0F', label: 'Ecomap',              desc: 'Person-in-environment relationship map. You at the center; the 12 major life systems around you. Each connection rated for strength, stress, and energy direction. Standard social-work tool since Hartman (1978); used in school social work, family assessment, and personal life inventory.', color: 'rose', recommendedRange: '5-12' },
        { id: 'circlesOfSupport', icon: '\uD83C\uDFAF', label: 'Circles of Support', desc: 'Four concentric rings of relationship: Intimacy, Friendship, Participation, Exchange (paid). Makes visible who is actually close, including when paid people fill the inner rings. From Forest and Snow at Inclusion Press.', color: 'rose', recommendedRange: '3-12' },
        { id: 'genogram',    icon: '\uD83C\uDF33', label: 'Genogram',            desc: 'Three-generation family map using standard family-systems symbols. For personal self-understanding only (NOT clinical assessment). Based on Bowen family systems theory and McGoldrick-Gerson-Petry notation. Includes prominent safe-framing guidance.', color: 'rose', recommendedRange: '8-12' },
        { id: 'griefLoss',   icon: '\uD83D\uDD6F\uFE0F', label: 'Grief & Loss',         desc: 'A guided self-companion for grief. Death of a person or pet, family changes, friend losses, identity losses, ambiguous loss \u2014 all count. Walk through Worden\'s four tasks of mourning, write a letter, plan rituals. Strong safety framing pointing to Crisis Companion / 988 for severe or complicated grief.', color: 'rose', recommendedRange: '5-12' },
        { id: 'traumaPsychoed', icon: '\uD83C\uDF3F', label: 'Understanding Trauma', desc: 'Psychoeducation only (NOT a screener). What trauma is and is not, neurobiology in plain English, common responses reframed as adaptations, SAMHSA\'s 6 principles, evidence-based treatments. For students and educators. Includes prominent safety framing about why screening without follow-up is unsafe.', color: 'emerald', recommendedRange: '6-12' },
        { id: 'bodyStory',   icon: '\uD83E\uDEC2', label: 'Body Story',           desc: 'Body-acceptance and embodiment tool. NOT weight-focused, NOT diet-adjacent, NOT a screener. Built on Tylka body appreciation, intuitive eating principles, and media literacy. Inclusive of all bodies, all genders, all sizes. Refers students to current eating-disorder support lines.', color: 'rose', recommendedRange: '6-12' },
        { id: 'sourcesOfStrength', icon: '\uD83C\uDF1F', label: 'Sources of Strength', desc: 'Map your 8 protective factors. Explore protective supports inspired by the Sources of Strength program. This self-guided map is an adaptation, not delivery of the evaluated school program.', color: 'amber', recommendedRange: '6-12' },
        { id: 'crisiscompanion', icon: '\uD83E\uDEC2', label: 'Crisis Companion', desc: 'Peer support and suicide-prevention skills: what to do if you or a friend is depressed, in crisis, or thinking about self-harm \u2014 recognizing the signs, what to say (and not say), telling a trusted adult, plus 988 and a personal safety plan. Content-warning gated. Aligned with NEDA, AFSP, Sources of Strength, and 988. The acute-support counterpart to Sources of Strength.', color: 'teal', recommendedRange: '6-12' },
        { id: 'identitySupport', icon: '\uD83C\uDF08', label: 'Identity Support', desc: 'Inclusive, affirming space for gender identity, sexual orientation, romantic orientation, and broader identity questions. Vocabulary, identity development, finding community, safety for trans youth, ally guidance. Built on Trevor Project, GLSEN, PFLAG.', color: 'pink', recommendedRange: '5-12' },
        { id: 'disabilityVoices', icon: '\uD83C\uDFA4', label: 'Disability Voices', desc: 'Real autistic and disabled advocates whose work shaped, and critiqued, disability practice. Quotes, context, and a curated reading list. Built so the people the field has been done TO are centered, not relegated to a sidebar in a behavior-science tool. Ari Ne\'eman, Temple Grandin, Damian Milton, Henny Kupferstein, Kassiane Asasumasu, Mel Baggs, Ly Xīnzhèn M. Zhǎngsūn Brown, Patty Berne.', color: 'pink', recommendedRange: '6-12' },
        // Self-Direction (agency, goal-setting, executive function)
        { id: '_cat_SelfDirection', icon: '\uD83E\uDDED', label: 'Self-Direction', desc: '', color: 'slate', category: true },
        { id: 'goals',       icon: '\uD83D\uDCCB', label: 'Goal Setter',         desc: 'Set SMART goals, track progress, and celebrate milestones.', color: 'indigo', recommendedRange: '3-12' },
        { id: 'howlTracker', icon: '\uD83D\uDCC8', label: 'HOWL Tracker',        desc: 'Habits of Work and Learning self-assessment for Crew time. Weekly check-ins, quarterly goals, trend chart, Crew conversation prompts. Aligned with EL Education\'s HOWL framework.', color: 'indigo', recommendedRange: '3-12' },
        { id: 'onePageProfile', icon: '\uD83D\uDCC4', label: 'One-Page Profile', desc: 'Portable, printable profile that fits on one page. Three sections: what people like and admire about me, what is important to me, how best to support me. Person-centered planning artifact for IEP meetings, transitions, substitutes, or Crew. Based on Helen Sanderson Associates format.', color: 'indigo', recommendedRange: '3-12' },
        { id: 'maps',        icon: '\uD83D\uDDFA\uFE0F', label: 'MAPS',         desc: 'Making Action Plans. Eight prompts in sequence (My Story, Dream, Nightmare, Who I Am, Gifts, Needs, Action Plan, First Steps). Person-centered visual from Pearpoint, O\'Brien, and Forest at Inclusion Press; widely used for transition planning.', color: 'indigo', recommendedRange: '5-12' },
        { id: 'path',        icon: '\uD83C\uDF05', label: 'PATH',                desc: 'Planning Alternative Tomorrows with Hope. Futures-planning visual: eight stages from your long-horizon North Star backward to first steps in two weeks. Pearpoint, O\'Brien, and Forest at Inclusion Press; pairs with MAPS.', color: 'indigo', recommendedRange: '5-12' },
        { id: 'valuesCommittedAction', icon: '\uD83D\uDC8E', label: 'Values & Action', desc: 'Sort what matters, name your top values, and turn each into a small concrete action this week. From Acceptance and Commitment Therapy (Hayes); adolescent DNA-V framing. The ACT distinction between values (directions) and goals (destinations).', color: 'indigo', recommendedRange: '5-12' },
        { id: 'careerCompass', icon: '\uD83D\uDCBC', label: 'Career Compass', desc: 'Explore careers through your interests. 36-item RIASEC self-check gives a top-three Holland code; browse careers, the 16 Career Clusters (the long-standing national framework; a 2024 update regroups them into 14), and concrete next steps (shadow days, info interviews, CTE, apprenticeships). Built on Holland\'s framework; points to the authoritative O*NET Interest Profiler at mynextmove.org.', color: 'indigo', recommendedRange: '6-12' },
        { id: 'selfAdvocacy', icon: '\uD83D\uDDE3\uFE0F', label: 'Self-Advocacy Studio', desc: 'Build a concrete school-support plan for IEP or 504 questions, accommodations, disclosure choices, and asking trusted adults for help.', color: 'indigo', recommendedRange: '5-12' },

        // ── Social Awareness ──
        { id: '_cat_SocialAwareness', icon: '\uD83E\uDD1D', label: 'Social Awareness', desc: '', color: 'slate', category: true },
        { id: 'perspective', icon: '\uD83D\uDC53', label: 'Perspective Lens',    desc: 'See situations from different viewpoints — practice empathy and perspective-taking.', color: 'rose', recommendedRange: '2-12' },
        { id: 'community',   icon: '\uD83C\uDF0D', label: 'Community & Culture', desc: 'Explore diversity, cultural awareness, and community belonging.', color: 'cyan', recommendedRange: 'K-12' },

        // ── Relationship Skills ──
        { id: '_cat_RelationshipSkills', icon: '\uD83D\uDCAC', label: 'Relationship Skills', desc: '', color: 'slate', category: true },
        { id: 'conflict',    icon: '\uD83C\uDF09', label: 'Conflict Resolution', desc: 'Practice a low-stakes or hypothetical conflict with perspective-taking, I-statements, de-escalation, and repair choices. If someone is unsafe, involve an adult instead of negotiating alone.', color: 'orange', recommendedRange: '2-12' },
        { id: 'social',      icon: '\uD83E\uDD17', label: 'Social Skills Lab',  desc: 'Practice conversation skills, active listening, body language, and cooperation.', color: 'sky', recommendedRange: 'K-8' },
        { id: 'teamwork',    icon: '\uD83E\uDD1C\uD83E\uDD1B', label: 'Teamwork Builder', desc: 'Collaborative challenges and team role exploration.', color: 'lime', recommendedRange: 'K-12' },
        { id: 'dearMan',     icon: '\uD83E\uDE9C', label: 'DEAR MAN',          desc: 'Build a script for a hard ask in seven steps: Describe, Express, Assert, Reinforce, Mindful, Appear confident, Negotiate. From DBT Interpersonal Effectiveness (Linehan); the most-used assertive-communication script in school counseling. Pairs with Self-Advocacy.', color: 'blue', recommendedRange: '5-12' },
        { id: 'motivationalInterviewing', icon: '\uD83D\uDC42', label: 'Motivational Interviewing', desc: 'A conversation framework for helping someone (or yourself) think through a change. Learn OARS skills (Open questions, Affirmations, Reflections, Summaries), the three rulers, and Change Talk. From Miller and Rollnick; foundation of school counseling and peer-support work.', color: 'blue', recommendedRange: '6-12' },
        { id: 'crewProtocols', icon: '\uD83E\uDE91', label: 'Crew Protocols', desc: 'A library of structured group formats for Crew time, advisory, or homeroom: community builders, openings, closings, restorative circles, reflection protocols, celebration formats, and hard-conversation guides. Plus a roll-up of all Crew prompts from across the SEL Hub. Built on EL Education Crew, Restorative Practices, Tribes, Responsive Classroom.', color: 'sky', recommendedRange: '3-12' },
        { id: 'healthyRelationships', icon: '\uD83D\uDC9E', label: 'Healthy Relationships', desc: 'The spectrum (healthy / unhealthy / abusive) across 8 dimensions of any close relationship. Consent in detail, dating-violence prevention, safety + helplines. Built on the Loveisrespect / NDVH framework. Inclusive of queer, neurodivergent, and disabled folks.', color: 'pink', recommendedRange: '6-12' },

        // ── Responsible Decision-Making ──
        { id: '_cat_DecisionMaking', icon: '\u2696\uFE0F', label: 'Responsible Decision-Making', desc: '', color: 'slate', category: true },
        { id: 'decisions',   icon: '\uD83E\uDD14', label: 'Decision Lab',        desc: 'Work through real-life scenarios using stop-think-act frameworks.', color: 'violet', recommendedRange: '3-12' },
        { id: 'journal',     icon: '\uD83D\uDCD3', label: 'Feelings Journal',    desc: 'Daily check-in journal — log moods, triggers, and reflections over time.', color: 'pink', recommendedRange: 'K-12' },
        { id: 'safety',      icon: '\uD83D\uDEE1\uFE0F', label: 'Safety & Boundaries', desc: 'Learn about personal boundaries, trusted adults, and safe vs. unsafe situations.', color: 'red', recommendedRange: 'K-8' },

        // Stewardship (community, justice, land, and the future)
        { id: '_cat_Stewardship', icon: '\uD83C\uDF31', label: 'Stewardship', desc: '', color: 'slate', category: true },
        { id: 'landPlace',   icon: '\uD83C\uDF31', label: 'Land & Place',         desc: 'Stewardship Studio for ongoing relationship with the land you live on. Three threads (history, ecology, present), critical reflection on land acknowledgment as practice rather than performance, Wabanaki-led organizations as authoritative voices, and a private reflection journal.', color: 'emerald', recommendedRange: '8-12' }
      ];
      // Append dynamically registered tools into the correct category positions
      var _dynamicTools = [
        { id: 'somaticReset', icon: '\uD83C\uDF3F', label: 'Body & Breath Reset', desc: 'Choose a body zone and follow a short, chair-friendly stillness, breathing, or gentle movement reset with a private before-and-after check-in.', color: 'teal', recommendedRange: 'K-12', _cat: 'self-regulation' },
        { id: 'restorativeCircle', icon: '\uD83E\uDEB6', label: 'Restorative Circle', desc: 'Facilitate restorative and community-building circles with established norms, adult guidance, and care around cultural roots. Not for forced disclosure or active safety risk.', color: 'amber', recommendedRange: '3-12', _cat: 'relationship-skills' },
        { id: 'compassion', icon: '\uD83E\uDD7A', label: 'Compassion & Self-Talk', desc: 'Practice self-compassion, reframe inner critic, and build a kinder inner voice.', color: 'rose', recommendedRange: 'K-12', _cat: 'care-of-self' },
        { id: 'friendship', icon: '\uD83E\uDD1D', label: 'Friendship Builder', desc: 'Explore friendship styles, repair strategies, and healthy relationship patterns.', color: 'amber', recommendedRange: 'K-12', _cat: 'relationship-skills' },
        { id: 'transitions', icon: '\uD83C\uDF31', label: 'Life Transitions', desc: 'Navigate changes like moving, new schools, and growing up.', color: 'emerald', recommendedRange: 'K-12', _cat: 'self-regulation' },
        { id: 'upstander', icon: '\uD83E\uDDB8', label: 'Upstander Training', desc: 'Learn to stand up for others safely — bystander to upstander skills.', color: 'red', recommendedRange: '2-12', _cat: 'social-awareness' },
        { id: 'growthmindset', icon: '\uD83E\uDDE0', label: 'Growth Mindset', desc: 'Brain science, reframing challenges, and building resilience.', color: 'violet', recommendedRange: 'K-12', _cat: 'self-direction' },
        { id: 'execfunction', icon: '\uD83E\uDDE0', label: 'Executive Function', desc: 'Strategies for the harder parts of getting things done: starting tasks, holding focus, planning ahead, and tracking time.', color: 'cyan', recommendedRange: '3-12', _cat: 'self-direction' },
        { id: 'advocacy', icon: '\uD83D\uDCE2', label: 'Advocacy Practice', desc: 'Rehearse general scripts for expressing needs, asking for support, and speaking up in everyday situations.', color: 'blue', recommendedRange: '3-12', _cat: 'self-awareness' },
        { id: 'civicAction', icon: '\u270A', label: 'Civic Action & Hope', desc: 'Process hard feelings about injustice, build civic agency, and cultivate hope through action.', color: 'teal', recommendedRange: '3-12', _cat: 'stewardship' },
        { id: 'ethicalReasoning', icon: '\uD83E\uDDE9', label: 'Ethical Reasoning Lab', desc: 'Explore contemporary ethical dilemmas through multiple frameworks and AI Socratic dialogue.', color: 'slate', recommendedRange: '5-12', _cat: 'responsible-decision-making' },
        { id: 'cultureExplorer', icon: '\uD83C\uDF0D', label: 'Culture Explorer', desc: 'Explore world cultures, and build culture cards from your family and community.', color: 'cyan', recommendedRange: 'K-12', _cat: 'social-awareness' },
        { id: 'voicedetective', icon: '\uD83D\uDD0A', label: 'Voice Detective', desc: 'Listen to voices and identify emotions from tone.', color: 'purple', recommendedRange: 'K-12', _cat: 'social-awareness' },
        { id: 'practiceJourneys', icon: '📖', label: 'Practice Journeys (Pilot)', desc: 'Practice asking for support through four connected encounters. Respond with choices, your own words, or both. Keep a journal and try another path.', color: 'indigo', recommendedRange: '5-12', _cat: 'relationship-skills' },
        { id: 'sociallab', icon: '\uD83C\uDFAD', label: 'Social Skills Roleplay', desc: 'Practice social scenarios and AI peer roleplay with branching dialogue.', color: 'indigo', recommendedRange: 'K-12', _cat: 'relationship-skills' },
        { id: 'peersupport', icon: '\uD83E\uDD1D', label: 'Peer Support Coach', desc: 'Learn OARS listening skills and when to get adult help.', color: 'emerald', recommendedRange: '3-12', _cat: 'relationship-skills' },
        { id: 'conflicttheater', icon: '\uD83C\uDFAD', label: 'Conflict Theater', desc: 'Practice a fictional conflict with two AI characters in an immersive scene. Beta role-play only; do not use it to mediate active harm.', color: 'amber', recommendedRange: '5-12', _cat: 'relationship-skills' },
        { id: 'digitalWellbeing', icon: '\uD83D\uDCF1', label: 'Digital Wellbeing Studio', desc: 'Self-check your relationship with social media and AI chatbots, build healthier phone habits, recover from cyberbullying, spot manipulation in the feed, navigate chatbot relationships safely, and find help when you need it.', color: 'cyan', recommendedRange: '5-12', _cat: 'self-regulation' },
      ];
      // Insert each dynamic tool after its category header
      var _catPositions = {
        'self-awareness': '_cat_SelfAwareness',
        'self-regulation': '_cat_SelfRegulation',
        'self-direction': '_cat_SelfDirection',
        'inner-work': '_cat_InnerWork',
        'care-of-self': '_cat_CareOfSelf',
        'social-awareness': '_cat_SocialAwareness',
        'relationship-skills': '_cat_RelationshipSkills',
        'responsible-decision-making': '_cat_DecisionMaking',
        'stewardship': '_cat_Stewardship',
        // Backwards-compat: tools that still tag themselves 'self-management'
        // fall into Self-Regulation by default (the closest equivalent).
        'self-management': '_cat_SelfRegulation'
      };
      _dynamicTools.forEach(function(dt) {
        // NOT gated on isRegistered any more. Under the old batch loader every
        // module registered seconds after the hub opened, so that check was
        // nearly always true by first render. Lazy loading (2026-09-20) fetches
        // a module when its card is CLICKED -- so the check hid 17 tools behind
        // a card that is never drawn, and a student cannot click what is not
        // there. Each entry below is a static literal with icon/label/desc, and
        // openSelToolById() already requests an unregistered tool's module and
        // opens it via the pending-tool watcher.
        // Don't duplicate if already in the static list
        if (_allSelTools.some(function(t) { return t.id === dt.id; })) return;
        var catHeaderId = _catPositions[dt._cat];
        if (catHeaderId) {
          // Find the last tool in this category section
          var catIdx = _allSelTools.findIndex(function(t) { return t.id === catHeaderId; });
          if (catIdx >= 0) {
            var insertIdx = catIdx + 1;
            while (insertIdx < _allSelTools.length && !_allSelTools[insertIdx].category) insertIdx++;
            _allSelTools.splice(insertIdx, 0, dt);
            return;
          }
        }
        // Fallback: append at end
        _allSelTools.push(dt);
      });
      _allSelTools = _allSelTools.map(_selLocTool);
      if (!_selAiOn) _allSelTools = _allSelTools.filter(function (t) { return !_SEL_AI_ONLY_TOOLS[t.id]; }).map(function (t) {
        return _SEL_NO_AI_DESC[t.id] ? Object.assign({}, t, { desc: __alloT('sel.hub.tool.' + t.id + '.desc_no_ai', _SEL_NO_AI_DESC[t.id]), descEn: _SEL_NO_AI_DESC[t.id] }) : t;
      });

      // ══════════════════════════════════════════════════════════════
      // ── Evidence-base convention ──
      // A per-tool honesty signal, distinct from the evidence-TRADITION
      // pill on each card (which names the framework, e.g. CASEL / DBT).
      // This one rates how strong the empirical backing actually is, so
      // the hub never implies a reflective heuristic is settled science.
      //   strong    = well-replicated empirical support
      //   emerging  = promising but limited / mixed evidence
      //   contested = popular but scientifically disputed (use as metaphor)
      //   practice  = a structured practice or heuristic, not an empirical claim
      // To tune a rating, edit the single map below. Tools absent from the
      // map show no badge. `note` (optional) surfaces the nuance on hover
      // and to screen readers. This table is meant to be reviewed as a whole.
      // ══════════════════════════════════════════════════════════════
      var _evidenceTiers = {
        strong:    { label: 'Research-informed approach',     color: '#15803d', bg: '#dcfce7', title: 'Research relates to the underlying approach; this digital adaptation has not been evaluated here' },
        emerging:  { label: 'Limited approach evidence',   color: '#a16207', bg: '#fef9c3', title: 'Promising but limited or mixed evidence' },
        contested: { label: 'Contested model',     color: '#c2410c', bg: '#ffedd5', title: 'Popular but scientifically disputed; best used as metaphor, not mechanism' },
        practice:  { label: 'Reflective practice', color: '#475569', bg: '#f1f5f9', title: 'A structured practice or heuristic, not an empirical efficacy claim' }
      };
      Object.keys(_evidenceTiers).forEach(function (tier) { _evidenceTiers[tier] = _selLocFields('sel.hub.evidence.' + tier, _evidenceTiers[tier], ['label', 'title']); });
      var _evidenceBase = {
        // Strong: CBT / DBT / ACT skills and replicated prevention programs
        thoughtRecord: { tier: 'strong' },
        anxietyToolkit: { tier: 'strong' },
        tipp: { tier: 'strong' },
        dearMan: { tier: 'strong' },
        costBenefit: { tier: 'strong' },
        behavioralActivation: { tier: 'strong' },
        motivationalInterviewing: { tier: 'strong' },
        valuesCommittedAction: { tier: 'strong', note: 'From Acceptance and Commitment Therapy, a well-supported approach.' },
        sourcesOfStrength: { tier: 'strong', note: 'Upstream suicide-prevention program with randomized-trial support (Wyman et al.).' },
        bigFeelings: { tier: 'strong', note: 'Draws on CBT anger-management research and Lochman\'s Coping Power, which was developed and tested with pre-adolescents (grades 4 to 6). This self-guided adaptation for older students has not been evaluated.' },
        identitySupport: { tier: 'strong', note: 'Family and school acceptance is strongly linked to better outcomes for LGBTQ+ youth (Ryan; Trevor Project).' },
        // Emerging: real but limited or mixed evidence
        zones: { tier: 'emerging', note: 'Draws on adjacent research; the Zones curriculum itself has limited outcome studies (the tool says so in its own limitations).' },
        emotions: { tier: 'emerging', note: 'Emotional granularity has empirical support (Barrett); specific neuro explanations are framed as models.' },
        coping: { tier: 'emerging', note: 'Core CBT/DBT/somatic coping skills are well supported; the "Nervous System States" polyvagal framing is popular but scientifically contested (Grossman, 2023) and is flagged as such in the tool.' },
        mindfulness: { tier: 'emerging', note: 'Benefits are modest and context-dependent; trauma-informed cautions apply.' },
        windowOfTolerance: { tier: 'emerging', note: 'Widely used clinical heuristic (Siegel); the polyvagal framing it is often paired with is scientifically contested, which this tool flags.' },
        stressBucket: { tier: 'emerging', note: 'CBT-tradition heuristic (Brabban and Turkington), widely used in NHS IAPT.' },
        sleep: { tier: 'emerging', note: 'Sleep-health guidance is well grounded; behavior-change effects vary.' },
        sensoryRegulation: { tier: 'emerging', note: "Sensory-profile self-understanding (Dunn) is reasonable; classic 'sensory diet' / Ayres Sensory Integration efficacy claims are weakly supported." },
        substancePsychoed: { tier: 'emerging' },
        traumaPsychoed: { tier: 'emerging', note: "SAMHSA's principles are expert consensus more than trial-tested protocol." },
        bodyStory: { tier: 'emerging', note: 'Body-appreciation and intuitive-eating evidence is growing.' },
        healthyRelationships: { tier: 'emerging' },
        safety: { tier: 'emerging' },
        sfbt: { tier: 'emerging' },
        careerCompass: { tier: 'emerging', note: "Holland's RIASEC is well validated; this is a brief self-check, not the full O*NET inventory." },
        compassion: { tier: 'emerging', note: 'Self-compassion has a growing evidence base (Neff).' },
        social: { tier: 'emerging' },
        sociallab: { tier: 'emerging' },
        peersupport: { tier: 'emerging' },
        upstander: { tier: 'emerging' },
        crewProtocols: { tier: 'emerging', note: 'Restorative and Crew practices have growing but mixed evidence.' },
        restorativeCircle: { tier: 'emerging', note: 'Restorative practices have growing but mixed evidence.' },
        digitalWellbeing: { tier: 'emerging' },
        griefLoss: { tier: 'emerging', note: "Worden's tasks-of-mourning is a widely used clinical heuristic." },
        perspective: { tier: 'emerging' },
        conflict: { tier: 'emerging' },
        conflicttheater: { tier: 'emerging' },
        // (No tool is currently rated 'contested'; the tier stays reserved for
        // mechanisms that are popular but scientifically disputed.)
        growthmindset: { tier: 'emerging', note: 'Mindset interventions are popular; effects are real but small and debated (Sisk et al. 2018 meta-analysis; Yeager et al. 2019 found small, targeted effects).' },
        execfunction: { tier: 'emerging', note: 'Executive-function strategy instruction has real but modest, mixed support (Dawson & Guare; Barkley); this is a structured scaffold, not a clinical intervention.' },
        // Practice: structured practice / heuristic, not an empirical efficacy claim
        somaticReset: { tier: 'practice', note: 'A choice-based collection of gentle movement, stillness, and paced-breathing practices; it makes no diagnostic or treatment claim.' },
        strengths: { tier: 'practice' },
        viaStrengths: { tier: 'practice', note: 'Reflective self-sort, not the validated VIA survey at viacharacter.org.' },
        wheelOfLife: { tier: 'practice', note: 'Coaching heuristic, not a validated psychometric.' },
        perma: { tier: 'practice', note: 'Reflective self-check drawn from positive psychology (Seligman).' },
        quietQuestions: { tier: 'practice' },
        orientations: { tier: 'practice' },
        careConstellations: { tier: 'practice' },
        ecomap: { tier: 'practice', note: 'Standard social-work mapping tool (Hartman), used for reflection, not assessment.' },
        circlesOfSupport: { tier: 'practice' },
        genogram: { tier: 'practice', note: 'For self-understanding only, not clinical assessment.' },
        goals: { tier: 'practice' },
        howlTracker: { tier: 'practice' },
        onePageProfile: { tier: 'practice' },
        maps: { tier: 'practice', note: 'Person-centered planning artifact.' },
        path: { tier: 'practice', note: 'Person-centered planning artifact.' },
        journal: { tier: 'practice' },
        decisions: { tier: 'practice' },
        ethicalReasoning: { tier: 'practice' },
        cultureExplorer: { tier: 'practice' },
        community: { tier: 'practice' },
        teamwork: { tier: 'practice' },
        friendship: { tier: 'practice' },
        advocacy: { tier: 'practice' },
        // Role-split sibling of `advocacy` (Studio = concrete IEP/504 planning,
        // Practice = general scripts). The map fails open, so without an entry
        // the badge silently vanished from one of the two cards.
        selfAdvocacy: { tier: 'practice', note: 'Structured self-advocacy and IEP/504 planning scaffold; self-determination instruction has promising support (Test et al.), but this tool is a rehearsal aid, not an intervention trial.' },
        crisiscompanion: { tier: 'practice', note: 'Structured peer-support and crisis-coping scaffold aligned with 988 / AFSP / NEDA guidance; not a clinical assessment or treatment.' },
        civicAction: { tier: 'practice' },
        voicedetective: { tier: 'practice' },
        transitions: { tier: 'practice' },
        landPlace: { tier: 'practice' },
        disabilityVoices: { tier: 'practice' }
      };

      function _selShortDesc(tool) {
        var desc = (tool && tool.desc) ? String(tool.desc).trim() : '';
        if (!desc) return '';
        var firstSentence = desc.match(/^.{1,150}?(?:[.!?\u0964\u061F](?:\s|$)|[\u3002\uFF01\uFF1F])/);
        if (firstSentence && firstSentence[0]) return firstSentence[0].trim();
        if (desc.length <= 150) return desc;
        return desc.slice(0, 147).replace(/\s+\S*$/, '') + '...';
      }

      var _selSearchAliasMap = {
        practiceJourneys: 'practice journey journeys story stories roleplay scenario scenarios asking for help support choices consequences rehearse rehearsal',
        zones: 'feeling feelings emotion emotions mood mad angry sad worried nervous calm red yellow green blue dysregulated overwhelmed',
        emotions: 'feeling feelings emotion emotions mood identify name vocabulary faces sad mad worried happy',
        coping: 'calm breathe breathing grounding panic anxious anxiety worried stress overwhelmed regulate body',
        mindfulness: 'calm breathe breathing body scan mindful still focus quiet attention',
        somaticReset: 'body breath breathing tension restlessness shoulders jaw back hips legs hands feet chair movement still reset calm',
        journal: 'write writing private reflect reflection feelings diary think process',
        thoughtRecord: 'thought thoughts thinking worry anxious anxiety stuck evidence balanced reframe depressed depression negative thoughts',
        anxietyToolkit: 'anxiety anxious worry worried panic nervous fear calm',
        sleep: 'sleep tired rest exhausted bedtime phone night stress nightmares nightmare insomnia awake',
        stressBucket: 'stress stressed pressure overwhelmed busy load capacity',
        tipp: 'panic crisis intense emotion emergency calm body temperature breathing',
        bigFeelings: 'anger angry mad rage upset conflict cool down',
        sensoryRegulation: 'sensory noise light texture overload neurodivergent regulation',
        friendship: 'friend friends lonely friendship peer belong left out excluded alone',
        conflict: 'conflict fight argument repair friend apologize',
        conflicttheater: 'conflict fight argument repair friend mediation',
        restorativeCircle: 'repair conflict harm apology restore relationship',
        peersupport: 'listen listening friend help support peer adult',
        sociallab: 'social roleplay conversation practice friend peer',
        goals: 'goal goals plan motivation future procrastination habit',
        decisions: 'decision decide choice choices problem solve peer pressure pressure',
        ethicalReasoning: 'decision ethics right wrong dilemma values',
        valuesCommittedAction: 'values purpose decision action committed',
        advocacy: 'ask help need accommodation self advocate',
        safety: 'safe safety plan help trusted adult unsafe bullied bullying peer pressure',
        crisiscompanion: 'crisis urgent unsafe self harm suicide help die dying kill myself hurt myself hopeless end it worthless',
        griefLoss: 'grief loss death died dying funeral memorial bereavement grieving missing miss someone sad',
        digitalWellbeing: 'phone social media cyberbullying screen time online chatbot',

        // ── Second wave ──
        // 43 tools shipped with no synonyms at all, so the catalog only matched
        // its own marketing copy. A student types what they FEEL ("vaping",
        // "adhd", "lgbtq", "nightmares", "bullied"), not the tool's name, and
        // those queries returned zero results even though the tool existed.
        // Keep this in student vocabulary, not clinical vocabulary.
        strengths: 'strength strengths talent talents good at proud confidence confident',
        viaStrengths: 'strengths character virtues survey quiz who i am',
        wheelOfLife: 'balance life areas domains rating chart check in overview',
        perma: 'wellbeing wellness happiness gratitude grateful flourishing positive meaning purpose',
        windowOfTolerance: 'overwhelmed shutdown numb frozen triggered activated arousal regulation trauma',
        substancePsychoed: 'substance substances drugs alcohol drinking weed cannabis marijuana vape vaping nicotine smoking pills opioids harm reduction',
        behavioralActivation: 'depressed depression low mood sad unmotivated stuck do something activity schedule',
        quietQuestions: 'reflection contemplation question week journal inner quiet slow',
        orientations: 'philosophy meaning stoicism zen daoism existential ubuntu beliefs ways of living',
        costBenefit: 'decision decide pros cons choice weigh compare grid',
        sfbt: 'solution miracle question scaling forward change brief therapy',
        careConstellations: 'care caring relationships map who cares support network',
        ecomap: 'map systems relationships environment support network family school',
        circlesOfSupport: 'support circles close relationships network belonging who is close',
        genogram: 'family family tree generations relatives map',
        traumaPsychoed: 'trauma ptsd triggered flashback understanding what happened',
        bodyStory: 'body image appearance acceptance embodiment looks mirror',
        sourcesOfStrength: 'protective factors strengths support prevention hope resilience',
        identitySupport: 'lgbtq lgbt lgbtqia gay lesbian bisexual trans transgender queer nonbinary pronouns gender sexuality identity coming out',
        disabilityVoices: 'disability disabled autistic autism neurodiversity advocates ableism',
        howlTracker: 'habits work learning crew advisory weekly check in goals',
        onePageProfile: 'profile about me one page introduce strengths support',
        maps: 'planning action plan dream gifts future goals',
        path: 'planning future hope north star goals plan',
        careerCompass: 'career careers job jobs work future college interests',
        selfAdvocacy: 'iep 504 accommodation accommodations advocate ask for help support plan disclose disability meeting',
        perspective: 'perspective empathy point of view other side understand',
        community: 'community culture belonging diversity identity inclusion',
        social: 'social skills conversation listening body language cooperation talking',
        teamwork: 'teamwork team group cooperation collaborate roles',
        dearMan: 'ask assertive script boundary say no request hard conversation',
        motivationalInterviewing: 'motivation motivated change stuck ambivalent ready',
        crewProtocols: 'crew advisory homeroom circle group activity morning meeting protocol',
        healthyRelationships: 'relationship relationships dating consent abuse unhealthy boundaries partner love',
        landPlace: 'land place environment stewardship nature ecology indigenous',
        compassion: 'self compassion kind to myself inner critic self talk harsh mean to myself',
        transitions: 'change moving new school transition graduation growing up',
        upstander: 'bully bullying bullied bystander upstander stand up mean teasing exclusion harassment',
        growthmindset: 'confidence mistakes effort practice yet improve resilience brain',
        execfunction: 'adhd focus procrastination procrastinate organize planning distracted homework start time management',
        civicAction: 'injustice unfair activism change hope civic protest',
        cultureExplorer: 'culture cultures world countries traditions explore',
        voicedetective: 'voice tone listening emotion audio'
      };

      function _selToolSearchText(tool) {
        if (!tool) return '';
        var guidance = SEL_TOOL_GUIDANCE[tool.id] || {};
        var localGuidance = _selGuidanceFor(tool.id);
        return [
          tool.label || '',
          tool.desc || '',
          tool.labelEn || '',
          tool.descEn || '',
          localGuidance.mode || '',
          localGuidance.note || '',
          tool.recommendedRange || '',
          guidance.mode || '',
          guidance.note || '',
          guidance.boundary || '',
          _selSearchAliasMap[tool.id] || ''
        ].join(' ').toLowerCase();
      }

      function _selToolMatchesSearch(tool, query) {
        var q = String(query || '').toLowerCase().trim();
        if (!q) return true;
        var text = _selToolSearchText(tool);
        if (text.indexOf(q) !== -1) return true;
        var terms = q.split(/\s+/).filter(function(term) { return term.length > 1; });
        if (terms.length === 0) return true;
        var matches = 0;
        terms.forEach(function(term) {
          if (text.indexOf(term) !== -1) matches++;
        });
        return matches > 0 && matches >= Math.ceil(Math.min(terms.length, 3) / 2);
      }

      function _selGradePick() {
        var band = gradeBand(toolGradeLevel);
        var ids = band === 'elementary'
          ? ['zones', 'emotions', 'coping', 'friendship']
          : band === 'middle'
            ? ['coping', 'journal', 'perspective', 'goals']
            : ['advocacy', 'goals', 'perspective', 'journal'];
        for (var i = 0; i < ids.length; i++) {
          var found = _allSelTools.find(function(t) { return t.id === ids[i] && !t.category; });
          if (found) return found;
        }
        return _allSelTools.find(function(t) { return t && !t.category; }) || null;
      }

      function _selToolById(toolId) {
        if (!toolId) return null;
        return _allSelTools.find(function(t) { return t.id === toolId && !t.category; }) || null;
      }

      // Can this tool be OPENED? Not the same question as "is it loaded".
      //
      // Tool modules load on demand (2026-09-20). Under the old batch load every
      // tool was registered seconds after the hub opened, so `isRegistered(id)`
      // read as a brief "still streaming in" and any control gated on it came
      // alive by itself. Lazily, a tool is registered only once someone has
      // already opened it, so those same gates never resolve: cards sat at half
      // opacity, pathway buttons stayed disabled, and the crisis-search route
      // into Crisis Companion did not render at all.
      //
      // A tool is openable when the hub has a card for it (the catalog is
      // independent of the module) and a loader exists to fetch it. Registered
      // tools stay openable even if the loader is missing, so an older host that
      // still batch-loads behaves exactly as before.
      function _selToolIsOpenable(toolId) {
        if (!toolId || _selToolNeedsMissingAi(toolId)) return false;
        // try/catch: this runs inside the card-grid map, so a registry that
        // throws would propagate out and blank the ENTIRE hub rather than
        // affect one card. A registry error means "cannot confirm it is
        // loaded", which the lazy path below already handles.
        try {
          if (window.SelHub && window.SelHub.isRegistered(toolId)) return true;
        } catch (e) { /* fall through to the lazy-load path */ }
        if (typeof window.__alloEnsureSelPluginLoaded !== 'function') return false;
        return !!_selToolById(toolId);
      }

      function _teacherToolCue(toolId) {
        var cue = (SEL_TEACHER_TOOL_META && SEL_TEACHER_TOOL_META[toolId]) || null;
        return cue ? _selLocFields('sel.hub.cue.' + toolId, cue, ['time', 'format', 'cue']) : null;
      }

      function _teacherPlanCatalogTools(plan) {
        if (!plan || !Array.isArray(plan.tools)) return [];
        return plan.tools.filter(function(toolId) {
          return !!_selToolById(toolId);
        });
      }

      function _teacherPlanToolLabels(plan) {
        return _teacherPlanCatalogTools(plan).map(function(toolId) {
          var tool = _selToolById(toolId);
          return tool ? tool.label : toolId;
        });
      }

      // "Pending" means a tool this hub cannot open at all — not one whose
      // module has simply not been fetched yet. Gating on isRegistered here
      // would disable every teacher plan on a fresh hub open, since tools load
      // on demand and a teacher has opened none of them.
      function _teacherPlanPendingLabels(plan) {
        return _teacherPlanCatalogTools(plan).filter(function(toolId) {
          return !_selToolIsOpenable(toolId);
        }).map(function(toolId) {
          var tool = _selToolById(toolId);
          return tool ? tool.label : toolId;
        });
      }

      function _teacherPlanSensitiveLabels(plan) {
        return _teacherPlanCatalogTools(plan).filter(function(toolId) {
          var cue = _teacherToolCue(toolId);
          return cue && cue.sensitive;
        }).map(function(toolId) {
          var tool = _selToolById(toolId);
          return tool ? tool.label : toolId;
        });
      }

      function _teacherPlanBuilderNote(plan) {
        var parts = [];
        if (plan && plan.studentView) parts.push(_selFill(__alloT('sel.hub.ui.builder_note_student', 'Student view: {text}'), { text: plan.studentView }));
        if (plan && plan.teacherMove) parts.push(_selFill(__alloT('sel.hub.ui.builder_note_teacher', 'Teacher move: {text}'), { text: plan.teacherMove }));
        if (plan && plan.privacyBoundary) parts.push(_selFill(__alloT('sel.hub.ui.builder_note_sharing', 'Sharing boundary: {text}'), { text: plan.privacyBoundary }));
        if (plan && plan.note) parts.push(_selFill(__alloT('sel.hub.ui.builder_note_note', 'Teacher note: {text}'), { text: plan.note }));
        return parts.join('\n');
      }

      function _teacherPlanQuests(plan, selectedToolIds) {
        return (plan && Array.isArray(plan.quests) ? plan.quests : []).map(function(q) {
          var copy = Object.assign({}, q, { params: Object.assign({}, q.params || {}) });
          if (copy.toolRef === 'first') copy.toolId = selectedToolIds[0] || null;
          if (copy.toolRef === 'last') copy.toolId = selectedToolIds[selectedToolIds.length - 1] || null;
          delete copy.toolRef;
          return copy;
        });
      }

      function _applyTeacherLaunchPlan(plan) {
        if (builderOpen || recoverableDraft) { announceToSR(__alloT('sel.hub.ui.launch_finish_existing', 'Finish or discard your existing station draft first.')); return; }
        setBuilderUndo([]);
        var selectedToolIds = _teacherPlanCatalogTools(plan);
        var pendingLabels = _teacherPlanPendingLabels(plan);
        if (selectedToolIds.length === 0 || pendingLabels.length) {
          if (typeof addToast === 'function') addToast(__alloT('sel.hub.ui.launch_tools_still_loading', 'Teacher launch tools are still loading. Try again in a moment.'), 'info');
          announceToSR(__alloT('sel.hub.ui.launch_tools_still_loading_sr', 'Teacher launch tools are still loading.'));
          return;
        }
        var nextTools = {};
        selectedToolIds.forEach(function(toolId) { nextTools[toolId] = true; });
        setBuilderName(plan.name || __alloT('sel.hub.ui.launch_default_name', 'SEL classroom routine'));
        setBuilderNote(_teacherPlanBuilderNote(plan));
        setBuilderTools(nextTools);
        setBuilderQuests(prepareBuilderSteps(_teacherPlanQuests(plan, selectedToolIds)));
        setBuilderOpen(true);
        setActivePathway(null);
        setActiveStationId(null);
        setSelCategoryFilter(null);
        setSelToolSearch('');
        announceToSR(_selFill(__alloT('sel.hub.ui.launch_loaded_sr', 'Teacher launch plan loaded into the station builder: {name}'), { name: plan.name || __alloT('sel.hub.ui.launch_default_short', 'SEL routine') }));
        if (typeof addToast === 'function') addToast(__alloT('sel.hub.ui.launch_loaded_toast', 'Teacher launch plan loaded into Station Builder.'), 'success');
        alloFocusStationNameInput();
      }

      function _selRelativeTime(ts) {
        var n = Number(ts || 0);
        if (!n) return '';
        var diff = Math.max(0, Date.now() - n);
        var mins = Math.floor(diff / 60000);
        if (mins < 1) return 'just now';
        if (mins < 60) return mins + ' min ago';
        var hours = Math.floor(mins / 60);
        if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
        var days = Math.floor(hours / 24);
        if (days < 7) return days + (days === 1 ? ' day ago' : ' days ago');
        try { return new Date(n).toLocaleDateString(); } catch (e) { return ''; }
      }

      function _selRecentWorkItems() {
        var items = [];
        (Array.isArray(selSnapshots) ? selSnapshots : []).forEach(function(snap) {
          if (!snap) return;
          var toolId = snap.tool || snap.toolId;
          var tool = _selToolById(toolId);
          items.push({
            key: 'snap-' + (snap.id || toolId || items.length),
            kind: 'Saved',
            toolId: toolId,
            icon: tool ? tool.icon : '\uD83D\uDCBE',
            title: snap.label || (tool ? tool.label : 'Saved SEL work'),
            detail: tool ? tool.label : 'SEL snapshot',
            ts: snap.ts || snap.timestamp || 0
          });
        });
        Object.keys(selToolUsage || {}).forEach(function(toolId) {
          var usage = selToolUsage[toolId] || {};
          var tool = _selToolById(toolId);
          if (!tool || !usage.lastUsed) return;
          items.push({
            key: 'use-' + toolId,
            kind: 'Opened',
            toolId: toolId,
            icon: tool.icon,
            title: tool.label,
            detail: (usage.count || 1) + ((usage.count || 1) === 1 ? ' visit' : ' visits'),
            ts: usage.lastUsed || 0
          });
        });
        items.sort(function(a, b) { return (b.ts || 0) - (a.ts || 0); });
        var seen = {};
        var out = [];
        items.forEach(function(item) {
          var dedupeKey = item.kind + ':' + (item.toolId || item.title);
          if (seen[dedupeKey] || out.length >= 4) return;
          seen[dedupeKey] = true;
          out.push(item);
        });
        return out;
      }

      // ══════════════════════════════════════════════════════════════
      // ── RENDER ──
      // ══════════════════════════════════════════════════════════════
      function _selPacketPrivacyChoices() {
        return [
          { id: 'summary', label: 'Share summary only' },
          { id: 'full', label: 'Share full saved text' },
          { id: 'followup', label: 'Ask adult to follow up' },
          { id: 'private', label: 'Keep private' }
        ];
      }

      function _selPacketPrivacyLabel(mode) {
        var match = _selPacketPrivacyChoices().filter(function(choice) { return choice.id === mode; })[0];
        return match ? match.label : 'Share summary only';
      }

      function _selPacketEscape(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch) {
          return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
        });
      }

      function _selPacketTextFromValue(value, depth) {
        if (value == null || depth > 3) return '';
        if (typeof value === 'string') return value;
        if (typeof value === 'number' || typeof value === 'boolean') return String(value);
        if (Array.isArray(value)) {
          return value.map(function(part) { return _selPacketTextFromValue(part, depth + 1); }).filter(Boolean).join(' ');
        }
        if (typeof value === 'object') {
          var preferred = ['reflection', 'response', 'summary', 'text', 'entry', 'note', 'body', 'plan', 'strategy', 'goal', 'name'];
          var best = '';
          preferred.forEach(function(key) {
            if (value[key] !== undefined) {
              var text = _selPacketTextFromValue(value[key], depth + 1);
              if (text && text.length > best.length) best = text;
            }
          });
          if (best) return best;
          Object.keys(value).forEach(function(key) {
            if (/^(id|ts|timestamp|createdAt|updatedAt|tool|toolId|icon)$/i.test(key)) return;
            var text = _selPacketTextFromValue(value[key], depth + 1);
            if (text && text.length > best.length) best = text;
          });
          return best;
        }
        return '';
      }

      function _selPacketCleanText(value, maxLen) {
        var text = String(value || '').replace(/\s+/g, ' ').trim();
        if (!text) return '';
        if (maxLen && text.length > maxLen) return text.slice(0, maxLen - 1).trim() + '...';
        return text;
      }

      function _selCheckpointSavePolicy(toolId) {
        var tool = _selToolById(toolId);
        return {
          checkpointLabel: 'Private checkpoint',
          confirmation: 'Checkpoint saved privately.',
          privacy: 'student-controlled',
          privacyLabel: 'Private on this device',
          sharePacketEligible: true,
          sharePacketLabel: 'Share Packet eligible',
          sharePacketDefaultPrivacy: 'summary',
          sharePacketPrivacyLabel: 'Defaults to summary only',
          sharePacketHint: 'It can appear in a Share Packet only if the student chooses it.',
          sourceLabel: tool ? tool.label : 'SEL Hub'
        };
      }

      function _normalizeSelCheckpoint(toolId, label, data, options) {
        options = options || {};
        if (toolId && typeof toolId === 'object') {
          options = toolId;
          toolId = options.toolId || options.tool || selHubTool || 'sel';
          label = options.label || options.title;
          data = options.data || options.value || options.snapshot || {};
        }
        toolId = toolId || selHubTool || 'sel';
        var tool = _selToolById(toolId);
        var ts = options.ts || Date.now();
        var policy = _selCheckpointSavePolicy(toolId);
        var eligible = options.sharePacketEligible === false ? false : policy.sharePacketEligible;
        return {
          id: options.id || (toolId + '-' + ts),
          type: 'sel-checkpoint',
          kind: 'sel-checkpoint',
          source: 'sel_hub',
          sourceLabel: 'SEL Hub',
          tool: toolId,
          toolId: toolId,
          toolLabel: options.toolLabel || (tool ? tool.label : policy.sourceLabel),
          label: label || options.title || (tool ? tool.label + ' checkpoint' : 'SEL checkpoint'),
          title: label || options.title || (tool ? tool.label + ' checkpoint' : 'SEL checkpoint'),
          data: data || {},
          ts: ts,
          createdAt: new Date(ts).toISOString(),
          privacy: options.privacy || policy.privacy,
          privacyLabel: options.privacyLabel || policy.privacyLabel,
          saveConfirmation: options.confirmation || policy.confirmation,
          sharePacketEligible: eligible,
          sharePacketLabel: eligible ? policy.sharePacketLabel : 'Not included in Share Packets',
          sharePacketDefaultPrivacy: options.sharePacketDefaultPrivacy || policy.sharePacketDefaultPrivacy,
          sharePacketPrivacyLabel: options.sharePacketPrivacyLabel || policy.sharePacketPrivacyLabel,
          sharePacketHint: options.sharePacketHint || policy.sharePacketHint
        };
      }

      function _saveSelCheckpoint(toolId, label, data, options) {
        var checkpoint = _normalizeSelCheckpoint(toolId, label, data, options);
        setSelSnapshots(function(prev) {
          var next = (prev || []).concat([checkpoint]);
          next.sort(function(a, b) { return (b.ts || 0) - (a.ts || 0); });
          return next.slice(0, 30);
        });
        if (typeof addToast === 'function') addToast(checkpoint.saveConfirmation + ' You choose later if it joins a Share Packet.', 'success');
        if (announceToSR) announceToSR(checkpoint.saveConfirmation + ' It remains private unless selected for a Share Packet.');
        return checkpoint;
      }

      function _selArtifactPacket(artifact) {
        if (!artifact || typeof artifact !== 'object') return {};
        if (artifact.artifact && typeof artifact.artifact === 'object') return artifact.artifact;
        if (artifact.packet && typeof artifact.packet === 'object') return artifact.packet;
        if (artifact.data && typeof artifact.data === 'object') return artifact.data;
        return artifact;
      }

      function _selSavedSharePacketArtifacts() {
        return (Array.isArray(studentArtifacts) ? studentArtifacts : []).filter(function(artifact) {
          if (!artifact || typeof artifact !== 'object') return false;
          var packet = _selArtifactPacket(artifact);
          return artifact.type === 'sel-share-packet'
            || packet.type === 'sel-share-packet'
            || artifact.kindLabel === 'SEL Share Packet'
            || packet.kindLabel === 'SEL Share Packet';
        }).sort(function(a, b) {
          return Date.parse((b && (b.updatedAt || b.createdAt)) || (_selArtifactPacket(b).updatedAt || _selArtifactPacket(b).createdAt) || 0)
            - Date.parse((a && (a.updatedAt || a.createdAt)) || (_selArtifactPacket(a).updatedAt || _selArtifactPacket(a).createdAt) || 0);
        });
      }

      function _selActiveSharePacketArtifact() {
        if (!activeSharePacketArtifactId) return null;
        var saved = _selSavedSharePacketArtifacts();
        for (var i = 0; i < saved.length; i++) {
          var packet = _selArtifactPacket(saved[i]);
          if (saved[i].id === activeSharePacketArtifactId || packet.id === activeSharePacketArtifactId) return saved[i];
        }
        return null;
      }

      function _selSharePacketItems() {
        var items = (Array.isArray(selSnapshots) ? selSnapshots : []).map(function(snap, idx) {
          if (!snap) return null;
          if (snap.sharePacketEligible === false) return null;
          var toolId = snap.tool || snap.toolId;
          var tool = _selToolById(toolId);
          var title = snap.label || (tool ? tool.label : 'Saved SEL work');
          var text = _selPacketCleanText(_selPacketTextFromValue(snap.data || snap, 0), 1800);
          return {
            id: String(snap.id || ('sel-snapshot-' + (snap.ts || snap.timestamp || idx))),
            raw: snap,
            toolId: toolId,
            toolLabel: tool ? tool.label : 'SEL Hub',
            icon: tool ? tool.icon : '\uD83D\uDCBE',
            title: title,
            text: text,
            summary: text ? _selPacketCleanText(text, 220) : ('Saved checkpoint from ' + (tool ? tool.label : 'SEL Hub') + '.'),
            ts: snap.ts || snap.timestamp || 0,
            privacyLabel: snap.privacyLabel || 'Private on this device',
            sharePacketLabel: snap.sharePacketLabel || 'Share Packet eligible',
            sharePacketDefaultPrivacy: snap.sharePacketDefaultPrivacy || 'summary',
            sharePacketPrivacyLabel: snap.sharePacketPrivacyLabel || 'Defaults to summary only',
            sharePacketHint: snap.sharePacketHint || 'It can appear in a Share Packet only if the student chooses it.'
          };
        }).filter(Boolean);
        var seen = {};
        items.forEach(function(item) { seen[item.id] = true; });
        var activeArtifact = _selActiveSharePacketArtifact();
        var activePacket = activeArtifact ? _selArtifactPacket(activeArtifact) : null;
        if (activePacket && Array.isArray(activePacket.items)) {
          activePacket.items.forEach(function(savedItem, idx) {
            if (!savedItem) return;
            var savedId = String(savedItem.id || ('saved-packet-item-' + idx));
            if (seen[savedId]) return;
            var savedText = _selPacketCleanText(savedItem.text || savedItem.summary || '', 1800);
            items.push({
              id: savedId,
              raw: savedItem,
              toolId: savedItem.toolId || null,
              toolLabel: savedItem.toolLabel || 'SEL Hub',
              icon: '\uD83D\uDCC4',
              title: savedItem.title || 'Saved packet item',
              text: savedText,
              summary: savedItem.summary || _selPacketCleanText(savedText, 220) || 'Saved in the previous packet.',
              ts: Date.parse(savedItem.savedAt || activePacket.updatedAt || activePacket.createdAt || 0) || 0,
              fromSavedPacket: true
            });
            seen[savedId] = true;
          });
        }
        return items.sort(function(a, b) { return (b.ts || 0) - (a.ts || 0); });
      }

      function _buildSelSharePacket(ts, baseArtifact) {
        var packetTs = ts || Date.now();
        var basePacket = baseArtifact ? _selArtifactPacket(baseArtifact) : null;
        var createdAt = (baseArtifact && baseArtifact.createdAt) || (basePacket && basePacket.createdAt) || new Date(packetTs).toISOString();
        var updatedAt = new Date(packetTs).toISOString();
        var selected = _selSharePacketItems().filter(function(item) {
          return !!(packetSelections && packetSelections[item.id]);
        });
        var items = selected.map(function(item) {
          var privacy = (packetSelections && packetSelections[item.id]) || 'summary';
          var shared = {
            id: item.id,
            title: item.title,
            toolId: item.toolId || null,
            toolLabel: item.toolLabel,
            privacy: privacy,
            privacyLabel: _selPacketPrivacyLabel(privacy),
            savedAt: item.ts ? new Date(item.ts).toISOString() : null
          };
          if (privacy === 'full') {
            shared.text = item.text || item.summary;
          } else if (privacy === 'followup') {
            shared.summary = item.summary;
            shared.followUpRequested = true;
          } else if (privacy === 'private') {
            shared.summary = 'Kept private by student choice.';
          } else {
            shared.summary = item.summary;
          }
          return shared;
        });
        return {
          id: (baseArtifact && baseArtifact.id) || (basePacket && basePacket.id) || ('sel-share-packet-' + String(packetTs)),
          type: 'sel-share-packet',
          source: 'sel_hub',
          sourceLabel: 'SEL Hub',
          kindLabel: 'SEL Share Packet',
          title: (basePacket && basePacket.title) || 'SEL Share Packet',
          summary: 'Student-controlled SEL packet with ' + items.length + (items.length === 1 ? ' selected checkpoint' : ' selected checkpoints'),
          privacy: 'student-controlled',
          privacySummary: 'Student-controlled. Only selected checkpoint details appear in AlloHaven.',
          sourceSummary: 'Saved from SEL Hub Share Packet',
          audience: 'student-selected',
          sharingModel: 'item-level-privacy',
          exportKinds: ['text', 'print', 'allohaven'],
          createdAt: createdAt,
          updatedAt: updatedAt,
          itemCount: items.length,
          lifecycleStatus: baseArtifact ? 'revised' : 'saved',
          items: items
        };
      }

      function _selPacketPlainText(packet) {
        var lines = [
          packet.title || 'SEL Share Packet',
          'Created: ' + (packet.createdAt ? new Date(packet.createdAt).toLocaleString() : new Date().toLocaleString()),
          'Privacy: student-selected',
          ''
        ];
        (packet.items || []).forEach(function(item, idx) {
          lines.push(String(idx + 1) + '. ' + (item.title || 'SEL checkpoint'));
          lines.push('Tool: ' + (item.toolLabel || 'SEL Hub'));
          lines.push('Sharing choice: ' + (item.privacyLabel || _selPacketPrivacyLabel(item.privacy)));
          if (item.followUpRequested) lines.push('Follow-up requested.');
          lines.push(item.text || item.summary || 'No reflection text shared.');
          lines.push('');
        });
        return lines.join('\n');
      }

      function _downloadSelSharePacket() {
        var packet = _buildSelSharePacket(Date.now());
        if (!packet.items.length) {
          setPacketSavedNotice('Choose at least one saved checkpoint first.');
          return;
        }
        var url = null, a = null;
        try {
          var blob = new Blob([_selPacketPlainText(packet)], { type: 'text/plain;charset=utf-8' });
          url = URL.createObjectURL(blob);
          a = document.createElement('a');
          a.href = url;
          a.rel = 'noopener noreferrer';
          a.download = 'sel-share-packet.txt';
          document.body.appendChild(a);
          a.click();
          var cleanupUrl = url, cleanupAnchor = a;
          url = null; a = null;
          setTimeout(function() {
            try { if (cleanupAnchor.parentNode) cleanupAnchor.parentNode.removeChild(cleanupAnchor); } catch (e) {}
            try { URL.revokeObjectURL(cleanupUrl); } catch (e2) {}
          }, 1000);
          setPacketSavedNotice('Downloaded a text copy of this packet.');
        } catch (e) {
          try { if (a && a.parentNode) a.parentNode.removeChild(a); } catch (e2) {}
          try { if (url) URL.revokeObjectURL(url); } catch (e3) {}
          setPacketSavedNotice('Download was not available in this browser.');
        }
      }

      function _printSelSharePacket() {
        var packet = _buildSelSharePacket(Date.now());
        if (!packet.items.length) {
          setPacketSavedNotice('Choose at least one saved checkpoint first.');
          return;
        }
        var body = (packet.items || []).map(function(item, idx) {
          var sharedText = item.text || item.summary || 'No reflection text shared.';
          return '<section style="border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin:0 0 12px;">'
            + '<h2 style="font-size:16px;margin:0 0 4px;">' + (idx + 1) + '. ' + _selPacketEscape(item.title || 'SEL checkpoint') + '</h2>'
            + '<p style="margin:0 0 8px;color:#475569;font-size:12px;">' + _selPacketEscape(item.toolLabel || 'SEL Hub') + ' | ' + _selPacketEscape(item.privacyLabel || _selPacketPrivacyLabel(item.privacy)) + '</p>'
            + (item.followUpRequested ? '<p style="font-weight:700;color:#92400e;">Follow-up requested.</p>' : '')
            + '<p style="white-space:pre-wrap;line-height:1.55;margin:0;">' + _selPacketEscape(sharedText) + '</p>'
            + '</section>';
        }).join('');
        var docLangRaw = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) ? String(document.documentElement.lang).trim() : 'en';
        var docLang = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(docLangRaw) ? docLangRaw : 'en';
        var isRtl = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl')
          || /^(?:ar|he|fa|prs|ur|ps|sd|ug|dv|yi|ckb|ku)(?:-|$)/i.test(docLang);
        var html = '<!doctype html><html lang="' + docLang + '" dir="' + (isRtl ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">'
          + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'">'
          + '<title>SEL Share Packet</title></head>'
          + '<body style="font-family:Arial,sans-serif;color:#0f172a;margin:28px;text-align:start;">'
          + '<h1 style="margin:0 0 4px;">SEL Share Packet</h1>'
          + '<p style="margin:0 0 16px;color:#475569;">Student-selected sharing choices. Created ' + _selPacketEscape(new Date(packet.createdAt).toLocaleString()) + '.</p>'
          + body
          + '</body></html>';
        var win = null;
        try { win = window.open('', '_blank'); if (win) win.opener = null; } catch (e) {}
        if (!win || !win.document) {
          setPacketSavedNotice('Print was blocked by the browser. Try Download text instead.');
          return;
        }
        try { win.opener = null; } catch (e) {}
        try {
          win.document.open();
          win.document.write(html);
          win.document.close();
          setTimeout(function() { try { win.focus(); win.print(); } catch (e) {} }, 80);
        } catch (e) {
          setPacketSavedNotice('Print was blocked by the browser. Try Download text instead.');
        }
      }

      function _saveSelSharePacketToPortfolio(replaceExisting) {
        var ts = Date.now();
        var existingArtifact = replaceExisting ? _selActiveSharePacketArtifact() : null;
        var packet = _buildSelSharePacket(ts, existingArtifact);
        if (!packet.items.length) {
          setPacketSavedNotice('Choose at least one saved checkpoint first.');
          return;
        }
        var previousVersion = existingArtifact ? Number(existingArtifact.version || _selArtifactPacket(existingArtifact).version || 1) : 0;
        var artifact = {
          id: packet.id,
          type: 'sel-share-packet',
          source: 'sel_hub',
          sourceLabel: 'SEL Hub',
          kindLabel: 'SEL Share Packet',
          title: packet.title,
          summary: packet.summary,
          privacy: packet.privacy,
          privacySummary: packet.privacySummary,
          sourceSummary: packet.sourceSummary,
          audience: packet.audience,
          sharingModel: packet.sharingModel,
          exportKinds: packet.exportKinds,
          createdAt: packet.createdAt,
          updatedAt: packet.updatedAt,
          lifecycleStatus: packet.lifecycleStatus,
          version: existingArtifact ? previousVersion + 1 : 1,
          itemCount: packet.itemCount,
          artifact: packet
        };
        setStudentArtifacts(function(prev) {
          var artifactStore = window.AlloModules && window.AlloModules.StudentArtifactStore;
          if (!_selUseSessionStorage && artifactStore && typeof artifactStore.save === 'function') {
            return artifactStore.save(artifact, { source: 'sel_hub', replaceExisting: !!existingArtifact, limit: 80 });
          }
          var existingMatched = false;
          var next = Array.isArray(prev) ? prev.slice() : [];
          if (existingArtifact) {
            next = next.map(function(candidate) {
              var candidatePacket = _selArtifactPacket(candidate);
              if (candidate && (candidate.id === artifact.id || candidatePacket.id === artifact.id)) {
                existingMatched = true;
                return artifact;
              }
              return candidate;
            });
          }
          if (!existingMatched) next = [artifact].concat(next);
          next.sort(function(a, b) {
            return Date.parse(b.updatedAt || b.createdAt || 0) - Date.parse(a.updatedAt || a.createdAt || 0);
          });
          next = next.slice(0, 80);
          try {
            window.__alloflowStudentArtifacts = next;
            var _artWriteStore = _selTargetStorage('alloflow_student_artifacts');
            if (_artWriteStore) _artWriteStore.setItem('alloflow_student_artifacts', JSON.stringify(next));
            window.dispatchEvent(new CustomEvent('alloflow-student-artifacts-changed', { detail: { source: 'sel_hub' } }));
          } catch (e) {}
          return next;
        });
        setActiveSharePacketArtifactId(artifact.id);
        var receipt = existingArtifact
          ? 'Updated existing student-controlled SEL Hub packet in AlloHaven Portfolio.'
          : 'Saved new student-controlled SEL Hub packet to AlloHaven Portfolio.';
        setPacketSavedNotice(receipt + ' Open AlloHaven > Portfolio to view it.');
        if (typeof addToast === 'function') addToast(receipt, 'success');
        if (announceToSR) announceToSR(receipt);
      }

      function _startNewSelSharePacketDraft() {
        var packetItems = _selSharePacketItems().filter(function(item) { return !item.fromSavedPacket; });
        var nextSelections = {};
        packetItems.slice(0, Math.min(4, packetItems.length)).forEach(function(item) {
          nextSelections[item.id] = item.sharePacketDefaultPrivacy || 'summary';
        });
        setActiveSharePacketArtifactId(null);
        setPacketSelections(nextSelections);
        setPacketSavedNotice('');
      }

      function _loadSelSharePacketDraft(artifact) {
        var packet = _selArtifactPacket(artifact);
        var nextSelections = {};
        (Array.isArray(packet.items) ? packet.items : []).forEach(function(item) {
          if (!item) return;
          nextSelections[String(item.id || item.title || Object.keys(nextSelections).length)] = item.privacy || 'summary';
        });
        setActiveSharePacketArtifactId((artifact && artifact.id) || packet.id || null);
        setPacketSelections(nextSelections);
        setPacketSavedNotice('Loaded saved packet as a draft. Review choices before updating or saving a new copy.');
        if (announceToSR) announceToSR('Saved SEL Share Packet loaded as draft.');
      }

      function _openSelSharePacketBuilder() {
        _startNewSelSharePacketDraft();
        alloSaveFocus();
        setShowSharePacket(true);
        if (announceToSR) announceToSR('Create SEL Share Packet opened.');
      }

      if (!showSelHub) return null;

      // ── Screen reader live region (fixed: removed bogus role=button) ──
      var srLive = h('div', {
        id: 'sel-sr-announce',
        'aria-live': 'polite',
        'aria-atomic': 'true',
        role: 'status',
        style: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0, padding: 0, margin: '-1px' }
      });

      // ── Header bar (fixed: removed bogus role=button from non-interactive containers) ──
      var _headerPad = isCompact ? 12 : 20;
      var header = h('div', {
        role: 'banner',
        ref: _selHeaderRef,
        'data-sel-bot-clear': botClear ? botClear.side + ':' + botClear.px : undefined,
        style: Object.assign({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: isCompact ? 'wrap' : 'nowrap', padding: isCompact ? '12px 12px' : '16px 20px', borderBottom: '1px solid ' + _t.border, background: _t.headerBg },
          botClear ? (botClear.side === 'right' ? { paddingRight: Math.max(_headerPad, botClear.px) } : { paddingLeft: Math.max(_headerPad, botClear.px) }) : null)
      },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: isCompact ? 8 : 12, minWidth: 0 } },
          selHubTool && h('button', {
            type: 'button',
            onClick: function() { var fromTool = selHubTool; setSelHubTool(null); announceToSR(__alloT('sel.hub.ui.returned_to_grid', 'Returned to tool grid')); alloFocusToolCard(fromTool); },
            'data-sel-focus': 'back-header',
            'aria-label': __alloT('sel.hub.ui.back_to_tools', 'Back to tools'),
            style: { background: 'none', border: 'none', color: _t.headerText, cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center' }
          }, ArrowLeft ? h(ArrowLeft, { size: 20 }) : '\u2190'),
          h('h2', { style: { margin: 0, fontSize: isCompact ? 18 : 20, fontWeight: 800, color: _t.headerText, whiteSpace: 'nowrap' } },
            '\u2764\uFE0F\u200D\uD83D\uDD25 SEL Hub'
          ),
          h('span', {
            style: { display: isCompact ? 'none' : 'inline', fontSize: 11, color: '#ffffff', marginLeft: 8 }
          }, gradeBand(toolGradeLevel) === 'elementary' ? __alloT('sel.hub.ui.band_elementary', 'Elementary') : gradeBand(toolGradeLevel) === 'middle' ? __alloT('sel.hub.ui.band_middle', 'Middle School') : __alloT('sel.hub.ui.band_high', 'High School'))
        ),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: isCompact ? 6 : 8, position: 'relative', flexWrap: 'wrap', justifyContent: isCompact ? 'flex-end' : 'flex-start', marginLeft: 'auto' } },
          // CHANGE 2: Unsaved-changes badge \u2014 dot only when dirty
          isDirty && h('div', { style: { position: 'relative' } },
            h('button', {
              type: 'button',
              onClick: function() { setShowDirtyTooltip(function(v) { return !v; }); },
              'aria-label': __alloT('sel.hub.ui.unsaved_aria', 'You have unsaved changes'),
              title: __alloT('sel.hub.ui.unsaved_title', 'Unsaved changes'),
              style: { background: 'rgba(239, 68, 68, 0.18)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fecaca', cursor: 'pointer', padding: isCompact ? '4px 8px' : '4px 10px', borderRadius: 16, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }
            },
              h('span', { 'aria-hidden': 'true', style: { width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block' } }),
              h('span', null, __alloT('sel.hub.ui.unsaved', 'Unsaved'))
            ),
            showDirtyTooltip && h('div', {
              role: 'tooltip',
              style: { position: 'absolute', top: '110%', right: 0, marginTop: 6, background: '#0f172a', color: '#f1f5f9', border: '1px solid #475569', borderRadius: 8, padding: 12, fontSize: 12, width: isCompact ? 220 : 260, zIndex: 10000, boxShadow: '0 8px 24px rgba(0,0,0,0.35)' }
            },
              h('div', { style: { marginBottom: 8 } }, __alloT('sel.hub.ui.unsaved_hint', 'You have unsaved changes — tap Export now to save them')),
              h('button', {
                type: 'button',
                onClick: function() {
                  setShowDirtyTooltip(false);
                  requestProjectSave();
                },
                style: { padding: '6px 12px', borderRadius: 8, border: 'none', background: _t.accent, color: _t.accentText, fontSize: 12, fontWeight: 700, cursor: 'pointer', width: '100%' }
              }, '\uD83D\uDCBE ' + __alloT('sel.hub.ui.export_now', 'Export now'))
            )
          ),
          // CHANGE 3: For-Educators link
          h('button', {
            type: 'button',
            onClick: function() { alloSaveFocus(); setShowForEducators(true); announceToSR(__alloT('sel.hub.ui.educators_opened', 'For Educators guide opened')); },
            'data-sel-focus': 'educators',
            'aria-label': __alloT('sel.hub.ui.educators_aria', 'For Educators: how to use this Hub responsibly'),
            title: __alloT('sel.hub.ui.for_educators', 'For Educators'),
            style: { background: isContrast ? '#000000' : 'rgba(15,23,42,0.38)', border: isContrast ? '2px solid #00ff00' : '1px solid rgba(255,255,255,0.28)', color: _t.headerText, cursor: 'pointer', padding: isCompact ? '6px 8px' : '4px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, minHeight: isCompact ? 36 : 36 }
          }, '\uD83C\uDF93 ', h('span', { style: { display: isCompact ? 'none' : 'inline' } }, __alloT('sel.hub.ui.for_educators', 'For Educators'))),
          // Theme toggle button
          h('button', {
            type: 'button',
            onClick: function() { if (typeof window.AlloToggleTheme === 'function') { window.AlloToggleTheme(); setTimeout(function() { setSelToolData(function(p) { return Object.assign({}, p); }); }, 50); } },
            'data-sel-focus': 'theme',
            'aria-label': (isContrast ? __alloT('sel.hub.ui.theme_contrast_short', 'Hi-Con') : isDark ? __alloT('sel.hub.ui.theme_dark_short', 'Dark') : __alloT('sel.hub.ui.theme_light_short', 'Light')) + ' — ' + __alloT('sel.hub.ui.theme_aria', 'Toggle theme (light / dark / high contrast)'),
            title: isContrast ? __alloT('sel.hub.ui.theme_contrast', 'High Contrast') : isDark ? __alloT('sel.hub.ui.theme_dark', 'Dark Mode') : __alloT('sel.hub.ui.theme_light', 'Light Mode'),
            style: { background: isContrast ? '#000000' : 'rgba(15,23,42,0.38)', border: isContrast ? '2px solid #00ff00' : '1px solid rgba(255,255,255,0.28)', color: _t.headerText, cursor: 'pointer', padding: isCompact ? '6px 8px' : '4px 10px', borderRadius: 8, fontSize: 14, display: 'flex', alignItems: 'center', gap: 4, minHeight: isCompact ? 36 : 36 }
          }, isContrast ? '\uD83D\uDC41' : isDark ? '\uD83C\uDF19' : '\u2600\uFE0F', h('span', { style: { display: isCompact ? 'none' : 'inline', fontSize: 10, fontWeight: 700 } }, isContrast ? __alloT('sel.hub.ui.theme_contrast_short', 'Hi-Con') : isDark ? __alloT('sel.hub.ui.theme_dark_short', 'Dark') : __alloT('sel.hub.ui.theme_light_short', 'Light'))),
          // XP badge (fixed: removed bogus role=button from display-only element)
          h('div', {
            'aria-label': _selFill(__alloT('sel.hub.ui.xp_aria', '{count} SEL experience points'), { count: selXp }),
            // High contrast forces yellow text on every div, so the accent (#00ff00) cannot stay behind it.
            style: { background: isContrast ? '#000000' : _t.accent, color: isContrast ? '#ffff00' : _t.accentText, border: isContrast ? '1px solid #ffff00' : 'none', borderRadius: 20, padding: isCompact ? '6px 10px' : '4px 14px', fontSize: 12, fontWeight: 700, minHeight: isCompact ? 24 : 'auto' }
          }, '\u2728 ' + selXp + ' XP'),
          // Close button
          h('button', {
            type: 'button',
            onClick: function() { setShowSelHub(false); },
            'data-sel-focus': 'close',
            'aria-label': __alloT('sel.hub.ui.close_hub', 'Close SEL Hub'),
            style: { background: 'none', border: 'none', color: _t.headerText, cursor: 'pointer', padding: 4, minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }
          }, X ? h(X, { size: 20 }) : '\u2715')
        )
      );

      // \u2500\u2500 CHANGE 1: Ephemerality explainer modal \u2500\u2500
      var ephemeralExplainerModal = showEphemeralExplainer && h('div', {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'sel-ephemeral-title',
        id: 'sel-ephemeral-explainer-modal',
        style: { position: 'fixed', inset: 0, zIndex: 10001, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }
      },
        h('div', {
          style: { background: _t.bgCard, color: _t.text, borderRadius: 14, border: '1px solid ' + _t.border, maxWidth: 480, width: '100%', padding: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }
        },
          h('div', { 'aria-hidden': 'true', style: { fontSize: 36, marginBottom: 12, textAlign: 'center' } }, '\uD83D\uDCBE'),
          h('h2', { id: 'sel-ephemeral-title', style: { margin: 0, fontSize: 18, fontWeight: 800, textAlign: 'center', marginBottom: 12 } }, __alloT('sel.hub.ui.keep_share_title', 'Choose what to keep and share')),
          h('p', { style: { margin: 0, fontSize: 14, lineHeight: 1.55, marginBottom: 20, textAlign: 'center' } },
            __alloT('sel.hub.ui.keep_share_body', 'Some activities save work on this device; other work lasts only in this tab. Closing the tab does not erase everything. Export a file to keep a copy. On a shared device, review Data & privacy in For Educators. AI and sharing features use your configured services.')
          ),
          h('div', { style: { display: 'flex', justifyContent: 'center' } },
            h('button', {
              type: 'button',
              'data-primary-action': 'true',
              onClick: function() {
                setShowEphemeralExplainer(false);
                var _gotItNow = Date.now();
                try {
                  sessionStorage.setItem('alloflow_sel_seen_ephemeral_explainer', '1');
                  if (selTeacherView) localStorage.setItem('alloflow_sel_seen_ephemeral_explainer', '1');
                  sessionStorage.setItem('alloflow_sel_last_export_at', String(_gotItNow));
                } catch (e) {}
                // Reset the activity timer so the 20-min re-prompt
                // measures from this dismissal.
                _lastActivityRef.current = _gotItNow;
                _lastExportRef.current = _gotItNow;
                alloRestoreOrFocusSelHubStart();
              },
              'aria-label': __alloT('sel.hub.ui.got_it_aria', 'Got it, start using the SEL Hub'),
              style: { padding: '10px 28px', minHeight: 44, borderRadius: 10, border: 'none', background: _t.accent, color: _t.accentText, fontSize: 14, fontWeight: 700, cursor: 'pointer' }
            }, __alloT('sel.hub.ui.got_it', 'Got it'))
          )
        )
      );

      // \u2500\u2500 CHANGE 3: For-Educators modal \u2500\u2500
      // SEL-PRIV-7: right-to-delete affordance — permanently clear all SEL data
      // (journal entries, reflections, safety plan, streak, stations, progress)
      // from this device. FERPA-positive; destructive, so confirm-gated.
      var clearAllSelData = function() {
        setShowClearSelConfirm(false);
        // Remove every SEL-namespaced localStorage key (hub keys, legacy per-tool
        // keys, and per-session crisiscompanion namespaced keys) via a scan so no
        // variant is missed.
        try {
          var _selKeyRe = /^(alloflow_sel_|alloSel|sel_|crisisCompanion\.)/;
          var toRemove = [];
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && _selKeyRe.test(k)) toRemove.push(k);
          }
          toRemove.forEach(function(k) { try { localStorage.removeItem(k); } catch (e) {} });
          if (typeof sessionStorage !== 'undefined') {
            var ssRemove = [];
            for (var si = 0; si < sessionStorage.length; si++) {
              var sk = sessionStorage.key(si);
              if (sk && _selKeyRe.test(sk)) ssRemove.push(sk);
            }
            ssRemove.forEach(function(sk) { try { sessionStorage.removeItem(sk); } catch (e) {} });
          }
        } catch (e) {}
        // Recovery must never bring back data after an explicit full reset.
        _selActiveStationMemo = null;
        discardBuilderDraft(); setRemovedStations([]); setProjectSaveNotice('');
        // Reset in-memory hub state.
        try { setActiveStationId(null); } catch (e) {}
        try { setActivePathway(null); } catch (e) {}
        try { setPathwayProgress({}); } catch (e) {}
        try { setPathwayCheck({}); } catch (e) {}
        try { setSelToolSearch(''); } catch (e) {}
        try { setPacketSelections({}); } catch (e) {}
        try { setActiveSharePacketArtifactId(null); } catch (e) {}
        try { setSelToolData({}); } catch (e) {}
        try { setSavedStations([]); } catch (e) {}
        try { setQuestProgress({}); } catch (e) {}
        try { setSelStreak({ count: 0, longest: 0, lastDate: null }); } catch (e) {}
        try { setSelToolUsage({}); } catch (e) {}
        try { setSelXp(0); } catch (e) {}
        try { setSelSnapshots([]); } catch (e) {}
        try {
          setStudentArtifacts(function(prev) {
            return (Array.isArray(prev) ? prev : []).filter(function(a) {
              return !(a && a.source === 'sel_hub');
            });
          });
        } catch (e) {}
        // Clear the window mirror slots so a subsequent host project-save does not
        // re-serialize the deleted data back into the file.
        try {
          if (typeof window !== 'undefined') {
            var keptArtifacts = (Array.isArray(window.__alloflowStudentArtifacts) ? window.__alloflowStudentArtifacts : []).filter(function(a) {
              return !(a && a.source === 'sel_hub');
            });
            window.__alloflowSelToolData = {};
            window.__alloflowSelEngagement = null;
            window.__alloflowSelStations = null;
            window.__alloflowSelProgress = null;
            window.__alloflowSelSnapshots = [];
            window.__alloflowStudentArtifacts = keptArtifacts;
            window.__alloSelHubPendingTool = null;
            [typeof localStorage !== 'undefined' ? localStorage : null, typeof sessionStorage !== 'undefined' ? sessionStorage : null].forEach(function (store) {
              if (!store) return;
              try {
                var rawA = store.getItem('alloflow_student_artifacts');
                if (rawA == null) return;
                var parsedA = JSON.parse(rawA, _selJsonReviver);
                if (Array.isArray(parsedA)) {
                  var filteredA = parsedA.filter(function (a) { return !(a && a.source === 'sel_hub'); });
                  store.setItem('alloflow_student_artifacts', JSON.stringify(filteredA));
                }
              } catch (e2) {}
            });
            try { window.dispatchEvent(new CustomEvent('alloflow-student-artifacts-changed', { detail: { source: 'sel_hub-clear' } })); } catch (e3) {}
          }
        } catch (e) {}
        setShowForEducators(false);
        alloRestoreOrFocusSelHubStart();
        if (typeof addToast === 'function') addToast('Your SEL data has been cleared from this device.', 'success');
        if (announceToSR) announceToSR('Your SEL data has been cleared from this device.');
      };
      var clearSelDataConfirmModal = showClearSelConfirm && h('div', {
        role: 'alertdialog',
        'aria-modal': 'true',
        'aria-labelledby': 'sel-clear-data-confirm-title',
        'aria-describedby': 'sel-clear-data-confirm-description',
        id: 'sel-clear-data-confirm-modal',
        style: { position: 'fixed', inset: 0, zIndex: 10002, background: 'rgba(0,0,0,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }
      },
        h('div', { style: { background: _t.bgCard, color: _t.text, borderRadius: 14, border: '1px solid ' + _t.border, maxWidth: 520, width: '100%', padding: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.45)' } },
          h('h2', { id: 'sel-clear-data-confirm-title', style: { margin: '0 0 10px', fontSize: 18, fontWeight: 900 } }, 'Permanently clear all SEL data?'),
          h('p', { id: 'sel-clear-data-confirm-description', style: { margin: '0 0 18px', color: _t.textMuted, fontSize: 13, lineHeight: 1.6 } }, 'This deletes journal entries, reflections, your safety plan, streak, stations, and progress from this device. This cannot be undone.'),
          h('div', { style: { display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 10 } },
            h('button', {
              type: 'button',
              'data-primary-action': 'true',
              onClick: closeClearSelConfirm,
              style: { minHeight: 44, padding: '9px 16px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgSoft, color: _t.text, fontSize: 13, fontWeight: 700, cursor: 'pointer' }
            }, 'Cancel'),
            h('button', {
              type: 'button',
              onClick: clearAllSelData,
              style: { minHeight: 44, padding: '9px 16px', borderRadius: 8, border: '1px solid ' + _t.dangerText, background: isContrast ? '#000000' : 'rgba(220,38,38,0.12)', color: _t.dangerText, fontSize: 13, fontWeight: 800, cursor: 'pointer' }
            }, 'Permanently delete all SEL data')
          )
        )
      );
      var forEducatorsModal = showForEducators && !showClearSelConfirm && h('div', {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'sel-for-educators-title',
        id: 'sel-for-educators-modal',
        style: { position: 'fixed', inset: 0, zIndex: 10001, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }
      },
        h('div', {
          style: { background: _t.bgCard, color: _t.text, borderRadius: 14, border: '1px solid ' + _t.border, maxWidth: 760, width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }
        },
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid ' + _t.border } },
            h('h2', { id: 'sel-for-educators-title', style: { margin: 0, fontSize: 16, fontWeight: 800 } }, '\uD83C\uDF93 For Educators'),
            h('button', {
              type: 'button',
              'data-primary-action': 'true',
              onClick: function() { setShowForEducators(false); alloRestoreOrFocusSelHubStart(); },
              'aria-label': 'Close For Educators guide',
              style: { background: 'none', border: 'none', color: _t.text, cursor: 'pointer', fontSize: 18, minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }
            }, '\u2715')
          ),
          h('div', { style: { flex: 1, overflow: 'auto', padding: '16px 24px', fontSize: 13, color: _t.text } },
            h('div', { style: { marginBottom: 16, padding: 12, borderRadius: 10, border: '1px solid ' + _t.border, background: _t.bgSoft } },
              h('h3', { style: { margin: '0 0 8px', fontSize: 14, fontWeight: 900, color: _t.text } }, 'Classroom launch frame'),
              h('div', { style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: 8 } },
                [
                  { label: 'Before', body: 'Confirm parent notice, opt-out path, and crisis-response contact.' },
                  { label: 'During', body: 'Keep sharing optional. Frame tools as practice, not assessment.' },
                  { label: 'After', body: 'Save only when students choose to export or hand you a file.' }
                ].map(function(item) {
                  return h('div', { key: item.label, style: { padding: 10, borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgCard } },
                    h('div', { style: { fontSize: 11, fontWeight: 900, color: _t.successText, textTransform: 'uppercase', marginBottom: 4 } }, item.label),
                    h('div', { style: { fontSize: 12, color: _t.textMuted, lineHeight: 1.45 } }, item.body)
                  );
                })
              )
            ),
            _selRenderMarkdown(React, FOR_EDUCATORS_MD),
            h('div', { style: { marginTop: 20, paddingTop: 16, borderTop: '1px solid ' + _t.border } },
              h('h3', { style: { margin: '0 0 6px', fontSize: 14, fontWeight: 800, color: _t.text } }, 'Data & privacy'),
              h('p', { style: { margin: '0 0 10px', fontSize: 12, color: _t.textMuted, lineHeight: 1.5 } },
                'SEL work (journal entries, reflections, safety plan, streak, stations, and progress) is stored on this device and can be included when a project file is saved. This permanently deletes all of it from this device.'),
              h('button', {
                type: 'button',
                id: 'sel-clear-all-data-button',
                onClick: function() { setShowClearSelConfirm(true); },
                'aria-label': 'Clear all my SEL data from this device',
                style: { padding: '8px 14px', borderRadius: 8, border: '1px solid ' + _t.dangerText, background: isContrast ? '#000000' : 'rgba(220,38,38,0.08)', color: _t.dangerText, fontSize: 12, fontWeight: 700, cursor: 'pointer' }
              }, '🗑️ Clear my SEL data')
            )
          )
        )
      );

      // ══════════════════════════════════════════════════════════════
      // ── Tool Grid (when no tool is selected) ──
      // ══════════════════════════════════════════════════════════════
      var sharePacketModal = showSharePacket && (function() {
        var packetItems = _selSharePacketItems();
        var savedSharePacketArtifacts = _selSavedSharePacketArtifacts();
        var activeSharePacketArtifact = _selActiveSharePacketArtifact();
        var activePacket = activeSharePacketArtifact ? _selArtifactPacket(activeSharePacketArtifact) : null;
        var previewPacket = _buildSelSharePacket(Date.now(), activeSharePacketArtifact);
        var selectedCount = previewPacket.items.length;
        var privacyChoices = _selPacketPrivacyChoices();
        var actionDisabledStyle = selectedCount ? {} : { opacity: 0.55, cursor: 'not-allowed' };
        return h('div', {
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'sel-share-packet-title',
          id: 'sel-share-packet-modal',
          style: { position: 'fixed', inset: 0, zIndex: 10001, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }
        },
          h('div', {
            style: { background: _t.bgCard, color: _t.text, borderRadius: 14, border: '1px solid ' + _t.border, maxWidth: 860, width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }
          },
            h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, padding: '14px 20px', borderBottom: '1px solid ' + _t.border } },
              h('div', { style: { minWidth: 0 } },
                h('h2', { id: 'sel-share-packet-title', style: { margin: 0, fontSize: 17, fontWeight: 900, color: _t.text } }, 'Create SEL Share Packet'),
                h('p', { style: { margin: '4px 0 0', fontSize: 12, lineHeight: 1.45, color: _t.textMuted } },
                  'Choose saved checkpoints and what each one can share. AlloHaven will only show the details selected here.')
              ),
              h('button', {
                type: 'button',
                'data-primary-action': 'true',
                onClick: function() { setShowSharePacket(false); alloRestoreOrFocusSelHubStart(); },
                'aria-label': 'Close SEL Share Packet builder',
                style: { background: 'none', border: 'none', color: _t.text, cursor: 'pointer', fontSize: 18, minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }
              }, '\u2715')
            ),
            h('div', { style: { flex: 1, overflow: 'auto', padding: isCompact ? '14px' : '18px 20px' } },
              h('div', {
                role: 'note',
                style: {
                  marginBottom: 12,
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid ' + _t.border,
                  background: _t.bgSoft,
                  color: _t.textMuted,
                  fontSize: 11.5,
                  lineHeight: 1.45
                }
              },
                h('strong', { style: { color: _t.text } }, 'Student-controlled packet. '),
                'Choose what appears, then set the sharing label for each checkpoint. Private entries appear only as private labels.'
              ),
              h('div', {
                role: 'status',
                'aria-live': 'polite',
                style: {
                  marginBottom: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  padding: '9px 11px',
                  borderRadius: 8,
                  border: '1px solid ' + (activeSharePacketArtifact ? _t.successText : _t.border),
                  background: activeSharePacketArtifact ? (isContrast ? '#000000' : 'rgba(15,118,110,0.08)') : _t.bgSoft,
                  color: _t.textMuted,
                  fontSize: 11.5,
                  lineHeight: 1.4
                }
              },
                h('span', null,
                  activeSharePacketArtifact
                    ? 'Draft loaded from saved packet: ' + ((activePacket && activePacket.title) || 'SEL Share Packet') + '. Updating keeps the same AlloHaven portfolio item.'
                    : 'New packet draft. Save it to AlloHaven when the sharing choices look right.'
                ),
                activeSharePacketArtifact && h('button', {
                  type: 'button',
                  onClick: _startNewSelSharePacketDraft,
                  'aria-label': 'Start a new SEL Share Packet draft',
                  style: { minHeight: 32, borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgCard, color: _t.text, cursor: 'pointer', fontSize: 11, fontWeight: 900, padding: '5px 10px' }
                }, 'Start new')
              ),
              savedSharePacketArtifacts.length ? h('section', {
                'aria-label': 'Saved SEL Share Packets',
                style: {
                  marginBottom: 12,
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid ' + _t.border,
                  background: _t.bgSoft
                }
              },
                h('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 8 } },
                  h('h3', { style: { margin: 0, fontSize: 13, fontWeight: 900, color: _t.text } }, 'Saved Packets'),
                  h('span', { style: { fontSize: 11, color: _t.textMuted } }, savedSharePacketArtifacts.length + (savedSharePacketArtifacts.length === 1 ? ' packet' : ' packets') + ' in AlloHaven')
                ),
                h('div', { style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: 8 } },
                  savedSharePacketArtifacts.slice(0, 4).map(function(artifact) {
                    var packet = _selArtifactPacket(artifact);
                    var updated = Date.parse(artifact.updatedAt || packet.updatedAt || artifact.createdAt || packet.createdAt || 0) || 0;
                    var isActivePacket = !!(activeSharePacketArtifactId && (artifact.id === activeSharePacketArtifactId || packet.id === activeSharePacketArtifactId));
                    var itemCount = Number(artifact.itemCount || packet.itemCount || (Array.isArray(packet.items) ? packet.items.length : 0));
                    return h('div', {
                      key: artifact.id || packet.id || ('saved-share-packet-' + updated),
                      style: { border: '1px solid ' + (isActivePacket ? _t.successText : _t.border), borderRadius: 8, background: _t.bgCard, padding: 10, display: 'flex', flexDirection: 'column', gap: 7, minWidth: 0 }
                    },
                      h('div', { style: { minWidth: 0 } },
                        h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 2 } },
                          h('strong', { style: { fontSize: 12, color: _t.text, overflowWrap: 'anywhere' } }, packet.title || artifact.title || 'SEL Share Packet'),
                          isActivePacket && h('span', { style: { fontSize: 9.5, fontWeight: 900, color: _t.successText, textTransform: 'uppercase' } }, 'current draft')
                        ),
                        h('div', { style: { fontSize: 10.5, color: _t.textMuted, lineHeight: 1.35 } },
                          (itemCount || 0) + ((itemCount || 0) === 1 ? ' checkpoint' : ' checkpoints') + (updated ? ' | updated ' + _selRelativeTime(updated) : '')
                        )
                      ),
                      h('button', {
                        type: 'button',
                        onClick: function() { _loadSelSharePacketDraft(artifact); },
                        'aria-label': 'Reopen saved SEL Share Packet as draft: ' + (packet.title || artifact.title || 'SEL Share Packet'),
                        style: { alignSelf: 'flex-start', minHeight: 32, borderRadius: 8, border: '1px solid ' + _t.accent, background: isActivePacket ? _t.accent : _t.accentSoftBg, color: isActivePacket ? _t.accentText : _t.accentSoftText, cursor: 'pointer', fontSize: 11, fontWeight: 900, padding: '5px 10px' }
                      }, isActivePacket ? 'Reload draft' : 'Reopen')
                    );
                  })
                )
              ) : null,
              packetItems.length ? h('div', {
                style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'minmax(0, 1.15fr) minmax(280px, 0.85fr)', gap: 14, alignItems: 'start' }
              },
                h('section', { 'aria-label': 'Saved SEL checkpoints', style: { display: 'flex', flexDirection: 'column', gap: 10 } },
                  h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' } },
                    h('h3', { style: { margin: 0, fontSize: 13, fontWeight: 900, color: _t.text } }, 'Saved Checkpoints'),
                    h('span', { style: { fontSize: 11, color: _t.textMuted } }, selectedCount + ' selected')
                  ),
                  packetItems.slice(0, 12).map(function(item) {
                    var selected = !!(packetSelections && packetSelections[item.id]);
                    var privacy = selected ? (packetSelections[item.id] || 'summary') : 'summary';
                    return h('div', {
                      key: 'packet-item-' + item.id,
                      style: { border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgRaised, padding: 10, display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: 10, alignItems: 'start' }
                    },
                      h('input', {
                        type: 'checkbox',
                        checked: selected,
                        'aria-label': (selected ? 'Remove ' : 'Add ') + item.title + ' from SEL Share Packet',
                        onChange: function(e) {
                          var next = Object.assign({}, packetSelections || {});
                          if (e.target.checked) next[item.id] = next[item.id] || item.sharePacketDefaultPrivacy || 'summary';
                          else delete next[item.id];
                          setPacketSelections(next);
                          setPacketSavedNotice('');
                        },
                        style: { width: 18, height: 18, marginTop: 2, accentColor: '#7c3aed' }
                      }),
                      h('div', { style: { minWidth: 0 } },
                        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, marginBottom: 4 } },
                          h('span', { 'aria-hidden': 'true', style: { fontSize: 18, flexShrink: 0 } }, item.icon || '\uD83D\uDCBE'),
                          h('div', { style: { minWidth: 0 } },
                            h('div', { style: { fontSize: 12, fontWeight: 900, color: _t.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, item.title),
                            h('div', { style: { fontSize: 10.5, color: _t.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, item.toolLabel + (_selRelativeTime(item.ts) ? ' | ' + _selRelativeTime(item.ts) : ''))
                          )
                        ),
                        h('p', { style: { margin: '0 0 8px', fontSize: 11, lineHeight: 1.4, color: _t.textMuted } }, item.summary),
                        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 8 } },
                          [item.privacyLabel || 'Private on this device', item.sharePacketPrivacyLabel || 'Defaults to summary only'].map(function(label) {
                            return h('span', {
                              key: label,
                              style: { border: '1px solid ' + _t.border, borderRadius: 999, padding: '2px 7px', color: _t.textMuted, background: _t.bgSoft, fontSize: 10, fontWeight: 800 }
                            }, label);
                          })
                        ),
                        h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 10.5, fontWeight: 800, color: _t.textMuted } },
                          'Sharing choice',
                          h('select', {
                            disabled: !selected,
                            value: privacy,
                            onChange: function(e) {
                              var next = Object.assign({}, packetSelections || {});
                              next[item.id] = e.target.value;
                              setPacketSelections(next);
                              setPacketSavedNotice('');
                            },
                            'aria-label': 'Sharing choice for ' + item.title,
                            style: { width: '100%', minHeight: 34, borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgInput, color: _t.text, padding: '6px 8px', fontSize: 12, boxSizing: 'border-box', opacity: selected ? 1 : 0.6 }
                          },
                            privacyChoices.map(function(choice) {
                              return h('option', { key: choice.id, value: choice.id }, choice.label);
                            })
                          )
                        )
                      )
                    );
                  })
                ),
                h('section', { 'aria-label': 'SEL Share Packet preview', style: { border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgSoft, padding: 12 } },
                  h('h3', { style: { margin: '0 0 6px', fontSize: 13, fontWeight: 900, color: _t.text } }, 'Preview'),
                  h('p', { style: { margin: '0 0 10px', fontSize: 11.5, color: _t.textMuted, lineHeight: 1.45 } },
                    selectedCount ? 'This is the version that will print, download, and appear in AlloHaven.' : 'Select at least one checkpoint to build a packet.'),
                  selectedCount ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
                    previewPacket.items.map(function(item, idx) {
                      return h('div', {
                        key: 'packet-preview-' + item.id + '-' + idx,
                        style: { border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgCard, padding: 10 }
                      },
                        h('div', { style: { fontSize: 11, fontWeight: 900, color: _t.text, marginBottom: 4 } }, String(idx + 1) + '. ' + item.title),
                        h('div', { style: { fontSize: 10.5, color: item.privacy === 'private' ? _t.dangerText : _t.successText, fontWeight: 900, marginBottom: 5 } }, item.privacyLabel),
                        item.followUpRequested ? h('div', { style: { fontSize: 11, color: _t.warningText, fontWeight: 800, marginBottom: 5 } }, 'Follow-up requested.') : null,
                        h('p', { style: { margin: 0, fontSize: 11.5, lineHeight: 1.45, color: _t.textMuted } }, item.text || item.summary || 'No reflection text shared.')
                      );
                    })
                  ) : null
                )
              ) : h('div', { style: { padding: 18, border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgSoft, color: _t.textMuted, fontSize: 13, lineHeight: 1.5 } },
                'No saved SEL checkpoints yet. Open an SEL tool and use its save/checkpoint action, then return here to create a packet.')
            ),
            h('div', { style: { borderTop: '1px solid ' + _t.border, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' } },
              h('div', { role: 'status', 'aria-live': 'polite', style: { minHeight: 18, fontSize: 11, color: packetSavedNotice ? _t.successText : _t.textMuted, fontWeight: packetSavedNotice ? 800 : 500 } },
                packetSavedNotice || 'Private items stay private; summary-only items keep full text out of the portfolio.'),
              h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' } },
                h('button', {
                  type: 'button',
                  disabled: !selectedCount,
                  onClick: _downloadSelSharePacket,
                  'aria-label': 'Download this SEL Share Packet as text',
                  style: Object.assign({ minHeight: 36, borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgCard, color: _t.text, cursor: 'pointer', fontSize: 12, fontWeight: 800, padding: '7px 12px' }, actionDisabledStyle)
                }, 'Download text'),
                h('button', {
                  type: 'button',
                  disabled: !selectedCount,
                  onClick: _printSelSharePacket,
                  'aria-label': 'Print or save this SEL Share Packet as a PDF',
                  style: Object.assign({ minHeight: 36, borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgCard, color: _t.text, cursor: 'pointer', fontSize: 12, fontWeight: 800, padding: '7px 12px' }, actionDisabledStyle)
                }, 'Print / Save PDF'),
                activeSharePacketArtifact && h('button', {
                  type: 'button',
                  disabled: !selectedCount,
                  onClick: function() { _saveSelSharePacketToPortfolio(true); },
                  'aria-label': 'Update this saved SEL Share Packet in AlloHaven',
                  style: Object.assign({ minHeight: 36, borderRadius: 8, border: '1px solid ' + _t.successText, background: isContrast ? '#000000' : 'rgba(15,118,110,0.10)', color: _t.successText, cursor: 'pointer', fontSize: 12, fontWeight: 900, padding: '7px 12px' }, actionDisabledStyle)
                }, 'Update saved copy'),
                h('button', {
                  type: 'button',
                  disabled: !selectedCount,
                  onClick: function() { _saveSelSharePacketToPortfolio(false); },
                  'aria-label': activeSharePacketArtifact ? 'Save this SEL Share Packet as a new AlloHaven copy' : 'Save this SEL Share Packet to AlloHaven',
                  style: Object.assign({ minHeight: 36, borderRadius: 8, border: 'none', background: _t.accent, color: _t.accentText, cursor: 'pointer', fontSize: 12, fontWeight: 900, padding: '7px 14px' }, actionDisabledStyle)
                }, activeSharePacketArtifact ? 'Save as new copy' : 'Save to AlloHaven')
              )
            )
          )
        );
      })();

      function renderExampleChoice(pathwayId, suffix) {
        var examples = SEL_PATHWAY_EXAMPLES[pathwayId];
        if (!examples) return null;
        var levels = ['elementary', 'middle', 'high'];
        var labels = ['Elementary example', 'Middle-school example', 'High-school example'];
        return h('section', { 'aria-label': 'Adaptable practice example', style: { marginTop: 12, padding: 12, border: '1px solid ' + _t.border, borderRadius: 8, fontSize: 14, lineHeight: 1.6, color: _t.text, background: _t.bgCard } },
          h('label', { htmlFor: 'sel-example-level-' + suffix, style: { display: 'block', fontWeight: 700, marginBottom: 6 } }, 'Choose an example level'),
          h('select', { id: 'sel-example-level-' + suffix, value: exampleBand, onChange: function (e) { setExampleBand(e.target.value); }, style: { minHeight: 44, maxWidth: '100%', padding: 8, background: _t.bgInput, color: _t.text, border: '1px solid ' + _t.border, borderRadius: 8, fontSize: 14 } },
            levels.map(function (level, i) { return h('option', { key: level, value: level }, labels[i]); })),
          h('p', { style: { margin: '8px 0' } }, examples[levels.indexOf(exampleBand)] || examples[0]),
          h('p', { style: { margin: 0, color: _t.textMuted, fontSize: 13 } }, 'Adapt names, settings, and language together. These examples are choices, not measures of ability. Use fiction; personal disclosure is optional.')
        );
      }
      function renderResearchContext(toolId) {
        var ev = _evidenceBase[toolId];
        return h('details', { 'aria-label': __alloT('sel.hub.ui.research_about', 'About research labels'), style: { margin: '10px 0', color: _t.text, fontSize: 14, lineHeight: 1.5 } },
          h('summary', { style: { minHeight: 44, padding: '12px 0', cursor: 'pointer', fontWeight: 700 } }, __alloT('sel.hub.ui.research_summary', 'What the research labels mean')),
          ev && h('p', null, _selFill(__alloT('sel.hub.ui.research_context', 'Approach context: {label}.'), { label: _evidenceTiers[ev.tier].label })),
          h('p', null, __alloT('sel.hub.ui.research_not_app', 'Research on a therapy, curriculum, or framework does not establish that this digital activity has the same effects. The labels describe the approach; they do not rate this app or a learner.')),
          h('p', null, __alloT('sel.hub.ui.research_check', 'Before choosing an activity, check its cited sources, the ages and settings studied, the support needed, and the outcomes measured. Population fit and effectiveness of this adaptation have not been established by these labels.')),
          h('a', { href: 'https://schoolguide.casel.org/focus-area-3/school/adopt-an-evidence-based-program-for-sel/', target: '_blank', rel: 'noopener noreferrer', style: { color: _t.accentSoftText, textDecoration: 'underline' } }, __alloT('sel.hub.ui.research_casel_link', 'CASEL: choosing and evaluating an SEL program'))
        );
      }
      function requestProjectSave() {
        function reportFailure() { setProjectSaveNotice(__alloT('sel.hub.ui.project_save_failed', 'The project save request failed. Keep this hub open and try Save / Export in the main app.')); }
        setProjectSaveNotice(__alloT('sel.hub.ui.project_save_requested', 'Project save requested. Complete the save flow in the main app; a saved file has not been confirmed here.'));
        try {
          var result;
          if (typeof props.onExportRequested === 'function') result = props.onExportRequested();
          else window.dispatchEvent(new CustomEvent('alloflow-sel-export-requested'));
          if (result === false) { reportFailure(); return false; }
          if (result && typeof result.then === 'function') result.then(function (value) { if (value === false) reportFailure(); }, reportFailure);
          return true;
        } catch (e) { reportFailure(); return false; }
      }
      function renderSavingStatus() {
        var failed = Object.keys(saveHealth).some(function (key) { return saveHealth[key] === false; });
        var action = { minHeight: 44, padding: '8px 12px', background: _t.bgCard, color: _t.text, border: '1px solid ' + _t.border, borderRadius: 8, cursor: 'pointer', fontSize: 14 };
        return h('section', { 'aria-label': __alloT('sel.hub.ui.saving_aria', 'SEL saving and sharing'), style: { margin: 12, padding: '8px 12px', border: '1px solid ' + _t.border, borderRadius: 8, color: _t.text, background: _t.bgSoft, fontSize: 13, lineHeight: 1.5 } },
          failed && h('p', { role: 'alert', style: { margin: '4px 0', fontWeight: 700 } }, __alloT('sel.hub.ui.saving_failed_alert', 'Some SEL changes could not be saved on this device. Keep this hub open and save a project copy; station drafts must be saved as stations to join that copy.')),
          h('details', { open: !!projectSaveNotice },
            h('summary', { style: { minHeight: 44, padding: '12px 0', cursor: 'pointer', fontWeight: 700 } }, failed ? __alloT('sel.hub.ui.saving_attention', 'Saving needs attention') : __alloT('sel.hub.ui.saving_title', 'Saving and sharing')),
            h('p', null, failed ? __alloT('sel.hub.ui.saving_failed_body', 'The current work remains available in this open hub. A failed local save may leave an older copy on this device.') : __alloT('sel.hub.ui.saving_ok_body', 'Saved stations, station notes, and hub checkpoints are being stored on this device. Individual activities have their own save controls; this status does not confirm every activity input was saved.')),
            h('p', null, __alloT('sel.hub.ui.saving_drafts', 'Station drafts stay on this device for recovery. Saving a station adds it to the project data available to Save / Export; requesting a project save does not confirm that a file was written.')),
            h('p', null, activeSessionCode ? __alloT('sel.hub.ui.saving_live', 'A live session is connected. It saves your progress but does not alert your teacher if something worrying comes up, so tell a trusted adult directly. Optional AI sends activity text to the configured service. Review a Share Packet before choosing to share it.') : __alloT('sel.hub.ui.saving_ai', 'Optional AI sends activity text to the configured service. A Share Packet contains the items and detail levels you select; review its preview before sharing.')),
            h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
              failed && h('button', { type: 'button', style: action, onClick: function () {
                writeLocalSel('alloflow_sel_stations', savedStations); writeLocalSel('alloflow_sel_station_progress', questProgress);
                writeLocalSel('alloflow_sel_snapshots', selSnapshots || []); writeLocalSel('alloflow_student_artifacts', studentArtifacts || []);
                if (draftRemovalPending.current) { draftRemovalPending.current = !writeLocalSel('alloflow_sel_builder_draft', null, true); if (!draftRemovalPending.current) setRecoverableDraft(null); }
                else if (builderOpen) writeLocalSel('alloflow_sel_builder_draft', { version: 1, name: builderName, note: builderNote, tools: builderTools, quests: builderQuests });
                else if (recoverableDraft) writeLocalSel('alloflow_sel_builder_draft', recoverableDraft);
                else writeLocalSel('alloflow_sel_builder_draft', null, true);
              } }, __alloT('sel.hub.ui.saving_retry', 'Retry local saving')),
              // One label for the one save action (tool header, unsaved badge and here all call the host save).
              h('button', { type: 'button', 'data-sel-save-action': 'true', style: action, onClick: requestProjectSave }, __alloT('sel.hub.ui.export_now', 'Export now'))
            ),
            h('p', { role: 'status', style: { margin: '8px 0 0' } }, projectSaveNotice)
          )
        );
      }
      function renderStationRecovery() {
        if (!removedStations.length) return null;
        return h('section', { 'aria-label': __alloT('sel.hub.ui.removed_stations', 'Removed stations'), style: { margin: 12, padding: 12, border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgSoft, color: _t.text, fontSize: 14 } },
          h('p', { style: { margin: '0 0 8px' } }, __alloT('sel.hub.ui.removed_body', 'Undo station removal while this hub is open. Existing practice records are kept.')),
          removedStations.map(function (item) { return h('button', { key: item.station.id, id: 'sel-undo-station-' + item.station.id, type: 'button', style: { minHeight: 44, maxWidth: '100%', margin: 4, padding: 10, border: '1px solid ' + _t.border, borderRadius: 8, color: _t.text, background: _t.bgCard, fontSize: 14 }, onClick: function () {
            setSavedStations(function (prev) { if (prev.some(function (st) { return st.id === item.station.id; })) return prev; var next = prev.slice(); var nextId = item.order.slice(item.index + 1).find(function (id) { return next.some(function (st) { return st.id === id; }); }); var at = nextId ? next.findIndex(function (st) { return st.id === nextId; }) : next.length; next.splice(at, 0, item.station); return next; });
            setRemovedStations(function (prev) { return prev.filter(function (entry) { return entry.station.id !== item.station.id; }); });
            announceToSR(_selFill(__alloT('sel.hub.ui.station_restored', 'Station restored: {name}'), { name: item.station.name }));
            setTimeout(function () { var btn = Array.prototype.find.call(document.querySelectorAll('button[data-sel-station-activate]'), function (el) { return el.getAttribute('data-sel-station-activate') === String(item.station.id); }); if (btn) btn.focus(); }, 0);
          } }, _selFill(__alloT('sel.hub.ui.undo_removal', 'Undo removal: {name}'), { name: item.station.name })); })
        );
      }
      function renderActivitySupport() {
        if (!selHubTool) return null;
        var guide = SEL_TOOL_GUIDES[selHubTool];
        var tool = _allSelTools.find(function (item) { return item.id === selHubTool; });
        return h('details', { key: selHubTool, 'aria-label': __alloT('sel.hub.ui.practice_support', 'Practice support'), style: { margin: 12, padding: '0 12px', border: '1px solid ' + _t.border, borderRadius: 8, color: _t.text, background: _t.bgSoft, fontSize: 14, lineHeight: 1.6 } },
          h('summary', { style: { minHeight: 44, padding: '12px 0', cursor: 'pointer', fontWeight: 700 } }, __alloT('sel.hub.ui.learning_guide', 'Learning guide and ways to practice')),
          h('p', null, 'Choose one small step. You may think quietly, sketch, speak, sign, or use AAC away from the form. These alternatives do not fill or submit the activity form. A written answer or a particular feeling is not required for your own practice.'),
          h('p', null, 'Before taking a break, use any active timer or audio stop control. Save anything you want to keep using the activity’s controls. You can return to the catalog without marking a step complete.'),
          guide && h('section', { 'aria-label': 'Learning guide for ' + (tool ? tool.label : selHubTool), 'data-sel-learning-guide': selHubTool, style: { overflowWrap: 'anywhere' } },
            h('h3', { style: { fontSize: 18, margin: '12px 0 8px' } }, tool ? tool.label : selHubTool),
            h('h4', { style: { fontSize: 15, margin: '12px 0 4px' } }, __alloT('sel.hub.ui.what_you_can_explore', 'What you can explore')),
            h('p', { style: { margin: '0 0 12px' } }, guide.purpose),
            h('p', { style: { padding: 12, borderLeft: '3px solid ' + _t.border, background: _t.bgCard } }, guide.boundary),
            h('h4', { style: { fontSize: 15, margin: '12px 0 4px' } }, __alloT('sel.hub.ui.worked_example', 'A worked example')),
            h('p', { style: { margin: '0 0 12px' } }, guide.model),
            h('h4', { style: { fontSize: 15, margin: '12px 0 4px' } }, __alloT('sel.hub.ui.try_one_step', 'Try one step')),
            h('p', { style: { margin: '0 0 12px' } }, guide.practice),
            h('details', { style: { borderTop: '1px solid ' + _t.border, marginTop: 12 } },
              h('summary', { style: { minHeight: 44, padding: '12px 0', cursor: 'pointer', fontWeight: 700 } }, __alloT('sel.hub.ui.reflect_transfer', 'Reflect and use it elsewhere')),
              h('h4', { style: { fontSize: 15, margin: '8px 0 4px' } }, __alloT('sel.hub.ui.look_closer', 'Look more closely')),
              h('p', null, guide.reflect),
              h('h4', { style: { fontSize: 15, margin: '8px 0 4px' } }, __alloT('sel.hub.ui.next_use', 'A possible next use')),
              h('p', null, guide.transfer)
            ),
            h('details', { style: { borderTop: '1px solid ' + _t.border } },
              h('summary', { style: { minHeight: 44, padding: '12px 0', cursor: 'pointer', fontWeight: 700 } }, __alloT('sel.hub.ui.adapt_together', 'Adapt the practice together')),
              h('ul', { style: { paddingLeft: 22 } },
                h('li', null, __alloT('sel.hub.ui.adapt_smaller', 'Start smaller: model one sentence or choice, use a picture or concrete object, and allow thinking time.')),
                h('li', null, __alloT('sel.hub.ui.adapt_deeper', 'Go deeper: compare two responses, identify missing information, and explain what might change your choice.')),
                h('li', null, __alloT('sel.hub.ui.adapt_context', 'Change the context: use a fictional situation that fits the learner’s language, interests, culture, and access needs.')),
                h('li', null, __alloT('sel.hub.ui.adapt_check', 'Check understanding through a chosen example or explanation, not a required personal story, emotional change, or score.'))
              ),
              h('p', null, __alloT('sel.hub.ui.optional_prompts', 'These optional prompts do not submit answers, award completion, or replace the activity’s own instructions and safety information.'))
            )
          ),
          renderResearchContext(selHubTool),
          h('button', { type: 'button', onClick: function () { setSelHubTool(null); alloFocusToolCard(selHubTool); announceToSR(__alloT('sel.hub.ui.returned_to_activities', 'Returned to activities. No practice completion was recorded by this action.')); }, style: { minHeight: 44, padding: 10, background: _t.bgCard, color: _t.text, border: '1px solid ' + _t.border, borderRadius: 8, fontSize: 14 } }, __alloT('sel.hub.ui.return_to_activities', 'Return to activities'))
        );
      }
      function renderActivityChooser() {
        var choices = [
          { need: 'reset', tool: 'coping', min: 2, mode: 'offline', first: __alloT('sel.hub.ui.chooser_first_reset_coping', 'Choose one comfortable grounding option. Notice whether it fits; stopping is allowed.') },
          { need: 'reset', tool: 'journal', min: 5, mode: 'write', first: __alloT('sel.hub.ui.chooser_first_reset_journal', 'Write one thing that would make the next few minutes more manageable. No personal story is needed.') },
          { need: 'feelings', tool: 'zones', min: 2, mode: 'offline', first: __alloT('sel.hub.ui.chooser_first_feelings_zones', 'Point to a feeling or quietly notice. Choose one support; there is no correct zone to reach.') },
          { need: 'feelings', tool: 'emotions', min: 5, mode: 'offline', first: __alloT('sel.hub.ui.chooser_first_feelings_emotions', 'Explore two feeling words for a fictional character. More than one answer can fit.') },
          { need: 'feelings', tool: 'journal', min: 5, mode: 'write', first: __alloT('sel.hub.ui.chooser_first_feelings_journal', 'Write a word or short reflection about a fictional or everyday situation.') },
          { need: 'conversation', tool: 'advocacy', min: 5, mode: 'offline', first: __alloT('sel.hub.ui.chooser_first_conversation_advocacy', 'Use a fictional situation to rehearse one request aloud, with AAC, or quietly, away from the form.') },
          { need: 'conversation', tool: 'journal', min: 5, mode: 'write', first: __alloT('sel.hub.ui.chooser_first_conversation_journal', 'Draft one respectful request for a safe, everyday situation; you do not have to send it.') },
          { need: 'decision', tool: 'decisions', min: 5, mode: 'offline', first: __alloT('sel.hub.ui.chooser_first_decision_decisions', 'Think through two choices in a fictional situation and one possible effect of each.') },
          { need: 'decision', tool: 'goals', min: 10, mode: 'write', first: __alloT('sel.hub.ui.chooser_first_decision_goals', 'Draft one realistic next step and a support you could ask for.') }
        ];
        var needLabels = { reset: __alloT('sel.hub.ui.try_a_reset', 'Try a reset'), feelings: __alloT('sel.hub.ui.need_feeling', 'Understand a feeling'), conversation: __alloT('sel.hub.ui.need_conversation', 'Prepare a conversation'), decision: __alloT('sel.hub.ui.need_decision', 'Choose a next step') };
        var options = choices.filter(function (item) { return item.need === chooseNeed && item.min <= Number(chooseTime) && (chooseResponse === 'any' || item.mode === chooseResponse); }).slice(0, 2);
        var control = { minHeight: 44, width: '100%', minWidth: 0, padding: 8, border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgInput, color: _t.text, fontSize: 14 };
        return h('details', { 'aria-label': __alloT('sel.hub.ui.help_choose', 'Help me choose an activity'), style: { marginBottom: 12, padding: '0 12px', border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgCard, color: _t.text } },
          h('summary', { 'data-sel-fold-summary': 'sub', style: _selFoldSummaryStyle(false, true) }, __alloT('sel.hub.ui.help_choose', 'Help me choose an activity')),
          h('p', { style: { fontSize: 14, lineHeight: 1.5 } }, __alloT('sel.hub.ui.help_choose_intro', 'Choose what you want to try. Suggestions use only these choices; they do not assess your feelings. Times describe a first step, not the full activity.')),
          h('div', { style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(3,minmax(0,1fr))', gap: 10 } },
            h('label', { style: { fontSize: 14 } }, __alloT('sel.hub.ui.what_would_help', 'What would help?'), h('select', { value: chooseNeed, onChange: function (e) { setChooseNeed(e.target.value); }, style: control }, Object.keys(needLabels).map(function (key) { return h('option', { key: key, value: key }, needLabels[key]); }))),
            h('label', { style: { fontSize: 14 } }, __alloT('sel.hub.ui.time_first_step', 'Time for a first step'), h('select', { value: chooseTime, onChange: function (e) { setChooseTime(e.target.value); }, style: control }, ['2', '5', '10'].map(function (mins) { return h('option', { key: mins, value: mins }, _selFill(__alloT('sel.hub.ui.n_minutes', '{count} minutes'), { count: mins })); }))),
            h('label', { style: { fontSize: 14 } }, __alloT('sel.hub.ui.how_respond', 'How would you like to respond?'), h('select', { value: chooseResponse, onChange: function (e) { setChooseResponse(e.target.value); }, style: control }, h('option', { value: 'any' }, __alloT('sel.hub.ui.respond_any', 'Any way')), h('option', { value: 'offline' }, __alloT('sel.hub.ui.respond_offline', 'Think, speak, draw, or AAC')), h('option', { value: 'write' }, __alloT('sel.hub.ui.respond_write', 'Write a short response'))))
          ),
          h('p', { role: 'status', style: { fontSize: 14 } }, options.length ? (options.length === 1 ? _selFill(__alloT('sel.hub.ui.options_one', '{count} starting option for your choices.'), { count: options.length }) : _selFill(__alloT('sel.hub.ui.options_many', '{count} starting options for your choices.'), { count: options.length })) : __alloT('sel.hub.ui.options_none', 'No starting option matches yet. Try more time or another response format; the full catalog is still available.')),
          h('div', { style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(2,minmax(0,1fr))', gap: 8, paddingBottom: 12 } }, options.map(function (item) {
            var tool = _selToolById(item.tool);
            return h('article', { key: item.tool, style: { padding: 12, border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgCard, fontSize: 14, lineHeight: 1.5 } },
              h('strong', null, tool ? tool.label : item.tool),
              h('p', null, _selFill(item.mode === 'write' ? __alloT('sel.hub.ui.why_option_write', 'Why this option: {need}, with a suggested {minutes}-minute first step and a short written response.') : __alloT('sel.hub.ui.why_option_offline', 'Why this option: {need}, with a suggested {minutes}-minute first step and a way to practice without typing.'), { need: needLabels[item.need].toLowerCase(), minutes: item.min })),
              h('p', null, item.first),
              (function () {
                // Matches the step chips above: a button that cannot act
                // says so, in the label as well as the state. It used to be
                // disabled while still styled cursor:'pointer', so it looked
                // live and silently did nothing.
                var _openable = _selToolIsOpenable(item.tool);
                var _label = tool ? tool.label : item.tool;
                return h('button', { type: 'button', disabled: !_openable, onClick: function () { openSelToolById(item.tool, _label); }, style: Object.assign({}, control, { cursor: _openable ? 'pointer' : 'not-allowed', opacity: _openable ? 1 : 0.6, fontWeight: 700 }) }, _openable ? _selFill(__alloT('sel.hub.ui.open_named', 'Open {name}'), { name: _label }) : _selFill(__alloT('sel.hub.ui.open_named_unavailable', 'Open {name} (not available)'), { name: _label }));
              })()
            );
          }))
        );
      }
      function renderPathwayGuide() {
        if (!activePathway) return null;
        var lesson = _selLocFields('sel.hub.pathway_practice.' + activePathway.id, SEL_PATHWAY_PRACTICE[activePathway.id], ['goal', 'model', 'practice', 'reflect', 'transfer']);
        if (!lesson) return null;
        var opened = activePathway.tools.filter(function(id) { return !!pathwayProgress[id]; }).length;
        var currentIndex = activePathway.tools.indexOf(selHubTool);
        var nextId = currentIndex >= 0
          ? activePathway.tools.slice(currentIndex + 1).find(function(id) { return _selToolIsOpenable(id); })
          : activePathway.tools.find(function(id) { return !pathwayProgress[id] && _selToolIsOpenable(id); });
        var nextTool = _allSelTools.find(function(tool) { return tool.id === nextId; });
        var buttonStyle = { minHeight: 44, padding: '9px 12px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgCard, color: _t.text, fontSize: 13, fontWeight: 700, cursor: 'pointer' };
        return h('section', {
          id: 'sel-pathway-practice-guide', tabIndex: -1,
          'aria-label': __alloT('sel.hub.ui.pathway_guide', 'Pathway practice guide'),
          style: { margin: selHubTool ? 12 : '0 0 16px', padding: isCompact ? 14 : 18, borderRadius: 12, background: _t.bgSoft, border: '1px solid ' + _t.accent, color: _t.text }
        },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' } },
            h('div', null,
              h('h3', { style: { margin: 0, fontSize: 18, color: _t.text } }, __alloT('sel.hub.pathway.' + activePathway.id + '.name', activePathway.name)),
              h('p', { style: { margin: '6px 0', fontSize: 13, color: _t.textMuted } }, _selFill(__alloT('sel.hub.ui.pathway_opened', '{opened} of {total} tools opened. Opening a tool does not mean you have practiced the skill.'), { opened: opened, total: activePathway.tools.length }))
            ),
            h('button', { type: 'button', style: buttonStyle, 'aria-label': __alloT('sel.hub.ui.exit_pathway_aria', 'Exit pathway mode'), onClick: function() {
              setActivePathway(null); setPathwayProgress({}); setPathwayCheck({}); announceToSR(__alloT('sel.hub.ui.pathway_cleared', 'Pathway cleared'));
              if (!selHubTool) setTimeout(function() { var input = document.getElementById('sel-tool-search-input'); if (input) input.focus(); }, 50);
              else alloFocusToolStart();
            } }, __alloT('sel.hub.ui.exit_pathway', 'Exit pathway'))
          ),
          h('p', { style: { margin: '8px 0', fontSize: 15, lineHeight: 1.5 } }, h('strong', null, __alloT('sel.hub.ui.practice_goal', 'Practice goal:') + ' '), lesson.goal),
          h('p', { style: { margin: '8px 0', fontSize: 13, lineHeight: 1.5, color: _t.textMuted } }, __alloT('sel.hub.ui.pathway_intro', 'Choose one activity or follow the suggested order. You can pass, use a fictional example, or respond by speaking, drawing, writing, or AAC. Sharing is optional.')),
          h('details', { key: activePathway.id + ':' + (selHubTool || 'catalog'), style: { marginTop: 10 } },
            h('summary', { style: { cursor: 'pointer', minHeight: 44, padding: '12px 0', boxSizing: 'border-box', fontSize: 14, fontWeight: 700 } }, __alloT('sel.hub.ui.model_practice_reflect', 'Model, practice, and reflect')),
            renderExampleChoice(activePathway.id, 'pathway'),
            h('div', { style: { display: 'grid', gap: 12, gridTemplateColumns: isCompact ? '1fr' : 'repeat(2, minmax(0, 1fr))', fontSize: 14, lineHeight: 1.6 } },
              [[__alloT('sel.hub.ui.an_example', 'An example'), lesson.model], [__alloT('sel.hub.ui.try_one_step', 'Try one step'), lesson.practice], [__alloT('sel.hub.ui.notice_adjust', 'Notice and adjust'), lesson.reflect], [__alloT('sel.hub.ui.take_with_you', 'Take it with you'), lesson.transfer]].map(function(item) {
                return h('div', { key: item[0], style: { background: _t.bgCard, borderRadius: 8, padding: 12 } }, h('strong', null, item[0]), h('p', { style: { margin: '5px 0 0' } }, item[1]));
              })
            ),
            currentIndex >= 0 && h('div', { role: 'group', 'aria-label': __alloT('sel.hub.ui.self_check_aria', 'Optional practice self-check'), style: { marginTop: 12 } },
              h('p', { style: { fontSize: 13 } }, __alloT('sel.hub.ui.self_check_intro', 'After trying a step, choose what fits. This is optional and ungraded; it stays in this pathway session.')),
              h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
                [{ id: 'tried', label: __alloT('sel.hub.ui.i_tried', 'I tried a step') }, { id: 'adapt', label: __alloT('sel.hub.ui.another_way', 'I need another way') }, { id: 'pass', label: __alloT('sel.hub.ui.pass_for_now', 'Pass for now') }].map(function(choice) {
                  return h('button', { key: choice.id, type: 'button', 'aria-pressed': pathwayCheck[selHubTool] === choice.id, style: Object.assign({}, buttonStyle, pathwayCheck[selHubTool] === choice.id ? { borderColor: _t.accent, background: _t.accent, color: _t.accentText } : {}), onClick: function() {
                    setPathwayCheck(function(prev) { var next = Object.assign({}, prev); next[selHubTool] = choice.id; return next; });
                  } }, choice.label);
                })
              ),
              h('p', { role: 'status', style: { minHeight: 22, fontSize: 14, lineHeight: 1.5 } },
                pathwayCheck[selHubTool] === 'tried' ? __alloT('sel.hub.ui.tried_feedback', 'Notice what helped, what did not, and where you might try the skill again.') :
                pathwayCheck[selHubTool] === 'adapt' ? __alloT('sel.hub.ui.adapt_feedback', 'Try a smaller step, another way to respond, a different tool, or support from someone you trust.') :
                pathwayCheck[selHubTool] === 'pass' ? __alloT('sel.hub.ui.pass_feedback', 'Passing is a valid choice. You can return later or ask for support.') : '')
            )
          ),
          h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 } },
            nextTool && h('button', { type: 'button', style: Object.assign({}, buttonStyle, { background: _t.accent, color: _t.accentText, borderColor: _t.accent }), onClick: function() { openSelToolById(nextTool.id, nextTool.label); } }, _selFill(currentIndex >= 0 ? __alloT('sel.hub.ui.next_option', 'Next option: {name}') : __alloT('sel.hub.ui.open_next', 'Open next: {name}'), { name: nextTool.label })),
            selHubTool && h('button', { type: 'button', style: buttonStyle, onClick: function() { var from = selHubTool; setSelHubTool(null); alloFocusToolCard(from); } }, __alloT('sel.hub.ui.view_pathway_tools', 'View pathway tools')),
            !nextTool && h('span', { style: { fontSize: 13, lineHeight: 1.5, color: _t.textMuted } }, __alloT('sel.hub.ui.revisit_any', 'You can revisit any activity. Choose one idea to try beyond the hub; there is no requirement to finish every tool.'))
          )
        );
      }

      function updateStationQuest(qid, patch) {
        if (!activeStation) return;
        var stationId = activeStation.id;
        if (patch && typeof patch.response === 'string') {
          var crit = _selScanCriticalText(patch.response);
          var flagKey = stationId + ':' + qid;
          if (crit.triggered) {
            if (_stationCrisisFlaggedRef.current[flagKey] !== crit.matchedTerm) {
              _stationCrisisFlaggedRef.current[flagKey] = crit.matchedTerm;
              if (typeof onSafetyFlag === 'function') {
                try {
                  onSafetyFlag({
                    category: 'self_harm',
                    match: crit.matchedTerm || 'crisis phrase',
                    severity: 'critical',
                    source: 'sel_station_' + qid,
                    context: patch.response.slice(0, 100),
                    timestamp: new Date().toISOString(),
                    aiGenerated: false
                  });
                } catch (e) {}
              }
              try {
                if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') {
                  window.SelHub.showCrisisModal({ toolName: 'sel_station_' + qid, contentSnippet: patch.response });
                }
              } catch (e) {}
            }
          } else if (_stationCrisisFlaggedRef.current[flagKey]) {
            delete _stationCrisisFlaggedRef.current[flagKey];
          }
        }
        setQuestProgress(function(prev) {
          var next = Object.assign({}, prev);
          var steps = Object.assign({}, prev[stationId] || {});
          steps[qid] = Object.assign({}, steps[qid] || {}, patch);
          next[stationId] = steps;
          return next;
        });
      }

      function renderStationGuide() {
        if (!activeStation) return null;
        var stationProg = questProgress[activeStation.id] || {};
        var quests = activeStation.quests || [];
        var doneCount = quests.filter(function(q) { return !!(stationProg[q.qid] || {}).complete; }).length;
        var passCount = quests.filter(function(q) { var progress = stationProg[q.qid] || {}; return progress.passed && !progress.complete; }).length;
        var buttonStyle = { minHeight: 44, padding: '9px 12px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgCard, color: _t.text, fontSize: 13, fontWeight: 700, cursor: 'pointer' };
        var compactTool = !!(selHubTool && isCompact);
        var stationNav = h('nav', { 'aria-label': __alloT('sel.hub.ui.station_activities', 'Station activities'), style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 } },
          (activeStation.tools || []).map(function(id, index) {
            var tool = _selToolById(id);
            // "(loading)" described the old batch, where an unregistered tool was
            // a file already on its way. A tool that loads on demand is not
            // loading until someone asks for it, so the chip is simply open-able
            // and the suffix belongs only to a tool this hub genuinely lacks.
            var available = _selToolIsOpenable(id);
            return h('button', { key: id, type: 'button', 'aria-current': selHubTool === id ? 'step' : undefined, 'aria-disabled': !available,
              style: Object.assign({}, buttonStyle, selHubTool === id ? { background: _t.accent, color: _t.accentText, borderColor: _t.accent } : {}),
              onClick: function() { openSelToolById(id, tool ? tool.label : id); }
            }, (index + 1) + '. ' + (tool ? tool.label : id) + (!available ? ' (not available)' : ''));
          })
        );
        return h('section', { id: 'sel-active-station-guide', tabIndex: -1, role: 'region', 'aria-label': _selFill(__alloT('sel.hub.ui.active_station', 'Active SEL Station: {name}'), { name: activeStation.name }),
          style: { margin: selHubTool ? 12 : '0 0 16px', padding: selHubTool ? 10 : (isCompact ? 14 : 18), borderRadius: 12, background: _t.bgSoft, border: '1px solid ' + _t.pinkAccent, color: _t.text }
        },
          h('div', { style: { display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' } },
            h('div', null,
              h('h3', { style: { margin: 0, fontSize: selHubTool ? 16 : 18 } }, activeStation.name),
              h('p', { role: 'status', style: { margin: '6px 0', color: _t.textMuted, fontSize: 13 } }, (passCount ? _selFill(__alloT('sel.hub.ui.steps_recorded_passed', '{done} of {total} steps recorded · {passed} passed for now. This is a practice record, not a grade.'), { done: doneCount, total: quests.length, passed: passCount }) : _selFill(__alloT('sel.hub.ui.steps_recorded', '{done} of {total} steps recorded. This is a practice record, not a grade.'), { done: doneCount, total: quests.length }))),
              (function () {
                // The "spend N minutes" step for THIS tool, visible while the steps list is collapsed.
                if (!selHubTool) return null;
                var tq = null;
                for (var i = 0; i < quests.length; i++) { if (quests[i].type === 'timeSpent' && quests[i].toolId === selHubTool) { tq = quests[i]; break; } }
                if (!tq) return null;
                var tp = stationProg[tq.qid] || {};
                var mins = Math.floor((tp.timeAccumMs || 0) / 60000);
                var goal = (tq.params && tq.params.minutes) || 5;
                return h('p', { 'data-sel-station-timer': 'true', role: 'status', style: { margin: '2px 0 0', fontSize: 13, color: tp.complete ? _t.accentSoftText : _t.textMuted } },
                  (tp.complete ? '\u2713 ' : '\u23F1 ') + _selFill(tp.complete ? __alloT('sel.hub.ui.active_minutes_done', '{mins} of {goal} active minutes here. Step recorded.') : __alloT('sel.hub.ui.active_minutes_counting', '{mins} of {goal} active minutes here. Counts while this tab is visible and you are using it.'), { mins: mins, goal: goal }));
              })(),
              quests.length > 0 && doneCount === quests.length && h('p', { 'data-sel-station-complete': 'true', style: { margin: '6px 0', fontSize: 13, fontWeight: 700, color: _t.accentSoftText } }, '\u2713 All steps recorded. Saving the project keeps this record with the pack. You can exit the station, or reopen a step to change it.')
            ),
            h('button', { type: 'button', style: buttonStyle, 'aria-label': __alloT('sel.hub.ui.exit_station_aria', 'Exit station mode'), onClick: function() {
              setActiveStationId(null); announceToSR(__alloT('sel.hub.ui.station_cleared', 'Station cleared'));
              if (selHubTool) alloFocusToolStart();
              else setTimeout(function() { var input = document.getElementById('sel-tool-search-input'); if (input) input.focus(); }, 50);
            } }, __alloT('sel.hub.ui.exit_station', 'Exit station'))
          ),
          // On a phone with a tool open, the tool chips fold into the steps disclosure so the
          // tool itself is on the first screen; the steps' own "Open activity" buttons and
          // the catalog view still reach every station tool.
          !compactTool && stationNav,
          h('details', { key: activeStation.id + ':' + (selHubTool || 'catalog'), open: !selHubTool, style: { marginTop: compactTool ? 4 : 10 } },
            h('summary', { style: { minHeight: 44, padding: selHubTool ? '6px 0' : '12px 0', cursor: 'pointer', fontSize: 14, fontWeight: 700 } }, compactTool ? __alloT('sel.hub.ui.station_tools_steps', 'Station tools, steps and reflection') : __alloT('sel.hub.ui.station_steps', 'Station steps and reflection')),
            compactTool && stationNav,
            activeStation.teacherNote && h('p', { style: { whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.5 } }, activeStation.teacherNote),
            h('p', { style: { color: _t.textMuted, fontSize: 13, lineHeight: 1.5 } }, __alloT('sel.hub.ui.station_privacy', 'Steps and notes are saved on this device and may be included in project files. Use fictional examples or leave personal details out. Choose what to share.')),
            quests.length === 0 && h('p', null, 'Choose one activity, try a manageable step, and notice what you would keep or change.'),
            h('div', { style: { display: 'grid', gap: 12 } }, quests.map(function(q, index) {
              var qp = stationProg[q.qid] || {};
              var done = !!qp.complete;
              var passed = !!qp.passed && !done;
              var reflection = q.type === 'freeResponse';
              var selfCheck = reflection && !!(q.params && q.params.selfCheck);
              var manual = q.type === 'manualComplete' || selfCheck;
              var target = (q.params && q.params.minLength) || 30;
              var titleId = 'sel-station-step-' + index;
              return h('section', { key: q.qid, 'aria-labelledby': titleId, 'data-sel-quest-id': q.qid, style: { padding: 14, borderRadius: 10, background: _t.bgCard, border: '1px solid ' + (done ? _t.accent : _t.border), fontSize: 14, lineHeight: 1.5 } },
                h('h4', { id: titleId, style: { margin: '0 0 6px', fontSize: 15, color: _t.text } }, (index + 1) + '. ' + q.label),
                h('p', { role: 'status', style: { margin: '4px 0 8px', fontSize: 13, color: _t.accentSoftText } }, passed ? __alloT('sel.hub.ui.step_passed', 'Passed for now. You can return when ready.') : done ? (manual ? __alloT('sel.hub.ui.step_marked', 'You marked this step complete.') : __alloT('sel.hub.ui.step_target', 'Activity target recorded; this does not measure skill or wellbeing.')) : __alloT('sel.hub.ui.step_ready', 'Ready when you are.')),
                q.toolId && q.toolId !== selHubTool && h('button', { type: 'button', style: buttonStyle, onClick: function() { var tool = _selToolById(q.toolId); openSelToolById(q.toolId, tool ? tool.label : q.toolId); } }, __alloT('sel.hub.ui.open_step_activity', 'Open activity for this step')),
                q.type === 'xpThreshold' && h('p', { style: { fontSize: 13, color: _t.textMuted } }, _selFill(__alloT('sel.hub.ui.xp_progress', '{xp} / {target} total SEL XP. This includes earlier activity; it is not a skill score.'), { xp: selXp, target: ((q.params && q.params.threshold) || 30) })),
                q.type === 'timeSpent' && h('p', { style: { fontSize: 13, color: _t.textMuted } }, _selFill(__alloT('sel.hub.ui.time_progress', '{mins} / {target} active minutes. Time is not evidence of learning.'), { mins: Math.floor((qp.timeAccumMs || 0) / 60000), target: ((q.params && q.params.minutes) || 5) })),
                reflection && h('div', null,
                  h('p', { style: { margin: '10px 0 6px' } }, (q.params && q.params.prompt) || __alloT('sel.hub.ui.default_reflect', 'What did you notice? What would you keep or change?')),
                  selfCheck && h('p', { style: { fontSize: 13, color: _t.textMuted } }, __alloT('sel.hub.ui.self_check_ways', 'Think, draw, speak, sign, or use AAC. A written note is optional. Mark the step complete yourself, or pass for now.')),
                  !selfCheck && h('p', { style: { fontSize: 13, color: _t.textMuted } }, _selFill(__alloT('sel.hub.ui.length_target', 'This saved step uses a length target: {count} / {target} characters. Length does not measure reflection quality. Your note remains editable.'), { count: String(qp.response || '').trim().length, target: target })),
                  h('textarea', { 'aria-label': _selFill(__alloT('sel.hub.ui.reflection_for', 'Reflection for {name}'), { name: q.label }), value: qp.response || '', rows: 3,
                    onChange: function(ev) { updateStationQuest(q.qid, { response: ev.target.value }); },
                    placeholder: selfCheck ? __alloT('sel.hub.ui.optional_note', 'Optional note: what helped, or what you might try next...') : __alloT('sel.hub.ui.write_reflection', 'Write a reflection...'),
                    style: { display: 'block', width: '100%', padding: 10, borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgInput, color: _t.text, fontFamily: 'inherit', fontSize: 14, lineHeight: 1.5, resize: 'vertical', boxSizing: 'border-box' }
                  }),
                  _selScanCriticalText(qp.response || '').triggered && (
                    (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
                      ? window.SelHub.renderCrisisResources(h, gradeBand(toolGradeLevel))
                      : h('div', {
                          role: 'alert',
                          'aria-live': 'assertive',
                          style: { marginTop: 10, padding: 12, borderRadius: 10, background: isContrast ? '#000000' : (isDark ? '#2e1414' : '#fef2f2'), border: '2px solid ' + (isContrast ? '#ffff00' : '#dc2626'), color: isContrast ? '#ffff00' : _t.text }
                        },
                        h('p', { style: { margin: '0 0 6px', fontSize: 13, fontWeight: 800 } }, __alloT('sel.safety.banner_title', 'You matter. Help is available.')),
                        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 13 } },
                          h('a', { href: 'tel:988', style: { color: isContrast ? '#00ff00' : (isDark ? '#fca5a5' : '#991b1b'), fontWeight: 700, textDecoration: 'underline' } }, __alloT('sel.safety.banner_988', '988 Suicide & Crisis Lifeline — call or text 988')),
                          h('a', { href: 'sms:741741?&body=HOME', style: { color: isContrast ? '#00ff00' : (isDark ? '#fca5a5' : '#991b1b'), fontWeight: 700, textDecoration: 'underline' } }, __alloT('sel.safety.banner_741741', 'Crisis Text Line — text HOME to 741741'))
                        )
                      )
                  )
                ),
                manual && h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 } },
                  h('button', { type: 'button', 'aria-label': _selFill(__alloT('sel.hub.ui.mark_complete_aria', 'Mark "{name}" as complete'), { name: q.label }), 'aria-pressed': done, style: Object.assign({}, buttonStyle, done ? { background: _t.accent, color: _t.accentText } : {}), onClick: function() {
                    updateStationQuest(q.qid, { complete: !done, markedComplete: !done, passed: false, completedAt: done ? null : new Date().toISOString() });
                    announceToSR(_selFill(done ? __alloT('sel.hub.ui.step_reopened', 'Step reopened: {name}') : __alloT('sel.hub.ui.step_marked_named', 'You marked this step complete: {name}'), { name: q.label }));
                  } }, __alloT('sel.hub.ui.mark_complete', 'Mark complete')),
                  h('button', { type: 'button', 'aria-pressed': passed, style: buttonStyle, onClick: function() {
                    updateStationQuest(q.qid, { passed: !passed, complete: false, markedComplete: false, completedAt: null });
                    announceToSR(_selFill(passed ? __alloT('sel.hub.ui.step_reopened', 'Step reopened: {name}') : __alloT('sel.hub.ui.step_passed_named', 'Passed for now: {name}'), { name: q.label }));
                  } }, __alloT('sel.hub.ui.pass_for_now', 'Pass for now'))
                )
              );
            }))
          )
        );
      }

      var toolGrid = null;
      if (!selHubTool) {
        var _recentSelTool = null;
        if (!activePathway && !activeStation) {
          var bestId = null; var bestTime = 0; var weekAgo = Date.now() - 7 * 86400000;
          Object.keys(selToolUsage || {}).forEach(function(k) {
            var u = selToolUsage[k];
            if (u && u.lastUsed && u.lastUsed > bestTime && u.lastUsed > weekAgo) { bestTime = u.lastUsed; bestId = k; }
          });
          if (bestId) _recentSelTool = _allSelTools.find(function(t) { return t.id === bestId && !t.category; }) || null;
        }
        var _gradePick = _selGradePick();
        var _startHereCards = [
          { key: 'continue', icon: _recentSelTool ? _recentSelTool.icon : '\u21A9', label: __alloT('sel.hub.ui.continue', 'Continue'), desc: _recentSelTool ? _recentSelTool.label : __alloT('sel.hub.ui.continue_desc', 'Resume the last SEL tool you opened.'), tool: _recentSelTool, disabled: !_recentSelTool },
          { key: 'recommended', icon: _gradePick ? _gradePick.icon : '\u2728', label: __alloT('sel.hub.ui.starting_idea', 'Starting idea'), desc: _gradePick ? _selFill(__alloT('sel.hub.ui.starting_idea_desc', '{name}: a suggested activity for this grade band, with examples you can adapt.'), { name: _gradePick.label }) : __alloT('sel.hub.ui.starting_idea_none', 'Open a grade-friendly starting point.'), tool: _gradePick, disabled: !_gradePick },
          { key: 'calm', icon: '\uD83E\uDDD8', label: __alloT('sel.hub.ui.try_a_reset', 'Try a reset'), desc: __alloT('sel.hub.ui.try_a_reset_desc', 'Explore a comfortable strategy; feeling calm is not required.'), tool: _allSelTools.find(function(t) { return t.id === 'coping'; }) || _allSelTools.find(function(t) { return t.id === 'mindfulness'; }) },
          { key: 'journal', icon: '\uD83D\uDCD3', label: __alloT('sel.hub.ui.journal', 'Journal'), desc: __alloT('sel.hub.ui.journal_desc', 'Write a reflection; review saving and sharing choices.'), tool: _allSelTools.find(function(t) { return t.id === 'journal'; }) },
          { key: 'browse', icon: '\uD83D\uDD0D', label: __alloT('sel.hub.ui.browse_all', 'Browse All'), desc: __alloT('sel.hub.ui.browse_all_desc', 'Search or filter the full catalog.'), browse: true, disabled: false }
        ];
        var _selNeedChips = [
          { key: 'calm', icon: '\uD83E\uDDD8', label: __alloT('sel.hub.ui.need_chip_calm', 'Calm my body'), query: 'calm' },
          { key: 'feelings', icon: '\uD83D\uDCAC', label: __alloT('sel.hub.ui.need_chip_feelings', 'Name feelings'), query: 'feelings' },
          { key: 'stress', icon: '\uD83C\uDF2A', label: __alloT('sel.hub.ui.need_chip_stress', 'Stress or worry'), query: 'stress worry' },
          { key: 'friend', icon: '\uD83E\uDD1D', label: __alloT('sel.hub.ui.need_chip_friend', 'Friend conflict'), query: 'friend conflict' },
          { key: 'write', icon: '\uD83D\uDCD3', label: __alloT('sel.hub.ui.need_chip_write', 'Write it out'), query: 'write' },
          { key: 'decision', icon: '\u2696\uFE0F', label: __alloT('sel.hub.ui.need_chip_decision', 'Make a decision'), query: 'decision' },
          { key: 'sleep', icon: '\uD83D\uDE34', label: __alloT('sel.hub.ui.need_chip_sleep', 'Sleep or tired'), query: 'sleep tired' },
          { key: 'crisis', icon: '\uD83D\uDEE1\uFE0F', label: __alloT('sel.hub.ui.need_chip_crisis', 'Unsafe or in crisis'), query: 'crisis help unsafe' },
          { key: 'relationshipSafety', icon: '\uD83D\uDC9E', label: __alloT('sel.hub.ui.need_chip_relationshipsafety', 'Relationship safety'), query: 'healthy relationship boundaries consent abuse' },
          { key: 'schoolSupport', icon: '\uD83D\uDCE3', label: __alloT('sel.hub.ui.need_chip_schoolsupport', 'School support'), query: 'school support IEP 504 accommodation advocate' },
          { key: 'grief', icon: '\uD83D\uDD6F\uFE0F', label: __alloT('sel.hub.ui.need_chip_grief', 'Grief or loss'), query: 'grief loss' }
        ];
        var _recentWorkItems = (!activePathway && !activeStation) ? _selRecentWorkItems() : [];
        var _shareableSnapshotCount = (!activePathway && !activeStation) ? _selSharePacketItems().length : 0;
        var _savedSharePacketCount = (!activePathway && !activeStation) ? _selSavedSharePacketArtifacts().length : 0;
        // Search filter
        var _searchLower = selToolSearch.toLowerCase().trim();
        var _filteredTools = _searchLower ? _allSelTools.filter(function(tool) {
          if (tool.category) {
            // Keep category if any tool in its section matches
            var catIdx = _allSelTools.indexOf(tool);
            for (var j = catIdx + 1; j < _allSelTools.length; j++) {
              if (_allSelTools[j].category) break;
              if (_selToolMatchesSearch(_allSelTools[j], _searchLower)) return true;
            }
            return false;
          }
          return _selToolMatchesSearch(tool, _searchLower);
        }) : _allSelTools;

        // Remove orphan category headers
        if (_searchLower) {
          _filteredTools = _filteredTools.filter(function(tool, i, arr) {
            if (!tool.category) return true;
            for (var j = i + 1; j < arr.length; j++) {
              if (arr[j].category) return false;
              return true;
            }
            return false;
          });
        }

        // Map tool ids to their CASEL category
        var _toolCategoryMap = {};
        var _currentCat = null;
        _allSelTools.forEach(function(t2) {
          if (t2.category) { _currentCat = t2.id; }
          else { _toolCategoryMap[t2.id] = _currentCat; }
        });

        // Apply category filter on top of search
        if (selCategoryFilter) {
          var matchHeader = _selCategoryHeaderFor(selCategoryFilter);
          if (matchHeader) {
            _filteredTools = _filteredTools.filter(function(t2) {
              if (t2.category) return t2.id === matchHeader.id;
              return _toolCategoryMap[t2.id] === matchHeader.id;
            });
          }
        }

        // Follow the authored sequence, not the catalog's category order.
        if (activePathway && activePathway.tools && activePathway.tools.length > 0) {
          var _pathTools = activePathway.tools;
          _filteredTools = _filteredTools.filter(function(tool) {
            return !tool.category && _pathTools.indexOf(tool.id) >= 0;
          }).sort(function(a, b) { return _pathTools.indexOf(a.id) - _pathTools.indexOf(b.id); });
        }

        if (activeStation && activeStation.tools) {
          var _stTools = activeStation.tools;
          _filteredTools = _filteredTools.filter(function(tool) {
            return !tool.category && _stTools.indexOf(tool.id) >= 0;
          }).sort(function(a, b) { return _stTools.indexOf(a.id) - _stTools.indexOf(b.id); });
        }

        // ── "Where am I, and how much am I looking at?" ──
        // The catalog filters on search, category, pathway and station at once,
        // and until now said nothing about the result of all that. This is the
        // one sentence that tells you what you are currently looking at, and it
        // is the aria-describedby target for the search box so a screen-reader
        // user hears it change.
        var _selVisibleCount = _filteredTools.filter(function (t2) { return !t2.category; }).length;
        var _selTotalCount = _allSelTools.filter(function (t2) { return !t2.category; }).length;
        var _selActiveFilters = [];
        if (_searchLower) _selActiveFilters.push('"' + selToolSearch.trim() + '"');
        if (selCategoryFilter) {
          var _catMeta = _selCategories().find(function (c) { return c.id === selCategoryFilter; });
          _selActiveFilters.push((_catMeta && _catMeta.label) || selCategoryFilter);
        }
        if (activePathway && activePathway.name) _selActiveFilters.push(_selFill(__alloT('sel.hub.ui.filter_pathway', 'pathway: {name}'), { name: __alloT('sel.hub.pathway.' + activePathway.id + '.name', activePathway.name) }));
        if (activeStation && activeStation.name) _selActiveFilters.push(_selFill(__alloT('sel.hub.ui.filter_station', 'station: {name}'), { name: activeStation.name }));
        var _selResultSummary = _selActiveFilters.length
          ? (_selVisibleCount === 0
              ? _selFill(__alloT('sel.hub.ui.no_tools_match', 'No tools match {filters}'), { filters: _selActiveFilters.join(' + ') })
              : _selFill(_selVisibleCount === 1 ? __alloT('sel.hub.ui.results_one', '{count} tool of {total} match {filters}') : __alloT('sel.hub.ui.results_many', '{count} tools of {total} match {filters}'), { count: _selVisibleCount, total: _selTotalCount, filters: _selActiveFilters.join(' + ') }))
          : _selFill(__alloT('sel.hub.ui.showing_all', 'Showing all {total} tools'), { total: _selTotalCount });

        // Tool count per category, so the filter chips show the shape of the
        // catalog rather than nine equal-looking words. Counts are of the whole
        // category, not the current search, so the number stays a stable fact
        // about the hub while you type.
        // ── One derivation of "which section does this chip mean?" ──
        // The chip id and the section id are spelled differently
        // ('responsible-decision-making' vs '_cat_DecisionMaking'), and the old
        // fuzzy id match silently returned nothing for that pair: clicking
        // Responsible Decision-Making filtered the grid down to an empty page,
        // and it is the one chip nobody would think to re-test. Match on the
        // LABEL, which both sides already share verbatim, and let the filter and
        // the counts read from the same helper so they cannot disagree again.
        function _selCardDescId(toolId) {
          return 'sel-card-desc-' + String(toolId).replace(/[^A-Za-z0-9_-]/g, '');
        }
        // Guidance kept on STUDENT cards because it tells the student to involve an adult
        // (adult facilitator, not a substitute for an adult, trusted-adult steps).
        var _SEL_STUDENT_SAFETY_GUIDANCE = { restorativeCircle: true, crisiscompanion: true, safety: true };
        function _selCategoryHeaderFor(catId) {
          var cat = _selCategories().find(function (c) { return c.id === catId; });
          if (!cat) return null;
          return _allSelTools.find(function (t2) {
            return t2.category && String(t2.labelEn || t2.label).toLowerCase() === String(cat.labelEn || cat.label).toLowerCase();
          }) || null;
        }
        var _selCategoryCounts = {};
        _selCategories().forEach(function (cat) {
          var header = _selCategoryHeaderFor(cat.id);
          _selCategoryCounts[cat.id] = header ? _allSelTools.filter(function (t2) {
            return !t2.category && _toolCategoryMap[t2.id] === header.id;
          }).length : 0;
        });

        // Grade-band split follows the crisis tool's existing convention:
        // elementary is pointed at a person, not at a phone number.
        function _selCrisisBandLines() {
          if (gradeBand(toolGradeLevel) === 'elementary') {
            return h('p', { style: { margin: '0 0 10px', fontSize: 13, lineHeight: 1.6, fontWeight: 700, color: _t.text } },
              __alloT('sel.hub.ui.crisis_elementary', 'If you cannot find an adult right away, keep asking until someone listens. You deserve help.'));
          }
          var crisisLinkStyle = { color: isContrast ? '#00ff00' : (isDark ? '#fca5a5' : '#991b1b'), fontWeight: 800, textDecoration: 'underline', fontFamily: 'monospace', display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 4px', touchAction: 'manipulation' };
          return h('div', { style: { margin: '0 0 10px', fontSize: 13, lineHeight: 1.7, color: _t.text } },
            h('div', null,
              __alloT('sel.hub.ui.crisis_call_or_text', 'Call or text') + ' ',
              h('a', { href: 'tel:988', style: crisisLinkStyle }, '988'),
              ' (',
              h('a', { href: 'sms:988', style: crisisLinkStyle }, __alloT('sel.hub.ui.crisis_text_988', 'text 988')),
              ') — ' + __alloT('sel.hub.ui.crisis_988', 'the 988 Suicide & Crisis Lifeline (free, confidential, 24/7).')
            ),
            h('div', null,
              __alloT('sel.hub.ui.crisis_text', 'Text') + ' ',
              h('a', { href: 'sms:741741?&body=HOME', style: crisisLinkStyle }, 'HOME to 741741'),
              ' — ' + __alloT('sel.hub.ui.crisis_text_line', 'Crisis Text Line (free, confidential, 24/7).')
            )
          );
        }

        toolGrid = h('div', { role: 'main', 'aria-label': __alloT('sel.hub.ui.tool_selection', 'SEL Hub tool selection'), style: { padding: isCompact ? 12 : 20 } },
          // ── Bypass block (WCAG 2.4.1) ──
          // Counted from the code (2026-11-23, first visit, no recent work or
          // stations): 20 tab stops for a teacher sit between the top of this
          // panel and the first tool card (19 for a student) - this skip
          // control, the research-labels fold, 4 Start-here cards, the search
          // box, 11 need chips, the "More ways to explore" fold (help me choose,
          // skill areas, pathways) and the teacher-only "Teacher tools" fold.
          // Open folds and recent work add more, so a way past them stays.
          // A button rather than an anchor: this panel is a modal surface inside
          // an SPA, and a #hash would change the URL under the host app.
          h('button', {
            type: 'button',
            onClick: function () {
              try {
                var grid = document.getElementById('sel-tool-grid');
                if (grid && grid.focus) grid.focus();
                if (grid && grid.scrollIntoView) grid.scrollIntoView({ block: 'start' });
                announceToSR(_selFill(__alloT('sel.hub.ui.jumped_to_list', 'Jumped to the tool list. {summary}.'), { summary: _selResultSummary }));
              } catch (e) {}
            },
            style: {
              // Visible only while focused, the conventional skip-link treatment.
              position: 'absolute', left: 8, top: 8, zIndex: 5,
              width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)',
              padding: 0, border: 'none', background: _t.accent, color: _t.accentText,
              borderRadius: 8, fontSize: 13, fontWeight: 800, cursor: 'pointer'
            },
            onFocus: function (e) {
              var st = e.currentTarget.style;
              st.width = 'auto'; st.height = 'auto'; st.overflow = 'visible';
              st.clip = 'auto'; st.padding = '8px 14px';
            },
            onBlur: function (e) {
              var st = e.currentTarget.style;
              st.width = '1px'; st.height = '1px'; st.overflow = 'hidden';
              st.clip = 'rect(0,0,0,0)'; st.padding = '0';
            }
          }, __alloT('sel.hub.ui.skip_to_list', 'Skip to the tool list')),
          // A tool whose module failed to load. Shows the host loader's own
          // reason and a retry, instead of the old false "not available".
          selLoadFailure && h('div', {
            role: 'alert',
            'data-sel-load-failure': selLoadFailure.toolId,
            style: {
              marginBottom: 12, padding: 12, borderRadius: 10,
              background: isContrast ? '#000000' : (isDark ? '#2a1f0b' : '#fffbeb'),
              border: '2px solid ' + (isContrast ? '#ffff00' : '#d97706'),
              color: isContrast ? '#ffff00' : _t.text
            }
          },
            h('p', { style: { margin: '0 0 6px', fontSize: 14, fontWeight: 800 } },
              _selFill(__alloT('sel.hub.ui.tool_could_not_open', '{name} could not open.'), { name: selLoadFailure.label })),
            selLoadFailure.error && h('p', { style: { margin: '0 0 10px', fontSize: 13, lineHeight: 1.5 } },
              selLoadFailure.error),
            h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
              (typeof window.__alloRetrySelPlugin === 'function') && h('button', {
                type: 'button',
                onClick: function () {
                  var f = selLoadFailure;
                  // Pending first: the retry fires a plugin event, and the
                  // effect it re-runs must find this record to time it.
                  try { window.__alloSelHubPendingTool = { toolId: f.toolId, label: f.label, stationId: '', at: Date.now() }; } catch (e) {}
                  var ok = false;
                  try { ok = !!window.__alloRetrySelPlugin(f.toolId); } catch (e) { ok = false; }
                  if (!ok) {
                    try { window.__alloSelHubPendingTool = null; } catch (e) {}
                    return;
                  }
                  setSelLoadFailure(null);
                  if (typeof addToast === 'function') addToast(_selFill(__alloT('sel.hub.ui.tool_opening', '{name} is opening...'), { name: f.label }), 'info');
                },
                style: {
                  minHeight: 44, padding: '8px 16px', borderRadius: 8, border: 'none',
                  background: _t.accent, color: _t.accentText, fontSize: 13, fontWeight: 800, cursor: 'pointer'
                }
              }, __alloT('sel.hub.ui.try_again', 'Try again')),
              h('button', {
                type: 'button',
                onClick: function () { setSelLoadFailure(null); },
                style: {
                  minHeight: 44, padding: '8px 16px', borderRadius: 8,
                  border: '1px solid ' + _t.border, background: 'transparent',
                  color: isContrast ? '#ffff00' : _t.text, fontSize: 13, fontWeight: 700, cursor: 'pointer'
                }
              }, __alloT('sel.hub.ui.dismiss', 'Dismiss'))
            )
          ),
          renderPathwayGuide(),
          renderStationGuide(),
          !activePathway && !activeStation && h('section', {
            'aria-label': __alloT('sel.hub.ui.start_here', 'Start here'),
            style: { marginBottom: 14 }
          },
            h('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 8 } },
              h('h3', { style: { margin: 0, fontSize: 13, fontWeight: 800, color: _t.text } }, __alloT('sel.hub.ui.start_here', 'Start here')),
              h('span', { style: { fontSize: 13, color: _t.textMuted } }, __alloT('sel.hub.ui.quick_route', 'Pick a quick route, or browse below.'))
            ),
            renderResearchContext(null),
            h('div', {
              style: {
                display: 'grid',
                gridTemplateColumns: isCompact ? '1fr' : (isMidWidth ? 'repeat(3, minmax(0, 1fr))' : 'repeat(5, minmax(0, 1fr))'),
                gap: 8
              }
            },
              _startHereCards.filter(function (card) { return card.key !== 'continue' || card.tool; }).map(function(card) {
                var disabled = card.disabled || (!card.browse && !card.tool);
                return h('button', {
                  type: 'button',
                  key: card.key,
                  disabled: disabled,
                  onClick: function() {
                    if (card.browse) {
                      setActivePathway(null);
                      setActiveStationId(null);
                      setSelCategoryFilter(null);
                      setSelToolSearch('');
                      announceToSR(__alloT('sel.hub.ui.browsing_all', 'Browsing all SEL tools'));
                      setTimeout(function() {
                        var searchInput = document.getElementById('sel-tool-search-input');
                        if (searchInput && searchInput.focus) searchInput.focus();
                      }, 50);
                    } else if (card.tool) {
                      openSelToolById(card.tool.id, card.tool.label);
                    }
                  },
                  style: {
                    textAlign: 'left',
                    padding: isCompact ? '10px 12px' : '12px',
                    minHeight: isCompact ? 68 : 86,
                    borderRadius: 8,
                    border: '1px solid ' + _t.border,
                    background: disabled ? _t.bgDisabled : _t.bgCard,
                    color: _t.text,
                    opacity: disabled ? 0.55 : 1,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    flexDirection: isCompact ? 'row' : 'column',
                    alignItems: isCompact ? 'center' : 'flex-start',
                    gap: isCompact ? 10 : 6,
                    boxSizing: 'border-box'
                  }
                },
                  h('span', { 'aria-hidden': 'true', style: { fontSize: isCompact ? 20 : 22, flexShrink: 0 } }, card.icon),
                  h('span', { style: { minWidth: 0 } },
                    h('span', { style: { display: 'block', fontSize: 14, fontWeight: 800, color: _t.text, marginBottom: 2 } }, card.label),
                    h('span', { style: { display: 'block', fontSize: 13, lineHeight: 1.35, color: _t.textMuted } }, card.desc)
                  )
                );
              })
            )
            // The storage note and its "Save now" were removed (2026-11-23): the "Saving and
            // sharing" fold above the catalog says the same and holds the same save action.
          ),
          !activePathway && !activeStation && _recentWorkItems.length > 0 && h('section', {
            'aria-label': __alloT('sel.hub.ui.recent_work', 'Recent SEL work'),
            style: { marginBottom: 14 }
          },
            h('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 8, flexWrap: 'wrap' } },
              h('h3', { style: { margin: 0, fontSize: 13, fontWeight: 800, color: _t.text } }, __alloT('sel.hub.ui.recent_work', 'Recent SEL work')),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' } },
                h('span', { style: { fontSize: 13, color: _t.textMuted } }, __alloT('sel.hub.ui.saved_here', 'Saved here. Export to keep it after closing.')),
                (_shareableSnapshotCount > 0 || _savedSharePacketCount > 0) && h('button', {
                  type: 'button',
                  onClick: _openSelSharePacketBuilder,
                  'aria-label': _shareableSnapshotCount > 0 ? __alloT('sel.hub.ui.create_packet_aria', 'Create SEL Share Packet from saved checkpoints') : __alloT('sel.hub.ui.review_packets_aria', 'Review saved SEL Share Packets'),
                  style: { minHeight: 44, borderRadius: 8, border: '1px solid ' + _t.accent, background: _t.accentSoftBg, color: _t.accentSoftText, cursor: 'pointer', fontSize: 13, fontWeight: 900, padding: '6px 10px' }
                }, _shareableSnapshotCount > 0 ? __alloT('sel.hub.ui.create_packet', 'Create Share Packet') : __alloT('sel.hub.ui.review_packets', 'Review Share Packets'))
              )
            ),
            h('div', {
              style: {
                display: 'grid',
                gridTemplateColumns: isCompact ? '1fr' : (isMidWidth ? 'repeat(2, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))'),
                gap: 8
              }
            },
              _recentWorkItems.map(function(item) {
                var canOpen = !!item.toolId && _selToolIsOpenable(item.toolId);
                var when = _selRelativeTime(item.ts);
                return h('button', {
                  type: 'button',
                  key: item.key,
                  disabled: !canOpen,
                  onClick: function() {
                    if (canOpen) openSelToolById(item.toolId, item.title);
                  },
                  'aria-label': item.kind + ' SEL work: ' + item.title + (when ? ', ' + when : '') + '. ' + (canOpen ? __alloT('sel.hub.ui.open_related', 'Open related tool.') : __alloT('sel.hub.ui.related_unavailable', 'Related tool is not available in this SEL Hub.')),
                  title: item.detail || item.title,
                  style: {
                    minHeight: 72,
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid ' + _t.border,
                    background: _t.bgCard,
                    color: _t.text,
                    cursor: canOpen ? 'pointer' : 'default',
                    opacity: canOpen ? 1 : 0.55,
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    boxSizing: 'border-box'
                  }
                },
                  h('span', { 'aria-hidden': 'true', style: { fontSize: 22, flexShrink: 0 } }, item.icon || '\uD83D\uDCBE'),
                  h('span', { style: { minWidth: 0, flex: 1 } },
                    h('span', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2, minWidth: 0 } },
                      h('span', { style: { fontSize: 13, fontWeight: 900, color: _t.accentSoftText, textTransform: 'uppercase', flexShrink: 0 } }, item.kind),
                      when && h('span', { style: { fontSize: 13, color: _t.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, when)
                    ),
                    h('span', { style: { display: 'block', fontSize: 14, lineHeight: 1.25, fontWeight: 800, color: _t.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, item.title),
                    h('span', { style: { display: 'block', fontSize: 13, lineHeight: 1.3, color: _t.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 } }, item.detail)
                  )
                );
              })
            )
          ),
          // \u2500\u2500 Daily Streak \u2500\u2500
          // Pulls from localStorage-backed selStreak / selToolUsage.
          // Streak chip surfaces only when count >= 2 (avoids "1-day streak"
          // noise on first visit). Continue now lives in the Start here cards.
          (function () {
            var showStreak = (selStreak.count || 0) >= 2;
            if (!showStreak) return null;
            return h('div', {
              style: { marginBottom: 12, padding: '10px 14px', borderRadius: 8, background: 'linear-gradient(135deg, #f59e0b15, #ec489915)', border: '1px solid #f59e0b33', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' } },
                showStreak && h('div', {
                  role: 'status',
                  'aria-label': _selFill(__alloT('sel.hub.ui.streak_aria', '{count}-day SEL streak. Longest: {longest} days.'), { count: selStreak.count, longest: (selStreak.longest || selStreak.count) }),
                  style: { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 16, background: '#fff7ed', border: '1px solid #fed7aa' }
                },
                  h('span', { 'aria-hidden': 'true', style: { fontSize: 14 } }, '\uD83D\uDD25'),
                  h('span', { style: { fontSize: 14, fontWeight: 800, color: '#c2410c' } }, _selFill(__alloT('sel.hub.ui.streak', '{count}-day streak'), { count: selStreak.count })),
                  (selStreak.longest > selStreak.count) && h('span', { style: { fontSize: 13, color: '#9a3412', fontWeight: 600 } }, '\u00B7 ' + _selFill(__alloT('sel.hub.ui.streak_best', 'best {count}'), { count: selStreak.longest }))
                )
              )
            );
          })(),
          // Search bar
          h('div', { style: { marginBottom: 12 } },
            h('label', { htmlFor: 'sel-tool-search-input', style: { display: 'block', marginBottom: 8, fontSize: 16, fontWeight: 800, color: _t.text } }, __alloT('sel.hub.ui.find_activity', 'Find an activity')),
            h('input', {
              id: 'sel-tool-search-input',
              type: 'text',
              placeholder: '\uD83D\uDD0D ' + __alloT('sel.hub.ui.search_placeholder', 'Search feelings, friends, stress, goals...'),
              value: selToolSearch,
              onChange: function(e) { setSelToolSearch(e.target.value); },
              'data-sel-focus': 'search',
              'aria-label': __alloT('sel.hub.ui.search_aria', 'Search SEL tools'),
              'aria-describedby': 'sel-tool-search-count',
              style: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgInput, color: _t.text, fontSize: 14, outline: 'none', boxSizing: 'border-box' },
              onFocus: function(e) { e.target.style.boxShadow = '0 0 0 2px #8b5cf6'; }, onBlur: function(e) { e.target.style.boxShadow = 'none'; }
            }),
            // Result count, tied to the input by aria-describedby above.
            // Without this, typing gave a screen-reader user no feedback at all
            // about whether anything matched.
            h('div', {
              id: 'sel-tool-search-count',
              role: 'status',
              'aria-live': 'polite',
              style: { fontSize: 13, color: _t.textMuted, marginTop: 6, minHeight: 14 }
            }, _selResultSummary)
          ),
          // ── Crisis vocabulary lands on help, not on a grid ──
          // Typing "want to die" used to return two unrelated regulation tools
          // and no route to support. This panel appears above the results for
          // that vocabulary. It states plainly what it does and does not do:
          // per the honest-copy rule, it must NOT imply an adult is
          // automatically told. Hotline numbers follow the same grade-band
          // convention the crisis tool uses (elementary gets a person, not a
          // phone number). FLAGGED FOR AARON: wording + band split.
          _selQueryIsCrisis(selToolSearch) && h('div', {
            role: 'alert',
            'aria-live': 'assertive',
            'aria-label': __alloT('sel.hub.ui.support_options', 'Support options'),
            style: {
              marginBottom: 12, padding: 14, borderRadius: 10,
              background: isContrast ? '#000000' : (isDark ? '#2e1414' : '#fef2f2'),
              border: '2px solid ' + (isContrast ? '#ffff00' : '#dc2626')
            }
          },
            h('p', { style: { margin: '0 0 8px', fontSize: 14, fontWeight: 800, color: isContrast ? '#ffff00' : (isDark ? '#fca5a5' : '#991b1b'), lineHeight: 1.5 } },
              __alloT('sel.hub.ui.crisis_hard_moment', 'It sounds like this might be a hard moment.')),
            h('p', { style: { margin: '0 0 10px', fontSize: 13, lineHeight: 1.6, color: _t.text } },
              __alloT('sel.hub.ui.crisis_tell_adult', 'You do not have to sort this out by yourself, and you do not have to find the right tool first. Please tell a trusted adult now — a school counselor, a teacher, a parent, or another adult you trust. Searching here does not tell anyone; a person only knows if you tell them.')),
            _selCrisisBandLines(),
            _selToolIsOpenable('crisiscompanion') && h('button', {
              type: 'button',
              onClick: function() { openSelToolById('crisiscompanion', __alloT('sel.hub.tool.crisiscompanion.label', 'Crisis Companion')); },
              style: {
                marginTop: 4, padding: '9px 14px', borderRadius: 8, cursor: 'pointer',
                border: '1px solid ' + (isContrast ? '#ffff00' : '#dc2626'),
                background: isContrast ? '#000000' : '#dc2626',
                color: isContrast ? '#ffff00' : '#ffffff',
                fontSize: 13, fontWeight: 800
              }
            }, __alloT('sel.hub.ui.open_crisis_companion', 'Open Crisis Companion'))
          ),
          !activePathway && !activeStation && h('div', {
            role: 'group',
            'aria-label': __alloT('sel.hub.ui.find_by_need', 'Find SEL tools by need'),
            style: { marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 6 }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' } },
              h('span', { style: { fontSize: 13, fontWeight: 800, color: _t.textMuted } }, __alloT('sel.hub.ui.i_need', 'I need...')),
              _searchLower && h('button', {
                type: 'button',
                onClick: function() { setSelToolSearch(''); setSelCategoryFilter(null); announceToSR(__alloT('sel.hub.ui.cleared_search', 'Cleared SEL search')); },
                'aria-label': __alloT('sel.hub.ui.clear_search_aria', 'Clear SEL search'),
                style: { border: 'none', background: 'transparent', color: _t.textMuted, fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: '4px 2px' }
              }, __alloT('sel.hub.ui.clear', 'Clear'))
            ),
            h('div', { style: { display: 'flex', gap: 6, overflowX: isCompact ? 'auto' : 'visible', flexWrap: isCompact ? 'nowrap' : 'wrap', paddingBottom: isCompact ? 4 : 0, WebkitOverflowScrolling: 'touch' } },
              _selNeedChips.map(function(chip) {
                var activeNeed = _searchLower === chip.query;
                return h('button', {
                  type: 'button',
                  key: chip.key,
                  onClick: function() {
                    setActivePathway(null);
                    setActiveStationId(null);
                    setSelCategoryFilter(null);
                    setSelToolSearch(activeNeed ? '' : chip.query);
                    announceToSR(activeNeed ? __alloT('sel.hub.ui.cleared_need', 'Cleared SEL need filter') : _selFill(__alloT('sel.hub.ui.showing_for', 'Showing SEL tools for {name}'), { name: chip.label }));
                  },
                  'aria-label': _selFill(activeNeed ? __alloT('sel.hub.ui.clear_need_aria', 'Clear need filter: {name}') : __alloT('sel.hub.ui.find_for_aria', 'Find tools for: {name}'), { name: chip.label }),
                  'aria-pressed': activeNeed ? 'true' : 'false',
                  style: {
                    minHeight: 44,
                    padding: '7px 10px',
                    borderRadius: 8,
                    border: '1px solid ' + (activeNeed ? _t.accent : _t.border),
                    background: activeNeed ? _t.accent : _t.bgCard,
                    color: activeNeed ? _t.accentText : _t.text,
                    fontSize: 13,
                    fontWeight: 800,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6
                  }
                },
                  h('span', { 'aria-hidden': 'true' }, chip.icon),
                  chip.label
                );
              })
            )
          ),
          // ── More ways to explore (2026-11-23) ──
          // "Help me choose an activity", "Browse by skill area" and "SEL Pathways" share ONE
          // fold so the first view is search, need chips and the grid. It opens itself while
          // a skill-area filter or a pathway is active, so an applied filter is never hidden.
          h('details', {
            'data-sel-more-ways': 'true',
            open: selMoreWaysOpen || !!selCategoryFilter || !!activePathway,
            // Toggle events bubble in React: an inner fold closing must not close this one.
            onToggle: function (e) { if (e.target !== e.currentTarget) return; setSelMoreWaysOpen(!!e.currentTarget.open); },
            style: { marginBottom: 16, border: '1px solid ' + _t.border, borderRadius: 8, padding: '0 12px', background: _t.bgCard }
          },
            h('summary', { 'data-sel-fold-summary': 'top', style: _selFoldSummaryStyle(true, true) }, __alloT('stem.anatomy.scale_more', 'More ways to explore')),
            h('div', { style: { paddingBottom: 4 } },
          !activePathway && !activeStation && renderActivityChooser(),
          // CASEL category filter chips
          h('details', {
            'data-sel-browse-area': 'true',
            open: selBrowseAreaOpen || !!selCategoryFilter,
            onToggle: function (e) { if (e.target !== e.currentTarget) return; setSelBrowseAreaOpen(!!e.currentTarget.open); },
            style: { marginBottom: 16, border: '1px solid ' + _t.border, borderRadius: 8, padding: '0 12px', background: _t.bgCard }
          },
            h('summary', { 'data-sel-fold-summary': 'sub', style: _selFoldSummaryStyle(false, true) }, __alloT('sel.hub.ui.browse_by_area', 'Browse by skill area') + (selCategoryFilter ? ': ' + (_selCategories().find(function(cat) { return cat.id === selCategoryFilter; }) || {}).label : '')),
          h('div', { role: 'group', 'aria-label': __alloT('sel.hub.ui.filter_by_category', 'Filter SEL tools by category'), style: { display: 'flex', flexWrap: isCompact ? 'nowrap' : 'wrap', gap: 6, marginBottom: 16, overflowX: isCompact ? 'auto' : 'visible', paddingBottom: isCompact ? 4 : 0, WebkitOverflowScrolling: 'touch' } },
            h('button', {
              type: 'button',
              onClick: function() { setSelCategoryFilter(null); announceToSR(__alloT('sel.hub.ui.showing_all_categories', 'Showing all categories')); },
              'aria-label': _selFill(__alloT('sel.hub.ui.show_all_categories_aria', 'Show all categories ({count} tools)'), { count: _selTotalCount }),
              'aria-pressed': selCategoryFilter === null ? 'true' : 'false',
              style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + (selCategoryFilter === null ? _t.accent : _t.border), background: selCategoryFilter === null ? _t.accent : _t.bgCard, color: selCategoryFilter === null ? _t.accentText : _t.textMuted, fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', whiteSpace: 'nowrap', flexShrink: 0 }
            }, __alloT('sel.hub.ui.all', 'All') + ' ', h('span', { 'aria-hidden': 'true', style: { opacity: 0.75, fontWeight: 600 } }, ' · ' + String(_selTotalCount))),
            _selCategories().map(function(cat) {
              var isActive = selCategoryFilter === cat.id;
              return h('button', {
                type: 'button',
                key: cat.id,
                onClick: function() { setSelCategoryFilter(isActive ? null : cat.id); announceToSR(isActive ? __alloT('sel.hub.ui.showing_all_categories', 'Showing all categories') : _selFill(__alloT('sel.hub.ui.filtered_to', 'Filtered to {name}'), { name: cat.label })); },
                'aria-label': _selFill(__alloT('sel.hub.ui.filter_chip_aria', 'Filter: {name} ({count} tools)'), { name: cat.label, count: (_selCategoryCounts[cat.id] || 0) }),
                'aria-pressed': isActive ? 'true' : 'false',
                style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + (isActive ? _t.accent : _t.border), background: isActive ? _t.accent : _t.bgCard, color: isActive ? _t.accentText : _t.textMuted, fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', flexShrink: 0 }
              },
                cat.icon + ' ' + cat.label,
                h('span', {
                  'aria-hidden': 'true',
                  style: { opacity: 0.75, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }
                }, ' · ' + String(_selCategoryCounts[cat.id] || 0))
              );
            })
          )),
          // SEL Pathways — curated learning sequences (collapsed by default)
          !activePathway && h('details', {
            style: { marginBottom: 16, borderRadius: 8, border: '1px solid ' + _t.border, overflow: 'hidden', background: _t.bgCard }
          },
            h('summary', {
              'data-sel-fold-summary': 'sub', style: _selFoldSummaryStyle(false, false)
            }, '\uD83D\uDEE4\uFE0F ' + __alloT('sel.hub.ui.pathways_heading', 'SEL Pathways — Curated Learning Sequences')),
            h('div', { style: { padding: '8px 12px', display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: 8 } },
              SEL_PATHWAYS.map(function(pwRaw) {
                var pw = _selLocFields('sel.hub.pathway.' + pwRaw.id, pwRaw, ['name', 'desc']);
                return h('button', {
                  type: 'button',
                  key: pw.id,
                  onClick: function() {
                    setActivePathway(pwRaw);
                    setActiveStationId(null);
                    setPathwayProgress({});
                    setPathwayCheck({});
                    setSelCategoryFilter(null);
                    setSelToolSearch('');
                    announceToSR(_selFill(__alloT('sel.hub.ui.started_pathway', 'Started pathway: {name}'), { name: pw.name }));
                    setTimeout(function() {
                      var guide = document.getElementById('sel-pathway-practice-guide');
                      if (guide) { guide.focus(); guide.scrollIntoView({ block: 'start' }); }
                    }, 50);
                    if (typeof addToast === 'function') addToast('\uD83D\uDEE4\uFE0F ' + _selFill(__alloT('sel.hub.ui.pathway_started', '{name} pathway started!'), { name: pw.name }), 'success');
                  },
                  'aria-label': pw.name + ': ' + pw.desc,
                  style: { textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgCard, cursor: 'pointer', transition: 'all 0.15s' }
                },
                  h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 } },
                    h('span', { style: { fontSize: 16 } }, pw.icon),
                    h('span', { style: { fontSize: 14, fontWeight: 700, color: _t.text } }, pw.name)
                  ),
                  h('div', { style: { fontSize: 13, color: _t.textMuted, lineHeight: 1.4 } }, pw.desc),
                  h('div', { style: { fontSize: 13, color: _t.accentSoftText, fontWeight: 600, marginTop: 4 } }, _selFill(__alloT('sel.hub.ui.n_activities', '{count} activities'), { count: pw.tools.length }))
                );
              })
            )
          ))),
          // ── Teacher tools (2026-11-23) ──
          // "Teacher launch" and "Custom SEL Stations" share ONE teacher-only fold that opens
          // itself while a station draft is open or recoverable. A student with saved stations
          // still gets the stations panel on its own (it is their station picker).
          (function (launch, scope30, stations) {
            if (!(selTeacherView && !activePathway && !activeStation)) return stations || null;
            return h('details', {
              'data-sel-teacher-tools': 'true',
              open: selTeacherToolsOpen || builderOpen || !!recoverableDraft,
              onToggle: function (e) { if (e.target !== e.currentTarget) return; setSelTeacherToolsOpen(!!e.currentTarget.open); },
              style: { marginBottom: 16, borderRadius: 8, border: '1px solid ' + _t.border, overflow: 'hidden', background: _t.bgCard }
            },
              h('summary', {
                'data-sel-fold-summary': 'top', style: _selFoldSummaryStyle(true, false)
              }, h('span', { 'aria-hidden': 'true', style: { marginRight: 6 } }, '🎓'), __alloT('simplified.teacher_actions', 'Teacher tools')),
              h('div', { style: { padding: '10px 12px 0', borderTop: '1px solid ' + _t.border } },
                launch, h(AdvisoryPanel, { theme: _t, openTool: openSelToolById }), stations)
            );
          })(
          selTeacherView && !activePathway && !activeStation && h('details', {
            'aria-label': __alloT('sel.hub.ui.launch_routines_aria', 'Teacher launch routines'),
            style: { marginBottom: 14, borderRadius: 8, border: '1px solid ' + _t.border, overflow: 'hidden', background: _t.bgCard }
          },
            h('summary', {
              'data-sel-fold-summary': 'sub', style: _selFoldSummaryStyle(false, false)
            }, __alloT('sel.hub.ui.launch_title', 'Teacher launch')),
            h('div', { style: { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid ' + _t.border } },
              h('div', {
                role: 'note',
                style: { padding: '8px 10px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgSoft, color: _t.textMuted, fontSize: 13, lineHeight: 1.45 }
              }, __alloT('sel.hub.ui.launch_note', 'Keep practice ungraded and sharing optional. Explain device storage, configured AI features, and sharing before starting. Use fictional examples; invite students to ask for help or pass.')),
              h('div', {
                role: 'list',
                'aria-label': __alloT('sel.hub.ui.launch_guardrails_aria', 'Teacher launch guardrails'),
                style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: 8 }
              },
                [
                  { label: __alloT('sel.hub.ui.launch_step_boundary', 'Set the boundary'), body: __alloT('sel.hub.ui.launch_step_boundary_body', 'Say what is private, what is optional, and how students can pass.') },
                  { label: __alloT('sel.hub.ui.launch_step_run', 'Run the routine'), body: __alloT('sel.hub.ui.launch_step_run_body', 'Use the tools as practice. Keep reflection formative and ungraded.') },
                  { label: __alloT('sel.hub.ui.launch_step_close', 'Close with choice'), body: __alloT('sel.hub.ui.launch_step_close_body', 'Students decide whether to save, export, or include a checkpoint later.') }
                ].map(function(step) {
                  return h('div', {
                    key: step.label,
                    role: 'listitem',
                    style: { border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgCard, padding: 9, minWidth: 0 }
                  },
                    h('div', { style: { color: _t.text, fontSize: 13, fontWeight: 900, marginBottom: 3 } }, step.label),
                    h('div', { style: { color: _t.textMuted, fontSize: 13, lineHeight: 1.4 } }, step.body)
                  );
                })
              ),
              h('div', {
                style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : (isMidWidth ? 'repeat(2, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))'), gap: 8 }
              },
                SEL_TEACHER_LAUNCH_PLANS.map(function(planRaw) {
                  var plan = _selLocFields('sel.hub.launch.' + planRaw.id, planRaw, ['name', 'time', 'format', 'focus', 'studentView', 'teacherMove', 'privacyBoundary', 'note']);
                  var labels = _teacherPlanToolLabels(plan);
                  var pendingLabels = _teacherPlanPendingLabels(plan);
                  var sensitiveLabels = _teacherPlanSensitiveLabels(plan);
                  var catalogTools = _teacherPlanCatalogTools(plan);
                  var disabled = catalogTools.length === 0 || pendingLabels.length > 0;
                  return h('div', {
                    key: plan.id,
                    style: { border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgRaised, padding: 10, display: 'flex', flexDirection: 'column', gap: 7, minWidth: 0 }
                  },
                    h('div', { style: { display: 'flex', alignItems: 'flex-start', gap: 8 } },
                      h('span', { 'aria-hidden': 'true', style: { fontSize: 18, flex: '0 0 auto' } }, plan.icon),
                      h('div', { style: { minWidth: 0 } },
                        h('div', { style: { fontSize: 14, fontWeight: 900, color: _t.text, lineHeight: 1.25 } }, plan.name),
                        h('div', { style: { fontSize: 13, color: _t.textMuted, lineHeight: 1.35, marginTop: 2 } }, plan.time + ' | ' + plan.format)
                      )
                    ),
                    h('div', { style: { fontSize: 13, color: _t.textMuted, lineHeight: 1.4 } }, plan.focus),
                    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 5, padding: '7px 8px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgSoft } },
                      [
                        { label: __alloT('sel.hub.ui.launch_student_sees', 'Student sees'), body: plan.studentView || __alloT('sel.hub.ui.launch_student_sees_default', 'Students complete a private SEL routine and choose what to share.') },
                        { label: __alloT('sel.hub.ui.launch_teacher_move', 'Teacher move'), body: plan.teacherMove || __alloT('sel.hub.ui.launch_teacher_move_default', 'Frame this as practice, not assessment.') },
                        { label: __alloT('sel.hub.ui.launch_sharing_boundary', 'Sharing boundary'), body: plan.privacyBoundary || __alloT('sel.hub.ui.launch_sharing_boundary_default', 'Sharing remains student-controlled.') }
                      ].map(function(row) {
                        return h('div', { key: row.label, style: { minWidth: 0 } },
                          h('span', { style: { display: 'block', color: _t.text, fontSize: 9.5, fontWeight: 900, textTransform: 'uppercase', marginBottom: 1 } }, row.label),
                          h('span', { style: { display: 'block', color: _t.textMuted, fontSize: 13, lineHeight: 1.35, overflowWrap: 'anywhere' } }, row.body)
                        );
                      })
                    ),
                    h('div', { style: { fontSize: 13, color: _t.textMuted, lineHeight: 1.35, minHeight: 28 } },
                      labels.length ? labels.join(', ') : __alloT('sel.hub.ui.launch_tools_loading', 'Tools loading...'),
                      pendingLabels.length ? h('span', { style: { display: 'block', marginTop: 2, color: _t.warningText, fontWeight: 800 } }, _selFill(__alloT('sel.hub.ui.launch_still_loading', 'Still loading: {tools}'), { tools: pendingLabels.join(', ') })) : null
                    ),
                    sensitiveLabels.length ? h('div', { style: { fontSize: 13, color: _t.warningText, fontWeight: 900, lineHeight: 1.35 } },
                      _selFill(__alloT('sel.hub.ui.launch_preview_sensitive', 'Preview sensitive tools first: {tools}'), { tools: sensitiveLabels.join(', ') })
                    ) : null,
                    h('button', {
                      type: 'button',
                      disabled: disabled || builderOpen || !!recoverableDraft,
                      onClick: function() { _applyTeacherLaunchPlan(plan); },
                      'aria-label': _selFill(__alloT('sel.hub.ui.launch_load_aria', 'Load teacher launch plan: {name}'), { name: plan.name }),
                      style: { marginTop: 'auto', minHeight: 44, borderRadius: 8, border: disabled ? '1px solid ' + _t.border : '1px solid ' + _t.successText, background: disabled ? _t.bgCard : _t.successText, color: disabled ? _t.textMuted : (isContrast ? '#000000' : '#ffffff'), cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 900, padding: '6px 10px' }
                    }, builderOpen || recoverableDraft ? __alloT('sel.hub.ui.launch_finish_draft', 'Finish or discard the current draft first') : pendingLabels.length ? __alloT('sel.hub.ui.launch_waiting', 'Waiting for tools') : disabled ? __alloT('sel.hub.ui.launch_loading', 'Loading') : __alloT('sel.hub.ui.launch_load', 'Load into Station Builder'))
                  );
                })
              )
            )
          ),
          // 30-Week Scripted Advisory Scope & Sequence + 12-Language Family Letters (teacher-only disclosure)
          selTeacherView && !activePathway && !activeStation && (function () {
            var scopeMod = (typeof window !== 'undefined' && window.AlloSelScopeSequence30Wk && typeof window.AlloSelScopeSequence30Wk.getLesson === 'function')
              ? window.AlloSelScopeSequence30Wk : null;
            var weeks = scopeMod ? scopeMod.listWeeks(selScopeBand) : [];
            var langs = scopeMod ? scopeMod.listLanguages() : [];
            var activeLesson = scopeMod ? scopeMod.getLesson(selScopeWeek, selScopeBand) : null;
            return h('section', {
              'data-sel-scope-30wk': 'true',
              'aria-label': '30-Week Advisory Scope and Sequence',
              style: { marginBottom: 14, borderRadius: 8, border: '1px solid ' + _t.border, overflow: 'hidden', background: _t.bgCard }
            },
              h('button', {
                type: 'button',
                'data-sel-scope-toggle': 'true',
                'aria-expanded': selScopeOpen ? 'true' : 'false',
                'aria-controls': 'sel-scope-30wk-body',
                onClick: function () {
                  var nextOpen = !selScopeOpen;
                  setSelScopeOpen(nextOpen);
                  if (nextOpen && !scopeMod) _ensureSelScopeScript();
                },
                style: {
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                  padding: '12px', minHeight: 44, background: 'transparent', border: 'none', cursor: 'pointer',
                  color: _t.text, fontSize: 14, fontWeight: 700, lineHeight: 1.4, textAlign: 'start'
                }
              },
                h('span', null, '30-Week Advisory Scope & Sequence + 12-Language Family Letters'),
                h('span', { 'aria-hidden': 'true', style: { fontSize: 12, color: _t.textMuted } }, selScopeOpen ? '▲ Hide' : '▼ Open')
              ),
              selScopeOpen && h('div', { id: 'sel-scope-30wk-body', style: { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid ' + _t.border } },
                h('div', {
                  role: 'note',
                  style: { padding: '8px 10px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgSoft, color: _t.textMuted, fontSize: 13, lineHeight: 1.45 }
                }, 'Non-scored, non-clinical Tier 1 weekly advisory scripts (K-5, 6-8, 9-12) across all five CASEL areas, paired with printable bilingual family connection letters in 12 languages.'),
                !scopeMod ? h('p', { style: { margin: 0, fontSize: 13, color: _t.textMuted } }, 'Loading 30-week curriculum library...') : h(React.Fragment, null,
                  h('div', { style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: 8 } },
                    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
                      h('label', { htmlFor: 'sel-hub-scope-band', style: { fontSize: 12, fontWeight: 700, color: _t.text } }, 'Grade band'),
                      h('select', {
                        id: 'sel-hub-scope-band',
                        value: selScopeBand,
                        onChange: function (e) { setSelScopeBand(e.target.value); },
                        style: { minHeight: 40, padding: '6px 8px', borderRadius: 6, border: '1px solid ' + _t.border, background: _t.bgInput, color: _t.text, fontSize: 13 }
                      },
                        h('option', { value: 'K-5' }, 'Grades K-5 (15 min)'),
                        h('option', { value: '6-8' }, 'Grades 6-8 (20 min)'),
                        h('option', { value: '9-12' }, 'Grades 9-12 (20 min)')
                      )
                    ),
                    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
                      h('label', { htmlFor: 'sel-hub-scope-week', style: { fontSize: 12, fontWeight: 700, color: _t.text } }, 'Advisory week'),
                      h('select', {
                        id: 'sel-hub-scope-week',
                        value: String(selScopeWeek),
                        onChange: function (e) { setSelScopeWeek(Number(e.target.value) || 1); },
                        style: { minHeight: 40, padding: '6px 8px', borderRadius: 6, border: '1px solid ' + _t.border, background: _t.bgInput, color: _t.text, fontSize: 13 }
                      },
                        weeks.map(function (w) {
                          return h('option', { key: w.week, value: String(w.week) }, 'W' + w.week + ' · ' + w.title + ' (' + w.competencyName + ')');
                        })
                      )
                    ),
                    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
                      h('label', { htmlFor: 'sel-hub-scope-lang', style: { fontSize: 12, fontWeight: 700, color: _t.text } }, 'Family letter language'),
                      h('select', {
                        id: 'sel-hub-scope-lang',
                        value: selScopeLang,
                        onChange: function (e) { setSelScopeLang(e.target.value); },
                        style: { minHeight: 40, padding: '6px 8px', borderRadius: 6, border: '1px solid ' + _t.border, background: _t.bgInput, color: _t.text, fontSize: 13 }
                      },
                        langs.map(function (l) {
                          return h('option', { key: l.code, value: l.code }, l.name + ' (' + l.nativeName + ')');
                        })
                      )
                    )
                  ),
                  activeLesson && h('div', {
                    'data-sel-scope-card': String(activeLesson.week),
                    style: { padding: '10px 12px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgSoft, display: 'flex', flexDirection: 'column', gap: 6 }
                  },
                    h('div', { style: { fontSize: 14, fontWeight: 800, color: _t.text } }, 'Week ' + activeLesson.week + ' (' + activeLesson.competencyName + '): ' + activeLesson.title),
                    h('div', { style: { fontSize: 13, color: _t.textMuted, lineHeight: 1.45 } }, 'Warm-Up: ' + activeLesson.warmUp),
                    h('div', { style: { fontSize: 13, color: _t.text, lineHeight: 1.45 } }, activeLesson.scriptedPrompt),
                    h('div', { style: { fontSize: 13, color: _t.textMuted, lineHeight: 1.45 } }, 'Practice: ' + activeLesson.practiceActivity),
                    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 } },
                      h('button', {
                        type: 'button',
                        onClick: function () { openSelToolById(activeLesson.linkedToolId, activeLesson.linkedToolName); },
                        style: { minHeight: 40, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + _t.accent, background: _t.accent, color: _t.accentText, fontSize: 13, fontWeight: 800, cursor: 'pointer' }
                      }, 'Open linked tool: ' + activeLesson.linkedToolName),
                      h('button', {
                        type: 'button',
                        onClick: function () {
                          var htmlStr = scopeMod.buildScriptedLessonGuideHtml(activeLesson.week, selScopeBand);
                          _downloadSelScopeHtml(htmlStr, 'sel-advisory-week-' + String(activeLesson.week).padStart(2, '0') + '-' + selScopeBand.toLowerCase() + '.html');
                        },
                        style: { minHeight: 40, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.btnBg, color: _t.btnText, fontSize: 13, fontWeight: 700, cursor: 'pointer' }
                      }, 'Download Teacher Script (.html)'),
                      h('button', {
                        type: 'button',
                        onClick: function () {
                          var htmlStr = scopeMod.buildFamilyLetterHtml(activeLesson.week, selScopeBand, selScopeLang);
                          _downloadSelScopeHtml(htmlStr, 'sel-family-letter-w' + String(activeLesson.week).padStart(2, '0') + '-' + selScopeLang + '.html');
                        },
                        style: { minHeight: 40, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.btnBg, color: _t.btnText, fontSize: 13, fontWeight: 700, cursor: 'pointer' }
                      }, 'Download Family Letter (' + selScopeLang.toUpperCase() + ')'),
                      h('button', {
                        type: 'button',
                        onClick: function () {
                          var htmlStr = scopeMod.buildFullYearScopeTableHtml(selScopeBand);
                          _downloadSelScopeHtml(htmlStr, 'sel-30-week-pacing-' + selScopeBand.toLowerCase() + '.html');
                        },
                        style: { minHeight: 40, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.btnBg, color: _t.btnText, fontSize: 13, fontWeight: 700, cursor: 'pointer' }
                      }, 'Download 30-Week Pacing Guide')
                    )
                  )
                )
              )
            );
          })(),
          // Custom SEL Stations — teacher-authored bundles (parallel to STEM Lab Stations)
          (selTeacherView || savedStations.length > 0) && !activeStation && !activePathway && h('details', {
            open: builderOpen || !!recoverableDraft || savedStations.length > 0 || stationsPanelOpen,
            onToggle: function (e) { if (e.target !== e.currentTarget) return; setStationsPanelOpen(!!e.currentTarget.open); },
            style: { marginBottom: 16, borderRadius: 8, border: '1px solid ' + _t.border, overflow: 'hidden', background: _t.bgCard }
          },
            h('summary', {
              'data-sel-fold-summary': 'sub', style: _selFoldSummaryStyle(false, false)
            }, '📌 ' + __alloT('sel.hub.ui.stations_summary', 'Custom SEL Stations — teacher-authored bundles')),
            h('div', { style: { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 10 } },
              // Saved stations list
              savedStations.length > 0 && h('div', { style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: 8 } },
                savedStations.map(function (st) {
                  return h('div', { key: st.id, style: { padding: '10px 12px', borderRadius: 10, border: '1px solid ' + _t.border, background: _t.bgCard, display: 'flex', flexDirection: 'column', gap: 4 } },
                    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 } },
                      h('div', { style: { fontSize: 12, fontWeight: 700, color: _t.text, minWidth: 0, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, '📌 ' + st.name),
                      selTeacherView && h('button', {
                        type: 'button',
                        onClick: function () {
                          if (!removedStations.length) stationRemovalOrder.current = savedStations.map(function (item) { return item.id; });
                          setRemovedStations(function (prev) { return prev.concat([{ station: st, index: stationRemovalOrder.current.indexOf(st.id), order: stationRemovalOrder.current.slice() }]); });
                          announceToSR(__alloT('sel.hub.ui.station_removed_sr', 'Station removed. Undo is available until this hub closes.'));
                          setTimeout(function () { var undo = document.getElementById('sel-undo-station-' + st.id); if (undo) undo.focus(); }, 0);
                          setSavedStations(function (prev) { return (Array.isArray(prev) ? prev : []).filter(function (s) { return s.id !== st.id; }); });
                          if (activeStationId === st.id) setActiveStationId(null);
                          if (typeof addToast === 'function') addToast(__alloT('sel.hub.ui.station_removed', 'Station removed'), 'info');
                        },
                        'aria-label': _selFill(__alloT('sel.hub.ui.station_delete_aria', 'Delete station {name}'), { name: st.name }),
                        style: { background: 'none', border: 'none', color: _t.dangerText, fontSize: 14, fontWeight: 700, cursor: 'pointer', padding: '8px 12px', minWidth: 44, minHeight: 44 }
                      }, '✕')
                    ),
                    h('div', { style: { fontSize: 13, color: _t.textMuted } }, _selFill(__alloT('sel.hub.ui.station_tools_count', '{count} tools'), { count: (st.tools || []).length }) + ((st.quests || []).length > 0 ? ' • ' + _selFill(__alloT('sel.hub.ui.station_quests_count', '{count} quests'), { count: st.quests.length }) : '')),
                    selTeacherView && st.teacherNote && h('div', { style: { fontSize: 13, color: _t.textMuted, lineHeight: 1.4, padding: '6px 8px', borderRadius: 8, background: _t.bgSoft, border: '1px solid ' + _t.border } }, st.teacherNote),
                    h('button', {
                      type: 'button',
                      onClick: function () {
                        setActiveStationId(st.id);
                        setActivePathway(null); setPathwayProgress({});
                        setSelToolSearch(''); setSelCategoryFilter(null);
                        announceToSR(_selFill(__alloT('sel.hub.ui.station_activated_sr', 'Activated SEL Station: {name}'), { name: st.name }));
                        if (typeof addToast === 'function') addToast('📌 ' + _selFill(__alloT('sel.hub.ui.station_started', '{name} started!'), { name: st.name }), 'success');
                      },
                      'aria-label': _selFill(__alloT('sel.hub.ui.station_activate_aria', 'Activate station {name}'), { name: st.name }),
                      'data-sel-station-activate': st.id,
                      style: { marginTop: 4, minHeight: 44, padding: '9px 12px', borderRadius: 8, border: 'none', background: _t.pinkAccent, color: _t.onPink, fontSize: 13, fontWeight: 700, cursor: 'pointer' }
                    }, __alloT('sel.hub.ui.station_start', 'Start station')),
                    selTeacherView && h('button', {
                      type: 'button', disabled: builderOpen || !!recoverableDraft,
                      onClick: function () { adaptStationCopy(st); },
                      'aria-label': _selFill(__alloT('sel.hub.ui.station_adapt_aria', 'Adapt a copy of station {name}'), { name: st.name }),
                      style: { minHeight: 44, padding: '9px 12px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgSoft, color: _t.text, fontSize: 13, fontWeight: 700, cursor: builderOpen ? 'not-allowed' : 'pointer' }
                    }, __alloT('sel.hub.ui.station_adapt', 'Adapt a copy'))
                  );
                })
              ),
              selTeacherView && !builderOpen && recoverableDraft && h('section', { 'aria-label': __alloT('sel.hub.ui.draft_aria', 'Recoverable station draft'), style: { padding: 12, border: '1px solid ' + _t.border, borderRadius: 8, color: _t.text, fontSize: 14 } },
                h('p', { style: { margin: '0 0 8px' } }, _selFill(__alloT('sel.hub.ui.draft_body', 'An unfinished station draft is saved on this device: {name}. Resume or discard it before starting another.'), { name: recoverableDraft.name || __alloT('sel.hub.ui.draft_untitled', 'Untitled station') })),
                h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
                  h('button', { type: 'button', onClick: restoreBuilderDraft, style: { minHeight: 44, padding: 10, background: _t.bgCard, color: _t.text, border: '1px solid ' + _t.border, borderRadius: 8 } }, __alloT('sel.hub.ui.draft_resume', 'Resume station draft')),
                  h('button', { type: 'button', onClick: discardBuilderDraft, style: { minHeight: 44, padding: 10, background: _t.bgCard, color: _t.text, border: '1px solid ' + _t.border, borderRadius: 8 } }, __alloT('sel.hub.ui.draft_discard', 'Discard station draft'))
                )
              ),
              // Open builder button
              selTeacherView && !builderOpen && !recoverableDraft && h('button', {
                type: 'button',
                onClick: function () { alloSaveFocus(); setBuilderOpen(true); announceToSR(__alloT('sel.hub.ui.builder_opened', 'Station builder opened')); alloFocusStationNameInput(); },
                'aria-label': __alloT('sel.hub.ui.build_station_aria', 'Build a new custom SEL Station'),
                style: { padding: '8px 14px', borderRadius: 10, border: '1px dashed ' + _t.pinkAccent, background: isContrast ? '#000000' : 'rgba(236, 72, 153, 0.05)', color: _t.accentSoftText, fontSize: 12, fontWeight: 700, cursor: 'pointer', alignSelf: 'flex-start' }
              }, __alloT('sel.hub.ui.build_station', '+ Build a Custom Station')),
              // Inline builder
              selTeacherView && builderOpen && (function () {
                var registeredTools = (window.SelHub && window.SelHub.getRegisteredTools) ? window.SelHub.getRegisteredTools() : [];
                var registeredById = {};
                registeredTools.forEach(function (tool) { if (tool && tool.id) registeredById[tool.id] = tool; });
                // Station Builder hardening: offer all openable carded tools (including
                // lazy-loaded tools whose modules are fetched on demand) so teachers can
                // build custom Stations on a fresh hub open without visiting every tool first.
                var _cardedIds = {};
                var registry = [];
                _allSelTools.forEach(function (t) {
                  if (!t || !t.id || t.category) return;
                  _cardedIds[t.id] = true;
                  if (!_selToolIsOpenable(t.id)) return;
                  var reg = registeredById[t.id];
                  registry.push(Object.assign({}, t, reg || {}, {
                    id: t.id,
                    name: (reg && reg.name) || t.name || t.label || t.id,
                    icon: (reg && reg.icon) || t.icon || '🔧'
                  }));
                });
                var selectedBuilderToolIds = Object.keys(builderTools).filter(function (k) { return builderTools[k]; });
                selectedBuilderToolIds.forEach(function(toolId) {
                  if (!_cardedIds[toolId]) return;
                  if (registry.some(function(tool) { return tool.id === toolId; })) return;
                  var catalogTool = _selToolById(toolId);
                  if (!catalogTool) return;
                  registry.push(Object.assign({}, catalogTool, {
                    name: catalogTool.name || catalogTool.label || catalogTool.id,
                    pendingRegistration: true
                  }));
                });
                var builderControlStyle = { minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgInput, color: _t.text, fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box', maxWidth: '100%' };
                var builderActionStyle = Object.assign({}, builderControlStyle, { cursor: 'pointer', fontWeight: 700 });
                function builderMoveStyle(disabled) {
                  return Object.assign({}, builderActionStyle, { opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer' });
                }
                var hasUnassignedTimedStep = builderQuests.some(function (q) { return q.type === 'timeSpent' && selectedBuilderToolIds.indexOf(q.toolId) < 0; });
                var builderEstimatedMinutes = selectedBuilderToolIds.length ? Math.max(5, (selectedBuilderToolIds.length * 4) + (builderQuests.length * 2)) : 0;
                var selectedBuilderToolLabels = selectedBuilderToolIds.map(function(toolId) {
                  var found = registry.filter(function(tool) { return tool.id === toolId; })[0] || _selToolById(toolId);
                  return found ? (found.name || found.label || found.id) : toolId;
                }).filter(Boolean);
                function builderNoteLine(prefix, fallback) {
                  var text = String(builderNote || '');
                  var safePrefix = String(prefix || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                  var match = text.match(new RegExp(safePrefix + ':\\s*([^\\n]+)', 'i'));
                  return match ? match[1] : fallback;
                }
                var QUEST_PRESETS = [
                  { name: 'Daily Check-In', icon: '🌅', desc: 'Notice, choose, and try', build: function () {
                    var picked = Object.keys(builderTools).filter(function (k) { return builderTools[k]; });
                    return [
                      { type: 'freeResponse', toolId: null, label: 'Notice what you need', params: { prompt: 'What would help right now? You can use a word, a color, a picture, or a fictional example.', selfCheck: true } },
                      { type: 'manualComplete', toolId: picked[0] || null, label: 'Try one comfortable step', params: {} },
                      { type: 'freeResponse', toolId: null, label: 'Choose what to keep or change', params: { prompt: 'What helped, stayed the same, or did not fit? Choose one support for your next activity.', selfCheck: true } }
                    ];
                  } },
                  { name: 'Reflection Deep Dive', icon: '🔍', desc: 'Practice, reflect, and transfer', build: function () {
                    var picked = Object.keys(builderTools).filter(function (k) { return builderTools[k]; });
                    return [
                      { type: 'manualComplete', toolId: picked[0] || null, label: 'Choose and try one small practice', params: {} },
                      { type: 'freeResponse', toolId: null, label: 'Notice what helped and what needs adapting', params: { prompt: 'What did you notice? What support or different approach could help? A particular feeling is not required.', selfCheck: true } },
                      { type: 'freeResponse', toolId: null, label: 'Plan one everyday use', params: { prompt: 'When ____, I can try ____. If I need support, I can ask ____. You may use a fictional situation.', selfCheck: true } }
                    ];
                  } },
                  { name: 'Repair Pack', icon: '🤝', desc: 'Rehearse a safe disagreement', build: function () {
                    var picked = Object.keys(builderTools).filter(function (k) { return builderTools[k]; });
                    return [
                      { type: 'manualComplete', toolId: picked[0] || null, label: 'Explore a fictional, low-stakes disagreement', params: {} },
                      { type: 'freeResponse', toolId: null, label: 'Rehearse a respectful response', params: { prompt: 'Name a need, consider the other perspective, and suggest one possible next step. Do not use repair practice for bullying, threats, or coercion; ask a trusted adult for support.', selfCheck: true } },
                      { type: 'freeResponse', toolId: null, label: 'Decide what support could help', params: { prompt: 'What would make the next step safer or fairer? Who could help? You do not have to contact or forgive anyone to finish a practice.', selfCheck: true } }
                    ];
                  } }
                ];
                return h('div', { role: 'region', 'aria-label': 'Station Builder', style: { padding: '12px 14px', borderRadius: 10, border: '1px solid ' + _t.pinkAccent, background: isContrast ? '#000000' : 'rgba(236, 72, 153, 0.04)', display: 'flex', flexDirection: 'column', gap: 10 } },
                  h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 } },
                    h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 800, color: _t.accentSoftText } }, '🧑‍🏫 Station Builder'),
                    h('button', {
                      type: 'button',
                      onClick: function () { discardBuilderDraft(); alloRestoreOrFocusSelHubStart(); },
                      'aria-label': 'Cancel station builder',
                      style: Object.assign({}, builderActionStyle, { color: _t.textMuted })
                    }, '✕ Cancel')
                  ),
                  h('div', {
                    role: 'note',
                    'aria-label': 'Student view preview for this station',
                    style: {
                      display: 'grid',
                      gridTemplateColumns: isCompact ? '1fr' : 'minmax(0, 1fr) minmax(160px, 0.45fr)',
                      gap: 8,
                      padding: '9px 10px',
                      borderRadius: 8,
                      border: '1px solid ' + _t.border,
                      background: _t.bgSoft,
                      color: _t.textMuted,
                      fontSize: 13,
                      lineHeight: 1.4
                    }
                  },
                    h('div', { style: { minWidth: 0 } },
                      h('div', { style: { color: _t.text, fontWeight: 900, marginBottom: 2 } }, 'Student view preview'),
                      h('div', { style: { overflowWrap: 'anywhere' } },
                        builderNoteLine('Student view', selectedBuilderToolLabels.length ? selectedBuilderToolLabels.slice(0, 5).join(', ') + (selectedBuilderToolLabels.length > 5 ? ' +' + (selectedBuilderToolLabels.length - 5) + ' more' : '') : 'No tools selected yet.'))
                    ),
                    h('div', { style: { minWidth: 0 } },
                      h('div', { style: { color: _t.text, fontWeight: 900, marginBottom: 2 } }, 'Sharing boundary'),
                      h('div', null, builderNoteLine('Sharing boundary', 'Student saves and share packets stay student-controlled.'))
                    )
                  ),
                  h('p', { style: { margin: 0, fontSize: 14, lineHeight: 1.5, color: isContrast || isDark ? _t.textMuted : '#475569' } }, 'Save creates a new station with its own practice record. Draft edits are saved on this device for recovery; Cancel discards the draft. Model one small step, offer response choices, and invite a next use.'),
                  // Name
                  h('label', { htmlFor: 'sel-station-name-input', style: { fontSize: 14, fontWeight: 700, color: _t.text } }, 'Station name'),
                  h('input', {
                    id: 'sel-station-name-input',
                    type: 'text', value: builderName,
                    onChange: function (ev) { setBuilderName(ev.target.value); },
                    placeholder: 'Station name (e.g. "Friday SEL Routine")',
                    'aria-label': 'Station name',
                    style: builderControlStyle
                  }),
                  // Teacher note
                  h('label', { htmlFor: 'sel-station-note-input', style: { fontSize: 14, fontWeight: 700, color: _t.text } }, 'Instructions learners will see (optional)'),
                  h('textarea', { id: 'sel-station-note-input',
                    value: builderNote,
                    onChange: function (ev) { setBuilderNote(ev.target.value); },
                    placeholder: 'Optional teacher note (instructions students see when they activate this station)',
                    rows: 4,
                    style: Object.assign({}, builderControlStyle, { resize: 'vertical' })
                  }),
                  h('div', {
                    role: 'status',
                    'aria-live': 'polite',
                    style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', padding: '7px 9px', borderRadius: 8, border: '1px solid ' + _t.border, background: _t.bgSoft, color: _t.textMuted, fontSize: 13, lineHeight: 1.35 }
                  },
                    h('span', null, selectedBuilderToolIds.length + (selectedBuilderToolIds.length === 1 ? ' tool' : ' tools') + ' selected'),
                    h('span', { 'aria-hidden': 'true' }, '|'),
                    h('span', null, builderQuests.length + (builderQuests.length === 1 ? ' quest' : ' quests')),
                    builderEstimatedMinutes > 0 && h('span', null, '| about ' + builderEstimatedMinutes + ' min')
                  ),
                  // Tool picker
                  h('div', null,
                    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 } },
                      h('div', { style: { fontSize: 13, fontWeight: 700, color: _t.text } }, 'Pick tools to include:'),
                      selectedBuilderToolIds.length > 0 && h('button', {
                        type: 'button',
                        onClick: function () { setBuilderTools({}); },
                        'aria-label': 'Clear selected station tools',
                        style: { minHeight: 44, border: 'none', background: 'none', color: isContrast || isDark ? _t.textMuted : '#475569', cursor: 'pointer', fontSize: 13, fontWeight: 800, textDecoration: 'underline' }
                      }, 'Clear')
                    ),
                    registry.length === 0
                      ? h('div', { style: { fontSize: 13, color: _t.textMuted, fontStyle: 'italic' } }, 'No SEL tools registered yet. Open the hub once so plugins load, then return here.')
                        : h('div', { style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: 4, maxHeight: 180, overflowY: 'auto', padding: 4, border: '1px solid ' + _t.border, borderRadius: 8, background: _t.bgCard } },
                          registry.map(function (tool) {
                            var checked = !!builderTools[tool.id];
                            var pending = !!tool.pendingRegistration;
                            return h('label', { key: tool.id, style: { display: 'flex', alignItems: 'center', gap: 6, minHeight: 44, padding: '4px 6px', borderRadius: 6, cursor: 'pointer', background: checked ? (isContrast ? '#000000' : (isDark ? '#3b1026' : '#fce7f3')) : 'transparent', border: checked ? '1px solid ' + _t.pinkAccent : '1px solid transparent', fontSize: 13, color: _t.text } },
                              h('input', {
                                type: 'checkbox', checked: checked,
                                onChange: function () {
                                  setBuilderTools(function (prev) { var n = Object.assign({}, prev); n[tool.id] = !checked; return n; });
                                },
                                'aria-label': 'Include ' + (tool.name || tool.label || tool.id) + ' in this station' + (pending ? '. Tool is still loading.' : '')
                              }),
                              h('span', { 'aria-hidden': 'true' }, tool.icon || '🔧'),
                              h('span', { style: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, tool.name || tool.label || tool.id),
                              pending && h('span', { style: { marginLeft: 'auto', flex: '0 0 auto', fontSize: 13, fontWeight: 800, color: _t.warningText } }, 'loading')
                            );
                          })
                        )
                  ),
                  selectedBuilderToolIds.length > 0 && h('section', { 'aria-label': 'Station activity order' },
                    h('h3', { style: { fontSize: 14, margin: '0 0 6px', color: _t.text } }, 'Activity order'),
                    h('ol', { style: { margin: 0, paddingLeft: 24, color: _t.text } }, selectedBuilderToolIds.map(function (id, index) {
                      var name = selectedBuilderToolLabels[index] || id;
                      return h('li', { key: id, 'data-builder-tool-id': id, style: { padding: '5px 0', fontSize: 14 } },
                        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' } },
                          h('span', { style: { flex: '1 1 150px', overflowWrap: 'anywhere' } }, name),
                          h('button', { type: 'button', disabled: index === 0, onClick: function () { moveBuilderTool(id, -1); }, 'aria-label': 'Move activity ' + name + ' earlier', style: builderMoveStyle(index === 0) }, '↑ Earlier'),
                          h('button', { type: 'button', disabled: index === selectedBuilderToolIds.length - 1, onClick: function () { moveBuilderTool(id, 1); }, 'aria-label': 'Move activity ' + name + ' later', style: builderMoveStyle(index === selectedBuilderToolIds.length - 1) }, '↓ Later')
                        )
                      );
                    }))
                  ),
                  // Quest presets + manual quest add
                  h('div', null,
                    h('div', { style: { fontSize: 13, fontWeight: 700, color: _t.text, marginBottom: 4 } }, 'Practice steps (optional):'),
                    builderQuests.length === 0 && h('div', { style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: 6, marginBottom: 6 } },
                      QUEST_PRESETS.map(function (preset) {
                        return h('button', {
                          type: 'button',
                          key: preset.name,
                          onClick: function () {
                            var picked = Object.keys(builderTools).filter(function (k) { return builderTools[k]; });
                            if (picked.length === 0) {
                              if (typeof addToast === 'function') addToast('Pick tools first, then add quests', 'info');
                              return;
                            }
                            setBuilderQuests(prepareBuilderSteps(preset.build()));
                            if (typeof addToast === 'function') addToast('Applied "' + preset.name + '" quest preset!', 'success');
                          },
                          'aria-label': 'Apply preset: ' + preset.name + '. ' + preset.desc,
                          style: { background: _t.bgCard, border: '1px solid ' + _t.border, borderRadius: 8, padding: '6px 4px', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: _t.text, textAlign: 'center' }
                        },
                          h('div', { style: { fontSize: 16 } }, preset.icon),
                          h('div', { style: { fontWeight: 700 } }, preset.name),
                          h('div', { style: { fontSize: 13, color: _t.textMuted, marginTop: 2 } }, preset.desc)
                        );
                      })
                    ),
                    builderQuests.length > 0 && h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
                      builderQuests.map(function (q, qi) {
                        var isReflection = q.type === 'freeResponse';
                        var legacyCriteria = q.type === 'xpThreshold' || q.type === 'timeSpent' || (isReflection && !(q.params || {}).selfCheck);
                        var inputId = 'sel-builder-step-' + q.qid;
                        return h('details', { key: q.qid, 'data-builder-step-id': q.qid, style: { padding: '8px 10px', borderRadius: 8, background: _t.bgCard, border: '1px solid ' + _t.border, color: _t.text } },
                          h('summary', { style: { minHeight: 44, padding: '10px 0', fontSize: 14, fontWeight: 700, cursor: 'pointer', overflowWrap: 'anywhere' } }, (qi + 1) + '. ' + (q.label || 'Untitled practice step')),
                          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
                            h('label', { htmlFor: inputId, style: { fontSize: 14, fontWeight: 700 } }, 'Step title'),
                            h('input', { id: inputId, value: q.label || '', onChange: function (ev) { updateBuilderStep(q.qid, { label: ev.target.value }); }, style: builderControlStyle }),
                            isReflection && h('label', { htmlFor: inputId + '-prompt', style: { fontSize: 14, fontWeight: 700 } }, 'Reflection prompt'),
                            isReflection && h('textarea', { id: inputId + '-prompt', rows: 3, value: (q.params || {}).prompt || '', onChange: function (ev) { updateBuilderStep(q.qid, { params: Object.assign({}, q.params || {}, { prompt: ev.target.value }) }); }, style: Object.assign({}, builderControlStyle, { resize: 'vertical' }) }),
                            h('label', { htmlFor: inputId + '-tool', style: { fontSize: 14, fontWeight: 700 } }, 'Related activity'),
                            h('select', { id: inputId + '-tool', value: selectedBuilderToolIds.indexOf(q.toolId) >= 0 ? q.toolId : '', onChange: function (ev) { updateBuilderStep(q.qid, { toolId: ev.target.value || null }); }, style: builderControlStyle },
                              h('option', { value: '' }, q.type === 'timeSpent' ? 'Choose an activity for this timed step' : 'Whole station'),
                              selectedBuilderToolIds.map(function (id, index) { return h('option', { key: id, value: id }, selectedBuilderToolLabels[index] || id); })
                            ),
                            h('p', { style: { fontSize: 13, lineHeight: 1.5, margin: 0, color: _t.textMuted } }, legacyCriteria ? 'This saved step uses an activity target: ' + (q.type === 'xpThreshold' ? ((q.params || {}).threshold || 30) + ' XP overall (including earlier activity).' : q.type === 'timeSpent' ? ((q.params || {}).minutes || 5) + ' minutes.' : ((q.params || {}).minLength || 30) + ' characters.') + ' You can switch this copy to a learner self-check.' : 'Learners can mark this step complete or pass. Reflection notes are optional; thinking, drawing, speaking, signing, or AAC are welcome.'),
                            legacyCriteria && h('button', { type: 'button', onClick: function () { updateBuilderStep(q.qid, { type: isReflection ? 'freeResponse' : 'manualComplete', params: isReflection ? { prompt: (q.params || {}).prompt || '', selfCheck: true } : {} }); }, style: builderActionStyle }, 'Use learner self-check'),
                            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                              h('button', { type: 'button', disabled: qi === 0, onClick: function () { moveBuilderStep(q.qid, -1); }, 'aria-label': 'Move step ' + (qi + 1) + ' earlier', style: builderMoveStyle(qi === 0) }, '↑ Earlier'),
                              h('button', { type: 'button', disabled: qi === builderQuests.length - 1, onClick: function () { moveBuilderStep(q.qid, 1); }, 'aria-label': 'Move step ' + (qi + 1) + ' later', style: builderMoveStyle(qi === builderQuests.length - 1) }, '↓ Later'),
                              h('button', {
                                type: 'button',
                                onClick: function () {
                                  removeBuilderSteps([q.qid]);
                                  setTimeout(function () { var add = document.getElementById('sel-add-practice-step'); if (add) add.focus(); }, 0);
                                  announceToSR('Practice step removed from this draft.');
                                },
                                'aria-label': 'Remove quest "' + q.label + '"', style: builderActionStyle
                              }, 'Remove step')
                            )
                          )
                        );
                      }),
                      h('button', {
                        type: 'button',
                        onClick: function () { removeBuilderSteps(builderQuests.map(function (q) { return q.qid; })); },
                        'aria-label': 'Clear all quests',
                        style: { minHeight: 44, fontSize: 13, color: _t.textMuted, background: 'none', border: 'none', cursor: 'pointer', alignSelf: 'flex-start', textDecoration: 'underline' }
                      }, 'Clear all quests')
                    )
                  ),
                  h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
                    ['manualComplete', 'freeResponse'].map(function (type) {
                      return h('button', {
                        key: type, id: type === 'manualComplete' ? 'sel-add-practice-step' : 'sel-add-reflection-step', type: 'button', style: builderActionStyle,
                        onClick: function () {
                          var step = prepareBuilderSteps([{ type: type, toolId: null, label: type === 'freeResponse' ? 'Reflect and choose a next use' : 'Try one small practice', params: type === 'freeResponse' ? { selfCheck: true, prompt: 'What helped or needs changing? When could you try it again? You may use a fictional example.' } : {} }])[0];
                          setBuilderQuests(function (prev) { return prev.concat([step]); });
                          setTimeout(function () { var input = document.getElementById('sel-builder-step-' + step.qid); if (input) { input.closest('details').open = true; input.focus(); } }, 0);
                          announceToSR('New step added. Edit its title and guidance.');
                        }
                      }, type === 'freeResponse' ? '+ Add reflection step' : '+ Add practice step');
                    })
                  ),
                  hasUnassignedTimedStep && h('p', { role: 'status', style: { margin: 0, fontSize: 14, color: _t.text } }, 'Before saving, choose a related activity for every timed step, or switch it to a learner self-check.'),
                  builderUndo.length > 0 && h('button', { type: 'button', onClick: undoBuilderRemoval, style: builderActionStyle }, 'Undo removed steps'),
                  // Save button
                  h('button', {
                    type: 'button',
                    disabled: selectedBuilderToolIds.length === 0 || hasUnassignedTimedStep,
                    onClick: _saveBuilderAsStation,
                    'aria-label': 'Save this station',
                    style: { minHeight: 44, padding: '8px 14px', borderRadius: 8, border: 'none', background: selectedBuilderToolIds.length === 0 || hasUnassignedTimedStep ? _t.btnBg : _t.pinkAccent, color: selectedBuilderToolIds.length === 0 || hasUnassignedTimedStep ? _t.textMuted : _t.onPink, fontSize: 14, fontWeight: 700, cursor: selectedBuilderToolIds.length === 0 || hasUnassignedTimedStep ? 'not-allowed' : 'pointer', alignSelf: 'flex-start' }
                  }, '💾 Save new station')
                );
              })()
            )
          )),
          // Grid
          h('div', {
            id: 'sel-tool-grid',
            // -1 so it is not itself a tab stop, but CAN receive focus when the
            // skip control sends it here.
            tabIndex: -1,
            style: { display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: isCompact ? 10 : 16 }
          },
            _filteredTools.map(function(tool) {
              // Category header
              if (tool.category) {
                return h('div', {
                  key: tool.id,
                  style: { gridColumn: '1 / -1', marginTop: 12, marginBottom: 4 }
                },
                  h('h3', { style: { margin: 0, fontSize: 13, fontWeight: 700, color: _t.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: 6 } },
                    h('span', null, tool.icon), ' ', tool.label
                  )
                );
              }

              // Tool card
              // Openable, not loaded: with on-demand loading a card whose module
              // has not been fetched is still perfectly clickable, and greying
              // every card on a fresh hub open would make the whole grid look
              // broken.
              var isRegistered = _selToolIsOpenable(tool.id);
              var colorMap = {
                emerald: '#10b981', blue: '#3b82f6', amber: '#f59e0b', teal: '#14b8a6',
                purple: '#8b5cf6', indigo: '#6366f1', rose: '#f43f5e', cyan: '#06b6d4',
                orange: '#f97316', sky: '#0ea5e9', lime: '#84cc16', violet: '#7c3aed',
                pink: '#ec4899', red: '#ef4444'
              };
              var cardColor = colorMap[tool.color] || '#3b82f6';
              var shortDesc = _selShortDesc(tool);
              var teacherCue = _teacherToolCue(tool.id);
              var guidance = _selGuidanceFor(tool.id);
              // Student cards show icon, name, description, grades and session time; guidance,
              // evidence labels, format and "Preview first" are teacher view only, except
              // guidance that tells a student to involve an adult.
              var _cardShowGuidance = !!guidance.mode && (selTeacherView || !!_SEL_STUDENT_SAFETY_GUIDANCE[tool.id]);

              return h('button', {
                type: 'button',
                key: tool.id,
                'data-sel-tool-card-id': tool.id,
                onClick: function() {
                  openSelToolById(tool.id, tool.label);
                },
                // ── Name short, detail on request ──
                // This used to pack the description, the guidance mode and note,
                // the boundary and the teacher cue into the accessible NAME.
                // Measured across the grid that came to 17,132 characters, a
                // median of 145 and a worst case of 3,491 for a single card, so a
                // screen-reader user could not skim the catalog at all: every
                // arrow-key press read a paragraph. The name is now the tool and
                // its grade band; the rest moves to a description, which assistive
                // tech announces after the name and lets the user skip. The
                // "use with care" flag stays in the NAME because it changes
                // whether you should open the tool at all.
                'aria-label': tool.label
                  + (tool.recommendedRange ? ', ' + _selFill(__alloT('sel.hub.ui.grades_range', 'grades {range}'), { range: tool.recommendedRange }) : '')
                  + (guidance.boundary ? '. ' + __alloT('sel.hub.ui.use_with_care', 'Use with care') : ''),
                'aria-describedby': _selCardDescId(tool.id),
                title: tool.desc || tool.label,
                style: {
                  display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6,
                  padding: isCompact ? 14 : 16, borderRadius: 8, border: '1px solid ' + _t.border,
                  background: _t.bgCard,
                  // Always pointer / full opacity: the card OPENS either way.
                  // Dimming it told sighted users "unavailable" about a tool
                  // that works, while screen-reader users got no such signal.
                  cursor: 'pointer',
                  opacity: 1,
                  textAlign: 'start', transition: 'transform 0.15s, box-shadow 0.15s',
                  position: 'relative'
                },
                onMouseEnter: function(e) { { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 20px ' + cardColor + '33'; } },
                onMouseLeave: function(e) { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; },
                onTouchStart: function(e) { { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 20px ' + cardColor + '33'; } },
                onTouchEnd: function(e) { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }
              },
                h('span', {
                  id: _selCardDescId(tool.id),
                  style: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0, padding: 0, margin: '-1px' }
                }, [
                  shortDesc,
                  _cardShowGuidance ? _selFill(__alloT('sel.hub.ui.best_for', 'Best for: {mode}.'), { mode: guidance.mode }) + ' ' + (guidance.note || '') : '',
                  guidance.boundary ? __alloT('sel.hub.ui.use_with_care_label', 'Use with care:') + ' ' + guidance.boundary : '',
                  teacherCue ? (selTeacherView ? _selFill(__alloT('sel.hub.ui.teacher_cue', 'Teacher cue: {time}, {format}. {cue}'), { time: teacherCue.time, format: teacherCue.format, cue: teacherCue.cue }) : teacherCue.time) : ''
                ].filter(Boolean).join(' ')),
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, width: '100%' } },
                  h('span', { 'aria-hidden': 'true', style: { fontSize: 24 } }, tool.icon),
                  h('span', { style: { fontSize: 14, fontWeight: 700, color: _t.text, flex: 1 } }, tool.label),
                  // Usage indicator: dot count / star for tools already visited.
                  // Hidden from SR (already in aria-label of the card if needed).
                  // Not gated on isRegistered: this is the student's own visit
                  // history from selToolUsage, which persists whether or not the
                  // module happens to be loaded right now.
                  (function () {
                    var u = selToolUsage[tool.id];
                    if (!u || !u.count) {
                      return null;
                    }
                    if (u.count >= 5) {
                      return h('span', { 'aria-hidden': 'true', title: _selFill(__alloT('sel.hub.ui.visits_many', '{count} visits'), { count: u.count }), style: { fontSize: 12, fontWeight: 700, padding: '2px 6px', borderRadius: 8, background: _t.bgSoft, color: _t.accentSoftText } }, '★');
                    }
                    return h('span', { 'aria-hidden': 'true', title: _selFill(u.count === 1 ? __alloT('sel.hub.ui.visits_one', '{count} visit') : __alloT('sel.hub.ui.visits_many', '{count} visits'), { count: u.count }), style: { fontSize: 12, color: _t.accentSoftText, letterSpacing: '1px' } }, '•'.repeat(Math.min(u.count, 4)));
                  })()
                ),
                h('p', { style: { margin: 0, fontSize: 14, color: _t.textMuted, lineHeight: 1.55 } }, shortDesc),
                _cardShowGuidance && h('div', { 'data-sel-card-guidance': tool.id, style: { display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2 } },
                  h('span', { style: { alignSelf: 'flex-start', fontSize: 12, fontWeight: 900, padding: '2px 6px', borderRadius: 4, background: _t.bgSoft, color: _t.accentSoftText, textTransform: 'uppercase', letterSpacing: 0.3 } }, guidance.mode),
                  h('span', { style: { fontSize: 12, color: _t.textMuted, lineHeight: 1.35 } }, guidance.note)
                ),
                selTeacherView && teacherCue && h('div', { 'data-sel-card-cue': tool.id, style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 5, marginTop: 2 } },
                  h('span', { style: { fontSize: 12, color: _t.textMuted, fontWeight: 800 } }, teacherCue.time + ' | ' + teacherCue.format),
                  teacherCue.sensitive && h('span', {
                    style: { fontSize: 12, fontWeight: 900, color: isContrast ? '#ffff00' : '#991b1b', background: isContrast ? '#000000' : '#fef2f2', border: '1px solid ' + (isContrast ? '#ffff00' : '#fecaca'), borderRadius: 4, padding: '1px 5px', textTransform: 'uppercase' }
                  }, __alloT('sel.hub.ui.preview_first', 'Preview first'))
                ),
                // Evidence-tradition pill (sourced from sel_standards_alignment.js)
                selTeacherView && (function() {
                  if (!window.SelHubStandards || !window.SelHubStandards.alignments) return null;
                  var align = window.SelHubStandards.alignments[tool.id];
                  if (!align) return null;
                  var tag = null;
                  if (align.other && align.other.length > 0) {
                    tag = align.other[0].framework;
                  } else if (align.casel && align.casel.length > 0) {
                    tag = 'CASEL';
                  }
                  if (!tag) return null;
                  if (tag !== 'CASEL') tag = __alloT('sel.hub.framework.' + _selKeySlug(tag), tag);
                  return h('span', {
                    'aria-label': _selFill(__alloT('sel.hub.ui.evidence_tradition', 'Evidence tradition: {tag}'), { tag: tag }),
                    style: { display: 'inline-block', fontSize: 12, fontWeight: 800, padding: '2px 6px', borderRadius: 4, background: _t.bgSoft, color: _t.accentSoftText, letterSpacing: 0.3, textTransform: 'uppercase', marginTop: 4, alignSelf: 'flex-start' }
                  }, tag);
                })(),
                // Evidence-base badge (honesty signal; see _evidenceBase above)
                selTeacherView && (function() {
                  var ev = _evidenceBase[tool.id];
                  if (!ev) return null;
                  var tierMeta = _evidenceTiers[ev.tier];
                  if (!tierMeta) return null;
                  var srText = _selFill(__alloT('sel.hub.ui.approach_context', 'Approach context: {label}. {title}. This badge does not establish effectiveness for this app or for a particular learner.'), { label: tierMeta.label, title: tierMeta.title });
                  return h('span', {
                    'aria-label': srText,
                    title: srText,
                    style: { display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 800, padding: '2px 6px', borderRadius: 4, background: isContrast ? '#000000' : tierMeta.bg, color: isContrast ? '#ffff00' : tierMeta.color, border: isContrast ? '1px solid #ffff00' : 'none', letterSpacing: 0.3, textTransform: 'uppercase', marginTop: 4, alignSelf: 'flex-start' }
                  },
                    h('span', { 'aria-hidden': 'true', style: { width: 6, height: 6, borderRadius: '50%', background: tierMeta.color, display: 'inline-block', flexShrink: 0 } }),
                    tierMeta.label
                  );
                })(),
                activePathway && h('span', { style: { fontSize: 12, color: _t.textMuted, fontWeight: 700 } }, _selFill(pathwayProgress[tool.id] ? __alloT('sel.hub.ui.step_opened', 'Step {n} · Opened') : __alloT('sel.hub.ui.step_not_opened', 'Step {n} · Not opened'), { n: activePathway.tools.indexOf(tool.id) + 1 })),
                selTeacherView && tool.recommendedRange && h('span', {
                  style: { fontSize: 12, color: _t.accentSoftText, fontWeight: 600, marginTop: 4 }
                }, _selFill(__alloT('sel.hub.ui.suggested_grades', 'Suggested grades {range}'), { range: tool.recommendedRange })),
                // Student footer: grades and session time on one line, pinned to the card bottom
                // so cards in a row line up.
                !selTeacherView && (tool.recommendedRange || teacherCue) && h('div', {
                  'data-sel-card-meta': tool.id,
                  style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2px 10px', marginTop: 'auto', paddingTop: 4 }
                },
                  tool.recommendedRange && h('span', { style: { fontSize: 12, color: _t.accentSoftText, fontWeight: 600 } }, _selFill(__alloT('sel.hub.ui.suggested_grades', 'Suggested grades {range}'), { range: tool.recommendedRange })),
                  teacherCue && h('span', { 'data-sel-card-time': tool.id, style: { fontSize: 12, color: _t.textMuted, fontWeight: 800 } }, teacherCue.time)
                ),
                // Start-edge accent bar (flips automatically in RTL)
                h('div', { style: { position: 'absolute', insetInlineStart: 0, top: 8, bottom: 8, width: 3, borderRadius: 3, background: cardColor } })
              );
            })
          ),
          // \u2500\u2500 Empty state \u2500\u2500
          // Was gated on `_searchLower`, so an empty grid reached any other way
          // (a category chip, a pathway, a station, or any combination) rendered
          // nothing at all: no message, no explanation, no way back. It now
          // triggers on the count, names every filter that is actually applied,
          // and offers the one action that always works.
          _selVisibleCount === 0 && h('div', { style: { textAlign: 'center', padding: '48px 16px', color: _t.textMuted } },
            h('div', { 'aria-hidden': 'true', style: { fontSize: 32, marginBottom: 8 } }, '\uD83D\uDD0D'),
            h('p', { style: { fontSize: 14, fontWeight: 700, color: _t.text, margin: '0 0 6px' } },
              _selActiveFilters.length ? _selFill(__alloT('sel.hub.ui.no_tools_match', 'No tools match {filters}'), { filters: _selActiveFilters.join(' + ') }) : __alloT('sel.hub.ui.no_tools_current_view', 'No tools match the current view')),
            h('p', { style: { fontSize: 12, margin: '0 0 14px' } },
              __alloT('sel.hub.ui.empty_try', 'Try calm, feelings, stress, friend, write, decision, or sleep.')),
            h('button', {
              type: 'button',
              onClick: function() {
                setSelToolSearch('');
                setSelCategoryFilter(null);
                if (activePathway) { setActivePathway(null); setPathwayProgress({}); }
                if (activeStation) setActiveStationId(null);
                announceToSR(_selFill(__alloT('sel.hub.ui.filters_cleared', 'Filters cleared. Showing all {total} tools.'), { total: _selTotalCount }));
              },
              style: {
                padding: '8px 16px', borderRadius: 8, cursor: 'pointer',
                border: '1px solid ' + _t.accent, background: _t.accent, color: _t.accentText,
                fontSize: 13, fontWeight: 800
              }
            }, _selFill(__alloT('sel.hub.ui.show_all_tools', 'Show all {total} tools'), { total: _selTotalCount }))
          )
        );
      }

      // ══════════════════════════════════════════════════════════════
      // ── Plugin Fallback Renderer ──
      // Bridges hub state into the plugin's ctx object, then calls
      // window.SelHub.renderTool(toolId, ctx).
      // ══════════════════════════════════════════════════════════════
      var toolContent = null;
      if (selHubTool && !_selToolNeedsMissingAi(selHubTool) && window.SelHub && window.SelHub.isRegistered(selHubTool)) {
        var _ctx = {
          React: React,

          // ── State management ──
          toolData: selToolData,
          setToolData: setSelToolData,
          update: function(toolId, key, val) {
            if (!_selIsSafeKey(toolId) || !_selIsSafeKey(key)) return;
            setSelToolData(function(prev) {
              var toolState = Object.assign({}, (prev && _selHasOwn.call(prev, toolId) && prev[toolId]) || {});
              toolState[key] = val;
              var patch = {}; patch[toolId] = toolState;
              return Object.assign({}, prev, patch);
            });
          },
          updateMulti: function(toolId, obj) {
            if (!_selIsSafeKey(toolId)) return;
            setSelToolData(function(prev) {
              var toolState = Object.assign({}, (prev && _selHasOwn.call(prev, toolId) && prev[toolId]) || {});
              if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
                Object.keys(obj).forEach(function (k) { if (_selIsSafeKey(k)) toolState[k] = obj[k]; });
              }
              var patch = {}; patch[toolId] = toolState;
              return Object.assign({}, prev, patch);
            });
          },

          // ── Navigation ──
          setSelHubTool: setSelHubTool,
          // Name and open ANOTHER tool the way its card does: the catalog exists before any tool
          // module does, and openSelToolById requests an unloaded tool's module before opening it.
          toolLabel: function (toolId) { var t = _selToolById(toolId); return t ? t.label : ''; },
          openTool: function (toolId, label) { openSelToolById(toolId, label); },
          setSelHubTab: setSelHubTab,
          selHubTab: selHubTab,
          selHubTool: selHubTool,

          // ── Utilities ──
          addToast: addToast,
          awardXP: awardSelXP,
          getXP: getSelXP,
          announceToSR: announceToSR,
          celebrate: selCelebrate,
          beep: selBeep,
          t: t,

          // ── Theme (host light / dark / high-contrast + reduced motion) ──
          // The hub already detects these; this exposes them to tools so they
          // no longer have to hardcode a single palette. theme.palette mirrors
          // the hub's _t tokens (bg, bgCard, bgInput, text, textMuted, border,
          // headerBg, headerText, btnBg, btnText, accent). isContrast is the
          // WCAG high-contrast case; reduceMotion gates animation. Tools opt in
          // by reading ctx.theme; absent that, they keep their current look.
          theme: {
            isDark: isDark,
            isContrast: isContrast,
            reduceMotion: _reduceMotion,
            palette: _t
          },

          // ── AI integration ──
          // Null any fn the host says is unusable (blocked fns are truthy), like the STEM ctx.
          callGemini: _selAiOn ? callGemini : null,
          // Tools hide AI controls on this, never on typeof callGemini (a blocked fn is truthy).
          aiAvailable: _selAiOn,
          callTTS: typeof callTTS === 'function' ? function selSpeakTTS(text, voice, speed) {
            if (_selIsGlobalMuted()) return Promise.resolve(null);
            if (callTTS._alloQrBlocked === true) { _selStudentDeviceVoice(text, speed); return Promise.resolve(null); }
            return callTTS(text, voice, speed).then(function(url) {
              if (_selIsGlobalMuted()) return null;
              if (typeof url !== 'string' || !/^(?:blob:|data:audio\/|https?:)/i.test(url)) url = null;
              if (url) { var a = new Audio(url); a.play().catch(function() {}); }
              else _selStudentDeviceVoice(text, speed);
              return url;
            }).catch(function(e) { console.warn('[SEL TTS]', e && e.message); _selStudentDeviceVoice(text, speed); return null; });
          } : null,
          callImagen: _selAiUsable('images', callImagen) ? callImagen : null,
          callGeminiVision: _selAiUsable('vision', callGeminiVision) ? callGeminiVision : null,
          onSafetyFlag: onSafetyFlag,
          studentCodename: studentCodename,
          selectedVoice: selectedVoice,
          activeSessionCode: activeSessionCode,

          // ── Icons ──
          icons: {
            ArrowLeft: ArrowLeft,
            X: X,
            Sparkles: Sparkles,
            Heart: Heart,
            GripVertical: GripVertical
          },

          // ── Teacher content from the active station (station.toolConfig) ──
          // Tools read ctx.toolConfig[toolId]; setToolConfig is null unless this is the
          // teacher view of an active station that includes the open tool.
          toolConfig: _selStationToolConfigMap(activeStation),
          toolConfigStation: activeStation ? { id: activeStation.id, name: activeStation.name || '', includesTool: (activeStation.tools || []).indexOf(selHubTool) >= 0 } : null,
          isTeacherView: selTeacherView,
          setToolConfig: (selTeacherView && activeStation && (activeStation.tools || []).indexOf(selHubTool) >= 0) ? (function (stationId) {
            return function (toolId, cfg) { return _selSetStationToolConfig(stationId, toolId, cfg); };
          })(activeStation.id) : null,

          // ── Grade / complexity ──
          gradeLevel: toolGradeLevel,
          gradeBand: gradeBand(toolGradeLevel), // 'elementary', 'middle', or 'high'
          outputLanguage: (props && props.leveledTextLanguage) || (typeof window !== 'undefined' && (window.__alloOutputLanguage || window.__alloAppLanguage)) || 'English',

          // ── Snapshots ──
          toolSnapshots: selSnapshots,
          setToolSnapshots: setSelSnapshots,
          saveSnapshot: _saveSelCheckpoint,
          saveCheckpoint: _saveSelCheckpoint,
          getSavePolicy: _selCheckpointSavePolicy,
          savePolicy: _selCheckpointSavePolicy(selHubTool),
          // Reactive viewport flag (720px) so shells and tools can make
          // responsive choices without reading window.innerWidth at render.
          isCompact: isCompact,

          // ── Accessibility helpers ──
          srOnly: function(text) { return h('span', { className: 'sr-only' }, text); },
          a11yClick: function(handler) {
            return {
              onClick: handler,
              onKeyDown: function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(e); } },
              role: 'button',
              tabIndex: 0
            };
          },

          // ── Theme ──
          isDark: isDark,
          isContrast: isContrast,
          themePalette: _t,

          // ── Full props passthrough ──
          props: Object.assign({}, props || {}, {
            onExportRequested: requestProjectSave,
            callGemini: _selAiOn ? callGemini : null,
            callImagen: _selAiUsable('images', callImagen) ? callImagen : null,
            callGeminiVision: _selAiUsable('vision', callGeminiVision) ? callGeminiVision : null
          })
        };

        if (window.DEBUG) console.log('[SelHub] Rendering plugin: ' + selHubTool);
        try {
          // Wrap plugin render in a stable React component per tool so hooks are isolated.
          if (!window.__selPluginComponents || Object.getPrototypeOf(window.__selPluginComponents) !== null) {
            window.__selPluginComponents = Object.assign(Object.create(null), window.__selPluginComponents || {});
          }
          if (!_selHasOwn.call(window.__selPluginComponents, selHubTool)) {
            window.__selPluginComponents[selHubTool] = function SelPluginBridge(props) {
              // On unmount (or toolId change), invoke the registered tool's
              // cleanup if it defined one. Opt-in: tools without `cleanup` are
              // unaffected. Used by tools with module-scope timers (e.g.
              // mindfulness breath pacer, coping PMR/movement) to clear
              // intervals so they don't keep firing after a tool switch.
              React.useEffect(function() {
                return function() {
                  var entry = (_selIsSafeKey(props._toolId) && window.SelHub && window.SelHub._registry && _selHasOwn.call(window.SelHub._registry, props._toolId)) ? window.SelHub._registry[props._toolId] : null;
                  if (entry && typeof entry.cleanup === 'function') {
                    try { entry.cleanup(); } catch (e) { console.warn('[SelHub] cleanup error for ' + props._toolId, e); }
                  }
                };
              }, [props._toolId]);
              return window.SelHub.renderTool(props._toolId, props._ctx);
            };
          }
          toolContent = React.createElement(window.__selPluginComponents[selHubTool], { key: 'sel-plugin-' + selHubTool, _toolId: selHubTool, _ctx: _ctx });
        } catch(e) {
          console.error('[SelHub] Plugin render error for ' + selHubTool, e);
          toolContent = h('div', { style: { padding: 40, textAlign: 'center', color: '#ef4444' } },
            h('p', { style: { fontSize: 32, marginBottom: 12 } }, '\u26A0\uFE0F'),
            h('p', { style: { fontWeight: 700, marginBottom: 8 } }, _selFill(__alloT('sel.hub.ui.error_loading', 'Error loading {name}'), { name: __alloT('sel.hub.tool.' + selHubTool + '.label', selHubTool) })),
            h('p', { style: { fontSize: 12, color: _t.textMuted, marginBottom: 16 } }, e.message || __alloT('sel.hub.ui.unknown_error', 'Unknown error')),
            h('button', { type: 'button', 'data-sel-focus': 'back-error', 'aria-label': __alloT('sel.hub.ui.back_to_tools_error', 'Back to Tools'),
              onClick: function() { var fromTool = selHubTool; setSelHubTool(null); alloFocusToolCard(fromTool); },
              style: { padding: '8px 20px', borderRadius: 8, background: _t.accent, color: _t.accentText, fontWeight: 700, border: 'none', cursor: 'pointer' }
            }, '\u2190 ' + __alloT('sel.hub.ui.back_to_tools_error', 'Back to Tools'))
          );
        }
      }

      // ── Loading state (tool selected but plugin not yet loaded) ──
      if (selHubTool && !toolContent) {
        var _toolLoadState = null;
        try { if (typeof window.__alloGetSelPluginState === 'function') _toolLoadState = window.__alloGetSelPluginState(selHubTool); } catch (e) { _toolLoadState = null; }
        var _toolLoadFailed = !!(_toolLoadState && _toolLoadState.status === 'error');
        toolContent = h('div', { style: { padding: 60, textAlign: 'center', color: _t.textMuted } },
          h('div', { 'aria-hidden': 'true',
            style: {
              fontSize: 40, marginBottom: 16,
              animation: _reduceMotion ? 'none' : 'pulse 2s ease-in-out infinite'
            }
          }, '\u2764\uFE0F\u200D\uD83D\uDD25'),
          h('p', { style: { fontWeight: 700, fontSize: 16, marginBottom: 4, color: _t.text } }, _toolLoadFailed ? __alloT('sel.hub.ui.tool_load_failed', 'This tool could not load.') : __alloT('sel.hub.ui.loading_tool', 'Loading tool...')),
          h('p', { style: { fontSize: 12 } }, _toolLoadFailed ? ((_toolLoadState.error || __alloT('sel.hub.ui.file_not_arrived', 'The file did not arrive.')) + ' ' + __alloT('sel.hub.ui.check_connection', 'Check the connection, then try again.')) : __alloT('sel.hub.ui.plugin_fetching', 'The plugin file is still being fetched.')),
          _toolLoadFailed ? h('button', {
            type: 'button',
            onClick: function() { try { if (typeof window.__alloRetrySelPlugin === 'function') window.__alloRetrySelPlugin(selHubTool); } catch (e) {} },
            style: { marginTop: 16, marginRight: 8, padding: '8px 20px', borderRadius: 8, background: _t.btnBg, color: _t.btnText, fontWeight: 600, border: _t.btnBorder, cursor: 'pointer' }
          }, __alloT('sel.hub.ui.try_again', 'Try again')) : null,
          h('button', {
            type: 'button',
            onClick: function() { var fromTool = selHubTool; setSelHubTool(null); alloFocusToolCard(fromTool); },
            style: { marginTop: 16, padding: '8px 20px', borderRadius: 8, background: _t.btnBg, color: _t.btnText, fontWeight: 600, border: _t.btnBorder, cursor: 'pointer' }
          }, '\u2190 ' + __alloT('sel.hub.ui.back_to_tools_error', 'Back to Tools'))
        );
      }

      // ── Full-screen modal shell ──
      return h('div', {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'SEL Hub',
        // allo-docsuite = the generated theme-remap scope (gen_docsuite_theme.cjs).
        // It themes the 4 Tailwind-className tools (civicaction/cultureexplorer/
        // ethicalreasoning/selfadvocacy); the 66 inline-hex tools carry their own
        // _xxC remaps and are untouched by class-based CSS.
        className: 'allo-docsuite',
        style: {
          position: 'fixed', inset: 0, zIndex: 9999,
          background: _t.bg, color: _t.text,
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden'
        }
      },
        h('span', { tabIndex: 0, 'data-sel-focus-guard': 'start', style: { position: 'fixed', top: 1, left: 1, width: 1, height: 0, padding: 0, overflow: 'hidden', outline: 'none' } }),
        srLive,
        header,
        h('div', {
          style: { flex: 1, overflow: 'auto', position: 'relative' }
        },
          // Tool view (2026-09-13): the student who arrived through a pack link sees the
          // station and the tool first. The saving disclosure and the learning guide are
          // still here, after the tool, where a reader who wants them will find them; in
          // the catalog view they keep their place at the top.
          !selHubTool && renderSavingStatus(),
          renderStationRecovery(),
          toolGrid,
          selHubTool && renderStationGuide(),
          selHubTool && renderPathwayGuide(),
          toolContent,
          selHubTool && renderActivitySupport(),
          selHubTool && renderSavingStatus()
        ),
        // CHANGE 1 + CHANGE 3: stacked above the hub modal via zIndex
        ephemeralExplainerModal,
        forEducatorsModal,
        clearSelDataConfirmModal,
        sharePacketModal,
        h('span', { tabIndex: 0, 'data-sel-focus-guard': 'end', style: { position: 'fixed', top: 1, left: 1, width: 1, height: 0, padding: 0, overflow: 'hidden', outline: 'none' } })
      );
    };
  }
})();
