// ═══════════════════════════════════════════════════════════════
// sel_tool_dearman.js — DEAR MAN: assertive-ask script builder
// The DBT Interpersonal Effectiveness skill for making a request
// or saying no clearly. Linehan's mnemonic:
//   D - Describe the situation factually
//   E - Express your feelings using "I" statements
//   A - Assert what you want (clearly)
//   R - Reinforce (name the positive outcome for the other person)
//   M - Mindful (stay focused; broken-record technique)
//   A - Appear confident (body language, voice)
//   N - Negotiate (be willing to compromise)
//
// Plus optional modifiers GIVE (relationship-preserving) and FAST
// (self-respect-preserving), surfaced inside About.
//
// Registered tool ID: "dearMan"
// Category: relationship-skills
// ═══════════════════════════════════════════════════════════════

(function() {
  'use strict';
  if (typeof window !== 'object' || !window) return;

  window.SelHub = (window.SelHub && typeof window.SelHub === 'object') ? window.SelHub : {
    _registry: Object.create(null), _order: [],
    registerTool: function(id, config) {
      if (typeof id !== 'string' || !id || id === '__proto__' || id === 'constructor' || id === 'prototype' || !config || typeof config !== 'object') return;
      config.id = id; config.ready = config.ready !== false; this._registry[id] = config;
      if (this._order.indexOf(id) === -1) this._order.push(id);
    },
    isRegistered: function(id) { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(this._registry, id) && !!this._registry[id]; },
    renderTool: function(id, ctx) { var tool = (typeof id === 'string' && Object.prototype.hasOwnProperty.call(this._registry, id)) ? this._registry[id] : null; if (!tool || typeof tool.render !== 'function') return null; return tool.render(ctx); }
  };

  if (window.SelHub.isRegistered && window.SelHub.isRegistered('dearMan')) return;

  var _dmLocalCrisisRe = /\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|suicid(?:e|al)|hurt\s+myself|self[\s-]?harm|cut(?:ting)?\s+myself|overdose|no\s+reason\s+to\s+live|my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me|being\s+(?:abused|beaten|molested|hurt)\s+at\s+home|not\s+safe\s+at\s+home|hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time)|touched\s+me\s+(?:inappropriately|badly|where)|afraid\s+to\s+go\s+home|sexually\s+abused?|shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;

  (function() {
    if (typeof document !== 'object' || !document || !document.body || typeof document.getElementById !== 'function') return;
    if (document.getElementById('allo-live-dearman')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-dearman';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  // The 7 letters of DEAR MAN, each with prompt + example
  var LETTERS = [
    { id: 'describe',  letter: 'D', label: 'Describe',
      blurb: 'Describe the situation FACTUALLY. No judgments. Just what happened.',
      example: 'Yesterday after practice, when I asked for help with the warm-up routine, you said no twice and walked away.',
      prompt: 'In one or two sentences, what is the factual situation?',
      color: '#0ea5e9'
    },
    { id: 'express',   letter: 'E', label: 'Express',
      blurb: 'Express your feelings or opinions using "I" statements. Do NOT assume the other person already knows.',
      example: 'I felt embarrassed and confused, because the rest of the team was watching.',
      prompt: 'In one sentence: what are you feeling, and why?',
      color: '#a855f7'
    },
    { id: 'assert',    letter: 'A', label: 'Assert',
      blurb: 'Say clearly what you want or do not want. Specific, concrete, doable. Not a hint.',
      example: 'I am asking you to show me the warm-up routine once before next practice.',
      prompt: 'What specifically are you asking for, or saying no to?',
      color: '#22c55e'
    },
    { id: 'reinforce', letter: 'R', label: 'Reinforce',
      blurb: 'Reinforce: name the positive outcome for the OTHER person if they say yes. Make it easier for them.',
      example: 'If I know the warm-up I will not slow the whole team down and you will not have to keep correcting me.',
      prompt: 'What is in it for the other person if they agree?',
      color: '#f59e0b'
    },
    { id: 'mindful',   letter: 'M', label: 'Mindful',
      blurb: 'Stay focused. If they try to change the subject, attack, or distract, calmly come back to your ask (broken record).',
      example: 'I hear that you are busy. I am asking you to show me the warm-up once before practice.',
      prompt: 'What is your broken-record phrase if they try to derail?',
      color: '#ec4899'
    },
    { id: 'appear',    letter: 'A', label: 'Appear confident',
      blurb: 'Body language: stand or sit straight, eye contact, steady voice. Do not apologize for asking.',
      example: '(Practice: deep breath, shoulders down, look at them, not at your shoes.)',
      prompt: 'What is one specific body-language move you will use?',
      color: '#14b8a6'
    },
    { id: 'negotiate', letter: 'N', label: 'Negotiate',
      blurb: 'Be willing to bend on HOW, not on the core ask. Offer alternatives. "Turn the tables": ask THEM what they think would work.',
      example: 'If now is not good, would tomorrow before practice work? Or could you have one of the seniors show me?',
      prompt: 'What is one alternative you would accept?',
      color: '#6366f1'
    }
  ];

  var PRACTICE_HINTS = {
    describe: 'What happened? Stick to observable facts.',
    express: 'I feel ___ because ___.',
    assert: 'I am asking for ___.',
    reinforce: 'If you agree, it will help by ___.',
    mindful: 'Return calmly to your main ask.',
    appear: 'Use a steady voice and a posture that feels comfortable.',
    negotiate: 'Offer one alternative you can accept.'
  };

  function defaultState() {
    return {
      view: 'home',
      ask: '',
      audience: '',
      responses: {},      // letterId -> string
      script: '',         // assembled script (auto-built from responses)
      buildMode: 'guided',
      activeStep: 0,
      practiceStep: 0,
      practiceSupport: 'full',
      practiceReveal: false,
      practiceCount: 0,
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  window.SelHub.registerTool('dearMan', {
    icon: '🗣️',
    label: 'DEAR MAN',
    desc: 'Build a script for a hard ask. Walk through the seven DEAR MAN steps from DBT (Linehan): Describe, Express, Assert, Reinforce, Mindful, Appear confident, Negotiate. Assertive communication, not aggressive, not avoidant. The most-used DBT skill in school counseling.',
    color: 'blue',
    category: 'relationship-skills',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _deT = (ctx && ctx.theme) || {};
      var _deHC = !!_deT.isContrast, _deL = !_deHC && !_deT.isDark;
      var _de_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _de_BGH = {'#0f172a':'#000000','#1e293b':'#000000','#fff':'#000000','#dbeafe':'#000000'};
      var _de_FGL = {'#cbd5e1':'#334155','#93c5fd':'#1e3a8a','#94a3b8':'#475569','#e2e8f0':'#1e293b','#bfdbfe':'#1e40af','#fcd34d':'#78350f','#fde68a':'#92400e'}, _de_FGH = {'#cbd5e1':'#ffff00','#93c5fd':'#ffff00','#94a3b8':'#ffff00','#e2e8f0':'#ffff00','#fff':'#ffff00','#bfdbfe':'#ffff00','#dbeafe':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00','#475569':'#ffff00','#22c55e':'#ffff00','#a855f7':'#ffff00','#6366f1':'#ffff00','#fcd34d':'#ffff00','#fde68a':'#ffff00'};
      var _de_BDL = {'#334155':'#e2e8f0','#1e293b':'#e5e7eb','#475569':'#cbd5e1'}, _de_BDH = {'#334155':'#ffff00','#1e293b':'#ffff00','#3b82f6':'#ffff00','#475569':'#ffff00','#cbd5e1':'#ffff00','#2563eb':'#ffff00','#f59e0b':'#ffff00'};
      var _deBg = function(h){ return _deHC ? (_de_BGH[h]||h) : (_deL ? (_de_BGL[h]||h) : h); };
      // Dark-mode foreground remap. The tool shell is always dark, so these
      // mid-tone accents were rendering below 4.5:1 as TEXT. Each maps to a
      // lighter shade of the SAME hue; backgrounds and borders are untouched.
      var _de_FGD = {'#0ea5e9':'#38bdf8','#a855f7':'#d8b4fe','#ec4899':'#f9a8d4','#6366f1':'#a5b4fc'};
      var _deFg = function(h){ return _deHC ? (_de_FGH[h]||h) : (_deL ? (_de_FGL[h]||h) : (_de_FGD[h]||h)); };
      var _deBd = function(h){ return _deHC ? (_de_BDH[h]||h) : (_deL ? (_de_BDL[h]||h) : h); };
      if (!ctx || typeof ctx !== 'object' || !ctx.React || typeof ctx.React.createElement !== 'function') return null;
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = (ctx.toolData && typeof ctx.toolData === 'object' && !Array.isArray(ctx.toolData)) ? ctx.toolData : {};
      var setLabToolData = typeof ctx.setToolData === 'function' ? ctx.setToolData : function() {};
      var setSelHubTool = typeof ctx.setSelHubTool === 'function' ? ctx.setSelHubTool : function() {};
      var addToast = typeof ctx.addToast === 'function' ? ctx.addToast : null;
      var announceToSR = typeof ctx.announceToSR === 'function' ? ctx.announceToSR : null;
      var onSafetyFlag = typeof ctx.onSafetyFlag === 'function' ? ctx.onSafetyFlag : null;
      var _dmBand = ctx.gradeBand || 'middle';
      var _dePrintFill = function(c) {
        if (_deHC) return '#000000';
        return ({ '#0ea5e9': '#0369a1', '#a855f7': '#7e22ce', '#22c55e': '#15803d', '#f59e0b': '#b45309', '#ec4899': '#be185d', '#14b8a6': '#0f766e', '#6366f1': '#4338ca' }[String(c || '').toLowerCase()] || c);
      };
      function safeStr(v) { return typeof v === 'string' ? v : ''; }
      function respStr(responses, id) {
        return (responses && typeof responses === 'object' && Object.prototype.hasOwnProperty.call(responses, id) && typeof responses[id] === 'string') ? responses[id] : '';
      }

      var rawDm = labToolData.dearMan;
      var d = (rawDm && typeof rawDm === 'object' && !Array.isArray(rawDm)) ? rawDm : defaultState();
      function setDM(patchOrFn) {
        setLabToolData(function(prev) {
          var base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var prevRaw = base.dearMan;
          var prior = (prevRaw && typeof prevRaw === 'object' && !Array.isArray(prevRaw)) ? prevRaw : defaultState();
          var patch = typeof patchOrFn === 'function' ? patchOrFn(prior) : patchOrFn;
          if (!patch || typeof patch !== 'object') return base;
          var next = Object.assign({}, prior, patch);
          if (patch.responses || patch.script !== undefined || patch.ask !== undefined) next.lastUpdated = todayISO();
          return Object.assign({}, base, { dearMan: next });
        });
      }
      function scanDearManText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed) return false;
        var blocked = false;
        var sh = (typeof window === 'object' && window && window.SelHub) ? window.SelHub : null;
        try {
          if (sh && typeof sh.safeRehearseCheck === 'function') {
            var res = sh.safeRehearseCheck(trimmed, { toolId: 'dearman', onSafetyFlag: onSafetyFlag });
            if (res && res.action === 'block') blocked = true;
          }
          if (!blocked && sh && typeof sh.scanForCrisis === 'function') {
            var scan = sh.scanForCrisis(trimmed);
            if (scan && (scan.triggered || scan.hasCrisis)) {
              blocked = true;
              if (onSafetyFlag) { try { onSafetyFlag({ toolId: 'dearman', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {} }
            }
          }
          if (!blocked && !(sh && (typeof sh.safeRehearseCheck === 'function' || typeof sh.scanForCrisis === 'function')) && _dmLocalCrisisRe.test(trimmed)) {
            blocked = true;
            if (onSafetyFlag) { try { onSafetyFlag({ toolId: 'dearman', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {} }
          }
          if (blocked) {
            setDM({ _crisisTier: 3 });
            if (sh && typeof sh.showCrisisModal === 'function') {
              sh.showCrisisModal({ toolName: 'DEAR MAN', contentSnippet: trimmed });
            }
            if (announceToSR) { try { announceToSR('Support resources are shown on this screen. Call or text 988 or text HOME to 741741.'); } catch (_) {} }
            return true;
          }
        } catch (_) {}
        return false;
      }
      var VALID_VIEWS = ['home', 'script', 'practice', 'print', 'about'];
      var view = VALID_VIEWS.indexOf(d.view) !== -1 ? d.view : 'home';
      var buildMode = d.buildMode === 'all' ? 'all' : 'guided';
      var activeStep = Math.min(LETTERS.length - 1, Math.max(0, Math.floor(Number(d.activeStep)) || 0));
      var practiceSupport = ['full', 'starter', 'memory'].indexOf(d.practiceSupport) >= 0 ? d.practiceSupport : 'full';
      var draftedSteps = LETTERS.filter(function(L) {
        var response = respStr(d.responses, L.id);
        return response && response.trim();
      }).length;
      var dearManProgressText = draftedSteps === 0
        ? 'No DEAR MAN steps drafted yet. Start with Describe.'
        : draftedSteps + ' of ' + LETTERS.length + ' DEAR MAN steps drafted.';
      function goto(v) {
        var nextView = VALID_VIEWS.indexOf(v) !== -1 ? v : 'home';
        if (nextView === 'script' || nextView === 'practice' || nextView === 'print') {
          var combined = [safeStr(d.ask), safeStr(d.audience), buildScript()].join(' ').trim();
          scanDearManText(combined);
        }
        setDM({ view: nextView });
      }
      function focusStepField(index, attempt) {
        if (typeof window !== 'object' || !window || typeof window.setTimeout !== 'function') return;
        window.setTimeout(function() {
          try {
            if (typeof document !== 'object' || !document || typeof document.getElementById !== 'function') return;
            var field = document.getElementById('dm-' + LETTERS[index].id);
            if (field && typeof field.focus === 'function') field.focus();
            else if ((attempt || 0) < 2) focusStepField(index, (attempt || 0) + 1);
          } catch (_) {}
        }, 0);
      }
      function goToBuildStep(index) {
        var nextIndex = Math.min(LETTERS.length - 1, Math.max(0, index));
        setDM({ activeStep: nextIndex, buildMode: 'guided' });
        focusStepField(nextIndex);
      }
      function setBuildMode(mode) {
        setDM({ buildMode: mode });
        if (announceToSR) announceToSR(mode === 'guided'
          ? 'Guided drafting mode. One DEAR MAN step is shown at a time.'
          : 'All steps mode. All seven DEAR MAN steps are shown.');
      }
      function printNow() { try { if (typeof window === 'object' && window && typeof window.print === 'function') (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _deFg('#93c5fd'), fontSize: 22, fontWeight: 900 } }, '🗣️ DEAR MAN'),
            h('div', { style: { fontSize: 12, color: _deFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'A seven-step script for a hard ask.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'home', label: 'Build a script', icon: '🗣️' },
          { id: 'script', label: 'My script', icon: '📜' },
          { id: 'practice', label: 'Rehearse', icon: '🎙️' },
          { id: 'print', label: 'Print', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.dearman.a11y_dear_man_sections', "DEAR MAN sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t) {
            var active = view === t.id;
            return h('button', {
              type: 'button',
              id: 'dearman-tab-' + t.id,
              key: t.id,
              'aria-label': t.label,
              'aria-controls': 'dearman-panel-' + t.id,
              role: 'tab',
              'aria-selected': active,
              tabIndex: active ? 0 : -1,
              onClick: function() { goto(t.id); },
              onKeyDown: function(event) {
                if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || (event.nativeEvent && event.nativeEvent.keyCode === 229) || event.ctrlKey || event.metaKey || event.altKey) return;
                var tabIndex = tabs.indexOf(t);
                var nextIndex = tabIndex;
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (tabIndex + 1) % tabs.length;
                else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (tabIndex - 1 + tabs.length) % tabs.length;
                else if (event.key === 'Home') nextIndex = 0;
                else if (event.key === 'End') nextIndex = tabs.length - 1;
                else return;
                event.preventDefault();
                goto(tabs[nextIndex].id);
                setTimeout(function() {
                  try {
                    if (typeof document === 'object' && document && typeof document.getElementById === 'function') {
                      var nextTab = document.getElementById('dearman-tab-' + tabs[nextIndex].id);
                      if (nextTab && typeof nextTab.focus === 'function') nextTab.focus();
                    }
                  } catch (_) {}
                }, 0);
              },

              style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + (active ? '#3b82f6' : '#334155'),
                background: active ? 'rgba(59,130,246,0.18)' : _deBg('#1e293b'),
                color: active ? _deFg('#bfdbfe') : _deFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: 'rgba(15,23,42,0.5)', border: '1px solid #334155', fontSize: 11, color: _deFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'DEAR MAN is a tool for ASKING. It is not a tool for confronting someone who has been abusive or unsafe. For those situations: bring a counselor, school psych, or trusted adult into the conversation. Call or text 988 (Suicide and Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in immediate danger.'
        );
      }

      function buildScript() {
        var parts = [];
        LETTERS.forEach(function(L) {
          var v = respStr(d.responses, L.id);
          if (v && v.trim()) parts.push(v.trim());
        });
        return parts.join('  ');
      }

      // ═══════════════════════════════════════════════════════════
      // HOME — guided build
      // ═══════════════════════════════════════════════════════════
      function renderHome() {
        function setResponse(id, val) {
          setDM(function(prior) {
            var r = Object.assign({}, (prior.responses && typeof prior.responses === 'object' && !Array.isArray(prior.responses)) ? prior.responses : {});
            r[id] = val;
            return { responses: r };
          });
        }

        return h('div', null,
          // The ask in plain language
          h('div', { style: { padding: 14, borderRadius: 10, background: _deBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #3b82f6', marginBottom: 12 } },
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 } },
              h('div', null,
                h('label', { htmlFor: 'dm-ask', style: { display: 'block', fontSize: 11, color: _deFg('#93c5fd'), fontWeight: 800, marginBottom: 4 } }, 'What am I asking for, in one sentence?'),
                h('input', { id: 'dm-ask', type: 'text', value: safeStr(d.ask),
                  placeholder: __alloT('sel.dearman.a11y_e_g_i_want_my_mom_to_let_me_ride_my_bike_to_school', "e.g. I want my mom to let me ride my bike to school."),
                  onChange: function(e) { setDM({ ask: e.target.value }); },
                  onBlur: function(e) { scanDearManText(e.target.value); },
                  style: { width: '100%', minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _deBg('#1e293b'), color: _deFg('#e2e8f0'), fontSize: 13 } })
              ),
              h('div', null,
                h('label', { htmlFor: 'dm-audience', style: { display: 'block', fontSize: 11, color: _deFg('#93c5fd'), fontWeight: 800, marginBottom: 4 } }, 'Who am I asking?'),
                h('input', { id: 'dm-audience', type: 'text', value: safeStr(d.audience),
                  placeholder: __alloT('sel.dearman.a11y_e_g_mom_coach_smith_mr_patel', "e.g. Mom, Coach Smith, Mr. Patel"),
                  onChange: function(e) { setDM({ audience: e.target.value }); },
                  onBlur: function(e) { scanDearManText(e.target.value); },
                  style: { width: '100%', minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _deBg('#1e293b'), color: _deFg('#e2e8f0'), fontSize: 13 } })
              )
            )
          ),

          h('div', { className: 'no-print', style: { marginBottom: 12, padding: 12, borderRadius: 10, background: _deBg('#0f172a'), border: '1px solid #1e293b' } },
            h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' } },
              h('div', { style: { flex: '1 1 260px' } },
                h('div', { style: { color: _deFg('#e2e8f0'), fontSize: 13, fontWeight: 800, marginBottom: 3 } }, 'Choose how you want to build'),
                h('div', { style: { color: _deFg('#94a3b8'), fontSize: 11, lineHeight: 1.5 } },
                  buildMode === 'guided'
                    ? 'Focus on one part at a time. You can skip ahead or come back whenever you need.'
                    : 'Review or edit all seven parts together on one page.')
              ),
              h('div', { role: 'group', 'aria-label': __alloT('sel.dearman.a11y_drafting_layout', "Drafting layout"), style: { display: 'inline-flex', padding: 3, borderRadius: 9, background: _deBg('#1e293b'), border: '1px solid #334155' } },
                ['guided', 'all'].map(function(mode) {
                  var selected = buildMode === mode;
                  return h('button', {
                    key: mode,
                    type: 'button',
                    'data-dearman-build-mode': mode,
                    'aria-pressed': selected,
                    onClick: function() { setBuildMode(mode); },
                    style: { minHeight: 44, padding: '8px 12px', borderRadius: 7, border: 'none', cursor: 'pointer', background: selected ? '#2563eb' : 'transparent', color: selected ? '#fff' : _deFg('#cbd5e1'), fontSize: 11, fontWeight: 800 }
                  }, mode === 'guided' ? 'Guided steps' : 'All steps');
                })
              )
            ),
            buildMode === 'guided' ? h('div', { 'data-dearman-step-navigator': 'true', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))', gap: 6, marginTop: 12 } },
              LETTERS.map(function(L, idx) {
                var response = respStr(d.responses, L.id);
                var isDrafted = !!(response && response.trim());
                var isCurrent = activeStep === idx;
                var stepState = isCurrent ? 'current' : (isDrafted ? 'complete' : 'upcoming');
                return h('button', {
                  key: L.id,
                  type: 'button',
                  'data-dearman-step-index': idx,
                  'data-dearman-step-state': stepState,
                  'aria-current': isCurrent ? 'step' : undefined,
                  'aria-label': 'Step ' + (idx + 1) + ': ' + L.label + '. ' + (isDrafted ? 'Drafted' : 'Not drafted') + (isCurrent ? '. Current step.' : '.'),
                  onClick: function() { goToBuildStep(idx); },
                  style: { minHeight: 44, display: 'flex', alignItems: 'center', gap: 7, minWidth: 0, padding: '7px 8px', borderRadius: 8, cursor: 'pointer', textAlign: 'left', border: '1px solid ' + (isCurrent ? L.color : (isDrafted ? 'rgba(34,197,94,0.55)' : '#334155')), background: isCurrent ? 'rgba(59,130,246,0.16)' : _deBg('#1e293b'), color: _deFg('#e2e8f0') }
                },
                  h('span', { 'aria-hidden': 'true', style: { width: 24, height: 24, flex: '0 0 24px', borderRadius: 7, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: isDrafted && !isCurrent ? 'rgba(34,197,94,0.18)' : 'rgba(255,255,255,0.06)', color: isDrafted && !isCurrent ? _deFg('#22c55e') : _deFg(L.color), fontWeight: 900, fontSize: 12 } }, isDrafted && !isCurrent ? '\u2713' : L.letter),
                  h('span', { style: { minWidth: 0 } },
                    h('span', { style: { display: 'block', fontSize: 9, color: _deFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.3 } }, 'Step ' + (idx + 1)),
                    h('span', { style: { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 10.5, fontWeight: isCurrent ? 800 : 700 } }, L.label)
                  )
                );
              })
            ) : null
          ),

          // Step prompt cards
          (buildMode === 'guided' ? [LETTERS[activeStep]] : LETTERS).map(function(L) {
            var idx = LETTERS.indexOf(L);
            var v = respStr(d.responses, L.id);
            return h('div', { key: L.id, style: { padding: 14, borderRadius: 10, background: _deBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '4px solid ' + L.color, marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 } },
                h('span', { style: { fontSize: 22, fontWeight: 900, color: _deFg(L.color), fontFamily: 'ui-monospace, monospace', minWidth: 28 } }, L.letter),
                h('span', { style: { fontSize: 14, fontWeight: 800, color: _deFg(L.color) } }, L.label),
                h('span', { style: { marginLeft: 'auto', fontSize: 10, color: _deFg('#94a3b8'), fontWeight: 700 } }, 'Step ' + (idx + 1) + ' / 7')
              ),
              h('div', { style: { fontSize: 12, color: _deFg('#cbd5e1'), marginBottom: 8, lineHeight: 1.6 } }, L.blurb),
              h('details', { style: { marginBottom: 8 } },
                h('summary', { style: { minHeight: 44, padding: '10px 0', boxSizing: 'border-box', cursor: 'pointer', fontSize: 11, color: _deFg('#94a3b8'), fontStyle: 'italic' } }, '💡 Example'),
                h('div', { style: { padding: 8, borderRadius: 6, background: _deBg('#1e293b'), fontSize: 12, color: _deFg('#cbd5e1'), marginTop: 6, lineHeight: 1.6, fontStyle: 'italic' } }, '"' + L.example + '"')
              ),
              h('label', { htmlFor: 'dm-' + L.id, style: { display: 'block', fontSize: 11, color: _deFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, L.prompt),
              h('textarea', { id: 'dm-' + L.id, value: v,
                placeholder: __alloT('sel.dearman.a11y_in_your_own_words', "In your own words..."),
                onChange: function(e) { setResponse(L.id, e.target.value); },
                onBlur: function(e) { scanDearManText(e.target.value); },
                style: { width: '100%', minHeight: 60, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _deBg('#1e293b'), color: _deFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.6, resize: 'vertical' } })
            );
          }),

          buildMode === 'guided' ? h('div', { className: 'no-print', 'data-dearman-guided-controls': 'true', style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', alignItems: 'center', gap: 8, marginTop: 4, marginBottom: 12 } },
            h('button', {
              type: 'button',
              disabled: activeStep === 0,
              onClick: function() { goToBuildStep(activeStep - 1); },
              style: { justifySelf: 'start', minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid #334155', background: _deBg('#1e293b'), color: _deFg('#cbd5e1'), cursor: activeStep === 0 ? 'not-allowed' : 'pointer', opacity: activeStep === 0 ? 0.45 : 1, fontSize: 11, fontWeight: 800 }
            }, '\u2190 Previous'),
            h('span', { style: { color: _deFg('#94a3b8'), fontSize: 10.5, fontWeight: 800, whiteSpace: 'nowrap' } }, 'Step ' + (activeStep + 1) + ' of ' + LETTERS.length),
            h('button', {
              type: 'button',
              onClick: function() { activeStep === LETTERS.length - 1 ? goto('script') : goToBuildStep(activeStep + 1); },
              style: { justifySelf: 'end', minHeight: 44, maxWidth: '100%', overflowWrap: 'anywhere', padding: '8px 12px', borderRadius: 8, border: '1px solid #3b82f6', background: 'rgba(59,130,246,0.18)', color: _deFg('#bfdbfe'), cursor: 'pointer', fontSize: 11, fontWeight: 800 }
            }, activeStep === LETTERS.length - 1 ? 'Review my script \u2192' : 'Next: ' + LETTERS[activeStep + 1].label + ' \u2192')
          ) : null,

          h('div', { style: { display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('script'); }, 'aria-label': __alloT('sel.dearman.a11y_see_my_full_script', "See my full script"),
              style: { minHeight: 44, padding: '10px 22px', borderRadius: 10, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)', color: _deFg('#fff'), fontWeight: 800, fontSize: 14 } },
              '📜 See my full script')
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // SCRIPT — assembled view
      // ═══════════════════════════════════════════════════════════
      function renderScript() {
        var script = buildScript();
        var hasAny = LETTERS.some(function(L) { var v = respStr(d.responses, L.id); return v && v.trim(); });
        var missingSteps = LETTERS.filter(function(L) { var v = respStr(d.responses, L.id); return !v || !v.trim(); });
        var reviewCount = LETTERS.length - missingSteps.length;

        if (!hasAny) {
          return h('div', null,
            h('div', { style: { padding: 20, borderRadius: 12, background: _deBg('#0f172a'), border: '1px solid #1e293b', textAlign: 'center' } },
              h('div', { 'aria-hidden': 'true', style: { fontSize: 36, marginBottom: 8 } }, '📜'),
              h('div', { style: { color: _deFg('#cbd5e1'), fontSize: 14, marginBottom: 4 } }, 'No script yet'),
              h('div', { style: { color: _deFg('#94a3b8'), fontSize: 12 } }, 'Draft any DEAR MAN step and your script will assemble here. Every step is optional.'),
              h('button', { type: 'button', onClick: function() { goto('home'); }, 'aria-label': __alloT('sel.dearman.a11y_build_script', "Build script"),
                style: { minHeight: 44, marginTop: 12, padding: '8px 16px', borderRadius: 8, border: '1px solid #3b82f6', background: 'rgba(59,130,246,0.18)', color: _deFg('#bfdbfe'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '→ Build a script')
            )
          );
        }

        function logPractice() {
          setDM(function(prior) { return { practiceCount: (Number(prior.practiceCount) || 0) + 1 }; });
          if (addToast) addToast('Practice logged. Try it again — it gets easier.', 'success');
        }

        function editReviewStep(index) {
          setDM({ view: 'home', buildMode: 'guided', activeStep: index });
          focusStepField(index);
        }
        function copyScriptToClipboard() {
          function copied() {
            if (addToast) addToast('Script copied to your clipboard.', 'success');
            if (announceToSR) announceToSR('DEAR MAN script copied to clipboard.');
          }
          function fallbackCopy() {
            var prevFocus = (typeof document === 'object' && document) ? document.activeElement : null;
            var copyField = null;
            try {
              if (typeof document !== 'object' || !document || !document.body) {
                if (addToast) addToast('Copy is unavailable. Select the script text instead.', 'info');
                return;
              }
              copyField = document.createElement('textarea');
              copyField.value = script;
              copyField.setAttribute('readonly', '');
              copyField.setAttribute('aria-hidden', 'true');
              copyField.tabIndex = -1;
              copyField.style.position = 'fixed';
              copyField.style.opacity = '0';
              document.body.appendChild(copyField);
              copyField.select();
              var didCopy = !!(document.execCommand && document.execCommand('copy'));
              if (didCopy) copied();
              else if (addToast) addToast('Copy is unavailable. Select the script text instead.', 'info');
            } catch (e) {
              if (addToast) addToast('Copy is unavailable. Select the script text instead.', 'info');
            } finally {
              if (copyField && copyField.parentNode) {
                try { copyField.parentNode.removeChild(copyField); } catch (_) {}
              }
              try {
                if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') {
                  prevFocus.focus({ preventScroll: true });
                }
              } catch (_f) {
                try { prevFocus.focus(); } catch (_f2) {}
              }
            }
          }
          if (typeof window === 'object' && window && window.SelHub && typeof window.SelHub.copyText === 'function') {
            try {
              Promise.resolve(window.SelHub.copyText(script)).then(function(ok) { if (ok) copied(); else fallbackCopy(); }, fallbackCopy);
            } catch (_) { fallbackCopy(); }
          } else fallbackCopy();
        }

        return h('div', null,
          // Context
          h('div', { style: { padding: 10, borderRadius: 8, background: _deBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12, fontSize: 12, color: _deFg('#cbd5e1'), lineHeight: 1.6 } },
            safeStr(d.audience) ? h('div', null, h('strong', { style: { color: _deFg('#93c5fd') } }, 'Asking: '), safeStr(d.audience)) : null,
            safeStr(d.ask) ? h('div', null, h('strong', { style: { color: _deFg('#93c5fd') } }, 'The ask: '), safeStr(d.ask)) : null
          ),

          h('div', { 'data-dearman-review-summary': reviewCount, style: { padding: 12, borderRadius: 10, background: reviewCount === LETTERS.length ? 'rgba(34,197,94,0.10)' : 'rgba(245,158,11,0.09)', border: '1px solid ' + (reviewCount === LETTERS.length ? 'rgba(34,197,94,0.35)' : 'rgba(245,158,11,0.32)'), marginBottom: 12 } },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' } },
              h('div', null,
                h('div', { style: { color: _deFg('#e2e8f0'), fontSize: 12.5, fontWeight: 800, marginBottom: 2 } }, reviewCount === LETTERS.length ? 'All seven parts are drafted' : reviewCount + ' of ' + LETTERS.length + ' parts drafted'),
                h('div', { style: { color: _deFg('#94a3b8'), fontSize: 11, lineHeight: 1.5 } }, reviewCount === LETTERS.length
                  ? 'Keep only the language that sounds natural and useful to you.'
                  : 'Undrafted parts are shown below. They are optional, and you can add only what helps your ask.')
              ),
              missingSteps.length ? h('button', {
                type: 'button',
                onClick: function() { editReviewStep(LETTERS.indexOf(missingSteps[0])); },
                'aria-label': 'Add next undrafted step: ' + missingSteps[0].label,
                style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid #f59e0b', background: 'rgba(245,158,11,0.12)', color: _deFg('#fcd34d'), cursor: 'pointer', fontSize: 11, fontWeight: 800 }
              }, 'Add next: ' + missingSteps[0].label) : null
            )
          ),

          // Full script
          h('div', { style: { padding: 18, borderRadius: 12, background: 'linear-gradient(135deg, rgba(59,130,246,0.10) 0%, rgba(15,23,42,0.4) 60%)', border: '1px solid rgba(59,130,246,0.4)', marginBottom: 12 } },
            h('div', { style: { fontSize: 11, color: _deFg('#93c5fd'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 } }, '📜 Your full script'),
            h('p', { style: { margin: 0, color: _deFg('#e2e8f0'), fontSize: 15, lineHeight: 1.8, whiteSpace: 'pre-wrap' } }, script),
            h('button', { type: 'button', 'data-dearman-copy-script': 'true', onClick: copyScriptToClipboard, 'aria-label': __alloT('sel.dearman.a11y_copy_full_dear_man_script', "Copy full DEAR MAN script"),
              style: { minHeight: 44, marginTop: 10, padding: '8px 14px', borderRadius: 7, border: '1px solid #3b82f6', background: 'rgba(59,130,246,0.12)', color: _deFg('#bfdbfe'), cursor: 'pointer', fontSize: 11, fontWeight: 800 } }, 'Copy script')
          ),

          // Step-by-step view
          h('div', { style: { fontSize: 11, color: _deFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 } }, 'Step-by-step'),
          LETTERS.map(function(L, index) {
            var v = respStr(d.responses, L.id);
            var isDrafted = !!(v && v.trim());
            return h('div', { key: L.id, 'data-dearman-review-step': L.id, 'data-dearman-review-step-state': isDrafted ? 'drafted' : 'optional', style: { padding: 10, borderRadius: 8, background: isDrafted ? _deBg('#0f172a') : 'rgba(15,23,42,0.32)', borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid ' + (isDrafted ? L.color : '#475569'), marginBottom: 6 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 } },
                h('span', { style: { fontSize: 16, fontWeight: 900, color: _deFg(L.color), fontFamily: 'ui-monospace, monospace', minWidth: 22 } }, L.letter),
                h('span', { style: { fontSize: 11, color: _deFg(L.color), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 } }, L.label),
                h('span', { style: { marginLeft: 'auto', color: isDrafted ? _deFg('#22c55e') : _deFg('#94a3b8'), fontSize: 10, fontWeight: 800 } }, isDrafted ? 'Drafted' : 'Optional'),
                h('button', { type: 'button', onClick: function() { editReviewStep(index); }, 'aria-label': (isDrafted ? 'Edit ' : 'Add ') + L.label + ' step',
                  style: { minHeight: 44, minWidth: 44, padding: '6px 12px', borderRadius: 6, border: '1px solid #475569', background: _deBg('#1e293b'), color: _deFg('#cbd5e1'), cursor: 'pointer', fontSize: 11, fontWeight: 800 } }, isDrafted ? 'Edit' : 'Add')
              ),
              isDrafted
                ? h('p', { style: { margin: 0, color: _deFg('#e2e8f0'), fontSize: 13, lineHeight: 1.65 } }, v)
                : h('p', { style: { margin: 0, color: _deFg('#94a3b8'), fontSize: 11.5, lineHeight: 1.55, fontStyle: 'italic' } }, 'Not drafted. Add this only if it helps your conversation.')
            );
          }),

          // Practice prompts
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(59,130,246,0.10)', borderTop: '1px solid rgba(59,130,246,0.3)', borderRight: '1px solid rgba(59,130,246,0.3)', borderBottom: '1px solid rgba(59,130,246,0.3)', borderLeft: '3px solid #3b82f6', marginTop: 12, marginBottom: 8 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _deFg('#bfdbfe'), marginBottom: 6 } }, '🪞 Practice before you do it for real'),
            h('button', { type: 'button', 'data-dearman-start-practice': 'true', onClick: function() { scanDearManText([safeStr(d.ask), safeStr(d.audience), script].join(' ').trim()); setDM({ view: 'practice', practiceStep: 0, practiceSupport: 'full', practiceReveal: false }); }, 'aria-label': __alloT('sel.dearman.a11y_start_guided_rehearsal', "Start guided rehearsal"),
              style: { width: '100%', minHeight: 44, marginBottom: 10, padding: '9px 12px', borderRadius: 8, border: '1px solid #3b82f6', background: 'rgba(59,130,246,0.18)', color: _deFg('#bfdbfe'), cursor: 'pointer', fontSize: 12, fontWeight: 800 } }, 'Start guided rehearsal'),
            h('div', { style: { fontSize: 12.5, color: _deFg('#dbeafe'), lineHeight: 1.7 } },
              h('div', null, '• Read your script out loud in private. Hear yourself say it.'),
              h('div', null, '• Practice with a friend, sibling, or stuffed animal playing the other person.'),
              h('div', null, '• Rehearse your "broken record" phrase: what you say if they try to derail.'),
              h('div', null, '• Notice if your voice gets small. Practice it again at full volume.'),
              h('div', null, '• Practice count: ', h('strong', { style: { color: _deFg('#bfdbfe') } }, d.practiceCount || 0), '  ',
                h('button', { type: 'button', onClick: logPractice, 'aria-label': __alloT('sel.dearman.a11y_log_a_practice', "Log a practice"),
                  style: { minHeight: 44, padding: '8px 12px', borderRadius: 6, border: '1px solid #3b82f6', background: 'transparent', color: _deFg('#bfdbfe'), cursor: 'pointer', fontSize: 11, fontWeight: 700, marginLeft: 4 } }, '+ Practiced once'))
            )
          ),

          h('div', { style: { display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('home'); }, 'aria-label': __alloT('sel.dearman.a11y_edit_script', "Edit script"),
              style: { minHeight: 44, padding: '8px 18px', borderRadius: 8, border: '1px solid #475569', background: _deBg('#1e293b'), color: _deFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '✏️ Edit'),
            h('button', { type: 'button', onClick: function() { goto('print'); }, 'aria-label': __alloT('sel.dearman.a11y_print_script', "Print script"),
              style: { minHeight: 44, padding: '8px 18px', borderRadius: 8, border: '1px solid #475569', background: _deBg('#1e293b'), color: _deFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '🖨 Print')
          ),

          softPointer()
        );
      }

      function renderPractice() {
        var practiceParts = LETTERS.map(function(L, index) {
          var response = respStr(d.responses, L.id);
          return response && response.trim() ? { letter: L, response: response.trim(), sourceIndex: index } : null;
        }).filter(Boolean);

        if (!practiceParts.length) {
          return h('div', { style: { padding: 20, borderRadius: 12, background: _deBg('#0f172a'), border: '1px solid #1e293b', textAlign: 'center' } },
            h('div', { style: { color: _deFg('#cbd5e1'), fontSize: 14, fontWeight: 800, marginBottom: 4 } }, 'Add one idea before rehearsing'),
            h('div', { style: { color: _deFg('#94a3b8'), fontSize: 12, lineHeight: 1.55 } }, 'Draft any DEAR MAN step, then come back to practice it out loud.'),
            h('button', { type: 'button', onClick: function() { setDM({ view: 'home', buildMode: 'guided', activeStep: 0 }); },
              style: { minHeight: 44, marginTop: 12, padding: '8px 14px', borderRadius: 8, border: '1px solid #3b82f6', background: 'rgba(59,130,246,0.18)', color: _deFg('#bfdbfe'), cursor: 'pointer', fontSize: 12, fontWeight: 800 } }, 'Start with Describe')
          );
        }

        var practiceIndex = Math.min(practiceParts.length - 1, Math.max(0, Math.floor(Number(d.practiceStep)) || 0));
        var currentPart = practiceParts[practiceIndex];
        var practiceHint = PRACTICE_HINTS[currentPart.letter.id] || currentPart.letter.prompt;
        var cueRevealed = practiceSupport === 'full' || !!d.practiceReveal;
        var displayedCue = cueRevealed
          ? currentPart.response
          : (practiceSupport === 'starter' ? practiceHint : 'Your drafted words are hidden for this try.');
        function focusPracticeCard(attempt) {
          if (typeof window !== 'object' || !window || typeof window.setTimeout !== 'function') return;
          window.setTimeout(function() {
            try {
              if (typeof document !== 'object' || !document || typeof document.getElementById !== 'function') return;
              var card = document.getElementById('dearman-practice-card');
              if (card && typeof card.focus === 'function') card.focus();
              else if ((attempt || 0) < 2) focusPracticeCard((attempt || 0) + 1);
            } catch (_) {}
          }, 0);
        }
        function movePractice(nextIndex) {
          var clamped = Math.min(practiceParts.length - 1, Math.max(0, nextIndex));
          setDM({ practiceStep: clamped, practiceReveal: false });
          focusPracticeCard();
          if (announceToSR) announceToSR('Rehearsal step ' + (clamped + 1) + ' of ' + practiceParts.length + ': ' + practiceParts[clamped].letter.label + '.');
        }
        function changePracticeSupport(mode) {
          setDM({ practiceSupport: mode, practiceReveal: false });
          if (announceToSR) announceToSR(mode === 'full'
            ? 'Cue level changed to Full text. The full cue is visible.'
            : (mode === 'starter'
              ? 'Cue level changed to Short prompt. Your drafted words are hidden.'
              : 'Cue level changed to From memory. Your drafted words are hidden until you reveal them.'));
        }
        function togglePracticeReveal() {
          var nextReveal = !d.practiceReveal;
          setDM({ practiceReveal: nextReveal });
          if (announceToSR) announceToSR(nextReveal ? 'Your drafted words are revealed.' : 'Your drafted words are hidden.');
        }
        function finishPractice() {
          setDM(function(prior) { return { view: 'script', practiceStep: 0, practiceReveal: false, practiceCount: (Number(prior.practiceCount) || 0) + 1 }; });
          if (addToast) addToast('Rehearsal complete. Your practice has been logged.', 'success');
          if (announceToSR) announceToSR('Rehearsal complete. Returning to your script.');
        }

        return h('div', { 'data-dearman-practice-view': 'true' },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14, flexWrap: 'wrap' } },
            h('div', null,
              h('h3', { style: { margin: 0, color: _deFg('#e2e8f0'), fontSize: 18, fontWeight: 900 } }, 'Rehearse your ask'),
              h('div', { style: { color: _deFg('#94a3b8'), fontSize: 11.5, lineHeight: 1.55, marginTop: 3 } }, 'Say one part at a time. Aim for natural, not memorized.'),
              h('div', { style: { color: _deFg('#fcd34d'), fontSize: 10.5, lineHeight: 1.5, marginTop: 4 } }, 'Safety first: if speaking up could put you at risk, pause and ask a trusted adult for help.')
            ),
            h('button', { type: 'button', onClick: function() { goto('script'); },
              style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid #475569', background: _deBg('#1e293b'), color: _deFg('#cbd5e1'), cursor: 'pointer', fontSize: 11, fontWeight: 800 } }, 'Back to script')
          ),

          h('div', { role: 'navigation', 'aria-label': __alloT('sel.dearman.a11y_rehearsal_steps', "Rehearsal steps"), style: { display: 'grid', gridTemplateColumns: 'repeat(' + practiceParts.length + ', minmax(30px, 1fr))', gap: 5, marginBottom: 12 } },
            practiceParts.map(function(part, index) {
              var current = index === practiceIndex;
              return h('button', { key: part.letter.id, type: 'button', 'data-dearman-practice-step': index, 'data-dearman-practice-step-state': current ? 'current' : (index < practiceIndex ? 'complete' : 'upcoming'), 'aria-current': current ? 'step' : undefined,
                'aria-label': 'Practice ' + part.letter.label + ', step ' + (index + 1) + ' of ' + practiceParts.length,
                onClick: function() { movePractice(index); },
                style: { minHeight: 44, minWidth: 0, padding: '5px 3px', borderRadius: 8, border: '1px solid ' + (current ? part.letter.color : (index < practiceIndex ? '#22c55e' : '#334155')), cursor: 'pointer', background: current ? 'rgba(59,130,246,0.16)' : _deBg('#1e293b'), color: current ? _deFg(part.letter.color) : _deFg('#cbd5e1'), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1 } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 13, fontWeight: 900, lineHeight: 1 } }, index < practiceIndex && !current ? '✓' : part.letter.letter),
                h('span', { 'aria-hidden': 'true', style: { fontSize: 8.5, fontWeight: 800, lineHeight: 1.2 } }, 'Step ' + (index + 1))
              );
            })
          ),

          h('fieldset', { style: { padding: 10, borderRadius: 10, background: _deBg('#0f172a'), border: '1px solid #1e293b', margin: '0 0 12px' } },
            h('legend', { style: { color: _deFg('#e2e8f0'), fontSize: 11, fontWeight: 800, padding: '0 4px' } }, 'Choose your cue level'),
            h('div', { style: { color: _deFg('#94a3b8'), fontSize: 10.5, lineHeight: 1.5, marginBottom: 8 } }, 'Use as much support as you want. This is practice, not a test.'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 5 } },
              [
                { id: 'full', label: 'Full text' },
                { id: 'starter', label: 'Short prompt' },
                { id: 'memory', label: 'From memory' }
              ].map(function(option) {
                var selected = practiceSupport === option.id;
                return h('label', { key: option.id, style: { minHeight: 44, padding: '7px 6px', borderRadius: 8, border: '1px solid ' + (selected ? '#3b82f6' : '#334155'), background: selected ? 'rgba(59,130,246,0.18)' : _deBg('#1e293b'), color: selected ? _deFg('#bfdbfe') : _deFg('#cbd5e1'), cursor: 'pointer', fontSize: 10.5, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, textAlign: 'center' } },
                  h('input', { type: 'radio', name: 'dearman-practice-support', value: option.id, checked: selected, 'data-dearman-practice-support': option.id, onChange: function() { changePracticeSupport(option.id); }, style: { accentColor: '#2563eb', flex: '0 0 auto' } }),
                  h('span', null, option.label)
                );
              })
            ),
            h('div', { 'data-dearman-support-description': practiceSupport, style: { color: _deFg('#94a3b8'), fontSize: 10.5, lineHeight: 1.5, marginTop: 7 } }, practiceSupport === 'full'
              ? 'Show the words I drafted.'
              : (practiceSupport === 'starter'
                ? 'Show a brief reminder, not my drafted words.'
                : 'Hide my words; I can reveal them anytime.'))
          ),

          h('div', { id: 'dearman-practice-card', tabIndex: -1, 'aria-labelledby': 'dearman-practice-heading', 'aria-describedby': 'dearman-practice-cue', style: { padding: '22px 20px', borderRadius: 14, outline: '2px solid transparent', background: 'linear-gradient(145deg, rgba(59,130,246,0.13) 0%, rgba(15,23,42,0.62) 72%)', borderTop: '1px solid rgba(59,130,246,0.38)', borderRight: '1px solid rgba(59,130,246,0.38)', borderBottom: '1px solid rgba(59,130,246,0.38)', borderLeft: '5px solid ' + currentPart.letter.color, boxShadow: '0 12px 28px rgba(2,6,23,0.18)', marginBottom: 12 } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 11, marginBottom: 14 } },
              h('span', { 'aria-hidden': 'true', style: { width: 42, height: 42, borderRadius: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.06)', color: _deFg(currentPart.letter.color), fontSize: 24, fontWeight: 900, fontFamily: 'ui-monospace, monospace' } }, currentPart.letter.letter),
              h('div', null,
                h('div', { style: { color: _deFg('#94a3b8'), fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.7 } }, 'Say this part out loud'),
                h('h4', { id: 'dearman-practice-heading', style: { margin: '2px 0 0', color: _deFg(currentPart.letter.color), fontSize: 16, fontWeight: 900 } }, currentPart.letter.label)
              )
            ),
            h('p', { id: 'dearman-practice-cue', 'data-dearman-practice-text': currentPart.letter.id, 'data-dearman-practice-cue-state': cueRevealed ? 'revealed' : practiceSupport, 'aria-live': 'polite', style: { margin: 0, color: cueRevealed || practiceSupport === 'starter' ? _deFg('#e2e8f0') : _deFg('#94a3b8'), fontSize: cueRevealed ? 19 : 16, lineHeight: 1.75, fontWeight: cueRevealed ? 600 : 500, fontStyle: cueRevealed ? 'normal' : 'italic', whiteSpace: 'pre-wrap' } }, displayedCue),
            practiceSupport !== 'full' ? h('button', { type: 'button', 'data-dearman-practice-reveal': 'true', 'aria-expanded': !!d.practiceReveal, 'aria-controls': 'dearman-practice-cue', onClick: togglePracticeReveal,
              style: { minHeight: 44, marginTop: 12, padding: '8px 12px', borderRadius: 7, border: '1px solid #475569', background: _deBg('#1e293b'), color: _deFg('#cbd5e1'), cursor: 'pointer', fontSize: 11, fontWeight: 800 } }, d.practiceReveal ? 'Hide my words' : 'Reveal my words') : null
          ),

          h('div', { style: { padding: '9px 11px', borderRadius: 8, background: 'rgba(20,184,166,0.08)', border: '1px solid rgba(20,184,166,0.24)', color: _deFg('#cbd5e1'), fontSize: 11.5, lineHeight: 1.55, marginBottom: 12 } },
            h('strong', { style: { color: _deFg('#e2e8f0') } }, 'Pause and notice: '),
            'Can you say this clearly without rushing? Change the wording later if it does not sound like you.'
          ),

          h('div', { 'data-dearman-practice-controls': 'true', style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', alignItems: 'center', gap: 8 } },
            h('button', { type: 'button', disabled: practiceIndex === 0, onClick: function() { movePractice(practiceIndex - 1); },
              style: { justifySelf: 'start', minHeight: 44, padding: '9px 12px', borderRadius: 8, border: '1px solid #475569', background: _deBg('#1e293b'), color: _deFg('#cbd5e1'), cursor: practiceIndex === 0 ? 'not-allowed' : 'pointer', opacity: practiceIndex === 0 ? 0.45 : 1, fontSize: 11, fontWeight: 800 } }, 'Previous'),
            h('span', { role: 'status', 'aria-live': 'polite', style: { color: _deFg('#94a3b8'), fontSize: 10.5, fontWeight: 800, whiteSpace: 'nowrap' } }, 'Step ' + (practiceIndex + 1) + ' of ' + practiceParts.length),
            h('button', { type: 'button', 'data-dearman-practice-next': 'true', onClick: function() { practiceIndex === practiceParts.length - 1 ? finishPractice() : movePractice(practiceIndex + 1); },
              style: { justifySelf: 'end', minHeight: 44, maxWidth: '100%', overflowWrap: 'anywhere', padding: '9px 12px', borderRadius: 8, border: '1px solid #3b82f6', background: 'rgba(59,130,246,0.18)', color: _deFg('#bfdbfe'), cursor: 'pointer', fontSize: 11, fontWeight: 800 } }, practiceIndex === practiceParts.length - 1 ? 'Finish rehearsal' : 'Next: ' + practiceParts[practiceIndex + 1].letter.label)
          ),

          practiceSupport !== 'memory' ? h('details', { style: { marginTop: 14, padding: 10, borderRadius: 8, background: _deBg('#0f172a'), border: '1px solid #1e293b' } },
            h('summary', { style: { minHeight: 44, padding: '10px 0', boxSizing: 'border-box', cursor: 'pointer', color: _deFg('#94a3b8'), fontSize: 11, fontWeight: 800 } }, 'Show the full script for reference'),
            h('p', { style: { margin: '9px 0 0', color: _deFg('#cbd5e1'), fontSize: 12.5, lineHeight: 1.7, whiteSpace: 'pre-wrap' } }, buildScript())
          ) : null,
          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var script = buildScript();
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: 'rgba(59,130,246,0.10)', borderRadius: 8, border: '1px solid rgba(59,130,246,0.3)' } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _deFg('#bfdbfe'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Print or save as PDF; carry it in your pocket if it helps.'
            ),
            h('button', { type: 'button', onClick: printNow, style: { minHeight: 44, padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)', color: _deFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('script'); }, 'aria-label': __alloT('sel.dearman.a11y_back', "Back"),
              style: { minHeight: 44, padding: '8px 18px', borderRadius: 8, border: '1px solid #475569', background: _deBg('#1e293b'), color: _deFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'dearman-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _deBg('#fff'), color: _deFg('#0f172a'), borderRadius: 8, border: '1px solid #cbd5e1', fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#dearman-print-region, #dearman-print-region * { visibility: visible !important; } ' +
              '#dearman-print-region { position: absolute; left: 0; top: 0; width: 100%; background: #ffffff !important; color: #0f172a !important; box-shadow: none !important; border: none !important; padding: 0 !important; } ' +
              '#dearman-print-region * { background: transparent !important; color: #0f172a !important; border-color: #888 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid #2563eb' } },
              h('div', { style: { fontSize: 10, color: _deFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'DEAR MAN · DBT Assertive Ask'),
              h('h1', { style: { margin: 0, fontSize: 22, fontWeight: 900 } }, safeStr(d.ask) || 'My ask'),
              safeStr(d.audience) ? h('div', { style: { fontSize: 13, color: _deFg('#475569'), marginTop: 4 } }, 'For: ' + safeStr(d.audience)) : null
            ),

            // Full script first
            script ? h('div', { style: { padding: 14, background: _deBg('#dbeafe'), borderLeft: '4px solid #2563eb', marginBottom: 18 } },
              h('div', { style: { fontSize: 10, color: _deFg('#64748b'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 800, marginBottom: 4 } }, 'Full script'),
              h('p', { style: { margin: 0, color: _deFg('#0f172a'), fontSize: 13.5, lineHeight: 1.75, whiteSpace: 'pre-wrap' } }, script)
            ) : null,

            // Step-by-step breakdown
            LETTERS.map(function(L) {
              var v = respStr(d.responses, L.id);
              if (!v || !v.trim()) return null;
              return h('div', { key: L.id, style: { marginBottom: 12, pageBreakInside: 'avoid' } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 4, marginBottom: 6, background: _dePrintFill(L.color), border: _deHC ? '1px solid #ffff00' : 'none', color: _deFg('#fff') } },
                  h('span', { style: { fontSize: 14, fontWeight: 900, fontFamily: 'ui-monospace, monospace' } }, L.letter),
                  h('span', { style: { fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, L.label)
                ),
                h('p', { style: { margin: '0 8px', color: _deFg('#0f172a'), fontSize: 13, lineHeight: 1.65, whiteSpace: 'pre-wrap' } }, v)
              );
            }),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 9, color: _deFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'DEAR MAN from Linehan, M. M. (2014), DBT Skills Training Manual (Interpersonal Effectiveness module). ',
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
          (typeof window === 'object' && window && window.SelHubStandards && typeof window.SelHubStandards.render === 'function' ? window.SelHubStandards.render('dearMan', h, ctx) : null),

          h('div', { style: { padding: 16, borderRadius: 12, background: _deBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _deFg('#93c5fd'), fontSize: 16 } }, 'What DEAR MAN is'),
            h('p', { style: { margin: '0 0 10px', color: _deFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'DEAR MAN is a script for assertive asking. Assertive does NOT mean aggressive: it means clear, direct, and respectful both of you and of the person you are asking. The opposite of assertive is either avoidant (hinting, hoping they figure it out, or just not saying it) or aggressive (demanding, threatening, escalating). DEAR MAN gives you a structure for the middle path.'
            ),
            h('p', { style: { margin: 0, color: _deFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'Each letter is a step: Describe the situation factually, Express your feelings, Assert your ask clearly, Reinforce the positive outcome for them, stay Mindful (do not get derailed), Appear confident (body language and voice), Negotiate (be willing to bend on how, not on the core).'
            )
          ),

          // GIVE and FAST modifiers
          h('div', { style: { padding: 16, borderRadius: 12, background: _deBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _deFg('#93c5fd'), fontSize: 16 } }, 'GIVE and FAST: the two modifiers'),
            h('p', { style: { margin: '0 0 10px', color: _deFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'DEAR MAN focuses on getting the result. DBT offers two companion skills you can layer on:'),
            h('div', { style: { padding: 10, borderRadius: 8, background: _deBg('#1e293b'), marginBottom: 8 } },
              h('div', { style: { fontSize: 12, fontWeight: 800, color: _deFg('#22c55e'), marginBottom: 6 } }, '🤝 GIVE — relationship-preserving'),
              h('div', { style: { fontSize: 12, color: _deFg('#cbd5e1'), lineHeight: 1.65 } },
                h('div', null, h('strong', null, 'G'), 'entle: no attacks, no threats'),
                h('div', null, h('strong', null, 'I'), 'nterested: listen to their side'),
                h('div', null, h('strong', null, 'V'), 'alidate: acknowledge their feelings'),
                h('div', null, h('strong', null, 'E'), 'asy manner: a little humor, no smirk')
              )
            ),
            h('div', { style: { padding: 10, borderRadius: 8, background: _deBg('#1e293b') } },
              h('div', { style: { fontSize: 12, fontWeight: 800, color: _deFg('#a855f7'), marginBottom: 6 } }, '⚖️ FAST — self-respect-preserving'),
              h('div', { style: { fontSize: 12, color: _deFg('#cbd5e1'), lineHeight: 1.65 } },
                h('div', null, h('strong', null, 'F'), 'air: to you AND to them'),
                h('div', null, h('strong', null, 'A'), 'pologies: no over-apologizing for asking'),
                h('div', null, h('strong', null, 'S'), 'tick to values: do not abandon what you actually believe to get the result'),
                h('div', null, h('strong', null, 'T'), 'ruthful: do not exaggerate or invent reasons')
              )
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _deBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _deFg('#93c5fd'), fontSize: 16 } }, 'Where DEAR MAN comes from'),
            h('p', { style: { margin: 0, color: _deFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'DEAR MAN is part of the Interpersonal Effectiveness module of Dialectical Behavior Therapy (DBT), developed by Marsha Linehan starting in the 1980s. Linehan developed DBT for people who experience emotion intensely; the Interpersonal Effectiveness skills are designed to help people communicate clearly when emotion makes that hard. DEAR MAN is widely used in school counseling, family therapy, and DBT skills groups; it is probably the single most-taught communication script in clinical mental health right now.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _deBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _deFg('#93c5fd'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _deFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources for DEAR MAN and DBT Interpersonal Effectiveness.'),
            sourceCard('Linehan, M. M. (2014)', 'DBT Skills Training Manual (2nd ed.), Guilford Press', 'The standard manual; DEAR MAN is in the Interpersonal Effectiveness module.', null),
            sourceCard('Linehan, M. M. (2014)', 'DBT Skills Training Handouts and Worksheets (2nd ed.), Guilford Press', 'Practical worksheets including DEAR MAN handouts and the GIVE/FAST modifiers.', null),
            sourceCard('Rathus, J. H. and Miller, A. L. (2015)', 'DBT Skills Manual for Adolescents, Guilford Press', 'Adolescent adaptation of DBT skills, with DEAR MAN scripts written for teens.', null),
            sourceCard('Behavioral Tech', 'behavioraltech.org', 'Linehan-founded DBT training organization.', 'https://behavioraltech.org/'),
            sourceCard('DBT Self Help', 'dbtselfhelp.com', 'Free open educational resource covering DEAR MAN and the modifiers.', 'https://dbtselfhelp.com/')
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _deFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _deFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'DEAR MAN works best when the other person is willing to hear you, even if they will not agree. With someone abusive or unsafe, DEAR MAN is the WRONG tool; safety comes first, and the conversation should include an adult who can hold it.'),
              h('li', null, 'A perfectly executed DEAR MAN can still get a no. The skill is in the asking, not in guaranteeing the result. Often the same ask succeeds with a different listener or at a different time.'),
              h('li', null, 'Practice matters. The first time you try a DEAR MAN in the wild, your voice will likely be shakier than in the script. That is normal. The fifth time will be different.'),
              h('li', null, 'For students who have been socialized to defer (girls, students of color, disabled students), DEAR MAN can feel transgressive at first. That feeling is information; it is not a sign you are doing it wrong.'),
              h('li', null, 'The mnemonic is a tool, not a religion. Skip steps that do not fit. If "Reinforce" feels manipulative for a specific situation, leave it out. The goal is clarity, not formula.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(59,130,246,0.10)', borderTop: '1px solid rgba(59,130,246,0.3)', borderRight: '1px solid rgba(59,130,246,0.3)', borderBottom: '1px solid rgba(59,130,246,0.3)', borderLeft: '3px solid #3b82f6', fontSize: 12.5, color: _deFg('#bfdbfe'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'DEAR MAN pairs naturally with the Self-Advocacy tool in this SEL Hub. A useful Crew protocol: each student picks a real low-stakes ask, builds the DEAR MAN script in this tool, then pair-practices with a partner playing the listener. Build the muscle on small asks before students need it on big ones. Note: many students benefit from building DEAR MAN scripts with a counselor before family conversations.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _deBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _deFg('#93c5fd'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { display: 'inline-flex', alignItems: 'center', minHeight: 44, fontSize: 13, color: _deFg('#bfdbfe'), fontWeight: 700, textDecoration: 'underline', marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _deFg('#bfdbfe'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _deFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var _deReducedMotion = false;
      try {
        _deReducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch (_) {}

      var body;
      if (view === 'script') body = renderScript();
      else if (view === 'practice') body = renderPractice();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderHome();

      return h('div', { style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.dearman.a11y_dear_man_script_builder', "DEAR MAN script builder") },
        header(),
        navTabs(),
        d._crisisTier >= 3
          ? ((typeof window === 'object' && window && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
              ? h('div', { style: { marginBottom: 12 } }, window.SelHub.renderCrisisResources(h, _dmBand))
              : h('div', { role: 'alert', style: { marginBottom: 12, padding: 12, borderRadius: 10, background: _deHC ? '#000000' : 'rgba(239,68,68,0.12)', border: '1px solid ' + (_deHC ? '#ffff00' : '#ef4444'), color: _deFg('#fde68a'), fontSize: 13, lineHeight: 1.6 } },
                  'You do not have to carry this alone. Call or text 988 (Suicide and Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in immediate danger.'))
          : null,
        h('div', { id: 'dearman-panel-' + view, role: 'tabpanel', 'aria-labelledby': 'dearman-tab-' + view, tabIndex: 0 },
          h('div', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', 'aria-label': __alloT('sel.dearman.a11y_dear_man_progress', "DEAR MAN progress"), style: { marginBottom: 12, padding: '8px 12px', borderRadius: 8, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.22)', color: _deFg('#bfdbfe'), fontSize: 11, lineHeight: 1.5 } },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' } },
              h('span', null, dearManProgressText),
              h('span', { 'aria-hidden': 'true', style: { color: _deFg('#94a3b8'), fontWeight: 800, whiteSpace: 'nowrap' } }, draftedSteps + ' / ' + LETTERS.length)
            ),
            h('div', { role: 'progressbar', 'aria-label': __alloT('sel.dearman.a11y_drafting_progress', "Drafting progress"), 'aria-valuemin': 0, 'aria-valuemax': LETTERS.length, 'aria-valuenow': draftedSteps, 'aria-valuetext': dearManProgressText, 'data-dearman-progress': draftedSteps,
              style: { height: 5, borderRadius: 999, background: 'rgba(148,163,184,0.18)', overflow: 'hidden', marginTop: 7 } },
              h('div', { 'aria-hidden': 'true', style: { width: ((draftedSteps / LETTERS.length) * 100) + '%', height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #2563eb 0%, #22c55e 100%)', transition: _deReducedMotion ? 'none' : 'width 180ms ease' } })
            )
          ),
          body
        )
      );
    }
  });

})();
