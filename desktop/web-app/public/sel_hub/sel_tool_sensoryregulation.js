// ═══════════════════════════════════════════════════════════════
// sel_tool_sensoryregulation.js — Sensory Regulation
// A neurodiversity-affirming tool for understanding your own
// sensory processing. Built on Ayres' original framework and
// Dunn's quadrants, with explicit honoring of autistic-led
// scholarship (Bogdashina, Endow, Milton) that frames sensory
// difference as identity, not deficit.
//
// Maps the 8 sensory systems, builds a personal sensory profile
// (seeking / avoiding by system), supports a sensory diet (planned
// regulating activities), and suggests common school accommodations.
//
// Identity-first language by default ("autistic peer," not "peer
// with autism") per established autistic-community preference.
//
// Registered tool ID: "sensoryRegulation"
// Category: self-regulation
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('sensoryRegulation'))) {
(function() {
  'use strict';

  (function() {
    if (document.getElementById('allo-live-sensory')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-sensory';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-sensory-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-sensory-a11y-css';
    st.textContent =
      '.selh-sensory button:focus-visible, .selh-sensory input:focus-visible, .selh-sensory select:focus-visible, .selh-sensory textarea:focus-visible, .selh-sensory a:focus-visible, .selh-sensory [tabindex]:focus-visible { outline: 3px solid #f97316 !important; outline-offset: 2px !important; }\n' +
      '@media (prefers-reduced-motion: reduce) { .selh-sensory *, .selh-sensory *::before, .selh-sensory *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }\n' +
      '@media (forced-colors: active) { .selh-sensory button, .selh-sensory input, .selh-sensory select, .selh-sensory textarea { forced-color-adjust: auto; } .selh-sensory button:focus-visible, .selh-sensory input:focus-visible, .selh-sensory select:focus-visible, .selh-sensory textarea:focus-visible, .selh-sensory a:focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }\n';
    document.head.appendChild(st);
  })();

  function isImeComposing(e) {
    return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
  }

  // The 8 sensory systems
  var SYSTEMS = [
    { id: 'visual', label: 'Visual',       icon: '👁️', color: '#0ea5e9',
      what: 'How your eyes and brain process light, color, movement, faces, patterns.',
      seeking: ['You love bright colors, screens, busy visual environments', 'You stim by watching things spin or sparkle', 'You notice tiny visual details others miss'],
      avoiding: ['Fluorescent lights physically hurt', 'Busy patterns make you nauseous or shut down', 'You need dim lighting to think', 'Direct eye contact feels overwhelming'] },
    { id: 'auditory', label: 'Auditory',     icon: '👂', color: '#a855f7',
      what: 'How your ears and brain process sound: volume, pitch, distinguishing voices in noise, processing speed.',
      seeking: ['You like loud music, humming, white noise', 'You play the same song on repeat', 'You stim with sound (humming, beat-making, vocalizations)'],
      avoiding: ['Hand dryers, vacuum cleaners, fire alarms are physically painful', 'You can\'t hear in a crowded room', 'Background music makes it impossible to focus', 'You need quiet to recover after social time'] },
    { id: 'tactile', label: 'Tactile (touch)', icon: '✋', color: '#22c55e',
      what: 'How skin and pressure receptors process touch: textures, temperature, pressure, pain.',
      seeking: ['You love deep pressure (tight hugs, weighted blankets, swaddling)', 'You like specific textures (soft fleece, smooth stones, fidgets)', 'You touch and feel things constantly'],
      avoiding: ['Tags and seams in clothing are unbearable', 'Certain food textures make you gag', 'Light touch (a hand on your shoulder) feels like sandpaper', 'You hate getting your hair washed, brushed, or cut'] },
    { id: 'olfactory', label: 'Olfactory (smell)', icon: '👃', color: '#f59e0b',
      what: 'How your nose and brain process smell. Often more intense than typical for many autistic people.',
      seeking: ['You love specific smells (laundry, gasoline, books, a specific person)', 'You smell things others don\'t notice', 'You smell food before eating it'],
      avoiding: ['Perfume, cologne, scented products give you a headache', 'School smells (cafeteria, bathrooms, certain rooms) are intolerable', 'Some smells trigger nausea'] },
    { id: 'gustatory', label: 'Gustatory (taste)', icon: '👅', color: '#ec4899',
      what: 'How your tongue and brain process taste. Often paired with texture (gustatory + tactile).',
      seeking: ['You have specific favorite foods you would eat every day', 'You love intense flavors (spicy, sour, very sweet)', 'You crave specific tastes when stressed'],
      avoiding: ['Mixed textures (like soup with chunks, yogurt with fruit) are unbearable', 'Many foods cause real distress', 'You have a small "safe foods" list and that\'s okay'] },
    { id: 'proprioceptive', label: 'Proprioceptive (body in space)', icon: '🤸', color: '#6366f1',
      what: 'How muscles and joints sense where your body is. The "heavy work" system. Crucial for regulation.',
      seeking: ['You love jumping, climbing, crashing into things, deep pressure', 'You chew on things (pens, hoodie strings, gum)', 'You feel calm after sports or movement', 'You hug very tightly'],
      avoiding: ['You\'re clumsy, bump into things', 'You don\'t know how hard you\'re pressing', 'You don\'t notice when you\'re hungry, tired, or hurt until late'] },
    { id: 'vestibular', label: 'Vestibular (movement/balance)', icon: '🎢', color: '#dc2626',
      what: 'How your inner ear senses head position and movement. The "spinning, swinging, tilting" system.',
      seeking: ['You love swings, spinning, roller coasters, being upside down', 'You rock or sway when seated', 'You need to move to think'],
      avoiding: ['Carsick easily', 'Escalators and elevators make you queasy', 'You hate being upside down or having your head tilted back', 'Sports with sudden direction changes are hard'] },
    { id: 'interoceptive', label: 'Interoceptive (inside-body signals)', icon: '🫀', color: '#10b981',
      what: 'How your brain reads signals from inside your body: hunger, thirst, fullness, needing the bathroom, heart rate, breath, emotions. The MOST UNDER-RATED system, especially for autistic and ADHD people.',
      seeking: ['You like intense interoceptive input (hot showers, spicy food, intense exercise)'],
      avoiding: ['You don\'t notice you\'re hungry until you\'re starving', 'You don\'t notice you have to pee until urgent', 'You can\'t tell if you\'re anxious until you\'re panicking', 'You don\'t know if you\'re hot or cold until you\'re shivering or sweating'] }
  ];

  function defaultState() {
    return {
      view: 'home',
      // Profile: per system, seeker / avoider / mixed / typical
      profile: {},        // systemId -> 'seek' | 'avoid' | 'mixed' | 'typical'
      profileNotes: {},   // systemId -> notes
      // Sensory diet
      regulatingActivities: [],   // [{label, system, when}]
      // Accommodations
      myAccommodations: [],       // [string]
      currentNeed: null,          // 'less' | 'more' | 'control' | 'steady'
      activeSupport: null,        // one activity chosen for right now
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  // Common school accommodations that follow from sensory needs
  var ACCOMMODATION_STARTERS = [
    'Noise-canceling headphones or earplugs in class',
    'Sunglasses or a brimmed hat indoors',
    'Permission to leave the cafeteria for a quieter lunch space',
    'A "quiet pass" to step out for 5 minutes when overwhelmed',
    'Permission to chew gum, suck candy, or use a chewable necklace',
    'Permission to fidget (specific tools)',
    'Permission to stand or move during class',
    'Wobble cushion or alternative seating',
    'Heavy work breaks (push wall, carry books, errand to office)',
    'Weighted lap pad',
    'A specific safe space to access when overwhelmed',
    'Preferential seating (away from doors, windows, hallway noise)',
    'Written instructions in addition to verbal',
    'Extra time on transitions',
    'No surprise fire drills (advance warning)',
    'Bathroom breaks without permission (interoceptive)',
    'Snack/water access anytime (interoceptive)',
    'Flexible deadlines on days after big sensory load'
  ];

  window.SelHub.registerTool('sensoryRegulation', {
    icon: '🌈',
    label: 'Sensory Regulation',
    desc: 'A neurodiversity-affirming tool for understanding your own sensory processing across the 8 sensory systems. Build a personal sensory profile, plan a sensory diet, and identify school accommodations that fit your needs. Built on Ayres and Dunn, honoring autistic-led scholarship. Identity-first language.',
    color: 'orange',
    category: 'self-regulation',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _senT = (ctx && ctx.theme) || {};
      var _senHC = !!_senT.isContrast, _senL = !_senHC && !_senT.isDark;
      var _sen_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _sen_BGH = {'#0f172a':'#000000','#1e293b':'#000000','#15803d':'#000000','#6366f1':'#000000','#fff':'#000000','#f8fafc':'#000000','#4f46e5':'#000000'};
      var _sen_FGL = {'#cbd5e1':'#334155','#fdba74':'#9a3412','#fed7aa':'#9a3412','#94a3b8':'#475569','#64748b':'#475569','#e2e8f0':'#1e293b','#fecaca':'#b91c1c','#fee2e2':'#991b1b','#a5b4fc':'#3730a3','#fca5a5':'#991b1b','#86efac':'#166534','#bbf7d0':'#166534','#dcfce7':'#14532d','#6ee7b7':'#065f46','#c7d2fe':'#312e81','#fcd34d':'#78350f','#fde68a':'#92400e','#f97316':'#9a3412','#22c55e':'#166534','#6366f1':'#3730a3','#0ea5e9':'#0369a1','#a855f7':'#6b21a8','#f59e0b':'#92400e','#ec4899':'#9d174d','#10b981':'#065f46'}, _sen_FGH = {'#6366f1':'#ffff00','#dc2626':'#ffff00','#cbd5e1':'#ffff00','#fdba74':'#ffff00','#94a3b8':'#ffff00','#fed7aa':'#ffff00','#e2e8f0':'#ffff00','#bbf7d0':'#ffff00','#dcfce7':'#ffff00','#fecaca':'#ffff00','#fee2e2':'#ffff00','#a5b4fc':'#ffff00','#fca5a5':'#ffff00','#86efac':'#ffff00','#6ee7b7':'#ffff00','#fff':'#ffff00','#c7d2fe':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00','#475569':'#ffff00','#fcd34d':'#ffff00','#fde68a':'#ffff00','#f97316':'#ffff00','#22c55e':'#ffff00','#0ea5e9':'#ffff00','#a855f7':'#ffff00','#f59e0b':'#ffff00','#ec4899':'#ffff00','#10b981':'#ffff00'};
      var _sen_BDL = {'#334155':'#cbd5e1','#1e293b':'#e2e8f0','#475569':'#94a3b8','#94a3b8':'#64748b'}, _sen_BDH = {'#334155':'#ffff00','#1e293b':'#ffff00','#f97316':'#ffff00','#22c55e':'#ffff00','#6366f1':'#ffff00','#dc2626':'#ffff00','#10b981':'#ffff00','#475569':'#ffff00','#94a3b8':'#ffff00','#cbd5e1':'#ffff00','#ea580c':'#ffff00','#f59e0b':'#ffff00','#ef4444':'#ffff00','#a855f7':'#ffff00'};
      var _senBg = function(h){ return _senHC ? (_sen_BGH[h]||h) : (_senL ? (_sen_BGL[h]||h) : h); };
      // Dark-mode foreground remap. The tool shell is always dark, so these
      // mid-tone accents were rendering below 4.5:1 as TEXT. Each maps to a
      // lighter shade of the SAME hue; backgrounds and borders are untouched.
      var _sen_FGD = {'#6366f1':'#818cf8','#a855f7':'#c084fc','#ec4899':'#f472b6','#dc2626':'#f87171'};
      var _senFg = function(h){ return _senHC ? (_sen_FGH[h]||h) : (_senL ? (_sen_FGL[h]||h) : (_sen_FGD[h]||h)); };
      var _senBd = function(h){ return _senHC ? (_sen_BDH[h]||h) : (_senL ? (_sen_BDL[h]||h) : h); };
      // white text needs a 700-weight fill (1.4.3)
      var _senSolid = function(c){ return _senHC ? c : ({'#0ea5e9':'#0369a1','#38bdf8':'#0369a1','#0284c7':'#0369a1','#f59e0b':'#b45309','#fbbf24':'#b45309','#d97706':'#b45309','#22c55e':'#15803d','#16a34a':'#15803d','#4ade80':'#15803d','#10b981':'#047857','#059669':'#047857','#ef4444':'#b91c1c','#f87171':'#b91c1c','#dc2626':'#b91c1c','#fb7185':'#be123c','#3b82f6':'#1d4ed8','#60a5fa':'#1d4ed8','#6366f1':'#4338ca','#818cf8':'#4338ca','#a855f7':'#7e22ce','#a78bfa':'#6d28d9','#8b5cf6':'#6d28d9','#ec4899':'#be185d','#f472b6':'#be185d','#14b8a6':'#0f766e','#0d9488':'#0f766e','#06b6d4':'#0e7490','#0891b2':'#0e7490','#f97316':'#c2410c'}[String(c).toLowerCase()] || c); };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData || {};
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var onSafetyFlag = ctx.onSafetyFlag || null;
      var _senBand = (ctx && ctx.gradeBand) || 'high';

      var d = labToolData.sensoryRegulation || defaultState();
      function setSens(patch) {
        setLabToolData(function(prev) {
          var prior = (prev && prev.sensoryRegulation) || defaultState();
          var resolved = typeof patch === 'function' ? patch(prior) : patch;
          var next = Object.assign({}, prior, resolved);
          next.lastUpdated = todayISO();
          return Object.assign({}, prev, { sensoryRegulation: next });
        });
      }
      function scanSensoryText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed || !window.SelHub) return false;
        var blocked = false;
        if (typeof window.SelHub.safeRehearseCheck === 'function') {
          var chk = window.SelHub.safeRehearseCheck(trimmed, { toolId: 'sensoryRegulation', onSafetyFlag: onSafetyFlag });
          if (chk && chk.action === 'block') blocked = true;
        }
        if (!blocked && typeof window.SelHub.scanForCrisis === 'function') {
          var scan = window.SelHub.scanForCrisis(trimmed);
          if (scan && (scan.triggered || scan.hasCrisis)) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'sensoryRegulation', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
        }
        if (blocked) {
          setSens({ _crisisTier: 3 });
          if (typeof window.SelHub.showCrisisModal === 'function') {
            window.SelHub.showCrisisModal({ toolName: 'Sensory Regulation', contentSnippet: trimmed });
          }
        }
        return blocked;
      }
      var VALID_VIEWS = { home: 1, profile: 1, diet: 1, accommodations: 1, print: 1, about: 1 };
      var view = Object.prototype.hasOwnProperty.call(VALID_VIEWS, d.view) ? d.view : 'home';
      function announceSEN(msg) {
        if (!msg) return;
        if (typeof announceToSR === 'function') { try { announceToSR(msg); } catch (_) {} }
        if (typeof document !== 'undefined') {
          var lr = document.getElementById('allo-live-sensory');
          if (lr) lr.textContent = msg;
        }
      }
      function goto(v) { setSens({ view: Object.prototype.hasOwnProperty.call(VALID_VIEWS, v) ? v : 'home' }); }
      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _senFg('#fdba74'), fontSize: 22, fontWeight: 900 } }, '🌈 Sensory Regulation'),
            h('div', { style: { fontSize: 12, color: _senFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'Understanding your sensory processing. Identity-first, neurodiversity-affirming.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'home', label: 'What is sensory?', icon: '🌈' },
          { id: 'profile', label: 'My profile', icon: '🗺️' },
          { id: 'diet', label: 'Sensory diet', icon: '🥗' },
          { id: 'accommodations', label: 'Accommodations', icon: '📝' },
          { id: 'print', label: 'Print', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        // Arrow keys come from the SEL shell (_tablistKeyNav): they move focus
        // only; Enter/Space selects (manual activation).
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.sensoryregulation.a11y_sensory_regulation_sections', "Sensory Regulation sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, idx) {
            var active = view === t.id;
            return h('button', { key: t.id, type: 'button', id: 'sens-tab-' + t.id, 'aria-controls': 'sens-panel-' + t.id, tabIndex: active ? 0 : -1, onClick: function() { goto(t.id); },
              role: 'tab', 'aria-selected': active,
              style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + (active ? _senBd('#f97316') : _senBd('#334155')),
                background: active ? (_senHC ? '#000000' : 'rgba(249,115,22,0.18)') : _senBg('#1e293b'),
                color: active ? _senFg('#fed7aa') : _senFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _senBg('#0f172a'), border: '1px solid ' + _senBd('#334155'), fontSize: 11, color: _senFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'This is descriptive self-understanding, not diagnostic assessment. For formal sensory evaluation, an occupational therapist (OT) is the right professional. Crisis Text Line: text HOME to 741741.'
        );
      }

      function sensoryCommandPanel() {
        var profileCount = Object.keys(d.profile || {}).filter(function(k) { return !!d.profile[k]; }).length;
        var activities = ((Array.isArray(d.regulatingActivities) ? d.regulatingActivities : [])).length;
        var accommodations = (Array.isArray(d.myAccommodations) ? d.myAccommodations : []).length;
        var profileMix = { seek: 0, avoid: 0, mixed: 0, typical: 0 };
        Object.keys(d.profile || {}).forEach(function(k) {
          var mode = d.profile[k];
          if (Object.prototype.hasOwnProperty.call(profileMix, mode)) profileMix[mode] += 1;
        });
        var needLabels = { less: 'Less input', more: 'More input', control: 'More control', steady: 'Steady enough' };
        var currentNeedLabel = Object.prototype.hasOwnProperty.call(needLabels, d.currentNeed) ? needLabels[d.currentNeed] : null;
        function status(label, value, color) {
          return h('div', { style: { padding: 10, borderRadius: 8, background: _senBg('#0f172a'), border: '1px solid ' + _senBd('#1e293b') } },
            h('div', { style: { fontSize: 11, color: _senFg('#94a3b8'), fontWeight: 800, textTransform: 'uppercase', marginBottom: 3 } }, label),
            h('div', { style: { fontSize: 20, color: _senFg(color), fontWeight: 900 } }, value)
          );
        }
        function route(label, blurb, target, color) {
          return h('button', { type: 'button', onClick: function() { goto(target); }, 'aria-label': label,
            style: { textAlign: 'left', padding: 12, borderRadius: 8, borderTop: '1px solid ' + _senBd('#1e293b'), borderRight: '1px solid ' + _senBd('#1e293b'), borderBottom: '1px solid ' + _senBd('#1e293b'), borderLeft: '3px solid ' + (_senHC ? '#ffff00' : color), background: _senBg('#0f172a'), color: _senFg('#e2e8f0'), cursor: 'pointer', minHeight: 92 } },
            h('div', { style: { fontSize: 13, color: _senFg(color), fontWeight: 900, marginBottom: 4 } }, label),
            h('div', { style: { fontSize: 11.5, color: _senFg('#94a3b8'), lineHeight: 1.5 } }, blurb)
          );
        }
        return h('section', { className: 'no-print', 'aria-label': __alloT('sel.sensoryregulation.a11y_sensory_regulation_workspace_summary', "Sensory Regulation workspace summary"),
          style: { padding: 14, borderRadius: 12, background: _senHC ? '#000000' : (_senL ? 'linear-gradient(135deg, rgba(249,115,22,0.12) 0%, #f8fafc 70%)' : 'linear-gradient(135deg, rgba(249,115,22,0.16) 0%, rgba(15,23,42,0.62) 70%)'), border: '1px solid ' + (_senHC ? '#ffff00' : 'rgba(249,115,22,0.34)'), marginBottom: 14 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 } },
            h('div', { style: { flex: 1, minWidth: 220 } },
              h('div', { style: { fontSize: 12, color: _senFg('#fdba74'), fontWeight: 900, textTransform: 'uppercase', marginBottom: 2 } }, 'Sensory workspace'),
              h('div', { style: { fontSize: 13, color: _senFg('#e2e8f0'), lineHeight: 1.55 } }, 'Map what your nervous system notices, then turn the map into supports.')
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(84px, 1fr))', gap: 6, flex: '1 1 260px' } },
              status('Profile', profileCount + '/8', '#f97316'),
              status('Plan', String(activities), '#22c55e'),
              status('Supports', String(accommodations), '#6366f1')
            )
          ),
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 12 } },
            route('Profile map', 'Mark seeking, avoiding, mixed, or typical for each system.', 'profile', '#f97316'),
            route('Regulation plan', 'Collect the body-based supports that actually help.', 'diet', '#22c55e'),
            route('Advocacy list', 'Name school supports you can ask for clearly.', 'accommodations', '#6366f1')
          ),
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))', gap: 6 } },
            SYSTEMS.map(function(s) {
              var marked = !!((d.profile || {})[s.id]);
              return h('div', { key: s.id, style: { padding: '6px 8px', borderRadius: 8, background: marked ? (_senHC ? '#000000' : s.color + '16') : _senBg('#1e293b'), border: '1px solid ' + (marked ? (_senHC ? '#ffff00' : s.color) : _senBd('#334155')), color: marked ? _senFg(s.color) : _senFg('#94a3b8'), fontSize: 11, fontWeight: 800, textAlign: 'center' } },
                s.label
              );
            })
          ),
          profileCount ? h('div', { style: { marginTop: 10, padding: 10, borderRadius: 9, background: _senBg('#0f172a'), border: '1px solid ' + _senBd('#1e293b') } },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 7 } },
              h('span', { style: { color: _senFg('#e2e8f0'), fontSize: 11.5, fontWeight: 900 } }, 'My profile mix'),
              currentNeedLabel ? h('span', { style: { padding: '4px 7px', borderRadius: 999, background: _senHC ? '#000000' : 'rgba(249,115,22,0.12)', border: '1px solid ' + (_senHC ? '#ffff00' : 'rgba(249,115,22,0.35)'), color: _senFg('#fdba74'), fontSize: 10.5, fontWeight: 900 } }, 'Right now: ' + currentNeedLabel) : null
            ),
            h('div', { role: 'img', 'aria-label': 'Sensory profile mix: ' + profileMix.seek + ' seeking, ' + profileMix.avoid + ' avoiding, ' + profileMix.mixed + ' mixed, and ' + profileMix.typical + ' typical',
              style: { display: 'flex', width: '100%', height: 10, overflow: 'hidden', borderRadius: 999, background: _senBg('#1e293b'), border: '1px solid #334155', marginBottom: 7 } },
              profileMix.seek ? h('span', { style: { flex: profileMix.seek, background: _senHC ? '#ffff00' : '#22c55e' } }) : null,
              profileMix.avoid ? h('span', { style: { flex: profileMix.avoid, background: _senHC ? '#ffff00' : '#ef4444' } }) : null,
              profileMix.mixed ? h('span', { style: { flex: profileMix.mixed, background: _senHC ? '#ffff00' : '#a855f7' } }) : null,
              profileMix.typical ? h('span', { style: { flex: profileMix.typical, background: _senHC ? '#ffff00' : '#94a3b8' } }) : null
            ),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: 10.5 } },
              h('span', { style: { color: _senFg('#86efac'), fontWeight: 800 } }, '+ Seeking ' + profileMix.seek),
              h('span', { style: { color: _senFg('#fecaca'), fontWeight: 800 } }, '− Avoiding ' + profileMix.avoid),
              h('span', { style: { color: _senFg('#c7d2fe'), fontWeight: 800 } }, '↕ Mixed ' + profileMix.mixed),
              h('span', { style: { color: _senFg('#94a3b8'), fontWeight: 800 } }, '≈ Typical ' + profileMix.typical)
            )
          ) : null
        );
      }

      function sensoryCheckin() {
        var NEEDS = [
          { id: 'less', icon: '🔉', label: 'Less input', blurb: 'Things feel too loud, bright, busy, close, or intense.', border: '#0ea5e9', text: '#c7d2fe', cue: 'Lower one source of input or move toward a quieter edge.' },
          { id: 'more', icon: '⚡', label: 'More input', blurb: 'I feel under-alert, restless, or need movement or pressure.', border: '#22c55e', text: '#86efac', cue: 'Add one safe source of movement, pressure, rhythm, or texture.' },
          { id: 'control', icon: '🎛️', label: 'More control', blurb: 'Surprise or not being able to choose is the hardest part.', border: '#a855f7', text: '#c7d2fe', cue: 'Make one input predictable: choose where, when, or how much.' },
          { id: 'steady', icon: '🌤️', label: 'Steady enough', blurb: 'The sensory load feels workable for this moment.', border: '#f59e0b', text: '#fde68a', cue: 'Notice what is helping and keep that support available.' }
        ];
        var current = d.currentNeed;
        var info = NEEDS.find(function(item) { return item.id === current; }) || null;
        var activities = (Array.isArray(d.regulatingActivities) ? d.regulatingActivities : []);
        var chosenSupport = activities.find(function(item) { return item.label === d.activeSupport; }) || null;

        function chooseNeed(id) {
          setSens({ currentNeed: id, activeSupport: null });
          var picked = NEEDS.find(function(item) { return item.id === id; });
          if (picked) announceSEN(picked.label + ' selected for the sensory check-in');
        }
        function chooseSupport(activity) {
          setSens({ activeSupport: activity.label });
          announceSEN('Sensory support selected: ' + activity.label);
        }
        function step(number, label, value, color) {
          return h('div', { style: { padding: 11, borderRadius: 9, minWidth: 0, background: _senBg('#0f172a'), border: '1px solid ' + (_senHC ? '#ffff00' : color + '55') } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 } },
              h('span', { 'aria-hidden': 'true', style: { width: 21, height: 21, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: _senHC ? '#000000' : color + '22', border: '1px solid ' + color, color: color, fontSize: 10.5, fontWeight: 900 } }, number),
              h('span', { style: { color: color, fontSize: 10.5, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.55 } }, label)
            ),
            h('div', { style: { color: _senFg('#e2e8f0'), fontSize: 12, lineHeight: 1.5, fontWeight: 650 } }, value)
          );
        }

        return h('section', { className: 'no-print', 'aria-label': __alloT('sel.sensoryregulation.a11y_quick_sensory_check_in', "Quick sensory check-in"), style: { padding: 15, borderRadius: 13, background: _senHC ? '#000000' : 'linear-gradient(135deg, rgba(14,165,233,0.11), rgba(168,85,247,0.10) 52%, rgba(34,197,94,0.09))', border: '1px solid ' + (_senHC ? '#ffff00' : 'rgba(148,163,184,0.28)'), marginBottom: 14 } },
          h('div', { style: { marginBottom: 10 } },
            h('div', { style: { color: _senFg('#e2e8f0'), fontSize: 14, fontWeight: 900, marginBottom: 3 } }, '🎚️ Quick sensory check-in'),
            h('div', { style: { color: _senFg('#94a3b8'), fontSize: 11.5, lineHeight: 1.5 } }, 'What kind of change would make this moment easier? Choose the closest fit.')
          ),
          h('div', { role: 'group', 'aria-label': __alloT('sel.sensoryregulation.a11y_choose_current_sensory_need', "Choose current sensory need"), style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8, marginBottom: current ? 10 : 0 } },
            NEEDS.map(function(item) {
              var selected = current === item.id;
              var textColor = _senFg(item.text);
              return h('button', { key: item.id, type: 'button', onClick: function() { chooseNeed(item.id); }, 'aria-pressed': current === item.id, 'data-sensory-need': item.id,
                style: { padding: 11, minHeight: 44, borderRadius: 10, textAlign: 'left', cursor: 'pointer', background: selected ? (_senHC ? '#000000' : item.border + '20') : _senBg('#0f172a'), border: '2px solid ' + (selected ? (_senHC ? '#ffff00' : item.border) : '#334155'), color: _senFg('#e2e8f0'), boxShadow: selected && !_senHC ? '0 9px 24px ' + item.border + '18' : 'none' } },
                h('span', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 } },
                  h('span', { 'aria-hidden': 'true', style: { fontSize: 18 } }, item.icon),
                  h('strong', { style: { flex: 1, color: textColor, fontSize: 12.5 } }, item.label),
                  selected ? h('span', { style: { color: textColor, fontSize: 10, fontWeight: 900 } }, '● HERE') : null
                ),
                h('span', { style: { display: 'block', color: _senFg('#cbd5e1'), fontSize: 11, lineHeight: 1.45 } }, item.blurb)
              );
            })
          ),
          info ? h('section', { 'aria-label': __alloT('sel.sensoryregulation.a11y_sensory_next_step', "Sensory next step"), style: { padding: 12, borderRadius: 10, background: _senBg('#1e293b'), borderLeft: '4px solid ' + (_senHC ? '#ffff00' : info.border) } },
            current !== 'steady' ? h('div', { style: { marginBottom: 10 } },
              h('div', { style: { color: _senFg(info.text), fontSize: 12, fontWeight: 900, marginBottom: 6 } }, 'Choose one support for right now'),
              activities.length ? h('div', { role: 'group', 'aria-label': __alloT('sel.sensoryregulation.a11y_choose_a_support_from_my_sensory_plan', "Choose a support from my sensory plan"), style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                activities.map(function(activity, index) {
                  var selected = chosenSupport && chosenSupport.label === activity.label;
                  return h('button', { key: index, type: 'button', onClick: function() { chooseSupport(activity); }, 'aria-pressed': selected,
                    style: { padding: '8px 12px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 999, cursor: 'pointer', background: selected ? 'rgba(99,102,241,0.20)' : _senBg('#0f172a'), border: '1px solid ' + (selected ? '#818cf8' : '#475569'), color: selected ? _senFg('#c7d2fe') : _senFg('#cbd5e1'), fontSize: 11.5, fontWeight: selected ? 900 : 650 } },
                    (selected ? '✓ ' : '') + activity.label);
                })
              ) : h('button', { type: 'button', onClick: function() { goto('diet'); }, 'aria-label': __alloT('sel.sensoryregulation.a11y_build_my_sensory_regulation_plan', "Build my sensory regulation plan"), style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, cursor: 'pointer', background: 'rgba(34,197,94,0.12)', border: '1px solid #22c55e', color: _senFg('#86efac'), fontSize: 11.5, fontWeight: 850 } }, '＋ Build my regulation plan')
            ) : null,
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 7 } },
              step(1, 'Notice', info.label + ' is the closest fit.', _senFg(info.text)),
              step(2, current === 'steady' ? 'Protect' : 'Adjust', chosenSupport ? chosenSupport.label : info.cue, _senFg('#c7d2fe')),
              step(3, 'Recheck', current === 'steady' ? 'Keep the next demand one step at a time.' : 'After 2–5 minutes, notice whether anything shifted.', _senFg('#86efac'))
            )
          ) : null
        );
      }

      // ═══════════════════════════════════════════════════════════
      // HOME — psychoeducation
      // ═══════════════════════════════════════════════════════════
      function renderHome() {
        return h('div', null,
          sensoryCommandPanel(),
          sensoryCheckin(),
          h('div', { style: { padding: 18, borderRadius: 14, background: _senHC ? '#000000' : (_senL ? 'linear-gradient(135deg, rgba(249,115,22,0.12) 0%, #f8fafc 60%)' : 'linear-gradient(135deg, rgba(249,115,22,0.16) 0%, rgba(15,23,42,0.4) 60%)'), border: '1px solid ' + (_senHC ? '#ffff00' : 'rgba(249,115,22,0.4)'), marginBottom: 14 } },
            h('div', { style: { fontSize: 22, fontWeight: 900, color: _senFg('#fed7aa'), marginBottom: 4 } }, 'Sensory difference is identity, not deficit.'),
            h('p', { style: { margin: '0 0 8px', color: _senFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.7 } },
              'Every brain processes sensory information differently. For some people, the differences are subtle. For autistic people, ADHD people, sensory processing disorder people, and many others, the differences are dramatic — and they shape every part of daily life: school, food, clothes, friendships, sleep, focus, regulation.'
            ),
            h('p', { style: { margin: 0, color: _senFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.7 } },
              'This tool helps you map your own sensory landscape so you can advocate for what you need, plan a sensory diet that regulates you, and understand WHY school sometimes feels impossible. It is descriptive (this is how I am), not pathological (something is wrong with me).'
            )
          ),

          // Seeker vs avoider basics
          h('div', { style: { padding: 14, borderRadius: 10, background: _senBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #f97316', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _senFg('#fdba74'), marginBottom: 10 } }, '🔍 The basic vocabulary'),
            h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _senFg('#e2e8f0'), fontSize: 13, lineHeight: 1.85 } },
              h('li', null, h('strong', { style: { color: _senFg('#fdba74') } }, 'Seeking'), ': you want MORE of this input. Heavy hugs. Loud music. Spicy food. Spinning. You feel BETTER when you get enough of it.'),
              h('li', null, h('strong', { style: { color: _senFg('#fdba74') } }, 'Avoiding'), ': you want LESS of this input. Fluorescents hurt. Tags itch. Smells are too much. You shut down when you get too much.'),
              h('li', null, h('strong', { style: { color: _senFg('#fdba74') } }, 'Mixed'), ': you seek some kinds and avoid others within the same system (loves heavy hugs, hates light touch).'),
              h('li', null, h('strong', { style: { color: _senFg('#fdba74') } }, 'Most people'), ' are seekers in some systems and avoiders in others. There is no "right" profile.')
            )
          ),

          // The 8 systems overview
          h('div', { style: { padding: 14, borderRadius: 10, background: _senBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #f97316', marginBottom: 14 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _senFg('#fdba74'), marginBottom: 10 } }, '🧠 The 8 sensory systems'),
            h('div', { style: { fontSize: 12, color: _senFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55, fontStyle: 'italic' } },
              'Most people know 5 senses. There are actually 8 sensory systems, and the three less-known ones (proprioceptive, vestibular, interoceptive) are often the most important for regulation.'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 6 } },
              SYSTEMS.map(function(s) {
                return h('div', { key: s.id, style: { padding: 8, borderRadius: 6, background: _senBg('#1e293b'), borderLeft: '2px solid ' + s.color } },
                  h('div', { style: { fontSize: 12.5, fontWeight: 700, color: _senFg(s.color), marginBottom: 2 } }, s.icon + ' ' + s.label),
                  h('div', { style: { fontSize: 11, color: _senFg('#94a3b8'), lineHeight: 1.5 } }, s.what)
                );
              })
            )
          ),

          // Roadmap
          stepCard('🗺️ Build my sensory profile', 'Go through each of the 8 systems and mark whether you tend to seek, avoid, both, or fall in the typical range.', function() { goto('profile'); }, '#f97316'),
          stepCard('🥗 Plan a sensory diet', 'Sensory diet = planned regulating activities throughout the day. Especially helpful for autistic and ADHD people.', function() { goto('diet'); }, '#22c55e'),
          stepCard('📝 Identify school accommodations', 'Concrete accommodations that follow from your sensory profile. Useful for IEP/504 meetings or for self-advocacy conversations.', function() { goto('accommodations'); }, '#6366f1'),

          softPointer()
        );
      }

      function stepCard(title, blurb, onClick, color) {
        return h('button', { type: 'button', onClick: onClick, 'aria-label': title,
          style: { width: '100%', textAlign: 'left', padding: 14, minHeight: 44, borderRadius: 10, borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '4px solid ' + color, background: _senBg('#0f172a'), cursor: 'pointer', marginBottom: 8, color: _senFg('#e2e8f0') } },
          h('div', { style: { fontSize: 14, fontWeight: 800, color: _senFg(color), marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _senFg('#94a3b8'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PROFILE — per-system seeker/avoider mapping
      // ═══════════════════════════════════════════════════════════
      function renderProfile() {
        var PROFILE_MODES = [
          { id: 'seek', label: '+ Seeker', srLabel: 'Seeker', border: '#22c55e', bg: 'rgba(34,197,94,0.18)', fg: '#86efac' },
          { id: 'avoid', label: '✕ Avoider', srLabel: 'Avoider', border: '#ef4444', bg: 'rgba(239,68,68,0.18)', fg: '#fecaca' },
          { id: 'mixed', label: '↕ Mixed', srLabel: 'Mixed', border: '#a855f7', bg: 'rgba(168,85,247,0.18)', fg: '#c7d2fe' },
          { id: 'typical', label: '~ Typical', srLabel: 'Typical', border: '#94a3b8', bg: null, fg: null }
        ];
        function setSystem(systemId, value, systemLabel, srLabel) {
          var prof = Object.assign({}, (d.profile || {}));
          prof[systemId] = value;
          setSens({ profile: prof });
          if (systemLabel && srLabel) announceSEN(systemLabel + ' set to ' + srLabel + '.');
        }
        function setNotes(systemId, value) {
          var notes = Object.assign({}, (d.profileNotes || {}));
          notes[systemId] = value;
          setSens({ profileNotes: notes });
        }

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(249,115,22,0.10)', borderTop: '1px solid rgba(249,115,22,0.3)', borderRight: '1px solid rgba(249,115,22,0.3)', borderBottom: '1px solid rgba(249,115,22,0.3)', borderLeft: '3px solid #f97316', marginBottom: 14, fontSize: 12.5, color: _senFg('#fed7aa'), lineHeight: 1.65 } },
            h('strong', null, '🗺️ Map your profile, one system at a time. '),
            'Don\'t overthink. Pick the answer that fits MOST of the time. You can add notes for the details.'
          ),

          SYSTEMS.map(function(s) {
            var current = (d.profile || {})[s.id];
            var notes = (d.profileNotes || {})[s.id] || '';
            function onRadioKeyDown(e, mIdx) {
              if (isImeComposing(e)) return;
              var nextIdx = null;
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (mIdx + 1) % PROFILE_MODES.length;
              else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (mIdx - 1 + PROFILE_MODES.length) % PROFILE_MODES.length;
              else if (e.key === 'Home') nextIdx = 0;
              else if (e.key === 'End') nextIdx = PROFILE_MODES.length - 1;
              if (nextIdx === null) return;
              e.preventDefault();
              var target = PROFILE_MODES[nextIdx];
              setSystem(s.id, target.id, s.label, target.srLabel);
              setTimeout(function() {
                var el = typeof document !== 'undefined' ? document.getElementById('sens-radio-' + s.id + '-' + target.id) : null;
                if (el && typeof el.focus === 'function') el.focus();
              }, 0);
            }
            return h('div', { key: s.id, style: { padding: 14, borderRadius: 10, background: _senBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '4px solid ' + s.color, marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 22 } }, s.icon),
                h('span', { style: { fontSize: 14, fontWeight: 800, color: _senFg(s.color) } }, s.label)
              ),
              h('div', { style: { fontSize: 11.5, color: _senFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55, fontStyle: 'italic' } }, s.what),

              // Seeker vs Avoider example panels
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, marginBottom: 10 } },
                h('div', { style: { padding: 8, borderRadius: 6, background: 'rgba(34,197,94,0.10)', border: '1px solid rgba(34,197,94,0.3)' } },
                  h('div', { style: { fontSize: 11, color: _senFg('#bbf7d0'), fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 } }, '+ Seeking signs'),
                  h('ul', { style: { margin: 0, padding: '0 0 0 18px', color: _senFg('#dcfce7'), fontSize: 11.5, lineHeight: 1.6 } },
                    s.seeking.map(function(item, i) { return h('li', { key: i }, item); }))
                ),
                h('div', { style: { padding: 8, borderRadius: 6, background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.3)' } },
                  h('div', { style: { fontSize: 11, color: _senFg('#fecaca'), fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 } }, '✕ Avoiding signs'),
                  h('ul', { style: { margin: 0, padding: '0 0 0 18px', color: _senFg('#fee2e2'), fontSize: 11.5, lineHeight: 1.6 } },
                    s.avoiding.map(function(item, i) { return h('li', { key: i }, item); }))
                )
              ),

              // Mode picker
              h('div', { style: { display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }, role: 'radiogroup', 'aria-label': s.label + ' profile' },
                PROFILE_MODES.map(function(opt, mIdx) {
                  var active = current === opt.id;
                  var isTabStop = active || (!current && mIdx === 0);
                  var activeBg = opt.id === 'typical'
                    ? (_senHC ? '#000000' : (_senL ? '#e2e8f0' : '#475569'))
                    : (_senHC ? '#000000' : opt.bg);
                  var activeFg = opt.id === 'typical'
                    ? (_senHC ? '#ffff00' : (_senL ? '#0f172a' : '#f8fafc'))
                    : _senFg(opt.fg);
                  return h('button', {
                    key: opt.id,
                    type: 'button',
                    id: 'sens-radio-' + s.id + '-' + opt.id,
                    onClick: function() { setSystem(s.id, opt.id, s.label, opt.srLabel); },
                    onKeyDown: function(e) { onRadioKeyDown(e, mIdx); },
                    role: 'radio',
                    'aria-checked': active,
                    tabIndex: isTabStop ? 0 : -1,
                    style: { flex: 1, minWidth: 100, minHeight: 44, padding: '10px 12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, border: '1px solid ' + (active ? _senBd(opt.border) : _senBd('#475569')), background: active ? activeBg : 'transparent', color: active ? activeFg : _senFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
                  }, opt.label);
                })
              ),

              h('label', { htmlFor: 'sens-notes-' + s.id, style: { display: 'block', fontSize: 11, color: _senFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'My specific notes (optional)'),
              h('textarea', { id: 'sens-notes-' + s.id, value: notes,
                placeholder: __alloT('sel.sensoryregulation.a11y_be_specific_what_helps_what_hurts_what_you_need', "Be specific. What helps, what hurts, what you need."),
                onChange: function(e) { setNotes(s.id, e.target.value); },
                onBlur: function(e) { scanSensoryText(e.target.value); },
                style: { width: '100%', boxSizing: 'border-box', minHeight: 50, padding: 8, borderRadius: 6, border: '1px solid ' + _senBd('#334155'), background: _senBg('#1e293b'), color: _senFg('#e2e8f0'), fontSize: 12.5, fontFamily: 'inherit', lineHeight: 1.6, resize: 'vertical' } })
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // DIET — planned regulating activities
      // ═══════════════════════════════════════════════════════════
      function renderDiet() {
        function addActivity() {
          var labelEl = document.getElementById('sens-act-label');
          var systemEl = document.getElementById('sens-act-system');
          var whenEl = document.getElementById('sens-act-when');
          var label = labelEl ? labelEl.value : '';
          var system = systemEl ? systemEl.value : (SYSTEMS[0] && SYSTEMS[0].id);
          var when = whenEl ? whenEl.value : '';
          if (!label || !label.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
          scanSensoryText(label + ' ' + when);
          var entry = { label: label.trim(), system: system, when: (when && when.trim()) || 'as needed' };
          setSens(function(prior) {
            var list = Array.isArray(prior.regulatingActivities) ? prior.regulatingActivities : [];
            return { regulatingActivities: list.concat([entry]) };
          });
          announceSEN('Added to sensory diet: ' + entry.label);
          if (labelEl) labelEl.value = '';
          if (whenEl) whenEl.value = '';
        }
        function removeActivity(i) {
          setSens(function(prior) {
            var nx = (Array.isArray(prior.regulatingActivities) ? prior.regulatingActivities : []).slice();
            nx.splice(i, 1);
            return { regulatingActivities: nx };
          });
          announceSEN('Removed activity from sensory diet.');
        }

        var activities = (Array.isArray(d.regulatingActivities) ? d.regulatingActivities : []);

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(34,197,94,0.10)', borderTop: '1px solid rgba(34,197,94,0.3)', borderRight: '1px solid rgba(34,197,94,0.3)', borderBottom: '1px solid rgba(34,197,94,0.3)', borderLeft: '3px solid #22c55e', marginBottom: 14, fontSize: 13, color: _senFg('#bbf7d0'), lineHeight: 1.7 } },
            h('strong', null, '🥗 A "sensory diet" '),
            'is a planned schedule of regulating sensory activities throughout the day — not food. The term was coined by OT Patricia Wilbarger. The idea: for many sensory-different people, regulation is not automatic. You PLAN regulating input the way some people plan meals.'
          ),

          // Suggestions by system based on profile
          h('div', { style: { padding: 12, borderRadius: 10, background: _senBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 10 } },
            h('div', { style: { fontSize: 12, color: _senFg('#bbf7d0'), fontWeight: 800, marginBottom: 8 } }, '💡 Common regulating activities by system'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 } },
              h('div', { style: { padding: 8, borderRadius: 6, background: _senBg('#1e293b'), borderLeft: '2px solid #6366f1' } },
                h('div', { style: { fontSize: 12, color: _senFg('#a5b4fc'), fontWeight: 700, marginBottom: 4 } }, '🤸 Proprioceptive (heavy work, calming)'),
                h('div', { style: { fontSize: 11.5, color: _senFg('#e2e8f0'), lineHeight: 1.6 } }, 'Pushing against a wall · carrying a heavy backpack · weighted blanket · deep pressure hugs · chewing gum · jumping · climbing')
              ),
              h('div', { style: { padding: 8, borderRadius: 6, background: _senBg('#1e293b'), borderLeft: '2px solid #dc2626' } },
                h('div', { style: { fontSize: 12, color: _senFg('#fca5a5'), fontWeight: 700, marginBottom: 4 } }, '🎢 Vestibular (movement, alerting or calming)'),
                h('div', { style: { fontSize: 11.5, color: _senFg('#e2e8f0'), lineHeight: 1.6 } }, 'Swinging · spinning · rocking · jumping on a trampoline · doing a cartwheel · being upside down')
              ),
              h('div', { style: { padding: 8, borderRadius: 6, background: _senBg('#1e293b'), borderLeft: '2px solid #22c55e' } },
                h('div', { style: { fontSize: 12, color: _senFg('#86efac'), fontWeight: 700, marginBottom: 4 } }, '✋ Tactile (calming if right kind)'),
                h('div', { style: { fontSize: 11.5, color: _senFg('#e2e8f0'), lineHeight: 1.6 } }, 'Fidget cube · stress ball · soft blanket · play-doh · sensory bins · warm bath · cool water on hands')
              ),
              h('div', { style: { padding: 8, borderRadius: 6, background: _senBg('#1e293b'), borderLeft: '2px solid #10b981' } },
                h('div', { style: { fontSize: 12, color: _senFg('#6ee7b7'), fontWeight: 700, marginBottom: 4 } }, '🫀 Interoceptive (body-awareness)'),
                h('div', { style: { fontSize: 11.5, color: _senFg('#e2e8f0'), lineHeight: 1.6 } }, 'Set water/food alarms · paced breathing · body scan · scheduled bathroom breaks · check in on physical state on the hour')
              )
            )
          ),

          // Add activity
          h('div', { style: { padding: 14, borderRadius: 10, background: _senBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #22c55e', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _senFg('#bbf7d0'), marginBottom: 10 } }, '+ Add a regulating activity to my plan'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 8 } },
              h('div', null,
                h('label', { htmlFor: 'sens-act-label', style: { display: 'block', fontSize: 11, color: _senFg('#94a3b8'), fontWeight: 700, marginBottom: 2 } }, 'What'),
                h('input', { id: 'sens-act-label', type: 'text', placeholder: __alloT('sel.sensoryregulation.a11y_e_g_push_against_wall_for_30_sec', "e.g. Push against wall for 30 sec"),
                  onKeyDown: function(e) { if (isImeComposing(e)) return; if (e.key === 'Escape' && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; announceSEN('Cleared activity input.'); } },
                  style: { width: '100%', boxSizing: 'border-box', minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _senBg('#1e293b'), color: _senFg('#e2e8f0'), fontSize: 13 } })
              ),
              h('div', null,
                h('label', { htmlFor: 'sens-act-system', style: { display: 'block', fontSize: 11, color: _senFg('#94a3b8'), fontWeight: 700, marginBottom: 2 } }, 'System'),
                h('select', { id: 'sens-act-system',
                  style: { width: '100%', boxSizing: 'border-box', minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _senBg('#1e293b'), color: _senFg('#e2e8f0'), fontSize: 13 } },
                  SYSTEMS.map(function(s) { return h('option', { key: s.id, value: s.id }, s.icon + ' ' + s.label); }))
              ),
              h('div', null,
                h('label', { htmlFor: 'sens-act-when', style: { display: 'block', fontSize: 11, color: _senFg('#94a3b8'), fontWeight: 700, marginBottom: 2 } }, 'When'),
                h('input', { id: 'sens-act-when', type: 'text', placeholder: __alloT('sel.sensoryregulation.a11y_e_g_between_classes', "e.g. Between classes"),
                  onKeyDown: function(e) { if (isImeComposing(e)) return; if (e.key === 'Escape' && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; announceSEN('Cleared timing input.'); } },
                  style: { width: '100%', boxSizing: 'border-box', minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _senBg('#1e293b'), color: _senFg('#e2e8f0'), fontSize: 13 } })
              )
            ),
            h('button', { type: 'button', onClick: addActivity, 'aria-label': __alloT('sel.sensoryregulation.a11y_add_to_sensory_diet', "Add to sensory diet"),
              style: { padding: '10px 16px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 6, border: _senHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _senBg('#15803d'), color: _senFg('#fff'), fontWeight: 700, fontSize: 13 } }, '+ Add')
          ),

          activities.length > 0 ? h('div', { style: { padding: 12, borderRadius: 10, background: _senBg('#0f172a'), border: '1px solid ' + _senBd('#1e293b') } },
            h('div', { style: { fontSize: 12, color: _senFg('#bbf7d0'), fontWeight: 800, marginBottom: 8 } }, 'My sensory diet (' + activities.length + ')'),
            activities.map(function(a, i) {
              var sys = SYSTEMS.find(function(s) { return s.id === a.system; });
              return h('div', { key: i, style: { padding: 8, borderRadius: 6, background: _senBg('#1e293b'), marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8, borderLeft: '3px solid ' + (sys ? (_senHC ? '#ffff00' : sys.color) : _senFg('#64748b')) } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 16 } }, sys ? sys.icon : '◆'),
                h('span', { style: { flex: 1, fontSize: 13, color: _senFg('#e2e8f0') } }, a.label,
                  h('span', { style: { fontSize: 11, color: _senFg('#94a3b8'), marginLeft: 6 } }, '· ' + a.when)),
                h('button', { type: 'button', onClick: function() { removeActivity(i); }, 'aria-label': 'Remove activity: ' + a.label,
                  style: { minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid ' + _senBd('#475569'), color: _senFg('#94a3b8'), borderRadius: 6, padding: '6px 10px', cursor: 'pointer', fontSize: 12 } }, '✕')
              );
            })
          ) : null,

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // ACCOMMODATIONS
      // ═══════════════════════════════════════════════════════════
      function renderAccommodations() {
        var myAccommodations = Array.isArray(d.myAccommodations) ? d.myAccommodations : [];
        function addAccommodation(value) {
          if (!value || !value.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
          var trimmed = value.trim();
          setSens(function(prior) {
            var list = (Array.isArray(prior.myAccommodations) ? prior.myAccommodations : []).slice();
            if (list.indexOf(trimmed) === -1) list.push(trimmed);
            return { myAccommodations: list };
          });
          announceSEN('Added accommodation: ' + trimmed);
        }
        function removeAccommodation(i) {
          setSens(function(prior) {
            var list = (Array.isArray(prior.myAccommodations) ? prior.myAccommodations : []).slice();
            list.splice(i, 1);
            return { myAccommodations: list };
          });
          announceSEN('Removed accommodation.');
        }
        function submitInput() {
          var el = document.getElementById('sens-acc-input');
          if (!el || !el.value.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
          scanSensoryText(el.value);
          addAccommodation(el.value);
          el.value = '';
        }

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: _senHC ? '#000000' : 'rgba(99,102,241,0.10)', borderTop: '1px solid ' + (_senHC ? '#ffff00' : 'rgba(99,102,241,0.3)'), borderRight: '1px solid ' + (_senHC ? '#ffff00' : 'rgba(99,102,241,0.3)'), borderBottom: '1px solid ' + (_senHC ? '#ffff00' : 'rgba(99,102,241,0.3)'), borderLeft: '3px solid ' + _senBd('#6366f1'), marginBottom: 14, fontSize: 13, color: _senFg('#c7d2fe'), lineHeight: 1.7 } },
            h('strong', null, '📝 Concrete accommodations '),
            'follow from your sensory profile. Build this list before your next IEP meeting, 504 conversation, or self-advocacy chat with a teacher. The Self-Advocacy and DEAR MAN tools in this SEL Hub help you actually ASK for these.'
          ),

          // Selected accommodations
          myAccommodations.length > 0 ? h('div', { style: { padding: 12, borderRadius: 10, background: _senBg('#0f172a'), borderTop: '1px solid ' + _senBd('#1e293b'), borderRight: '1px solid ' + _senBd('#1e293b'), borderBottom: '1px solid ' + _senBd('#1e293b'), borderLeft: '3px solid ' + _senBd('#6366f1'), marginBottom: 10 } },
            h('div', { style: { fontSize: 12, color: _senFg('#c7d2fe'), fontWeight: 800, marginBottom: 8 } }, 'My accommodations list (' + myAccommodations.length + ')'),
            myAccommodations.map(function(a, i) {
              return h('div', { key: i, style: { padding: 8, borderRadius: 6, background: _senBg('#1e293b'), marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 } },
                h('span', { style: { flex: 1, fontSize: 13, color: _senFg('#e2e8f0') } }, '✓ ' + a),
                h('button', { type: 'button', onClick: function() { removeAccommodation(i); }, 'aria-label': 'Remove accommodation: ' + a,
                  style: { minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid ' + _senBd('#475569'), color: _senFg('#94a3b8'), borderRadius: 6, padding: '6px 10px', cursor: 'pointer', fontSize: 12 } }, '✕')
              );
            })
          ) : null,

          // Add
          h('div', { style: { padding: 14, borderRadius: 10, background: _senBg('#0f172a'), borderTop: '1px solid ' + _senBd('#1e293b'), borderRight: '1px solid ' + _senBd('#1e293b'), borderBottom: '1px solid ' + _senBd('#1e293b'), borderLeft: '3px solid ' + _senBd('#6366f1'), marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _senFg('#c7d2fe'), marginBottom: 8 } }, '+ Add an accommodation'),
            h('div', { style: { display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' } },
              h('label', { htmlFor: 'sens-acc-input', className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add accommodation'),
              h('input', { id: 'sens-acc-input', type: 'text', placeholder: __alloT('sel.sensoryregulation.a11y_a_specific_accommodation_you_need', "A specific accommodation you need"),
                onKeyDown: function(e) {
                  if (isImeComposing(e)) return;
                  if (e.key === 'Enter') { e.preventDefault(); submitInput(); }
                  else if (e.key === 'Escape' && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; announceSEN('Cleared accommodation input.'); }
                },
                style: { flex: 1, minWidth: 200, minHeight: 44, boxSizing: 'border-box', padding: 8, borderRadius: 6, border: '1px solid ' + _senBd('#334155'), background: _senBg('#1e293b'), color: _senFg('#e2e8f0'), fontSize: 13 } }),
              h('button', { type: 'button', onClick: submitInput, 'aria-label': __alloT('sel.sensoryregulation.a11y_add_accommodation', "Add accommodation"),
                style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 6, border: _senHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _senBg(_senSolid('#6366f1')), color: _senFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
            )
          ),

          // Starters
          h('div', { style: { padding: 12, borderRadius: 10, background: _senBg('#0f172a'), border: '1px solid ' + _senBd('#1e293b') } },
            h('div', { style: { fontSize: 12, color: _senFg('#94a3b8'), fontWeight: 700, marginBottom: 10 } }, 'Common school accommodations (tap to add)'),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
              ACCOMMODATION_STARTERS.map(function(a, i) {
                var already = myAccommodations.indexOf(a) !== -1;
                return h('button', { key: i, type: 'button', onClick: function() { addAccommodation(a); }, disabled: already, 'aria-label': 'Add: ' + a,
                  style: { padding: '8px 12px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 14, border: '1px solid ' + (_senHC ? '#ffff00' : '#6366f166'), background: already ? _senBg('#1e293b') : _senBg('#0f172a'), color: already ? _senFg('#64748b') : _senFg('#cbd5e1'), cursor: already ? 'not-allowed' : 'pointer', fontSize: 11.5, opacity: already ? 0.5 : 1 } },
                  (already ? '✓ ' : '+ ') + a);
              })
            )
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var printAccommodations = Array.isArray(d.myAccommodations) ? d.myAccommodations : [];
        var printActivities = Array.isArray(d.regulatingActivities) ? d.regulatingActivities : [];
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: _senHC ? '#000000' : 'rgba(249,115,22,0.10)', borderRadius: 8, border: '1px solid ' + (_senHC ? '#ffff00' : 'rgba(249,115,22,0.3)') } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _senFg('#fed7aa'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print my sensory profile + accommodations. '),
              'Useful for IEP/504 meetings or self-advocacy conversations.'
            ),
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: _senHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _senHC ? '#000000' : 'linear-gradient(135deg, #9a3412 0%, #c2410c 100%)', color: _senFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('home'); }, 'aria-label': __alloT('sel.sensoryregulation.a11y_back', "Back"),
              style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _senBd('#475569'), background: _senBg('#1e293b'), color: _senFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'sens-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _senBg('#fff'), color: _senFg('#0f172a'), borderRadius: 8, border: '1px solid ' + _senBd('#cbd5e1'), fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#sens-print-region, #sens-print-region * { visibility: visible !important; } ' +
              '#sens-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #fff !important; color: #0f172a !important; } ' +
              '#sens-print-region * { background: transparent !important; color: #0f172a !important; border-color: #888 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid ' + _senBd('#ea580c') } },
              h('div', { style: { fontSize: 10, color: _senFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Sensory Profile + Accommodations'),
              h('h1', { style: { margin: 0, fontSize: 22, fontWeight: 900 } }, 'My sensory profile'),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _senFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            // Profile by system
            SYSTEMS.map(function(s) {
              var prof = (d.profile || {})[s.id];
              var notes = (d.profileNotes || {})[s.id];
              if (!prof) return null;
              var profLabel = prof === 'seek' ? 'Seeker' : prof === 'avoid' ? 'Avoider' : prof === 'mixed' ? 'Mixed' : 'Typical';
              return h('div', { key: s.id, style: { marginBottom: 12, pageBreakInside: 'avoid', padding: 10, borderLeft: '3px solid ' + (_senHC ? '#ffff00' : s.color), background: _senBg('#f8fafc') } },
                h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 } },
                  h('strong', { style: { fontSize: 13, color: _senFg('#0f172a') } }, s.icon + ' ' + s.label),
                  h('span', { style: { fontSize: 12, fontWeight: 800, color: _senHC ? '#ffff00' : (_sen_FGL[s.color] || '#0f172a') } }, profLabel)
                ),
                notes ? h('div', { style: { fontSize: 12, color: _senFg('#0f172a'), fontStyle: 'italic', lineHeight: 1.6 } }, notes) : null
              );
            }),

            // Accommodations
            printAccommodations.length > 0 ? h('div', { style: { marginBottom: 14, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _senBg('#4f46e5'), color: _senFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '📝 Accommodations I need'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _senFg('#0f172a'), fontSize: 13, lineHeight: 1.85 } },
                printAccommodations.map(function(a, i) { return h('li', { key: i }, a); })
              )
            ) : null,

            // Sensory diet
            printActivities.length > 0 ? h('div', { style: { marginBottom: 14, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _senBg('#15803d'), color: _senFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '🥗 My sensory diet'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _senFg('#0f172a'), fontSize: 13, lineHeight: 1.85 } },
                printActivities.map(function(a, i) {
                  var sys = SYSTEMS.find(function(s) { return s.id === a.system; });
                  return h('li', { key: i }, a.label + (a.when ? ' (' + a.when + ')' : '') + (sys ? ' — ' + sys.label : ''));
                })
              )
            ) : null,

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 9, color: _senFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Sensory framework: Ayres (1972), Dunn (1997). For formal sensory evaluation, see an occupational therapist (OT). ',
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
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('sensoryRegulation', h, ctx) : null),

          h('div', { style: { padding: 16, borderRadius: 12, background: _senBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _senFg('#fdba74'), fontSize: 16 } }, 'What this tool is'),
            h('p', { style: { margin: '0 0 10px', color: _senFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'A descriptive tool for mapping your own sensory processing. It is NOT a diagnostic instrument; it is a structured way to put words to experiences that many sensory-different people have always had but never had vocabulary for. The hope is that naming the pattern lets you advocate for what you need, plan a sensory diet that regulates you, and stop blaming yourself for the things that overwhelm you.'
            ),
            h('p', { style: { margin: 0, color: _senFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'This tool deliberately uses identity-first language ("autistic peer," not "peer with autism") because that is what most autistic adults prefer (Kenny et al. 2016; Bury et al. 2020). When students or families have a different preference, honor it; when you do not know, identity-first is the more autistic-affirming default.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _senBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _senFg('#fdba74'), fontSize: 16 } }, 'Where the framework comes from'),
            h('p', { style: { margin: 0, color: _senFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'The 8-systems sensory model comes from occupational therapy. It builds on A. Jean Ayres\' Sensory Integration work in the 1960s-70s, with interoception added by later OTs. Winnie Dunn formalized the seeker/avoider/sensitive/registration model in the 1990s. The neurodiversity movement (Judy Singer, Nick Walker, others) has reframed these differences as identity rather than disorder. Autistic-led scholars like Olga Bogdashina, Judy Endow, and Damian Milton have deepened the conversation: sensory difference is real and shapes life, AND the disabling part is usually the environment\'s failure to accommodate, not the sensory profile itself.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _senBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _senFg('#fdba74'), fontSize: 16 } }, '📚 Sources and learn more'),
            sourceCard('Ayres, A. J. (1972)', 'Sensory Integration and Learning Disorders, Western Psychological Services', 'Foundational text. Established the field of sensory integration therapy in OT.', null),
            sourceCard('Dunn, W. (2007)', '"Supporting Children to Participate Successfully in Everyday Life by Using Sensory Processing Knowledge," Infants & Young Children, 20(2)', 'Dunn\'s framework: seeker, avoider, sensitive, registration.', null),
            sourceCard('Bogdashina, O. (2016)', 'Sensory Perceptual Issues in Autism and Asperger Syndrome (2nd ed.), Jessica Kingsley', 'Autistic-led scholarship on sensory differences. Highly recommended.', null),
            sourceCard('Endow, J.', 'judyendow.com', 'Autistic author and educator. Practical writing on sensory regulation from inside the experience.', 'https://www.judyendow.com/'),
            sourceCard('Singer, J. (2017)', 'NeuroDiversity: The Birth of an Idea', 'Origin of the neurodiversity framework.', null),
            sourceCard('Autistic Self Advocacy Network (ASAN)', 'autisticadvocacy.org', '"Nothing about us without us." Autistic-led organization with extensive free resources.', 'https://autisticadvocacy.org/'),
            sourceCard('STAR Institute for Sensory Processing', 'sensoryhealth.org', 'OT-led research and education on sensory processing.', 'https://www.sensoryhealth.org/')
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _senFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _senFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'Sensory Processing Disorder (SPD) as a standalone diagnosis is contested. It is in the OT framework but not in the DSM-5. This does not mean sensory differences are not real; it means clinical categories are still being worked out.'),
              h('li', null, 'Sensory differences exist across many neurotypes, not just autism. ADHD people, traumatized people, anxious people, and many "neurotypical" people have sensory profiles. This tool is useful for anyone.'),
              h('li', null, 'A formal sensory evaluation by an OT is the right next step if you want to pursue clinical accommodations (in an IEP, 504, or workplace). This self-tool is a starting point.'),
              h('li', null, 'The "diet" metaphor is OT lineage. It has been critiqued by some autistic adults as paternalistic; "regulating activities" or "sensory practices" can be alternative framings. Use whatever language fits you.'),
              h('li', null, 'Many "interventions" historically marketed to autistic children (ABA-style sensory work, "tolerance training," forced eye contact) are now considered harmful by the autistic community. Affirming sensory work is about HONORING the profile, not changing it.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(249,115,22,0.10)', borderTop: '1px solid rgba(249,115,22,0.3)', borderRight: '1px solid rgba(249,115,22,0.3)', borderBottom: '1px solid rgba(249,115,22,0.3)', borderLeft: '3px solid #f97316', fontSize: 12.5, color: _senFg('#fed7aa'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'Pair with Self-Advocacy and One-Page Profile for the IEP / 504 use case. For a class introduction (not a screening), simply teaching the 8 systems and the seeker/avoider vocabulary is enormously useful — many students discover language for experiences they have always had. Listen to autistic-led voices on what affirming practice looks like; ASAN is the best entry point.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _senBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _senFg('#fdba74'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _senFg('#fed7aa'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _senFg('#fed7aa'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _senFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var body;
      if (view === 'profile') body = renderProfile();
      else if (view === 'diet') body = renderDiet();
      else if (view === 'accommodations') body = renderAccommodations();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderHome();

      return h('div', { className: 'selh-sensory', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.sensoryregulation.a11y_sensory_regulation', "Sensory Regulation") },
        header(),
        navTabs(),
        (d._crisisTier >= 3 && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
          ? window.SelHub.renderCrisisResources(h, _senBand) : null,
        h('div', { id: 'sens-panel-' + view, role: 'tabpanel', 'aria-labelledby': 'sens-tab-' + view, tabIndex: 0 }, body)
      );
    }
  });

})();
}
