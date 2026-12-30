// ═══════════════════════════════════════════════════════════════
// sel_tool_bigfeelings.js — Big Feelings (Anger Toolkit)
// Anger-specific psychoeducation and skill-building, built on
// Lochman's Coping Power tradition for adolescents plus the
// general CBT-for-anger evidence base. Frames anger as a SIGNAL
// (often pointing to something real that needs attention) and
// distinguishes it from REACTIVE AGGRESSION (the impulsive action
// people often regret).
//
// Tools:
//   - Anger psychoeducation (what anger is, when it's right)
//   - The hassle log (track what triggers your anger and what you did)
//   - The choice point (the moment between feeling and action)
//   - Trigger inventory (specific people / situations / body states)
//   - Cool-down skills
//   - Healthy expression vs reactive aggression
//
// Registered tool ID: "bigFeelings"
// Category: self-regulation
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('bigFeelings'))) {
(function() {
  'use strict';

  (function() {
    if (document.getElementById('allo-live-bigfeelings')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-bigfeelings';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  function defaultState() {
    return {
      view: 'home',
      // Hassle log: array of incidents
      hassleLog: [],         // [{date, trigger, body, didDo, wouldHaveBeen, intensity}]
      // Triggers I know about
      myTriggers: [],
      myBodySigns: [],
      myEarlyWarnings: [],
      // Cool-down toolkit (personalized)
      myCoolDowns: [],
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  var TRIGGER_STARTERS = [
    'Being criticized in front of others',
    'Feeling disrespected',
    'Being interrupted',
    'Unfair treatment (real or perceived)',
    'Sibling pushing my buttons',
    'A specific friend or peer',
    'A specific teacher\'s tone',
    'Being told no',
    'Feeling stupid in class',
    'Sensory overload (loud, crowded, hot)',
    'Being hungry / sleep-deprived',
    'Phone notifications / specific messages',
    'Plans changing without warning',
    'Losing in a game or competition'
  ];
  var BODY_STARTERS = [
    'Tight jaw / clenched teeth',
    'Hot face',
    'Tight chest',
    'Fast breathing',
    'Fists clench',
    'Stomach knots',
    'Vision narrows',
    'Voice gets loud',
    'Heart pounding',
    'Sweating',
    'Standing taller / leaning in',
    'Tunnel focus on the person'
  ];
  var COOLDOWN_STARTERS = [
    'Walk away for 5 minutes (state it: "I need a minute")',
    'Cold water on my face',
    'Count down from 10 slowly',
    'Paced breathing: 4 in, 6-8 out',
    'Push against a wall hard for 30 sec (heavy work)',
    'Step outside, look at the sky',
    'Text a specific person who calms me',
    'Listen to a specific song that grounds me',
    'Do 20 pushups, jumping jacks, or sprints',
    'Squeeze something soft / fidget hard',
    'Name 5 things I can see',
    'Drink a glass of cold water'
  ];

  // ── Extended Big Feelings Narrative Library ──

  
  var FEELING_NARRATIVES_89 = [
    {
      id: 'fn89_1',
      title: 'My feelings final lifelong commitment',
      narrative: [
        'Lifelong commitment.',
        '',
        'Daily renewal.',
        '',
        'Practice never ends.',
        '',
        'I tell beginners: commitment.'
      ],
      lesson: 'Lifelong commitment daily renewal practice never ends.'
    },
    {
      id: 'fn89_2',
      title: 'My feelings final permission granted',
      narrative: [
        'Permission granted.',
        '',
        'Feel everything.',
        '',
        'Express healthily.',
        '',
        'I tell suppressing: permission.'
      ],
      lesson: 'Permission granted feel everything express healthily.'
    },
    {
      id: 'fn89_3',
      title: 'My feelings final whole self welcome',
      narrative: [
        'Whole self welcome.',
        '',
        'All emotions valid.',
        '',
        'Integration daily.',
        '',
        'I tell fragmented: welcome.'
      ],
      lesson: 'Whole self welcome all emotions valid integration daily.'
    },
    {
      id: 'fn89_4',
      title: 'My feelings final final word: feel',
      narrative: [
        'Final word: feel.',
        '',
        'All emotions welcome.',
        '',
        'Whole self honored.',
        '',
        'Live fully.',
        '',
        'I tell all reading: feel everything always.'
      ],
      lesson: 'Final word: feel; all emotions welcome; whole self honored; live fully.'
    },
    {
      id: 'fn89_5',
      title: 'My feelings final practice continues',
      narrative: [
        'Practice continues.',
        '',
        'Daily, weekly, yearly.',
        '',
        'Lifelong commitment.',
        '',
        'I tell beginners: continues.'
      ],
      lesson: 'Practice continues daily, weekly, yearly lifelong commitment.'
    }
  ];

  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  window.SelHub.registerTool('bigFeelings', {
    icon: '🔥',
    label: 'Big Feelings (Anger)',
    desc: 'Anger-specific psychoeducation and skill-building. Anger is information, not the problem; reactive aggression is. Built on the CBT-for-anger tradition: Lochman\'s Coping Power (for late-elementary and middle-school students) and Feindler\'s adolescent anger-control training, the source of the hassle log. Hassle log, trigger inventory, the choice point, and personalized cool-down skills.',
    color: 'orange',
    category: 'self-regulation',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _bigT = (ctx && ctx.theme) || {};
      var _bigHC = !!_bigT.isContrast, _bigL = !_bigHC && !_bigT.isDark;
      var _big_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _big_BGH = {'#0f172a':'#000000','#1e293b':'#000000','#0ea5e9':'#000000','#fff':'#000000','#b45309':'#000000','#ef4444':'#000000'};
      var _big_FGL = {'#cbd5e1':'#334155','#fdba74':'#9a3412','#fed7aa':'#9a3412','#bbf7d0':'#166534','#bae6fd':'#075985','#22c55e':'#15803d','#0ea5e9':'#0369a1','#f59e0b':'#b45309','#ef4444':'#b91c1c','#94a3b8':'#475569','#64748b':'#475569','#e2e8f0':'#1e293b','#fca5a5':'#991b1b','#c4b5fd':'#5b21b6','#fecaca':'#b91c1c','#fde68a':'#92400e','#86efac':'#166534','#fcd34d':'#78350f'}, _big_FGH = {'#ef4444':'#ffff00','#f59e0b':'#ffff00','#22c55e':'#ffff00','#0ea5e9':'#ffff00','#cbd5e1':'#ffff00','#fdba74':'#ffff00','#94a3b8':'#ffff00','#fed7aa':'#ffff00','#e2e8f0':'#ffff00','#fca5a5':'#ffff00','#bbf7d0':'#ffff00','#c4b5fd':'#ffff00','#fecaca':'#ffff00','#475569':'#ffff00','#fde68a':'#ffff00','#86efac':'#ffff00','#bae6fd':'#ffff00','#fff':'#ffff00','#fcd34d':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00'};
      var _big_BDL = {'#334155':'#e2e8f0','#1e293b':'#e5e7eb','#475569':'#cbd5e1'}, _big_BDH = {'#334155':'#ffff00','#1e293b':'#ffff00','#f97316':'#ffff00','#a855f7':'#ffff00','#22c55e':'#ffff00','#ef4444':'#ffff00','#f59e0b':'#ffff00','#0ea5e9':'#ffff00','#475569':'#ffff00','#cbd5e1':'#ffff00','#ea580c':'#ffff00','#e2e8f0':'#ffff00'};
      var _bigBg = function(h){ return _bigHC ? (_big_BGH[h]||h) : (_bigL ? (_big_BGL[h]||h) : h); };
      var _bigFg = function(h){ return _bigHC ? (_big_FGH[h]||h) : (_bigL ? (_big_FGL[h]||h) : h); };
      var _bigBd = function(h){ return _bigHC ? (_big_BDH[h]||h) : (_bigL ? (_big_BDL[h]||h) : h); };
      // white text needs a 700-weight fill (1.4.3); HC uses solid black + yellow border
      var _bigSolid = function(c){ return _bigHC ? '#000000' : ({'#0ea5e9':'#0369a1','#38bdf8':'#0369a1','#0284c7':'#0369a1','#f59e0b':'#b45309','#fbbf24':'#b45309','#d97706':'#b45309','#b45309':'#b45309','#22c55e':'#15803d','#16a34a':'#15803d','#4ade80':'#15803d','#10b981':'#047857','#059669':'#047857','#ef4444':'#b91c1c','#f87171':'#b91c1c','#dc2626':'#b91c1c','#fb7185':'#be123c','#3b82f6':'#1d4ed8','#60a5fa':'#1d4ed8','#6366f1':'#4338ca','#818cf8':'#4338ca','#a855f7':'#7e22ce','#a78bfa':'#6d28d9','#8b5cf6':'#6d28d9','#ec4899':'#be185d','#f472b6':'#be185d','#14b8a6':'#0f766e','#0d9488':'#0f766e','#06b6d4':'#0e7490','#0891b2':'#0e7490','#f97316':'#c2410c'}[String(c).toLowerCase()] || c); };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData || {};
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var onSafetyFlag = ctx.onSafetyFlag || null;
      var _bigBand = (ctx && ctx.gradeBand) || 'middle';
      function isImeComposing(e) {
        return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
      }
      function announceBF(msg) {
        if (typeof announceToSR === 'function') { try { announceToSR(msg); } catch (_) {} }
        try {
          var lr = document.getElementById('allo-live-bigfeelings');
          if (!lr) return;
          lr.textContent = '';
          setTimeout(function() { lr.textContent = String(msg || ''); }, 30);
        } catch (_) {}
      }

      var d = labToolData.bigFeelings || defaultState();
      function setBF(patch) {
        setLabToolData(function(prev) {
          var prior = (prev && prev.bigFeelings) || defaultState();
          var next = Object.assign({}, prior, patch);
          next.lastUpdated = todayISO();
          return Object.assign({}, prev, { bigFeelings: next });
        });
      }
      function scanBigFeelingsText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed || !window.SelHub) return false;
        var blocked = false;
        if (typeof window.SelHub.safeRehearseCheck === 'function') {
          var chk = window.SelHub.safeRehearseCheck(trimmed, { toolId: 'bigFeelings', onSafetyFlag: onSafetyFlag });
          if (chk && chk.action === 'block') blocked = true;
        }
        if (!blocked && typeof window.SelHub.scanForCrisis === 'function') {
          var scan = window.SelHub.scanForCrisis(trimmed);
          if (scan && scan.triggered) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'bigFeelings', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
        }
        if (blocked) {
          setBF({ _crisisTier: 3 });
          if (typeof window.SelHub.showCrisisModal === 'function') {
            window.SelHub.showCrisisModal({ toolName: 'Big Feelings', contentSnippet: trimmed });
          }
        }
        return blocked;
      }
      var view = d.view || 'home';
      function goto(v) { setBF({ view: v }); }
      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _bigFg('#fdba74'), fontSize: 22, fontWeight: 900 } }, '🔥 Big Feelings'),
            h('div', { style: { fontSize: 12, color: _bigFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'Anger as information. Reactive aggression as the trap.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'home', label: 'What anger is', icon: '🔥' },
          { id: 'choice', label: 'The choice point', icon: '🚦' },
          { id: 'hassle', label: 'Hassle log', icon: '📓' },
          { id: 'triggers', label: 'My triggers', icon: '⚡' },
          { id: 'cooldown', label: 'My cool-downs', icon: '❄️' },
          { id: 'print', label: 'Print', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.bigfeelings.a11y_big_feelings_sections', "Big Feelings sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, idx) {
            var active = view === t.id;
            return h('button', {
              key: t.id,
              type: 'button',
              id: 'bf-tab-' + t.id,
              'aria-controls': 'bf-panel-' + t.id,
              tabIndex: active ? 0 : -1,
              onClick: function() { goto(t.id); },
              onKeyDown: function(e) {
                if (isImeComposing(e)) return;
                var nextIdx = idx;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % tabs.length;
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + tabs.length) % tabs.length;
                else if (e.key === 'Home') nextIdx = 0;
                else if (e.key === 'End') nextIdx = tabs.length - 1;
                else return;
                e.preventDefault();
                goto(tabs[nextIdx].id);
                setTimeout(function() {
                  var el = document.getElementById('bf-tab-' + tabs[nextIdx].id);
                  if (el) el.focus();
                }, 0);
              },
              role: 'tab', 'aria-selected': active,
              style: { padding: '10px 14px', minHeight: 44, borderRadius: 8, border: '1px solid ' + (active ? '#f97316' : '#334155'),
                background: active ? 'rgba(249,115,22,0.18)' : _bigBg('#1e293b'),
                color: active ? _bigFg('#fed7aa') : _bigFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', {
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _bigBg('#0f172a'), border: '1px solid ' + _bigBd('#334155'), fontSize: 11, color: _bigFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'If your anger is leading to violence (toward yourself, others, or things), please get a counselor or therapist involved. There are effective treatments. Crisis Text Line: text HOME to 741741.'
        );
      }

      // ═══════════════════════════════════════════════════════════
      // HOME — psychoeducation
      // ═══════════════════════════════════════════════════════════
      function renderHome() {
        return h('div', null,
          h('div', { style: { padding: 18, borderRadius: 14, background: 'linear-gradient(135deg, rgba(249,115,22,0.16) 0%, rgba(15,23,42,0.4) 60%)', border: '1px solid rgba(249,115,22,0.4)', marginBottom: 14 } },
            h('div', { style: { fontSize: 22, fontWeight: 900, color: _bigFg('#fed7aa'), marginBottom: 4 } }, 'Anger is not the enemy.'),
            h('p', { style: { margin: '0 0 10px', color: _bigFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.7 } },
              'Anger is one of the most useful emotions. It is the signal that something is wrong: a line crossed, an injustice, harm done, a need ignored. Without anger, people would not stand up for themselves, would not protect the people they love, would not fight unfair things. Anger that points at injustice is healthy and necessary.'
            ),
            h('p', { style: { margin: 0, color: _bigFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.7 } },
              'The problem is not anger. The problem is REACTIVE AGGRESSION — acting on anger before the prefrontal cortex comes back online. The thing you did in the heat of the moment that you wish you had done differently. The work is not to feel less anger. It is to put space between FEELING anger and ACTING on anger. That space is the choice point.'
            )
          ),

          // Anger vs aggression
          h('div', { style: { padding: 14, borderRadius: 10, background: _bigBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #f97316', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _bigFg('#fdba74'), marginBottom: 10 } }, '🔍 Anger vs. aggression vs. assertion'),
            h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _bigFg('#e2e8f0'), fontSize: 13, lineHeight: 1.85 } },
              h('li', null, h('strong', { style: { color: _bigFg('#fdba74') } }, 'Anger '), 'is a FEELING. You cannot directly choose to feel it or not feel it. It just shows up when the body senses a threat or violation.'),
              h('li', null, h('strong', { style: { color: _bigFg('#fca5a5') } }, 'Aggression '), 'is the ACTION of hurting someone (or something) with your behavior — yelling, hitting, name-calling, destroying property, intimidating. This is the part you can change.'),
              h('li', null, h('strong', { style: { color: _bigFg('#bbf7d0') } }, 'Assertion '), 'is the SKILL of expressing anger and what you need in a way that does not hurt. Clear words, firm voice, no attacks. The DEAR MAN tool in this SEL Hub builds this skill.')
            ),
            h('p', { style: { margin: '10px 0 0', color: _bigFg('#cbd5e1'), fontSize: 12.5, lineHeight: 1.7, fontStyle: 'italic' } },
              'The goal: feel anger, USE its information, choose assertion (or another skill) instead of aggression.'
            )
          ),

          // What happens in the body
          h('div', { style: { padding: 14, borderRadius: 10, background: _bigBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #a855f7', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _bigFg('#c4b5fd'), marginBottom: 10 } }, '🧠 Why "just calm down" never works'),
            h('p', { style: { margin: 0, color: _bigFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'When you\'re angry, your amygdala is firing alarms, adrenaline is flooding your body, your heart rate is up, your prefrontal cortex (the part that does considered thinking) is much harder to reach. Telling yourself "just calm down" or "think clearly" does not work because the thinking brain is hard to reach in that moment. What works: get the body to come back FIRST (cool-down skills), then the brain comes back, then you can choose. Body first, brain second. This is why all the techniques in this tool involve the body.'
            )
          ),

          // Roadmap
          h('div', { style: { fontSize: 11, color: _bigFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginTop: 14 } }, 'Skills in this kit'),
          stepCard('🚦 The choice point', 'The single most important concept: the moment between feeling anger and acting on it. You can learn to widen this window from milliseconds to minutes.', function() { goto('choice'); }, '#22c55e'),
          stepCard('📓 Hassle log', 'Track angry incidents over time: trigger, body signs, what you did, what would have been better. Patterns get visible quickly.', function() { goto('hassle'); }, '#0ea5e9'),
          stepCard('⚡ My triggers', 'Build your personal trigger inventory: specific people, situations, body states, thoughts. Knowing yours is half the battle.', function() { goto('triggers'); }, '#f59e0b'),
          stepCard('❄️ My cool-downs', 'Build your personal toolkit of cool-down moves. The body-first techniques that actually work for YOU.', function() { goto('cooldown'); }, '#0ea5e9'),

          softPointer()
        );
      }

      function stepCard(title, blurb, onClick, color) {
        return h('button', { type: 'button', onClick: onClick, 'aria-label': title,
          style: { width: '100%', minHeight: 44, textAlign: 'left', padding: 14, borderRadius: 10, borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '4px solid ' + color, background: _bigBg('#0f172a'), cursor: 'pointer', marginBottom: 8, color: _bigFg('#e2e8f0') } },
          // Same role mix-up as listEditor: `color` is an accent hue used as
          // TEXT, and two callers pre-mapped it through _bigBg, which sends
          // accents to #000000 in high contrast. Route it here instead.
          h('div', { style: { fontSize: 14, fontWeight: 800, color: _bigFg(color), marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _bigFg('#94a3b8'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // CHOICE POINT
      // ═══════════════════════════════════════════════════════════
      function renderChoice() {
        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(34,197,94,0.10)', borderTop: '1px solid rgba(34,197,94,0.3)', borderRight: '1px solid rgba(34,197,94,0.3)', borderBottom: '1px solid rgba(34,197,94,0.3)', borderLeft: '3px solid #22c55e', marginBottom: 14, fontSize: 13, color: _bigFg('#bbf7d0'), lineHeight: 1.7 } },
            h('strong', null, '🚦 The choice point '),
            'is the gap between TRIGGER and ACTION. When you\'re young, the gap is often milliseconds — something happens and you\'re already mid-react. The whole work of anger management is widening this gap: making the moment between feeling and acting LONGER, so you can choose what to do instead of just doing it.'
          ),

          // The diagram
          h('div', { style: { padding: 18, borderRadius: 12, background: _bigBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '4px solid #22c55e', marginBottom: 14 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _bigFg('#bbf7d0'), marginBottom: 14, textAlign: 'center' } }, 'The classic flow'),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
              h('div', { style: { padding: 12, borderRadius: 8, background: _bigBg('#1e293b'), borderLeft: '4px solid #ef4444', textAlign: 'center' } },
                h('div', { style: { fontSize: 11, color: _bigFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 } }, 'Step 1'),
                h('div', { style: { fontSize: 14, color: _bigFg('#fecaca'), fontWeight: 800 } }, '⚡ Trigger'),
                h('div', { style: { fontSize: 11, color: _bigFg('#94a3b8'), marginTop: 2 } }, 'Something happens or is said')
              ),
              h('div', { 'aria-hidden': 'true', style: { textAlign: 'center', color: _bigFg('#475569'), fontSize: 20 } }, '↓'),
              h('div', { style: { padding: 12, borderRadius: 8, background: _bigBg('#1e293b'), borderLeft: '4px solid #f59e0b', textAlign: 'center' } },
                h('div', { style: { fontSize: 11, color: _bigFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 } }, 'Step 2'),
                h('div', { style: { fontSize: 14, color: _bigFg('#fde68a'), fontWeight: 800 } }, '🔥 Body responds (anger builds)'),
                h('div', { style: { fontSize: 11, color: _bigFg('#94a3b8'), marginTop: 2 } }, 'Heart up, jaw tight, vision narrows')
              ),
              h('div', { 'aria-hidden': 'true', style: { textAlign: 'center', color: _bigFg('#475569'), fontSize: 20 } }, '↓'),
              h('div', { style: { padding: 14, borderRadius: 8, background: 'rgba(34,197,94,0.10)', border: '2px solid #22c55e', textAlign: 'center' } },
                h('div', { style: { fontSize: 11, color: _bigFg('#bbf7d0'), fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 } }, '★ Step 3: THE CHOICE POINT'),
                h('div', { style: { fontSize: 15, color: _bigFg('#86efac'), fontWeight: 900 } }, '🚦 You pause'),
                h('div', { style: { fontSize: 12, color: _bigFg('#bbf7d0'), marginTop: 2, lineHeight: 1.5 } }, 'Even a half-second is something.\nUse a cool-down skill.\nThe goal: widen this gap.')
              ),
              h('div', { 'aria-hidden': 'true', style: { textAlign: 'center', color: _bigFg('#475569'), fontSize: 20 } }, '↓'),
              h('div', { style: { padding: 12, borderRadius: 8, background: _bigBg('#1e293b'), borderLeft: '4px solid #0ea5e9', textAlign: 'center' } },
                h('div', { style: { fontSize: 11, color: _bigFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 } }, 'Step 4'),
                h('div', { style: { fontSize: 14, color: _bigFg('#bae6fd'), fontWeight: 800 } }, '✓ You choose (instead of react)'),
                h('div', { style: { fontSize: 11, color: _bigFg('#94a3b8'), marginTop: 2 } }, 'Walk away · breathe · use DEAR MAN · address it later when calm')
              )
            )
          ),

          // What widens the gap
          h('div', { style: { padding: 14, borderRadius: 10, background: _bigBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #22c55e', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _bigFg('#bbf7d0'), marginBottom: 10 } }, '🔧 What widens the choice point window'),
            h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _bigFg('#e2e8f0'), fontSize: 13, lineHeight: 1.85 } },
              h('li', null, h('strong', null, 'Knowing your body signs early. '), 'If you can catch the jaw clench or the hot face EARLY, you have more time than if you only notice the rage after you\'ve already started yelling.'),
              h('li', null, h('strong', null, 'Practicing cool-downs when calm. '), 'You cannot learn a new skill mid-rage. Practice paced breathing or "walk away" when you are not angry; then the move is available when you need it.'),
              h('li', null, h('strong', null, 'Knowing your triggers. '), 'When you can SEE the trigger coming, you have more time to prepare than if it ambushes you. The trigger inventory builds this.'),
              h('li', null, h('strong', null, 'Sleep, food, regulation. '), 'A tired, hungry, dysregulated body has NO choice-point window. Take care of the foundation.'),
              h('li', null, h('strong', null, 'A trusted person to text. '), 'Just texting someone "I\'m really mad right now" can create a 30-second pause and shift things.')
            )
          ),

          // When anger IS the right response
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(245,158,11,0.10)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', fontSize: 13, color: _bigFg('#fde68a'), lineHeight: 1.7 } },
            h('strong', null, '⚖️ When anger IS the right response: '),
            'sometimes the problem is not your reaction; it\'s the situation. Anger at being abused, anger at injustice, anger at being treated as less than human — these are healthy responses to harmful environments. The work in these cases is not to stop being angry; it\'s to channel the anger into action that protects you and changes the situation. The Self-Advocacy and Civic Action tools in this SEL Hub are built for this.'
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // HASSLE LOG
      // ═══════════════════════════════════════════════════════════
      function renderHassle() {
        function addEntry() {
          var triggerEl = document.getElementById('bf-trigger');
          var bodyEl = document.getElementById('bf-body');
          var didEl = document.getElementById('bf-did');
          var betterEl = document.getElementById('bf-better');
          var intEl = document.getElementById('bf-intensity');
          var trigger = triggerEl ? triggerEl.value : '';
          var body = bodyEl ? bodyEl.value : '';
          var didDo = didEl ? didEl.value : '';
          var betterDo = betterEl ? betterEl.value : '';
          var rawInt = parseInt(intEl ? intEl.value : '', 10);
          var intensity = isNaN(rawInt) ? undefined : Math.max(0, Math.min(10, rawInt));
          if (!trigger || !trigger.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); announceBF('Add a trigger first, then press Log incident again.'); return; }
          scanBigFeelingsText([trigger, body, didDo, betterDo].join(' '));
          var entry = { date: todayISO(), trigger: trigger.trim(), body: body, didDo: didDo, wouldHaveBeen: betterDo, intensity: intensity };
          setBF({ hassleLog: (d.hassleLog || []).concat([entry]) });
          ['bf-trigger', 'bf-body', 'bf-did', 'bf-better'].forEach(function(id) { var el = document.getElementById(id); if (el) el.value = ''; });
          if (addToast) addToast('Logged.', 'success');
          announceBF('Hassle log entry added.');
        }
        function removeEntry(i) {
          var nx = (d.hassleLog || []).slice();
          nx.splice(i, 1);
          setBF({ hassleLog: nx });
          announceBF('Hassle log entry removed.');
        }

        var log = (d.hassleLog || []).slice().reverse();

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(14,165,233,0.10)', borderTop: '1px solid rgba(14,165,233,0.3)', borderRight: '1px solid rgba(14,165,233,0.3)', borderBottom: '1px solid rgba(14,165,233,0.3)', borderLeft: '3px solid #0ea5e9', marginBottom: 14, fontSize: 13, color: _bigFg('#bae6fd'), lineHeight: 1.7 } },
            h('strong', null, '📓 The hassle log '),
            'is a core CBT-for-anger tool (Lochman, Beck). After each angry incident, log what happened: trigger, body, what you did, what would have been better. The pattern emerges within 5-10 entries. You discover you don\'t actually have "an anger problem" — you have 2 specific people and 3 specific situations that set you off, and once you know that, you can prepare.'
          ),

          // Form
          h('div', { style: { padding: 14, borderRadius: 10, background: _bigBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #0ea5e9', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _bigFg('#bae6fd'), marginBottom: 10 } }, '+ Log an incident'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginBottom: 8 } },
              h('div', null,
                h('label', { htmlFor: 'bf-trigger', style: { display: 'block', fontSize: 10, color: _bigFg('#94a3b8'), fontWeight: 700, marginBottom: 2 } }, 'Trigger (what happened)'),
                h('input', { id: 'bf-trigger', type: 'text', placeholder: __alloT('sel.bigfeelings.a11y_be_specific', "Be specific"),
                  onKeyDown: function(e) { if (isImeComposing(e)) return; if (e.key === 'Escape' && e.currentTarget && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; } },
                  style: { width: '100%', minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _bigBg('#1e293b'), color: _bigFg('#e2e8f0'), fontSize: 13 } })
              ),
              h('div', null,
                h('label', { htmlFor: 'bf-intensity', style: { display: 'block', fontSize: 10, color: _bigFg('#94a3b8'), fontWeight: 700, marginBottom: 2 } }, 'Intensity 0-10'),
                h('input', { id: 'bf-intensity', type: 'number', min: 0, max: 10, defaultValue: 6,
                  style: { width: '100%', minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _bigBg('#1e293b'), color: _bigFg('#e2e8f0'), fontSize: 13 } })
              )
            ),
            h('label', { htmlFor: 'bf-body', style: { display: 'block', fontSize: 10, color: _bigFg('#94a3b8'), fontWeight: 700, marginBottom: 2 } }, 'What did my body do?'),
            h('input', { id: 'bf-body', type: 'text', placeholder: __alloT('sel.bigfeelings.a11y_heart_racing_jaw_tight_etc', "Heart racing, jaw tight, etc."),
              onKeyDown: function(e) { if (isImeComposing(e)) return; if (e.key === 'Escape' && e.currentTarget && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; } },
              style: { width: '100%', minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _bigBg('#1e293b'), color: _bigFg('#e2e8f0'), fontSize: 13, marginBottom: 8 } }),
            h('label', { htmlFor: 'bf-did', style: { display: 'block', fontSize: 10, color: _bigFg('#94a3b8'), fontWeight: 700, marginBottom: 2 } }, 'What did I actually do?'),
            h('textarea', { id: 'bf-did', placeholder: __alloT('sel.bigfeelings.a11y_honest_no_judgment', "Honest. No judgment."),
              style: { width: '100%', minHeight: 50, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _bigBg('#1e293b'), color: _bigFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.6, resize: 'vertical', marginBottom: 8 } }),
            h('label', { htmlFor: 'bf-better', style: { display: 'block', fontSize: 10, color: _bigFg('#94a3b8'), fontWeight: 700, marginBottom: 2 } }, 'What would have worked better?'),
            h('textarea', { id: 'bf-better', placeholder: __alloT('sel.bigfeelings.a11y_in_hindsight_specific', "In hindsight. Specific."),
              style: { width: '100%', minHeight: 50, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _bigBg('#1e293b'), color: _bigFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.6, resize: 'vertical', marginBottom: 10 } }),
            h('button', { type: 'button', onClick: addEntry, 'aria-label': __alloT('sel.bigfeelings.a11y_log_incident', "Log incident"),
              style: { padding: '10px 18px', minHeight: 44, borderRadius: 6, border: _bigHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _bigSolid('#0ea5e9'), color: _bigFg('#fff'), fontWeight: 700, fontSize: 13 } }, '+ Log incident')
          ),

          // Log
          log.length > 0 ? h('div', null,
            h('div', { style: { fontSize: 11, color: _bigFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 } }, log.length + ' entries'),
            log.map(function(e, i) {
              return h('div', { key: i, style: { padding: 12, borderRadius: 10, background: _bigBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #0ea5e9', marginBottom: 8 } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' } },
                  h('span', { style: { fontSize: 11, color: _bigFg('#94a3b8'), fontFamily: 'ui-monospace, monospace' } }, e.date),
                  typeof e.intensity === 'number' && !isNaN(e.intensity) ? h('span', { style: { fontSize: 11, color: e.intensity >= 7 ? _bigFg('#fca5a5') : e.intensity >= 4 ? _bigFg('#fde68a') : _bigFg('#bbf7d0'), fontWeight: 700 } }, 'Intensity: ' + e.intensity + '/10') : null,
                  h('button', { type: 'button', onClick: function() { removeEntry(log.length - 1 - i); }, 'aria-label': 'Remove entry: ' + e.trigger,
                    style: { marginLeft: 'auto', minWidth: 44, minHeight: 44, background: 'transparent', border: '1px solid #475569', color: _bigFg('#94a3b8'), borderRadius: 6, padding: '8px 10px', cursor: 'pointer', fontSize: 12 } }, '✕')
                ),
                h('div', { style: { fontSize: 13, color: _bigFg('#e2e8f0'), marginBottom: 4 } }, h('strong', { style: { color: _bigFg('#bae6fd') } }, 'Trigger: '), e.trigger),
                e.body ? h('div', { style: { fontSize: 12.5, color: _bigFg('#cbd5e1'), marginBottom: 4 } }, h('strong', { style: { color: _bigFg('#fde68a') } }, 'Body: '), e.body) : null,
                e.didDo ? h('div', { style: { fontSize: 12.5, color: _bigFg('#cbd5e1'), marginBottom: 4 } }, h('strong', { style: { color: _bigFg('#fca5a5') } }, 'What I did: '), e.didDo) : null,
                e.wouldHaveBeen ? h('div', { style: { fontSize: 12.5, color: _bigFg('#cbd5e1') } }, h('strong', { style: { color: _bigFg('#bbf7d0') } }, 'Better: '), e.wouldHaveBeen) : null
              );
            })
          ) : null,

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // TRIGGERS
      // ═══════════════════════════════════════════════════════════
      function renderTriggers() {
        function listEditor(key, title, color, starters, blurb) {
          var items = d[key] || [];
          function addItem(value) {
            if (!value || !value.trim()) { if (typeof addToast === 'function') addToast('Write something first, then press the button again.', 'info'); announceBF('Write something first, then press Add again.'); return; }
            var trimmed = value.trim();
            scanBigFeelingsText(trimmed);
            var list = items.slice();
            if (list.indexOf(trimmed) === -1) list.push(trimmed);
            var patch = {}; patch[key] = list;
            setBF(patch);
            announceBF('Added ' + trimmed + '.');
          }
          function removeItem(i) {
            var list = items.slice();
            var removed = list[i];
            list.splice(i, 1);
            var patch = {}; patch[key] = list;
            setBF(patch);
            announceBF('Removed ' + (removed || 'item') + '.');
          }
          var inputId = 'bf-trig-' + key;
          function submit() {
            var el = document.getElementById(inputId);
            if (!el || !el.value.trim()) { if (typeof addToast === 'function') addToast('Write something first, then press the button again.', 'info'); announceBF('Write something first, then press Add again.'); return; }
            addItem(el.value);
            el.value = '';
          }

          return h('div', { style: { padding: 14, borderRadius: 10, background: _bigBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid ' + color, marginBottom: 10 } },
            // `color` is an accent HUE used here as TEXT. One caller passed it
            // pre-mapped through _bigBg, the SURFACE remap, which sends accents to
            // #000000 in high contrast - black title on the black card. Route it
            // through the foreground map here so every caller gets it right.
            h('div', { style: { fontSize: 13, color: _bigFg(color), fontWeight: 800, marginBottom: 6 } }, title),
            h('div', { style: { fontSize: 11.5, color: _bigFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55, fontStyle: 'italic' } }, blurb),
            items.length > 0 ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 } },
              items.map(function(s, i) {
                return h('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 4, padding: '2px 4px 2px 12px', borderRadius: 22, background: _bigBg('#1e293b'), border: '1px solid ' + color + '44', fontSize: 12, color: _bigFg('#e2e8f0') } },
                  h('span', null, s),
                  h('button', { type: 'button', onClick: function() { removeItem(i); }, 'aria-label': 'Remove ' + s,
                    style: { minWidth: 44, minHeight: 44, background: 'transparent', border: 'none', color: _bigFg('#94a3b8'), cursor: 'pointer', fontSize: 12 } }, '✕'));
              })
            ) : null,
            h('div', { style: { display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' } },
              h('label', { htmlFor: inputId, className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add to ' + title),
              h('input', { id: inputId, type: 'text', placeholder: __alloT('sel.bigfeelings.a11y_type_and_enter_to_add', "Type and Enter to add..."), 'aria-label': 'Add to ' + title,
                onKeyDown: function(e) {
                  if (isImeComposing(e)) return;
                  if (e.key === 'Enter') { e.preventDefault(); submit(); }
                  else if (e.key === 'Escape' && e.currentTarget && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; }
                },
                style: { flex: 1, minWidth: 180, minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _bigBg('#1e293b'), color: _bigFg('#e2e8f0'), fontSize: 13 } }),
              h('button', { type: 'button', onClick: submit, 'aria-label': 'Add to ' + title,
                style: { padding: '10px 16px', minHeight: 44, borderRadius: 6, border: _bigHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _bigSolid(color), color: _bigFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
            ),
            h('details', null,
              h('summary', { style: { cursor: 'pointer', fontSize: 11, color: _bigFg('#94a3b8'), minHeight: 44, display: 'flex', alignItems: 'center' } }, 'Need ideas? Tap a starter'),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
                starters.map(function(s, si) {
                  var already = items.indexOf(s) !== -1;
                  return h('button', { key: si, type: 'button', onClick: function() { addItem(s); }, disabled: already, 'aria-label': 'Add: ' + s,
                    style: { padding: '8px 12px', minHeight: 44, borderRadius: 22, border: '1px solid ' + color + '66', background: already ? _bigBg('#1e293b') : _bigBg('#0f172a'), color: already ? _bigFg('#64748b') : _bigFg('#cbd5e1'), cursor: already ? 'not-allowed' : 'pointer', fontSize: 12, opacity: already ? 0.5 : 1 } },
                    (already ? '✓ ' : '+ ') + s);
                })
              )
            )
          );
        }

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(245,158,11,0.10)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 14, fontSize: 12.5, color: _bigFg('#fde68a'), lineHeight: 1.65 } },
            h('strong', null, '⚡ Knowing YOUR triggers is half the work. '),
            'The more specific, the more useful. "School" is not a trigger. "When Mr. X corrects me in front of the class" is. Build the list slowly over time.'
          ),

          listEditor('myTriggers', '⚡ My triggers', '#f59e0b', TRIGGER_STARTERS,
            'What sets you off? Specific people, situations, words, contexts.'),
          listEditor('myBodySigns', '🔥 My body signs (early warning)', '#ef4444', BODY_STARTERS,
            'How does anger show up in YOUR body? The earlier you catch these, the more time you have.'),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // COOL-DOWNS
      // ═══════════════════════════════════════════════════════════
      function renderCooldown() {
        var items = d.myCoolDowns || [];
        function addItem(value) {
          if (!value || !value.trim()) { if (typeof addToast === 'function') addToast('Write something first, then press the button again.', 'info'); announceBF('Write a cool-down first, then press Add again.'); return; }
          var trimmed = value.trim();
          scanBigFeelingsText(trimmed);
          var list = items.slice();
          if (list.indexOf(trimmed) === -1) list.push(trimmed);
          setBF({ myCoolDowns: list });
          announceBF('Cool-down added: ' + trimmed + '.');
        }
        function removeItem(i) {
          var list = items.slice();
          var removed = list[i];
          list.splice(i, 1);
          setBF({ myCoolDowns: list });
          announceBF('Cool-down removed: ' + (removed || 'item') + '.');
        }
        function submit() {
          var el = document.getElementById('bf-cd-input');
          if (!el || !el.value.trim()) { if (typeof addToast === 'function') addToast('Write something first, then press the button again.', 'info'); announceBF('Write a cool-down first, then press Add again.'); return; }
          addItem(el.value);
          el.value = '';
        }

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(14,165,233,0.10)', borderTop: '1px solid rgba(14,165,233,0.3)', borderRight: '1px solid rgba(14,165,233,0.3)', borderBottom: '1px solid rgba(14,165,233,0.3)', borderLeft: '3px solid #0ea5e9', marginBottom: 14, fontSize: 13, color: _bigFg('#bae6fd'), lineHeight: 1.7 } },
            h('strong', null, '❄️ Cool-down skills are body-first. '),
            'They work on the physiology, which has to come back down before the thinking brain comes back online. Build YOUR list — what actually works for YOU. Practice them WHEN CALM so they\'re available when you need them.'
          ),

          // My list
          items.length > 0 ? h('div', { style: { padding: 12, borderRadius: 10, background: _bigBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #0ea5e9', marginBottom: 10 } },
            h('div', { style: { fontSize: 12, color: _bigFg('#bae6fd'), fontWeight: 800, marginBottom: 8 } }, 'My cool-downs (' + items.length + ')'),
            items.map(function(s, i) {
              return h('div', { key: i, style: { padding: 8, borderRadius: 6, background: _bigBg('#1e293b'), marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 } },
                h('span', { style: { flex: 1, fontSize: 13, color: _bigFg('#e2e8f0') } }, '❄️ ' + s),
                h('button', { type: 'button', onClick: function() { removeItem(i); }, 'aria-label': 'Remove ' + s,
                  style: { minWidth: 44, minHeight: 44, background: 'transparent', border: '1px solid #475569', color: _bigFg('#94a3b8'), borderRadius: 6, padding: '8px 10px', cursor: 'pointer', fontSize: 12 } }, '✕')
              );
            })
          ) : null,

          h('div', { style: { padding: 14, borderRadius: 10, background: _bigBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #0ea5e9', marginBottom: 10 } },
            h('div', { style: { fontSize: 12, color: _bigFg('#bae6fd'), fontWeight: 800, marginBottom: 8 } }, '+ Add a cool-down'),
            h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
              h('label', { htmlFor: 'bf-cd-input', className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add cool-down'),
              h('input', { id: 'bf-cd-input', type: 'text', placeholder: __alloT('sel.bigfeelings.a11y_a_specific_move_you_know_works_for_you', "A specific move you know works for you"),
                onKeyDown: function(e) {
                  if (isImeComposing(e)) return;
                  if (e.key === 'Enter') { e.preventDefault(); submit(); }
                  else if (e.key === 'Escape' && e.currentTarget && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; }
                },
                style: { flex: 1, minWidth: 200, minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _bigBg('#1e293b'), color: _bigFg('#e2e8f0'), fontSize: 13 } }),
              h('button', { type: 'button', onClick: submit, 'aria-label': __alloT('sel.bigfeelings.a11y_add_cool_down', "Add cool-down"),
                style: { padding: '10px 16px', minHeight: 44, borderRadius: 6, border: _bigHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _bigSolid('#0ea5e9'), color: _bigFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
            )
          ),

          // Starters
          h('div', { style: { padding: 12, borderRadius: 10, background: _bigBg('#0f172a'), border: '1px solid #1e293b' } },
            h('div', { style: { fontSize: 12, color: _bigFg('#94a3b8'), fontWeight: 700, marginBottom: 10 } }, 'Common cool-down moves (tap to add)'),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
              COOLDOWN_STARTERS.map(function(s, i) {
                var already = items.indexOf(s) !== -1;
                return h('button', { key: i, type: 'button', onClick: function() { addItem(s); }, disabled: already, 'aria-label': 'Add: ' + s,
                  style: { padding: '8px 12px', minHeight: 44, borderRadius: 22, border: '1px solid #0ea5e966', background: already ? _bigBg('#1e293b') : _bigBg('#0f172a'), color: already ? _bigFg('#64748b') : _bigFg('#cbd5e1'), cursor: already ? 'not-allowed' : 'pointer', fontSize: 12, opacity: already ? 0.5 : 1 } },
                  (already ? '✓ ' : '+ ') + s);
              })
            )
          ),

          // Cross-link
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.10)', borderTop: '1px solid rgba(239,68,68,0.3)', borderRight: '1px solid rgba(239,68,68,0.3)', borderBottom: '1px solid rgba(239,68,68,0.3)', borderLeft: '3px solid #ef4444', marginTop: 14, fontSize: 12.5, color: _bigFg('#fecaca'), lineHeight: 1.6 } },
            h('strong', null, '🆘 For acute high-intensity anger: '),
            'see the TIPP tool in this SEL Hub. Cold water, intense exercise, paced breathing, paired muscle relaxation. These are the same skills used in pediatric crisis psych.'
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // ABOUT
      // ═══════════════════════════════════════════════════════════
      function renderAbout() {
        return h('div', null,
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('bigFeelings', h, ctx) : null),

          h('div', { style: { padding: 16, borderRadius: 12, background: _bigBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _bigFg('#fdba74'), fontSize: 16 } }, 'What this tool is'),
            h('p', { style: { margin: '0 0 10px', color: _bigFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'Anger-specific psychoeducation and skill-building, designed for adolescents. The core frame: anger is information, NOT a problem. The problem is reactive aggression — the impulsive action people often regret. The work is widening the gap between feeling and acting.'
            ),
            h('p', { style: { margin: 0, color: _bigFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The tool is reflective and skill-based, not behavioral control. It does NOT pathologize anger; it treats the user as a person trying to choose better, not as a "behavior problem." The hassle log, trigger inventory, and choice-point framing all come from the CBT-for-anger evidence base. Lochman\'s Coping Power program (late elementary and middle school) and Feindler\'s adolescent anger-control training are the closest research-based parallels.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _bigBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _bigFg('#fdba74'), fontSize: 16 } }, '📚 Sources and learn more'),
            sourceCard('Lochman, J. E., Wells, K. C., and Lenhart, L. A. (2008)', 'Coping Power: Child Group Program, Oxford University Press', 'A leading evidence-based program for aggression in pre-adolescents and early adolescents. Strongly researched.', null),
            sourceCard('Beck, A. T. (1999)', 'Prisoners of Hate: The Cognitive Basis of Anger, Hostility, and Violence, Harper Perennial', 'Beck\'s book on CBT for anger and hostility.', null),
            sourceCard('Novaco, R. W. (1975)', 'Anger Control: The Development and Evaluation of an Experimental Treatment, Lexington Books', 'Foundational text in CBT-for-anger.', null),
            sourceCard('Deffenbacher, J. L. (2011)', '"Cognitive-Behavioral Conceptualization and Treatment of Anger," Cognitive and Behavioral Practice, 18(2), 212-221', 'Modern review of CBT approaches.', null),
            sourceCard('AACAP', 'aacap.org / Disruptive Behavior Disorders Resource Center', 'When persistent aggression warrants clinical attention.', 'https://www.aacap.org/AACAP/Families_and_Youth/Resource_Centers/Disruptive_Behavior/Home.aspx')
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _bigFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _bigFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'This tool helps with everyday anger and regulation skill-building. For persistent aggression that leads to violence (toward yourself, others, or things), clinical care is the right path.'),
              h('li', null, 'For adolescents whose anger is appropriate to genuinely abusive environments: the work is partly the situation, not the anger. Reactive aggression in response to abuse is still risky for YOU (school discipline, escalation), so the choice-point skills are still useful. But the framing of "your anger is a problem" is wrong when the situation is the actual problem.'),
              h('li', null, 'Some communities and cultures have specific anger-display norms (masculinity expectations, cultural patterns of expression). This tool aims to be respectful without endorsing aggression; it is not asking anyone to suppress legitimate anger.'),
              h('li', null, 'Persistent anger + sadness + sleep disruption can be depression in young people, especially boys, where anger is often the primary visible symptom. If anger is the loudest feeling for weeks: a clinician should be involved.'),
              h('li', null, 'Anger that follows a traumatic event is often layered with trauma; trauma-informed treatment may be more useful than pure CBT-for-anger.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(249,115,22,0.10)', borderTop: '1px solid rgba(249,115,22,0.3)', borderRight: '1px solid rgba(249,115,22,0.3)', borderBottom: '1px solid rgba(249,115,22,0.3)', borderLeft: '3px solid #f97316', fontSize: 12.5, color: _bigFg('#fed7aa'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'A hassle-log assignment for 2 weeks (logging EVERY angry incident, even small ones) is one of the highest-yield self-regulation interventions in school psych practice. Pair with cool-down skill teaching during calm times. For students with persistent disruptive behavior, the Lochman Coping Power program (10-30 sessions, group-based) is the gold-standard intervention; many districts can train counselors in it.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _bigBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _bigFg('#fdba74'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _bigFg('#fed7aa'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _bigFg('#fed7aa'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _bigFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT — hassle log + patterns, clinician-friendly
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var log = (d.hassleLog || []).slice().reverse();
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: 'rgba(249,115,22,0.10)', borderRadius: 8, border: '1px solid rgba(249,115,22,0.3)' } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _bigFg('#fed7aa'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Hassle log + patterns inventory — useful for a counselor, therapist, or IEP/behavior plan conversation.'),
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, borderRadius: 8, border: _bigHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _bigHC ? '#000000' : 'linear-gradient(135deg, #9a3412 0%, #c2410c 100%)', color: _bigFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('home'); }, 'aria-label': __alloT('sel.bigfeelings.a11y_back', "Back"),
              style: { padding: '10px 18px', minHeight: 44, borderRadius: 8, border: '1px solid #475569', background: _bigBg('#1e293b'), color: _bigFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'bf-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _bigBg('#fff'), color: _bigFg('#0f172a'), borderRadius: 8, border: '1px solid #cbd5e1', fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#bf-print-region, #bf-print-region * { visibility: visible !important; } ' +
              '#bf-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #fff !important; color: #0f172a !important; } ' +
              '#bf-print-region * { background: transparent !important; color: #0f172a !important; border-color: #888 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid #ea580c' } },
              h('div', { style: { fontSize: 10, color: _bigFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Big Feelings · Hassle Log + Patterns'),
              h('h1', { style: { margin: 0, fontSize: 22, fontWeight: 900 } }, 'My anger pattern log'),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _bigFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            // Patterns: triggers, body signs, cool-downs
            (d.myTriggers || []).length > 0 ? h('div', { style: { marginBottom: 14, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _bigSolid('#b45309'), border: _bigHC ? '1px solid #ffff00' : 'none', color: _bigFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '⚡ My triggers'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _bigFg('#0f172a'), fontSize: 12.5, lineHeight: 1.8 } },
                d.myTriggers.map(function(t, i) { return h('li', { key: i }, t); })
              )
            ) : null,

            (d.myBodySigns || []).length > 0 ? h('div', { style: { marginBottom: 14, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _bigSolid('#ef4444'), border: _bigHC ? '1px solid #ffff00' : 'none', color: _bigFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '🔥 My body signs (early warning)'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _bigFg('#0f172a'), fontSize: 12.5, lineHeight: 1.8 } },
                d.myBodySigns.map(function(t, i) { return h('li', { key: i }, t); })
              )
            ) : null,

            (d.myCoolDowns || []).length > 0 ? h('div', { style: { marginBottom: 14, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _bigSolid('#0ea5e9'), border: _bigHC ? '1px solid #ffff00' : 'none', color: _bigFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '❄️ My cool-downs that work'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _bigFg('#0f172a'), fontSize: 12.5, lineHeight: 1.8 } },
                d.myCoolDowns.map(function(t, i) { return h('li', { key: i }, t); })
              )
            ) : null,

            // Hassle log
            log.length > 0 ? h('div', { style: { marginBottom: 14 } },
              h('div', { style: { background: _bigSolid('#0ea5e9'), border: _bigHC ? '1px solid #ffff00' : 'none', color: _bigFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 8, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '📓 Hassle log (' + log.length + ' entries)'),
              log.map(function(e, i) {
                return h('div', { key: i, style: { marginBottom: 10, pageBreakInside: 'avoid', padding: '8px 0', borderTop: '1px solid #e2e8f0' } },
                  h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 3 } },
                    h('strong', { style: { fontSize: 11, color: _bigFg('#475569'), fontFamily: 'ui-monospace, monospace' } }, e.date),
                    typeof e.intensity === 'number' && !isNaN(e.intensity) ? h('span', { style: { fontSize: 11, color: _bigFg('#475569') } }, '· Intensity: ' + e.intensity + '/10') : null
                  ),
                  h('div', { style: { fontSize: 12.5, color: _bigFg('#0f172a'), marginBottom: 2 } }, h('strong', null, 'Trigger: '), e.trigger),
                  e.body ? h('div', { style: { fontSize: 12, color: _bigFg('#0f172a'), marginBottom: 2 } }, h('strong', null, 'Body: '), e.body) : null,
                  e.didDo ? h('div', { style: { fontSize: 12, color: _bigFg('#0f172a'), marginBottom: 2 } }, h('strong', null, 'What I did: '), e.didDo) : null,
                  e.wouldHaveBeen ? h('div', { style: { fontSize: 12, color: _bigFg('#0f172a') } }, h('strong', null, 'Better: '), e.wouldHaveBeen) : null
                );
              })
            ) : h('div', { style: { fontSize: 12, color: _bigFg('#475569'), fontStyle: 'italic' } }, 'No hassle log entries yet.'),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 9, color: _bigFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Hassle log from adolescent anger-control training (Feindler & Ecton, 1986). ',
              'Created with AlloFlow SEL Hub.'
            )
          ),

          softPointer()
        );
      }

      var body;
      if (view === 'choice') body = renderChoice();
      else if (view === 'hassle') body = renderHassle();
      else if (view === 'triggers') body = renderTriggers();
      else if (view === 'cooldown') body = renderCooldown();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderHome();

      return h('div', { 'data-sel-bigfeelings': 'true', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.bigfeelings.a11y_big_feelings', "Big Feelings") },
        h('style', null, '@media (prefers-reduced-motion: reduce) { [data-sel-bigfeelings], [data-sel-bigfeelings] * { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; } }'),
        header(),
        (d._crisisTier >= 3 && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
          ? h('div', { style: { marginBottom: 12 } }, window.SelHub.renderCrisisResources(h, _bigBand))
          : null,
        navTabs(),
        h('div', { id: 'bf-panel-' + view, role: 'tabpanel', 'aria-labelledby': 'bf-tab-' + view }, body)
      );
    }
  });

})();
}
