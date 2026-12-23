// ═══════════════════════════════════════════════════════════════
// sel_tool_sleep.js — Sleep & Rest Lab
// Sleep needs change as children grow: common guidance is 9-12 hours for ages 6-12
// and 8-10 hours for ages 13-18. Insufficient sleep affects mood, anxiety, immune
// function, learning, and daytime safety. The tool adapts its guidance by grade band.
// This tool: psychoeducation, sleep self-assessment, sleep diary, evidence-based sleep skills, common barriers, and clear clinician signals.
// This tool: psychoeducation, sleep self-assessment, sleep diary,
// evidence-based sleep hygiene + CBT-I-adjacent skills, common
// barriers and what helps each, when to see a clinician.
// Sources: AAP, CDC, National Sleep Foundation, Stanford Sleep
// Medicine, Mary Carskadon (adolescent sleep researcher).
// Registered tool ID: "sleep"
// Category: self-regulation
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('sleep'))) {
(function() {
  'use strict';

  (function() {
    if (typeof document === 'undefined' || !document.body) return;
    if (!document.getElementById('allo-live-sleep')) {
      var liveRegion = document.createElement('div');
      liveRegion.id = 'allo-live-sleep';
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.setAttribute('role', 'status');
      liveRegion.className = 'sr-only';
      liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
      document.body.appendChild(liveRegion);
    }
    if (document.head && !document.getElementById('allo-sleep-a11y-css')) {
      var st = document.createElement('style');
      st.id = 'allo-sleep-a11y-css';
      st.textContent =
        '.selh-sleep button:focus-visible, .selh-sleep a:focus-visible, .selh-sleep input:focus-visible, .selh-sleep textarea:focus-visible, .selh-sleep [tabindex]:focus-visible { outline: 3px solid #818cf8; outline-offset: 2px; }' +
        '.selh-sleep button, .selh-sleep a, .selh-sleep input[type="range"] { touch-action: manipulation; }' +
        '.selh-sleep button:not(:disabled) { transition: transform 140ms ease, filter 140ms ease, background 140ms ease, border-color 140ms ease; }' +
        '.selh-sleep button:not(:disabled):hover { filter: brightness(1.06); }' +
        '@media (prefers-reduced-motion: reduce) { .selh-sleep * { transition: none !important; animation: none !important; } }' +
        '@media (forced-colors: active) { .selh-sleep button, .selh-sleep a { border: 1px solid ButtonText !important; } .selh-sleep :focus-visible { outline: 3px solid Highlight !important; } }';
      document.head.appendChild(st);
    }
  })();

  function isImeComposing(e) {
    return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
  }

  // Barriers + what helps
  var BARRIERS = [
    { id: 'screens', label: 'Screens at night', icon: '📱', color: '#3b82f6',
      what: 'Phones, tablets, and computers emit blue light that suppresses melatonin (the sleep hormone). Beyond the light, the CONTENT (social media, gaming, anxious news) keeps the brain activated.',
      helps: [
        'Hard rule: phone leaves the bedroom 60 minutes before sleep. Not in pocket; in another room.',
        'If you must use a screen, switch it to night mode AND keep it dim AND avoid socials.',
        'A real book or paper journal in the last 30 minutes is one of the most effective changes most people can make.'
      ]
    },
    { id: 'caffeine', label: 'Caffeine too late', icon: '☕', color: '#a16207',
      what: 'Caffeine has a half-life of 5-6 hours, meaning a 3pm energy drink is still HALF in your system at 9pm. Adolescent metabolism is variable.',
      helps: [
        'No caffeine after noon if you struggle to fall asleep.',
        'Be honest about hidden caffeine: many "energy" drinks, some teas, chocolate.',
        'If you need an afternoon boost, try a 10-minute walk, cold water on your face, or a brief nap (under 20 min, before 3pm).'
      ]
    },
    { id: 'schedule', label: 'Inconsistent schedule', icon: '⏰', color: '#0ea5e9',
      what: 'Your body has an internal clock (circadian rhythm) that LEARNS your sleep schedule. If you go to bed at 10pm on weekdays and 2am on weekends, your body never settles. Sunday-night insomnia is the result.',
      helps: [
        'Pick a target bedtime and wake time. Keep them within 1 hour even on weekends.',
        'The wake time matters more than the bedtime. If you wake at the same time daily, sleep tends to align.',
        'For adolescents whose biology shifts late: this is real (Carskadon\'s research), not laziness. Negotiate for sleep, not against your body.'
      ]
    },
    { id: 'stress', label: 'Stress / racing thoughts', icon: '🌪️', color: '#a855f7',
      what: 'When you lie down, the constant input from your day drops away — and the brain starts going. Worry, replay, anxiety. This is one of the most common reasons adolescents do not fall asleep.',
      helps: [
        'Worry time BEFORE bed (15-20 min, sitting up, not in bed). See the Anxiety Toolkit.',
        'Write down what is on your mind on paper. Externalize it.',
        'If you have been in bed more than 20 minutes unable to sleep: get UP, do something boring in dim light, come back when sleepy. (CBT-I "stimulus control.")'
      ]
    },
    { id: 'env', label: 'Bedroom environment', icon: '🛏️', color: '#22c55e',
      what: 'Bedrooms that are bright, warm, loud, or cluttered work against sleep. The brain reads the environment for "is it safe to sleep?"',
      helps: [
        'Cool (65-68°F / 18-20°C). Bodies sleep better cool.',
        'Dark. Blackout curtains or a sleep mask. Even small amounts of light disrupt deep sleep.',
        'Quiet. White noise, a fan, or earplugs if your environment is loud.',
        'Bed = sleep only. Not homework, not phone, not snacks. Train your brain to associate the bed with sleep.'
      ]
    },
    { id: 'naps', label: 'Long or late naps', icon: '😴', color: '#ef4444',
      what: 'A nap longer than 20-30 min, or any nap after 3pm, can mess with that night\'s sleep by reducing "sleep pressure" (the buildup of need-to-sleep that makes you tired at bedtime).',
      helps: [
        'If you nap: under 20 minutes, before 3pm.',
        'For most adolescents, ditching the nap entirely sleeps better at night.',
        'EXCEPTION: if you are catastrophically sleep-deprived (under 4 hours), a 20-min nap is better than nothing.'
      ]
    },
    { id: 'food', label: 'Late or heavy meals', icon: '🍔', color: '#f59e0b',
      what: 'Large meals close to bedtime keep the digestive system working when it should be slowing. Spicy and high-sugar foods also disrupt sleep architecture.',
      helps: [
        'Try to finish dinner 2-3 hours before bed.',
        'If hungry at bedtime, a light snack (small piece of cheese, banana, oats) is fine.',
        'Avoid alcohol and high-sugar foods late. They fragment sleep even when they make you feel sleepy.'
      ]
    },
    { id: 'medical', label: 'A medical / mental health condition', icon: '⚕️', color: '#dc2626',
      what: 'Some sleep problems are medical and not solved by sleep hygiene: sleep apnea, restless leg syndrome, narcolepsy, severe insomnia, depression, anxiety disorders, PTSD, ADHD, chronic pain.',
      helps: [
        'If you snore loudly, gasp in your sleep, or feel exhausted even after "enough" sleep: ask a doctor about sleep apnea screening.',
        'If you have racing thoughts that have not responded to the techniques in this tool: the underlying anxiety needs treatment.',
        'If sleep problems are severe or persistent (months), see a doctor. Sleep disorders are treatable.'
      ]
    }
  ];

  // 7 self-check items
  var SELF_CHECK = [
    { id: 'sc1', text: 'How many hours of sleep are you typically getting on a school night?', min: 4, max: 12, suffix: 'hrs', defaultV: 7 },
    { id: 'sc2', text: 'How long does it take you to fall asleep most nights, in minutes?', min: 0, max: 120, suffix: 'min', defaultV: 20 },
    { id: 'sc3', text: 'How many times do you wake up in the middle of the night?', min: 0, max: 8, suffix: 'times', defaultV: 1 },
    { id: 'sc4', text: 'How rested do you feel waking up? (0 = exhausted, 10 = fully rested)', min: 0, max: 10, suffix: '/10', defaultV: 5 },
    { id: 'sc5', text: 'How well do you function during the day? (0 = totally fried, 10 = sharp)', min: 0, max: 10, suffix: '/10', defaultV: 5 },
    { id: 'sc6', text: 'How many hours do you sleep on weekends?', min: 4, max: 14, suffix: 'hrs', defaultV: 9 },
    { id: 'sc7', text: 'Hours of screen time in bed in the last hour before sleep?', min: 0, max: 4, suffix: 'hrs', defaultV: 1 }
  ];

  var SLEEP_GUIDANCE = {
    elementary: {
      minHours: 9,
      label: 'For ages 6-12, the usual sleep range is 9-12 hours per 24 hours.',
      title: 'Sleep helps your growing brain and body.',
      intro: 'Sleep supports learning, mood, attention, and physical health. For ages 6-12, the usual range is 9-12 hours per 24 hours. This lab is a pattern check; ask a trusted adult to help with any changes.'
    },
    middle: {
      minHours: 8,
      label: 'For ages 13-18, the usual sleep range is 8-10 hours per 24 hours.',
      title: 'Sleep is not optional. It is foundation.',
      intro: 'During puberty, the body clock often shifts later. For ages 13-18, the usual range is 8-10 hours per 24 hours. This lab helps you spot patterns, not grade yourself.'
    },
    high: {
      minHours: 8,
      label: 'For ages 13-18, the usual sleep range is 8-10 hours per 24 hours.',
      title: 'Sleep is not optional. It is foundation.',
      intro: 'For ages 13-18, the usual range is 8-10 hours per 24 hours. About 3 in 4 US high schoolers get less. This lab helps you spot patterns, not grade yourself.'
    }
  };
  function defaultState() {
    return {
      view: 'home',
      selfCheck: {},          // itemId -> number
      diary: [],              // [{date, bedtime, waketime, hours, quality, notes, experiment}]
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  window.SelHub.registerTool('sleep', {
    icon: '😴',
    label: 'Sleep & Rest',
    desc: 'Age-aware sleep psychoeducation for K-12: age-based sleep guidance, a self-check, sleep diary, common barriers and what works for each, and clear signals for when to ask a trusted adult or clinician. From CDC, AAP, National Sleep Foundation, and Carskadon research.',
    color: 'indigo',
    category: 'self-regulation',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _sleT = (ctx && ctx.theme) || {};
      var _sleHC = !!_sleT.isContrast, _sleL = !_sleHC && !_sleT.isDark;
      var _sle_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _sle_BGH = {'#0f172a':'#000000','#1e293b':'#000000','#0ea5e9':'#000000','#fff':'#000000','#4f46e5':'#000000'};
      var _sle_FGL = {'#cbd5e1':'#334155','#a5b4fc':'#3730a3','#94a3b8':'#475569','#64748b':'#475569','#c7d2fe':'#312e81','#e2e8f0':'#1e293b','#fca5a5':'#991b1b','#fde68a':'#92400e','#86efac':'#166534','#fcd34d':'#78350f','#bbf7d0':'#166534','#bae6fd':'#075985','#e9d5ff':'#581c87','#22c55e':'#15803d','#f59e0b':'#b45309','#0ea5e9':'#0369a1'}, _sle_FGH = {'#0ea5e9':'#ffff00','#22c55e':'#ffff00','#f59e0b':'#ffff00','#e9d5ff':'#ffff00','#cbd5e1':'#ffff00','#a5b4fc':'#ffff00','#94a3b8':'#ffff00','#c7d2fe':'#ffff00','#e2e8f0':'#ffff00','#fca5a5':'#ffff00','#bbf7d0':'#ffff00','#fde68a':'#ffff00','#bae6fd':'#ffff00','#86efac':'#ffff00','#fff':'#ffff00','#fcd34d':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00','#475569':'#ffff00'};
      var _sle_BDL = {'#334155':'#cbd5e1','#1e293b':'#e2e8f0','#475569':'#cbd5e1','#6366f1':'#4338ca','#22c55e':'#15803d','#f59e0b':'#b45309','#0ea5e9':'#0369a1','#ef4444':'#b91c1c','#a855f7':'#7e22ce','#3b82f6':'#1d4ed8','#ec4899':'#be185d'}, _sle_BDH = {'#334155':'#ffff00','#1e293b':'#ffff00','#6366f1':'#ffff00','#ef4444':'#ffff00','#22c55e':'#ffff00','#f59e0b':'#ffff00','#0ea5e9':'#ffff00','#a855f7':'#ffff00','#3b82f6':'#ffff00','#ec4899':'#ffff00','#475569':'#ffff00','#cbd5e1':'#ffff00','#4f46e5':'#ffff00','#e2e8f0':'#ffff00'};
      var _sleBg = function(h){ return _sleHC ? (_sle_BGH[h]||h) : (_sleL ? (_sle_BGL[h]||h) : h); };
      var _sleFg = function(h){ return _sleHC ? (_sle_FGH[h]||h) : (_sleL ? (_sle_FGL[h]||h) : h); };
      var _sleBd = function(h){ return _sleHC ? (_sle_BDH[h]||h) : (_sleL ? (_sle_BDL[h]||h) : h); };
      // accent text needs 300/400 on dark, 700 on light, and #ffff00 in HC (1.4.3)
      var _sleInk = function(c){
        if (_sleHC) return '#ffff00';
        var k = String(c).toLowerCase();
        if (_sleL) return ({'#6366f1':'#4338ca','#4f46e5':'#4338ca','#a855f7':'#7e22ce','#9333ea':'#7e22ce','#7c3aed':'#6d28d9','#8b5cf6':'#6d28d9','#3b82f6':'#1d4ed8','#2563eb':'#1d4ed8','#ef4444':'#b91c1c','#dc2626':'#b91c1c','#059669':'#047857','#10b981':'#047857','#22c55e':'#15803d','#16a34a':'#15803d','#0891b2':'#0e7490','#0ea5e9':'#0369a1','#0284c7':'#0369a1','#0d9488':'#0f766e','#ec4899':'#be185d','#db2777':'#be185d','#f59e0b':'#b45309','#a16207':'#854d0e','#b45309':'#92400e','#64748b':'#475569'}[k] || c);
        return ({'#6366f1':'#818cf8','#4f46e5':'#818cf8','#a855f7':'#c084fc','#9333ea':'#c084fc','#7c3aed':'#a78bfa','#8b5cf6':'#a78bfa','#3b82f6':'#60a5fa','#2563eb':'#60a5fa','#ef4444':'#f87171','#dc2626':'#f87171','#059669':'#34d399','#10b981':'#34d399','#16a34a':'#4ade80','#0891b2':'#22d3ee','#0284c7':'#38bdf8','#0d9488':'#2dd4bf','#ec4899':'#f472b6','#db2777':'#f472b6','#64748b':'#94a3b8','#475569':'#94a3b8','#a16207':'#fbbf24','#b45309':'#fbbf24'}[k] || c);
      };
      // white text needs a 700-weight fill (1.4.3); HC uses solid black + yellow border
      var _sleSolid = function(c){ return _sleHC ? '#000000' : ({'#0ea5e9':'#0369a1','#38bdf8':'#0369a1','#0284c7':'#0369a1','#f59e0b':'#b45309','#fbbf24':'#b45309','#d97706':'#b45309','#22c55e':'#15803d','#16a34a':'#15803d','#4ade80':'#15803d','#10b981':'#047857','#059669':'#047857','#ef4444':'#b91c1c','#f87171':'#b91c1c','#dc2626':'#b91c1c','#fb7185':'#be123c','#3b82f6':'#1d4ed8','#60a5fa':'#1d4ed8','#6366f1':'#4338ca','#818cf8':'#4338ca','#a855f7':'#7e22ce','#a78bfa':'#6d28d9','#8b5cf6':'#6d28d9','#ec4899':'#be185d','#f472b6':'#be185d','#14b8a6':'#0f766e','#0d9488':'#0f766e','#06b6d4':'#0e7490','#0891b2':'#0e7490','#f97316':'#c2410c'}[String(c).toLowerCase()] || c); };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData || {};
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var onSafetyFlag = ctx.onSafetyFlag || null;

      var d = labToolData.sleep || defaultState();
      var _sleBand = (ctx && ctx.gradeBand) || 'high';
      var _sleGuidance = SLEEP_GUIDANCE[_sleBand] || SLEEP_GUIDANCE.high;
      function setS(patch) {
        if (typeof setLabToolData !== 'function') return;
        setLabToolData(function(prev) {
          var prior = (prev && prev.sleep) || defaultState();
          var next = Object.assign({}, prior, patch);
          next.lastUpdated = todayISO();
          return Object.assign({}, prev, { sleep: next });
        });
      }
      function announceSL(msg) {
        if (!msg) return;
        if (ctx && typeof ctx.announceToSR === 'function') {
          try { ctx.announceToSR(msg); } catch (_) {}
        }
        if (typeof document === 'undefined') return;
        var region = document.getElementById('allo-live-sleep');
        if (!region) return;
        region.textContent = '';
        setTimeout(function() { region.textContent = msg; }, 30);
      }
      function scanSleepText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed || !window.SelHub) return false;
        var blocked = false;
        if (typeof window.SelHub.safeRehearseCheck === 'function') {
          var chk = window.SelHub.safeRehearseCheck(trimmed, { toolId: 'sleep', onSafetyFlag: onSafetyFlag });
          if (chk && chk.action === 'block') blocked = true;
        }
        if (!blocked && typeof window.SelHub.scanForCrisis === 'function') {
          var scan = window.SelHub.scanForCrisis(trimmed);
          if (scan && scan.triggered) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'sleep', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
        }
        if (blocked) {
          setS({ _crisisTier: 3 });
          if (typeof window.SelHub.showCrisisModal === 'function') {
            window.SelHub.showCrisisModal({ toolName: 'Sleep & Rest', contentSnippet: trimmed });
          }
        }
        return blocked;
      }
      var view = d.view || 'home';
      var SLE_TAB_LABELS = { home: 'Why it matters', check: 'My sleep check', barriers: 'Barriers', diary: 'Sleep diary', print: 'Print', about: 'About' };
      function goto(v, label) {
        setS({ view: v });
        var sec = label || SLE_TAB_LABELS[v] || v;
        if (sec) announceSL(sec + ' section shown');
      }
      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _sleFg('#a5b4fc'), fontSize: 22, fontWeight: 900 } }, '😴 Sleep & Rest'),
            h('div', { style: { fontSize: 12, color: _sleFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'The most under-rated public-health intervention.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'home', label: 'Why it matters', icon: '😴' },
          { id: 'check', label: 'My sleep check', icon: '✓' },
          { id: 'barriers', label: 'Barriers', icon: '🚧' },
          { id: 'diary', label: 'Sleep diary', icon: '📓' },
          { id: 'print', label: 'Print', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.sleep.a11y_sleep_sections', "Sleep sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t) {
            var active = view === t.id;
            var tabIndex = tabs.indexOf(t);
            return h('button', {
              type: 'button',
              key: t.id,
              id: 'sleep-tab-' + t.id,
              'aria-controls': 'sleep-panel-' + t.id,
              tabIndex: active ? 0 : -1,
              onClick: function() { goto(t.id, t.label); },
              onKeyDown: function(event) {
                if (isImeComposing(event)) return;
                var nextIndex = tabIndex;
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (tabIndex + 1) % tabs.length;
                else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (tabIndex - 1 + tabs.length) % tabs.length;
                else if (event.key === 'Home') nextIndex = 0;
                else if (event.key === 'End') nextIndex = tabs.length - 1;
                else return;
                event.preventDefault();
                goto(tabs[nextIndex].id, tabs[nextIndex].label);
                setTimeout(function() {
                  var nextTab = document.getElementById('sleep-tab-' + tabs[nextIndex].id);
                  if (nextTab) nextTab.focus();
                }, 0);
              },
              role: 'tab', 'aria-selected': active,
              style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _sleBd(active ? '#6366f1' : '#334155'),
                background: active ? (_sleHC ? '#000000' : (_sleL ? '#e0e7ff' : 'rgba(99,102,241,0.18)')) : _sleBg('#1e293b'),
                color: active ? _sleFg('#c7d2fe') : _sleFg('#cbd5e1'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', {
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _sleBg('#0f172a'), border: '1px solid ' + _sleBd('#334155'), fontSize: 11, color: _sleFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'Persistent sleep problems are not a willpower test. If they last 4+ weeks, or you snore/gasp, feel exhausted despite enough time in bed, or sleep problems affect safety or daily life, tell a trusted adult and ask about a doctor or sleep specialist.'
        );
      }

      // ═══════════════════════════════════════════════════════════
      // HOME — why sleep matters
      // ═══════════════════════════════════════════════════════════
      function renderHome() {
        var cardEdge = '1px solid ' + _sleBd('#1e293b');
        var impactItems = _sleBand === 'elementary'
          ? [
              'Mood and emotional regulation',
              'Attention, memory, and learning',
              'Immune function and physical recovery',
              'Energy and daytime participation',
              'Appetite and overall physical wellbeing'
            ]
          : [
              'Mood and emotional regulation',
              'Anxiety (sleep loss and anxiety can reinforce each other)',
              'Memory and learning',
              'Reaction time and daytime safety',
              'Immune function and recovery',
              'Appetite and physical wellbeing',
              'Risk-taking and impulsive choices'
            ];

        return h('div', null,
          h('div', { style: { padding: 18, borderRadius: 14, background: _sleHC ? '#000000' : (_sleL ? '#eef2ff' : 'linear-gradient(135deg, rgba(99,102,241,0.16) 0%, rgba(15,23,42,0.4) 60%)'), border: '1px solid ' + (_sleHC ? '#ffff00' : (_sleL ? '#c7d2fe' : 'rgba(99,102,241,0.4)')), marginBottom: 14 } },
            h('div', { style: { fontSize: 22, fontWeight: 900, color: _sleFg('#c7d2fe'), marginBottom: 4 } }, _sleGuidance.title),
            h('p', { style: { margin: 0, color: _sleFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.7 } }, _sleGuidance.intro)
          ),

          h('div', { style: { padding: 14, borderRadius: 10, background: _sleBg('#0f172a'), borderTop: cardEdge, borderRight: cardEdge, borderBottom: cardEdge, borderLeft: '3px solid ' + _sleBd('#6366f1'), marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _sleFg('#c7d2fe'), marginBottom: 10 } }, 'How sleep and body clocks work'),
            h('p', { style: { margin: '0 0 8px', color: _sleFg('#e2e8f0'), fontSize: 13, lineHeight: 1.7 } },
              _sleBand === 'elementary'
                ? 'Sleep supports learning, memory, mood, attention, and physical recovery. Sleep needs change as you grow, so the goal is a steady pattern that fits your body and life.'
                : 'During puberty, the body clock often shifts later. This is biology, not laziness. A student who is wide awake at 11pm and groggy at 7am may be working against a real body-clock shift.'
            ),
            h('p', { style: { margin: 0, color: _sleFg('#e2e8f0'), fontSize: 13, lineHeight: 1.7 } },
              'Schedules, noise, caregiving, homework, jobs, and school start times can all compete with sleep. Some barriers are structural, not a personal failure. Use the Barriers tab to choose one change you can control and ask an adult for help with the rest.'
            )
          ),

          h('div', { style: { padding: 14, borderRadius: 10, background: _sleBg('#0f172a'), borderTop: cardEdge, borderRight: cardEdge, borderBottom: cardEdge, borderLeft: '3px solid ' + _sleBd('#ef4444'), marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _sleFg('#fca5a5'), marginBottom: 8 } }, 'What too little sleep can affect'),
            h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _sleFg('#e2e8f0'), fontSize: 13, lineHeight: 1.85 } },
              impactItems.map(function(item, i) { return h('li', { key: i }, item); })
            )
          ),

          h('div', { style: { fontSize: 11, color: _sleFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginTop: 14 } }, 'Tools in this lab'),
          stepCard('Quick sleep check', 'Seven questions to see where your sleep is right now. Takes about 2 minutes.', function() { goto('check', 'My sleep check'); }, '#22c55e'),
          stepCard('Common barriers', 'Eight common barriers, with practical ideas. Pick one change to test for a week.', function() { goto('barriers', 'Barriers'); }, '#f59e0b'),
          stepCard('Sleep diary', 'Track sleep for 1-2 weeks to find patterns. Add the one change you are testing so you can review what helped.', function() { goto('diary', 'Sleep diary'); }, '#0ea5e9'),

          softPointer()
        );
      }
      function stepCard(title, blurb, onClick, color) {
        var edge = '1px solid ' + _sleBd('#1e293b');
        return h('button', { type: 'button', onClick: onClick, 'aria-label': title,
          style: { width: '100%', minHeight: 52, textAlign: 'left', padding: 14, borderRadius: 10, borderTop: edge, borderRight: edge, borderBottom: edge, borderLeft: '4px solid ' + _sleBd(color), background: _sleBg('#0f172a'), cursor: 'pointer', marginBottom: 8, color: _sleFg('#e2e8f0') } },
          h('div', { style: { fontSize: 14, fontWeight: 800, color: _sleFg(color), marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _sleFg('#94a3b8'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // SELF-CHECK
      // ═══════════════════════════════════════════════════════════
      function renderCheck() {
        var cardEdge = '1px solid ' + _sleBd('#1e293b');
        var greenEdge = '1px solid ' + (_sleHC ? '#ffff00' : (_sleL ? '#bbf7d0' : 'rgba(34,197,94,0.3)'));
        function setItem(id, val, label) {
          var sc = Object.assign({}, (d.selfCheck || {}));
          sc[id] = val;
          setS({ selfCheck: sc });
          if (label) announceSL(label);
        }

        var sc = d.selfCheck || {};
        var schoolNight = sc.sc1;
        var fallAsleep = sc.sc2;
        var rested = sc.sc4;
        var dailyFunc = sc.sc5;
        var weekendDelta = (sc.sc6 !== undefined && schoolNight !== undefined) ? sc.sc6 - schoolNight : null;
        var screens = sc.sc7;

        var flags = [];
        if (schoolNight !== undefined && schoolNight < _sleGuidance.minHours) flags.push({ severity: 'warning', text: 'Your school-night sleep is below the age-based guide. ' + _sleGuidance.label + ' Use this as a conversation starter, not a grade.' });
        if (fallAsleep !== undefined && fallAsleep > 30) flags.push({ severity: 'warning', text: 'Taking more than 30 minutes to fall asleep regularly is a CBT-I flag. Look at the Barriers tab — stress and screens are the usual culprits.' });
        if (rested !== undefined && rested <= 4 && dailyFunc !== undefined && dailyFunc <= 4) {
          flags.push({ severity: 'alert', text: 'Low rested rating + low daily function = real impact. Time to take this seriously.' });
        } else if (rested !== undefined && rested <= 4) {
          flags.push({ severity: 'alert', text: 'Low rested rating — waking up unrefreshed regularly is worth discussing with a trusted adult or clinician.' });
        } else if (dailyFunc !== undefined && dailyFunc <= 4) {
          flags.push({ severity: 'alert', text: 'Low daytime functioning — sleep loss is affecting your focus, mood, or energy during the day.' });
        }
        if (weekendDelta !== null && weekendDelta >= 3) flags.push({ severity: 'warning', text: 'Sleeping ' + weekendDelta + ' more hours on weekends than weekdays. Your body is paying back the debt; this is called "social jet lag." Try to narrow the gap.' });
        if (screens !== undefined && screens >= 1) flags.push({ severity: 'info', text: screens + ' hour(s) of screens in the last hour before bed is a high-impact change you could make. See the Screens barrier.' });

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _sleHC ? '#000000' : (_sleL ? '#f0fdf4' : 'rgba(34,197,94,0.10)'), borderTop: greenEdge, borderRight: greenEdge, borderBottom: greenEdge, borderLeft: '3px solid ' + _sleBd('#22c55e'), marginBottom: 14, fontSize: 12.5, color: _sleFg('#bbf7d0'), lineHeight: 1.65 } },
            h('strong', null, '✓ Quick sleep check. '),
            _sleGuidance.label + ' Use a typical week, not your best or worst. This is a pattern check, not a diagnosis. You can skip any question.'
          ),

          SELF_CHECK.map(function(item) {
            var v = sc[item.id];
            var hasV = v !== undefined && v !== null;
            var curV = hasV ? v : item.defaultV;
            return h('div', { key: item.id, style: { padding: 14, borderRadius: 10, background: _sleBg('#0f172a'), borderTop: cardEdge, borderRight: cardEdge, borderBottom: cardEdge, borderLeft: '3px solid ' + _sleBd('#6366f1'), marginBottom: 8 } },
              h('div', { style: { fontSize: 13, color: _sleFg('#e2e8f0'), marginBottom: 8, lineHeight: 1.6 } }, item.text),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } },
                h('input', { type: 'range', min: item.min, max: item.max, value: curV,
                  onChange: function(e) { setItem(item.id, parseFloat(e.target.value)); },
                  style: { flex: 1, minWidth: 200, minHeight: 44 }, 'aria-label': item.text, 'aria-valuetext': curV + ' ' + item.suffix }),
                h('span', { style: { fontSize: 14, fontWeight: 800, color: hasV ? _sleFg('#c7d2fe') : _sleFg('#94a3b8'), minWidth: 60, textAlign: 'right' } }, hasV ? v + ' ' + item.suffix : '–'),
                !hasV ? h('button', { type: 'button', onClick: function() { setItem(item.id, item.defaultV, item.text + ' set to ' + item.defaultV + ' ' + item.suffix); }, 'aria-label': 'Set default rating for ' + item.text,
                  style: { padding: '8px 14px', minHeight: 44, minWidth: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, border: '1px solid ' + _sleBd('#6366f1'), background: 'transparent', color: _sleFg('#c7d2fe'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } }, 'Set') : null
              )
            );
          }),

          // Flags / interpretation
          flags.length > 0 ? h('div', { role: 'status', 'aria-live': 'polite', 'aria-label': __alloT('sel.sleep.a11y_sleep_check_observations', "Sleep check observations"), style: { padding: 14, borderRadius: 10, background: _sleBg('#0f172a'), borderTop: cardEdge, borderRight: cardEdge, borderBottom: cardEdge, borderLeft: '3px solid ' + _sleBd('#f59e0b'), marginBottom: 10, marginTop: 14 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _sleFg('#fde68a'), marginBottom: 8 } }, '🚩 What stands out'),
            flags.map(function(f, i) {
              var color = f.severity === 'alert' ? _sleBd('#ef4444') : f.severity === 'warning' ? _sleBd('#f59e0b') : _sleBd('#0ea5e9');
              return h('div', { key: i, style: { padding: 8, borderRadius: 6, background: _sleBg('#1e293b'), borderLeft: '3px solid ' + color, marginBottom: 4, fontSize: 12.5, color: _sleFg('#cbd5e1'), lineHeight: 1.65 } }, f.text);
            })
          ) : null,

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // BARRIERS
      // ═══════════════════════════════════════════════════════════
      function renderBarriers() {
        var cardEdge = '1px solid ' + _sleBd('#1e293b');
        var warnEdge = '1px solid ' + (_sleHC ? '#ffff00' : (_sleL ? '#fde68a' : 'rgba(245,158,11,0.3)'));
        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _sleHC ? '#000000' : (_sleL ? '#fffbeb' : 'rgba(245,158,11,0.10)'), borderTop: warnEdge, borderRight: warnEdge, borderBottom: warnEdge, borderLeft: '3px solid ' + _sleBd('#f59e0b'), marginBottom: 14, fontSize: 12.5, color: _sleFg('#fde68a'), lineHeight: 1.65 } },
            h('strong', null, '🚧 The 8 most common barriers. '),
            'Find yours. Pick ONE to work on for a week. One change is easier to test and stick with; stacking changes can come later.'
          ),

          BARRIERS.map(function(b) {
            return h('div', { key: b.id, style: { padding: 14, borderRadius: 10, background: _sleBg('#0f172a'), borderTop: cardEdge, borderRight: cardEdge, borderBottom: cardEdge, borderLeft: '4px solid ' + _sleBd(b.color), marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 24 } }, b.icon),
                h('span', { style: { fontSize: 15, fontWeight: 800, color: _sleInk(b.color) } }, b.label)
              ),
              h('p', { style: { margin: '0 0 10px', color: _sleFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } }, b.what),
              h('div', { style: { padding: 10, borderRadius: 6, background: _sleBg('#1e293b'), border: '1px solid ' + _sleBd('#334155') } },
                h('div', { style: { fontSize: 11, color: _sleInk(b.color), fontWeight: 700, marginBottom: 6 } }, '✓ What helps'),
                h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _sleFg('#e2e8f0'), fontSize: 13, lineHeight: 1.75 } },
                  b.helps.map(function(s, i) { return h('li', { key: i, style: { marginBottom: 3 } }, s); })
                )
              )
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // DIARY
      // ═══════════════════════════════════════════════════════════
      function renderDiary() {
        var cardEdge = '1px solid ' + _sleBd('#1e293b');
        var skyEdge = '1px solid ' + (_sleHC ? '#ffff00' : (_sleL ? '#bae6fd' : 'rgba(14,165,233,0.3)'));
        var purpEdge = '1px solid ' + (_sleHC ? '#ffff00' : (_sleL ? '#e9d5ff' : 'rgba(168,85,247,0.3)'));
        var inputStyle = { width: '100%', boxSizing: 'border-box', minHeight: 44, padding: '8px 10px', borderRadius: 6, border: '1px solid ' + _sleBd('#334155'), background: _sleBg('#1e293b'), color: _sleFg('#e2e8f0'), fontSize: 13 };
        function addEntry() {
          var dateEl = document.getElementById('sl-date');
          var bedEl = document.getElementById('sl-bed');
          var wakeEl = document.getElementById('sl-wake');
          var hoursEl = document.getElementById('sl-hours');
          var qualityEl = document.getElementById('sl-quality');
          var notesEl = document.getElementById('sl-notes');
          var expEl = document.getElementById('sl-experiment');
          var date = dateEl ? dateEl.value : '';
          var bed = bedEl ? bedEl.value : '';
          var wake = wakeEl ? wakeEl.value : '';
          var rawHours = parseFloat(hoursEl ? hoursEl.value : '');
          var rawQuality = parseInt(qualityEl ? qualityEl.value : '', 10);
          var hours = isFinite(rawHours) ? Math.max(0, Math.min(24, rawHours)) : null;
          var quality = isFinite(rawQuality) ? Math.max(0, Math.min(10, rawQuality)) : null;
          var notes = notesEl ? notesEl.value : '';
          var experiment = expEl ? expEl.value : '';
          if (!date) return;
          scanSleepText((notes || '') + ' ' + (experiment || ''));
          var entry = { date: date, bedtime: bed, waketime: wake, hours: hours, quality: quality, notes: notes, experiment: experiment };
          setS({ diary: (d.diary || []).concat([entry]) });
          announceSL('Sleep diary entry added for ' + date);
          if (notesEl) notesEl.value = '';
          if (expEl) expEl.value = '';
        }
        function removeEntry(i) {
          var nx = (d.diary || []).slice();
          nx.splice(i, 1);
          setS({ diary: nx });
          announceSL('Sleep diary entry removed');
        }

        var diary = (d.diary || []).slice().reverse();
        var avgHours = '–';
        var avgQuality = '–';
        if (diary.length > 0) {
          var validHours = diary.filter(function(e) { return typeof e.hours === 'number' && isFinite(e.hours); });
          var validQuality = diary.filter(function(e) { return typeof e.quality === 'number' && isFinite(e.quality); });
          avgHours = validHours.length > 0 ? (validHours.reduce(function(s, e) { return s + e.hours; }, 0) / validHours.length).toFixed(1) : '–';
          avgQuality = validQuality.length > 0 ? (validQuality.reduce(function(s, e) { return s + e.quality; }, 0) / validQuality.length).toFixed(1) : '–';
        }
        var experimentGroups = {};
        diary.forEach(function(e) {
          var label = (e.experiment || '').trim();
          if (!label || label === '__proto__' || label === 'constructor' || label === 'prototype') return;
          if (!Object.prototype.hasOwnProperty.call(experimentGroups, label)) experimentGroups[label] = [];
          experimentGroups[label].push(e);
        });
        var experimentSummary = Object.keys(experimentGroups).map(function(label) {
          var rows = experimentGroups[label];
          var qualityRows = rows.filter(function(e) { return typeof e.quality === 'number' && isFinite(e.quality); });
          var hourRows = rows.filter(function(e) { return typeof e.hours === 'number' && isFinite(e.hours); });
          return {
            label: label,
            count: rows.length,
            avgQuality: qualityRows.length ? (qualityRows.reduce(function(sum, e) { return sum + e.quality; }, 0) / qualityRows.length).toFixed(1) : null,
            avgHours: hourRows.length ? (hourRows.reduce(function(sum, e) { return sum + e.hours; }, 0) / hourRows.length).toFixed(1) : null
          };
        });

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _sleHC ? '#000000' : (_sleL ? '#f0f9ff' : 'rgba(14,165,233,0.10)'), borderTop: skyEdge, borderRight: skyEdge, borderBottom: skyEdge, borderLeft: '3px solid ' + _sleBd('#0ea5e9'), marginBottom: 14, fontSize: 12.5, color: _sleFg('#bae6fd'), lineHeight: 1.65 } },
            h('strong', null, '📓 The sleep diary. '),
            'Log for 1-2 weeks to see your pattern. This is a pattern-finding record, not a diagnosis, and it can help you explain what is happening to a trusted adult, school nurse, or clinician.'
          ),

          // Stats
          diary.length > 0 ? h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 12 } },
            h('div', { style: { padding: 10, borderRadius: 8, background: _sleBg('#0f172a'), borderTop: cardEdge, borderRight: cardEdge, borderBottom: cardEdge, borderLeft: '3px solid ' + _sleBd('#6366f1') } },
              h('div', { style: { fontSize: 10, color: _sleFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 } }, 'Entries'),
              h('div', { style: { fontSize: 22, color: _sleFg('#c7d2fe'), fontWeight: 900 } }, diary.length)
            ),
            h('div', { style: { padding: 10, borderRadius: 8, background: _sleBg('#0f172a'), borderTop: cardEdge, borderRight: cardEdge, borderBottom: cardEdge, borderLeft: '3px solid ' + _sleBd('#22c55e') } },
              h('div', { style: { fontSize: 10, color: _sleFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 } }, 'Avg hours'),
              h('div', { style: { fontSize: 22, color: _sleFg('#86efac'), fontWeight: 900 } }, avgHours)
            ),
            h('div', { style: { padding: 10, borderRadius: 8, background: _sleBg('#0f172a'), borderTop: cardEdge, borderRight: cardEdge, borderBottom: cardEdge, borderLeft: '3px solid ' + _sleBd('#f59e0b') } },
              h('div', { style: { fontSize: 10, color: _sleFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 } }, 'Avg quality / 10'),
              h('div', { style: { fontSize: 22, color: _sleFg('#fde68a'), fontWeight: 900 } }, avgQuality)
            )
          ) : null,

          experimentSummary.length > 0 ? h('div', {
            role: 'region',
            'aria-label': __alloT('sel.sleep.a11y_sleep_experiment_review', "Sleep experiment review"),
            style: { padding: 12, borderRadius: 10, background: _sleHC ? '#000000' : (_sleL ? '#faf5ff' : 'rgba(168,85,247,0.10)'), borderTop: purpEdge, borderRight: purpEdge, borderBottom: purpEdge, borderLeft: '3px solid ' + _sleBd('#a855f7'), marginBottom: 12 }
          },
            h('div', { style: { color: _sleFg('#c7d2fe'), fontSize: 13, fontWeight: 800, marginBottom: 5 } }, 'Small experiment review'),
            h('p', { style: { margin: '0 0 9px', color: _sleFg('#cbd5e1'), fontSize: 12, lineHeight: 1.55 } },
              'Compare your own entries to notice a pattern. This does not prove what caused a change, and it is not a diagnosis.'
            ),
            h('div', { role: 'list', 'aria-label': __alloT('sel.sleep.a11y_logged_sleep_experiments', "Logged sleep experiments"), style: { display: 'grid', gap: 6 } },
              experimentSummary.map(function(experiment) {
                return h('div', { key: experiment.label, role: 'listitem', style: { padding: 9, borderRadius: 8, background: _sleBg('#0f172a'), border: '1px solid ' + _sleBd('#1e293b'), color: _sleFg('#e2e8f0'), fontSize: 11.5, lineHeight: 1.45 } },
                  h('strong', { style: { color: _sleFg('#e9d5ff') } }, experiment.label),
                  ' \u2014 logged ' + experiment.count + (experiment.count === 1 ? ' time' : ' times'),
                  experiment.avgQuality !== null ? '; average quality ' + experiment.avgQuality + '/10' : '',
                  experiment.avgHours !== null ? '; average sleep ' + experiment.avgHours + ' hours' : '',
                  experiment.count === 1 ? '. Try repeating the same change on a few nights if it feels reasonable.' : '. Keep noticing what else was happening on those nights.'
                );
              })
            )
          ) : null,
          // New entry
          h('div', { style: { padding: 14, borderRadius: 10, background: _sleBg('#0f172a'), borderTop: cardEdge, borderRight: cardEdge, borderBottom: cardEdge, borderLeft: '3px solid ' + _sleBd('#0ea5e9'), marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _sleFg('#bae6fd'), marginBottom: 10 } }, '+ Add an entry'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 8 } },
              h('div', null,
                h('label', { htmlFor: 'sl-date', style: { display: 'block', fontSize: 11, color: _sleFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'Date'),
                h('input', { id: 'sl-date', type: 'date', defaultValue: todayISO(), style: inputStyle })
              ),
              h('div', null,
                h('label', { htmlFor: 'sl-bed', style: { display: 'block', fontSize: 11, color: _sleFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'Bedtime'),
                h('input', { id: 'sl-bed', type: 'time', defaultValue: '22:30', style: inputStyle })
              ),
              h('div', null,
                h('label', { htmlFor: 'sl-wake', style: { display: 'block', fontSize: 11, color: _sleFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'Wake time'),
                h('input', { id: 'sl-wake', type: 'time', defaultValue: '06:30', style: inputStyle })
              ),
              h('div', null,
                h('label', { htmlFor: 'sl-hours', style: { display: 'block', fontSize: 11, color: _sleFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'Hours slept'),
                h('input', { id: 'sl-hours', type: 'number', min: 0, max: 14, step: 0.5, defaultValue: 7.5, style: inputStyle })
              ),
              h('div', null,
                h('label', { htmlFor: 'sl-quality', style: { display: 'block', fontSize: 11, color: _sleFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'Quality 0-10'),
                h('input', { id: 'sl-quality', type: 'number', min: 0, max: 10, defaultValue: 6, style: inputStyle })
              )
            ),
            h('label', { htmlFor: 'sl-notes', style: { display: 'block', fontSize: 11, color: _sleFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'Notes (caffeine, screens, what helped or hurt)'),
            h('input', { id: 'sl-notes', type: 'text', placeholder: __alloT('sel.sleep.a11y_optional_notes', "Optional notes"),
              style: Object.assign({}, inputStyle, { marginBottom: 8 }) }),
            h('label', { htmlFor: 'sl-experiment', style: { display: 'block', fontSize: 11, color: _sleFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'One change I am testing (optional)'),
            h('input', { id: 'sl-experiment', type: 'text', placeholder: __alloT('sel.sleep.a11y_e_g_charge_phone_outside_bedroom', "e.g. charge phone outside bedroom"),
              style: Object.assign({}, inputStyle, { marginBottom: 10 }) }),
            h('button', { type: 'button', onClick: addEntry, 'aria-label': __alloT('sel.sleep.a11y_add_diary_entry', "Add diary entry"),
              style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 6, border: _sleHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sleSolid('#0ea5e9'), color: _sleFg('#fff'), fontWeight: 700, fontSize: 13 } }, '+ Add entry')
          ),

          // Entry list
          diary.length > 0 ? h('div', null,
            h('div', { style: { fontSize: 11, color: _sleFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 } }, 'Recent entries'),
            diary.slice(0, 14).map(function(e, i) {
              var hasHours = typeof e.hours === 'number' && isFinite(e.hours);
              var hasQuality = typeof e.quality === 'number' && isFinite(e.quality);
              return h('div', { key: i, style: { padding: 10, borderRadius: 8, background: _sleBg('#0f172a'), border: '1px solid ' + _sleBd('#1e293b'), marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } },
                h('span', { style: { fontSize: 11, color: _sleFg('#94a3b8'), fontFamily: 'ui-monospace, monospace', minWidth: 90 } }, e.date),
                h('span', { style: { fontSize: 12, color: _sleFg('#cbd5e1') } }, '🛏 ' + (e.bedtime || '–') + ' → ⏰ ' + (e.waketime || '–')),
                h('span', { style: { fontSize: 13, color: _sleFg('#c7d2fe'), fontWeight: 700 } }, hasHours ? e.hours + 'h' : '–'),
                h('span', { style: { fontSize: 12, color: hasQuality ? (e.quality >= 7 ? _sleFg('#86efac') : e.quality >= 4 ? _sleFg('#fde68a') : _sleFg('#fca5a5')) : _sleFg('#94a3b8') } }, hasQuality ? e.quality + '/10' : '–'),
                e.notes || e.experiment ? h('span', { style: { flex: 1, fontSize: 11, color: _sleFg('#94a3b8'), fontStyle: 'italic', minWidth: 100 } }, (e.notes ? e.notes : '') + (e.experiment ? (e.notes ? ' | ' : '') + 'Tried: ' + e.experiment : '')) : h('span', { style: { flex: 1 } }),
                h('button', { type: 'button', onClick: function() { removeEntry(diary.length - 1 - i); }, 'aria-label': 'Remove entry for ' + (e.date || 'date'),
                  style: { background: 'transparent', border: '1px solid ' + _sleBd('#475569'), color: _sleFg('#94a3b8'), borderRadius: 6, padding: '6px 12px', minHeight: 44, minWidth: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 13 } }, '✕')
              );
            })
          ) : null,

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // ABOUT
      // ═══════════════════════════════════════════════════════════
      function renderAbout() {
        var warnEdge = '1px solid ' + (_sleHC ? '#ffff00' : (_sleL ? '#fde68a' : 'rgba(245,158,11,0.3)'));
        var indEdge = '1px solid ' + (_sleHC ? '#ffff00' : (_sleL ? '#c7d2fe' : 'rgba(99,102,241,0.3)'));
        return h('div', null,
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('sleep', h, ctx) : null),

          h('div', { style: { padding: 16, borderRadius: 12, background: _sleBg('#0f172a'), border: '1px solid ' + _sleBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _sleFg('#a5b4fc'), fontSize: 16 } }, 'When sleep needs a doctor'),
            h('p', { style: { margin: '0 0 8px', color: _sleFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } }, 'See a doctor if:'),
            h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _sleFg('#cbd5e1'), fontSize: 13, lineHeight: 1.85 } },
              h('li', null, 'You snore loudly, gasp for air, or stop breathing in your sleep — possible sleep apnea.'),
              h('li', null, 'You feel exhausted after what should be enough sleep, more days than not — possible apnea, narcolepsy, or anemia.'),
              h('li', null, 'You experience leg discomfort that gets worse at night and disrupts sleep — possible restless leg syndrome.'),
              h('li', null, 'You have severe insomnia for more than 4 weeks despite good sleep hygiene.'),
              h('li', null, 'You have sleep paralysis episodes, vivid sleep hallucinations, or sudden muscle weakness when emotional — possible narcolepsy spectrum.'),
              h('li', null, 'Sleep problems started after a traumatic event — likely trauma-related, needs trauma-informed treatment.'),
              h('li', null, 'You\'re depressed, anxious, or experiencing significant impairment — sleep + mental health treated together is the right approach.')
            ),
            h('p', { style: { margin: '8px 0 0', color: _sleFg('#fde68a'), fontSize: 13, lineHeight: 1.7 } },
              h('strong', null, 'CBT-I (Cognitive Behavioral Therapy for Insomnia) '),
              'is the gold-standard treatment for persistent insomnia and outperforms sleep medications long-term. Ask your doctor about CBT-I.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _sleBg('#0f172a'), border: '1px solid ' + _sleBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _sleFg('#a5b4fc'), fontSize: 16 } }, '📚 Sources and learn more'),
            sourceCard('AAP (American Academy of Pediatrics, 2014)', 'School Start Times for Adolescents (policy statement)', 'AAP official recommendation: middle and high schools should start no earlier than 8:30am.', 'https://publications.aap.org/pediatrics/article/134/3/642/74175/School-Start-Times-for-Adolescents'),
            sourceCard('CDC', 'Sleep in Middle and High School Students', 'CDC data on adolescent sleep deprivation, school start times, and health impact.', 'https://www.cdc.gov/healthyyouth/health_and_academics/sleep.htm'),
            sourceCard('National Sleep Foundation', 'thensf.org', 'Sleep recommendations by age group, research summaries, free resources.', 'https://www.thensf.org/'),
            sourceCard('Carskadon, M. A. (2011)', '"Sleep in Adolescents: The Perfect Storm," Pediatric Clinics of North America, 58(3), 637-647', 'Foundational paper on adolescent sleep biology.', null),
            sourceCard('Stanford Center for Sleep Sciences and Medicine', 'med.stanford.edu/sleepdivision', 'Open educational resources and research.', 'https://med.stanford.edu/sleepdivision.html'),
            sourceCard('Walker, M. (2017)', 'Why We Sleep: Unlocking the Power of Sleep and Dreams, Scribner', 'Accessible book on sleep science by a leading researcher.', null)
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _sleHC ? '#000000' : (_sleL ? '#fffbeb' : 'rgba(245,158,11,0.08)'), borderTop: warnEdge, borderRight: warnEdge, borderBottom: warnEdge, borderLeft: '3px solid ' + _sleBd('#f59e0b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _sleFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _sleFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'Most adolescent sleep deprivation is STRUCTURAL: schools start too early, homework is too late, and many adolescents have jobs or caregiving responsibilities that compete with sleep. Sleep hygiene cannot solve a structural problem. It is real work to change schedules within structural constraints.'),
              h('li', null, 'Some students don\'t have a quiet, dark, cool bedroom they control. Sharing rooms, family schedules, neighborhood noise, climate without AC — all real and outside individual control. Adapt what you can; don\'t blame yourself for what you can\'t.'),
              h('li', null, 'Sleep hygiene works for most people. It doesn\'t work for everyone. If 4-6 weeks of good practice haven\'t helped, that\'s information; see a doctor or sleep specialist.'),
              h('li', null, 'Some sleep "advice" is overstated (the 8-hour rule is a population average, not an individual mandate; some people genuinely thrive on 7, some need 9-10). What matters is feeling rested and functioning well, not hitting a magic number.'),
              h('li', null, 'Naps are NOT bad; long or late naps disrupt night sleep. Cultures with siesta practices show naps can work as part of a sleep architecture.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: _sleHC ? '#000000' : (_sleL ? '#eef2ff' : 'rgba(99,102,241,0.10)'), borderTop: indEdge, borderRight: indEdge, borderBottom: indEdge, borderLeft: '3px solid ' + _sleBd('#6366f1'), fontSize: 12.5, color: _sleFg('#c7d2fe'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'For Crew or advisory: a one-week sleep-diary commitment is genuinely transformative for many students. Discuss findings as a group (no judgment, just data). For school psych practice: sleep is often the first lever for adolescent anxiety and depression — treat sleep before assuming the symptoms are primarily psychological. Advocate for later school start times in your district.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _sleBg('#1e293b'), border: '1px solid ' + _sleBd('#334155'), marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _sleFg('#a5b4fc'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _sleFg('#c7d2fe'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 2 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _sleFg('#c7d2fe'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _sleFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT — sleep diary + self-check summary, clinician-friendly
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var diary = (d.diary || []).slice().reverse();
        var sc = d.selfCheck || {};
        var avgHours = '–', avgQuality = '–';
        if (diary.length > 0) {
          var validHours = diary.filter(function(e) { return typeof e.hours === 'number' && isFinite(e.hours); });
          var validQuality = diary.filter(function(e) { return typeof e.quality === 'number' && isFinite(e.quality); });
          avgHours = validHours.length > 0 ? (validHours.reduce(function(s, e) { return s + e.hours; }, 0) / validHours.length).toFixed(1) : '–';
          avgQuality = validQuality.length > 0 ? (validQuality.reduce(function(s, e) { return s + e.quality; }, 0) / validQuality.length).toFixed(1) : '–';
        }
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center', padding: 12, background: _sleHC ? '#000000' : (_sleL ? '#eef2ff' : 'rgba(99,102,241,0.10)'), borderRadius: 8, border: '1px solid ' + (_sleHC ? '#ffff00' : (_sleL ? '#c7d2fe' : 'rgba(99,102,241,0.3)')) } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _sleFg('#c7d2fe'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Sleep diary + self-check summary — useful for a doctor, school nurse, or sleep clinic visit.'),
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: _sleHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sleHC ? '#000000' : 'linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)', color: _sleFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('home', 'Why it matters'); }, 'aria-label': __alloT('sel.sleep.a11y_back', "Back"),
              style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _sleBd('#475569'), background: _sleBg('#1e293b'), color: _sleFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'sleep-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _sleBg('#fff'), color: _sleFg('#0f172a'), borderRadius: 8, border: '1px solid ' + _sleBd('#cbd5e1'), fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#sleep-print-region, #sleep-print-region * { visibility: visible !important; } ' +
              '#sleep-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #fff !important; color: #0f172a !important; } ' +
              '#sleep-print-region * { background: transparent !important; color: #0f172a !important; border-color: #888 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid ' + _sleBd('#4f46e5') } },
              h('div', { style: { fontSize: 10, color: _sleFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Sleep Diary'),
              h('h1', { style: { margin: 0, fontSize: 22, fontWeight: 900 } }, 'My sleep'),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _sleFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            // Self-check summary
            Object.keys(sc).length > 0 ? h('div', { style: { marginBottom: 18, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _sleSolid('#4f46e5'), border: _sleHC ? '1px solid #ffff00' : 'none', color: _sleFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 8, fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, 'Self-check'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _sleFg('#0f172a'), fontSize: 13, lineHeight: 1.85 } },
                SELF_CHECK.map(function(item) {
                  if (sc[item.id] === undefined || sc[item.id] === null) return null;
                  return h('li', { key: item.id }, item.text + ' ',
                    h('strong', null, sc[item.id] + ' ' + item.suffix));
                })
              )
            ) : null,

            // Diary summary stats
            diary.length > 0 ? h('div', { style: { marginBottom: 18, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _sleSolid('#0ea5e9'), border: _sleHC ? '1px solid #ffff00' : 'none', color: _sleFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 8, fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, 'Diary summary'),
              h('div', { style: { padding: '4px 12px', fontSize: 13, color: _sleFg('#0f172a'), lineHeight: 1.85 } },
                h('div', null, h('strong', null, 'Entries: '), diary.length),
                h('div', null, h('strong', null, 'Average hours slept: '), avgHours),
                h('div', null, h('strong', null, 'Average quality (0-10): '), avgQuality)
              )
            ) : null,

            // Diary entries table
            diary.length > 0 ? h('div', { style: { marginBottom: 18 } },
              h('div', { style: { background: _sleSolid('#0ea5e9'), border: _sleHC ? '1px solid #ffff00' : 'none', color: _sleFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 8, fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, 'Diary entries'),
              h('table', { 'aria-label': __alloT('sel.sleep.a11y_sleep_diary_entries', "Sleep diary entries"), style: { width: '100%', borderCollapse: 'collapse', fontSize: 11.5, color: _sleFg('#0f172a') } },
                h('thead', null,
                  h('tr', { style: { borderBottom: '2px solid ' + _sleBd('#cbd5e1') } },
                    h('th', { scope: 'col', style: { padding: 6, textAlign: 'left', fontWeight: 700 } }, 'Date'),
                    h('th', { scope: 'col', style: { padding: 6, textAlign: 'left', fontWeight: 700 } }, 'Bedtime'),
                    h('th', { scope: 'col', style: { padding: 6, textAlign: 'left', fontWeight: 700 } }, 'Wake'),
                    h('th', { scope: 'col', style: { padding: 6, textAlign: 'right', fontWeight: 700 } }, 'Hours'),
                    h('th', { scope: 'col', style: { padding: 6, textAlign: 'right', fontWeight: 700 } }, 'Quality'),
                    h('th', { scope: 'col', style: { padding: 6, textAlign: 'left', fontWeight: 700 } }, 'Notes')
                  )
                ),
                h('tbody', null,
                  diary.map(function(e, i) {
                    var hasH = typeof e.hours === 'number' && isFinite(e.hours);
                    var hasQ = typeof e.quality === 'number' && isFinite(e.quality);
                    return h('tr', { key: i, style: { borderBottom: '1px solid ' + _sleBd('#e2e8f0') } },
                      h('th', { scope: 'row', style: { padding: 5, fontFamily: 'ui-monospace, monospace', textAlign: 'left', fontWeight: 600 } }, e.date),
                      h('td', { style: { padding: 5 } }, e.bedtime || '–'),
                      h('td', { style: { padding: 5 } }, e.waketime || '–'),
                      h('td', { style: { padding: 5, textAlign: 'right', fontWeight: 700 } }, hasH ? e.hours : '–'),
                      h('td', { style: { padding: 5, textAlign: 'right' } }, hasQ ? e.quality + '/10' : '–'),
                      h('td', { style: { padding: 5, fontSize: 11, fontStyle: 'italic' } }, (e.notes ? e.notes : '') + (e.experiment ? (e.notes ? ' | ' : '') + 'Tried: ' + e.experiment : ''))
                    );
                  })
                )
              )
            ) : h('div', { style: { fontSize: 12, color: _sleFg('#475569'), fontStyle: 'italic' } }, 'No diary entries yet.'),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid ' + _sleBd('#cbd5e1'), fontSize: 9, color: _sleFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Based on AAP / CDC adolescent sleep guidance. ',
              'Created with AlloFlow SEL Hub.'
            )
          ),

          softPointer()
        );
      }

      var body;
      if (view === 'check') body = renderCheck();
      else if (view === 'barriers') body = renderBarriers();
      else if (view === 'diary') body = renderDiary();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderHome();

      return h('div', { className: 'selh-sleep', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.sleep.a11y_sleep_and_rest_lab', "Sleep and Rest Lab") },
        header(),
        (d._crisisTier >= 3 && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
          ? h('div', { style: { marginBottom: 12 } }, window.SelHub.renderCrisisResources(h, _sleBand))
          : null,
        navTabs(),
        h('div', { id: 'sleep-panel-' + view, role: 'tabpanel', 'aria-labelledby': 'sleep-tab-' + view, tabIndex: 0 }, body)
      );
    }
  });

})();
}
