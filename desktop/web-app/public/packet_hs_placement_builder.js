// 3-Strand Informal Adolescent Reading Placement Packet Builder (Zero AI, Zero Network).
// Plain UMD script for browser pages (window.AlloPacketHsPlacement) and Node (module.exports).
// Compiles an offline ~8-10 minute single-file HTML practice-track finder (24 items across 3 strands:
//   - Section A: Word Study & Multisyllabic Decoding (8 items across Zones 1-3)
//   - Section B: Grammar & Academic Syntax (8 items across Zones 1-3)
//   - Section C: Comprehension & Context Vocabulary (8 items across 1 Hi-Lo + 1 Grade-Level passage)
// Ends with an independent per-strand Practice Track Recommendation Card (Foundational Bridge,
// Intermediate Builder, or Advanced HS Reader) plus an automatic Word Reading Check (packets-cat.html)
// nudge if Word Study Zone 1 < 60%. Zero elementary grade labels; honest non-standardized disclaimer.
(function (root) {
  'use strict';

  var VERSION = 1;
  var ACTIVITY_IDS = ['hs_placement_item', 'hs_placement_summary'];

  function getLoader(opts) {
    if (opts && opts.loader) return opts.loader;
    if (root && root.AlloWordSoundsTakeHome) return root.AlloWordSoundsTakeHome;
    if (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) return globalThis.AlloWordSoundsTakeHome;
    if (typeof require === 'function') {
      try {
        var mod = require('./word_sounds_take_home_loader.js');
        if (mod && typeof mod.buildHtml === 'function') return mod;
        if (root && root.AlloWordSoundsTakeHome) return root.AlloWordSoundsTakeHome;
        if (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) return globalThis.AlloWordSoundsTakeHome;
      } catch (_) {}
    }
    return null;
  }

  function str(v, max) {
    var s = v == null ? '' : String(v);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 280);
  }

  function slug(text, max) {
    var raw = str(text, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return (raw || 'hs-reading-placement').slice(0, max || 44).replace(/-+$/, '') || 'hs-reading-placement';
  }

  var TRACKS = {
    bridge: {
      id: 'bridge',
      label: 'Foundational Bridge',
      packRange: 'High School Track 1 (Foundational Bridge · Weeks 1–6)',
      packPrefix: 'oer_hs_t1_w',
      summary: 'Focus on syllable division, core sentence foundations, and high-interest accessible passages.',
    },
    builder: {
      id: 'builder',
      label: 'Intermediate Builder',
      packRange: 'High School Track 2 (Intermediate Builder · Weeks 1–6)',
      packPrefix: 'oer_hs_t2_w',
      summary: 'Focus on academic affixes & spelling shifts, clause combining & punctuation, and mixed-level texts.',
    },
    advanced: {
      id: 'advanced',
      label: 'Advanced HS Reader',
      packRange: 'High School Track 3 (Advanced HS Reader · Weeks 1–6)',
      packPrefix: 'oer_hs_t3_w',
      summary: 'Focus on Greek/Latin roots & prefixes, clear sentence structure, and grade-level literary & paired-argument texts.',
    },
  };

  // Pure deterministic placement rule (shared between runtime UI, Results/Follow-up, and tests).
  // Takes an array of { strand: 'word_study'|'grammar'|'comprehension', zone: 1|2|3, correct: boolean }.
  function computePlacement(results) {
    var rows = Array.isArray(results) ? results : [];
    var strands = ['word_study', 'grammar', 'comprehension'];
    var out = {
      disclaimer: 'Informal practice-track finder only — not a standardized placement test or diagnostic evaluation.',
      recommendCatCheck: false,
      strands: {},
      overallTrack: 'builder',
    };

    strands.forEach(function (st) {
      var mine = rows.filter(function (r) { return r && r.strand === st; });
      var total = mine.length;
      var correct = mine.filter(function (r) { return !!r.correct; }).length;
      var pct = total ? Math.round((100 * correct) / total) : 0;
      var z1 = mine.filter(function (r) { return Number(r.zone) === 1; });
      var z1Correct = z1.filter(function (r) { return !!r.correct; }).length;
      var z1Pct = z1.length ? Math.round((100 * z1Correct) / z1.length) : pct;
      var z3 = mine.filter(function (r) { return Number(r.zone) === 3; });
      var z3Correct = z3.filter(function (r) { return !!r.correct; }).length;
      var z3Pct = z3.length ? Math.round((100 * z3Correct) / z3.length) : pct;

      var track = 'builder';
      if (pct < 60 || z1Pct < 60) {
        track = 'bridge';
      } else if (pct >= 80 && z3Pct >= 50) {
        track = 'advanced';
      }
      if (st === 'word_study' && z1.length > 0 && z1Pct < 60) {
        out.recommendCatCheck = true;
      }
      out.strands[st] = {
        strand: st,
        correct: correct,
        total: total,
        pct: pct,
        zone1Pct: z1Pct,
        track: track,
        trackLabel: TRACKS[track].label,
        packRange: TRACKS[track].packRange,
        summary: TRACKS[track].summary,
      };
    });

    var order = { bridge: 1, builder: 2, advanced: 3 };
    var ranks = strands.map(function (st) { return order[out.strands[st].track] || 2; });
    var minRank = Math.min.apply(null, ranks);
    var avgRank = (ranks[0] + ranks[1] + ranks[2]) / 3;
    out.overallTrack = minRank === 1 && avgRank < 1.8 ? 'bridge' : (avgRank >= 2.5 ? 'advanced' : 'builder');
    return out;
  }

  var PASSAGE_HILO = [
    '[P1] Every Friday afternoon, volunteers at the Oakridge Tool Library lend drills, saws, and sewing machines for free to anyone with a neighborhood library card. Buying a power drill for one twenty-minute shelf repair can cost seventy dollars, and most home tools sit unused in a closet for eleven months of the year.',
    '[P2] Before borrowing a tool, members take a five-minute safety check with a volunteer mechanic. Returning tools clean and on time keeps the shelves stocked for neighbors. Because the library shares repair costs across hundreds of households, families save money and fewer cheap tools end up broken in local landfills.',
  ].join('\n\n');

  var PASSAGE_HS = [
    '[P1] Cities expanding electric bus fleets face a hidden engineering puzzle: lithium-ion bus batteries lose up to thirty percent of their driving range during subfreezing winter mornings. Heating both the passenger cabin and the battery pack draws significant electricity before a bus even reaches its first stop.',
    '[P2] Rather than abandoning electric buses in cold climates, several northern transit agencies adapted their operations. Mechanics preheat buses while they remain plugged into depot chargers overnight, install fast overhead charging arms at major transfer hubs, and retain a small reserve of hybrid buses for extreme polar cold snaps. Together, these strategies cut winter route cancellations sharply while still slashing annual diesel exhaust along busy school corridors.',
  ].join('\n\n');

  var PLACEMENT_ITEMS = [
    // SECTION A: Word Study & Multisyllabic Decoding (8 items: 3 Z1, 3 Z2, 2 Z3)
    {
      id: 'pl-ws-1', strand: 'word_study', strandLabel: 'Section A · Word Study', zone: 1,
      prompt: 'Which syllable split correctly divides "submit"?',
      choices: ['sub · mit', 'su · bmit', 'subm · it', 's · ubmit'],
      target: 'sub · mit',
    },
    {
      id: 'pl-ws-2', strand: 'word_study', strandLabel: 'Section A · Word Study', zone: 1,
      prompt: 'How should the word "obstacle" be divided into syllables?',
      choices: ['ob · sta · cle', 'obs · tac · le', 'ob · stac · le', 'o · bsta · cle'],
      target: 'ob · sta · cle',
    },
    {
      id: 'pl-ws-3', strand: 'word_study', strandLabel: 'Section A · Word Study', zone: 1,
      prompt: 'In the sentence "City planners use rapid testing to spot hot blocks," what does "rapid" mean?',
      choices: ['Happening quickly or moving at high speed', 'Lasting for several decades without change', 'Measured strictly during freezing nights', 'Written in large print along a wall'],
      target: 'Happening quickly or moving at high speed',
    },
    {
      id: 'pl-ws-4', strand: 'word_study', strandLabel: 'Section A · Word Study', zone: 2,
      prompt: 'Knowing that contra- means "against" and dict means "say," what does "contradict" mean?',
      choices: ['To state the opposite of an earlier claim', 'To copy a paragraph word for word', 'To speak softly during a group meeting', 'To translate a manual into another language'],
      target: 'To state the opposite of an earlier claim',
    },
    {
      id: 'pl-ws-5', strand: 'word_study', strandLabel: 'Section A · Word Study', zone: 2,
      prompt: 'Which spelling correctly adds "-ing" to "occur"?',
      choices: ['occurring', 'ocuring', 'occuring', 'occurreing'],
      target: 'occurring',
    },
    {
      id: 'pl-ws-6', strand: 'word_study', strandLabel: 'Section A · Word Study', zone: 2,
      prompt: 'Which spelling correctly adds "-able" to "rely"?',
      choices: ['reliable', 'relyable', 'relieble', 'relyible'],
      target: 'reliable',
    },
    {
      id: 'pl-ws-7', strand: 'word_study', strandLabel: 'Section A · Word Study', zone: 3,
      prompt: 'Using the prefix ir- ("not"), root vers ("turn"), and ending -ible ("able to be"), what does "irreversible" mean?',
      choices: ['Not able to be undone or changed back', 'Simple to repeat every single week', 'Moving rapidly along a circular track', 'Visible only through a lab microscope'],
      target: 'Not able to be undone or changed back',
    },
    {
      id: 'pl-ws-8', strand: 'word_study', strandLabel: 'Section A · Word Study', zone: 3,
      prompt: 'Using roots geo ("earth") and therm ("heat"), what is "geothermal" energy?',
      choices: ['Energy drawn from natural heat stored inside Earth', 'Power produced exclusively by ocean waves', 'Electricity generated by rooftop wind blades', 'Light captured by dark asphalt parking lots'],
      target: 'Energy drawn from natural heat stored inside Earth',
    },

    // SECTION B: Grammar & Academic Syntax (8 items: 3 Z1, 3 Z2, 2 Z3)
    {
      id: 'pl-gr-1', strand: 'grammar', strandLabel: 'Section B · Grammar & Syntax', zone: 1,
      prompt: 'Which option fixes the punctuation error in "The bus ran late, we still reached first period on time"?',
      choices: [
        'The bus ran late, but we still reached first period on time.',
        'The bus ran late we still reached first period on time.',
        'Because the bus ran late, and we still reached first period on time.',
        'Running late, we still reaching first period on time.',
      ],
      target: 'The bus ran late, but we still reached first period on time.',
    },
    {
      id: 'pl-gr-2', strand: 'grammar', strandLabel: 'Section B · Grammar & Syntax', zone: 1,
      prompt: 'Choose the verb that best completes the sentence: "The stack of lab notebooks ___ beside the sink."',
      choices: ['was', 'were', 'are', 'have been'],
      target: 'was',
    },
    {
      id: 'pl-gr-3', strand: 'grammar', strandLabel: 'Section B · Grammar & Syntax', zone: 1,
      prompt: 'Which sentence keeps verb tense consistent throughout?',
      choices: [
        'The crew checked the gauges, tested the valve, and logged the pressure.',
        'The crew checked the gauges, tests the valve, and logged the pressure.',
        'The crew checks the gauges, tested the valve, and logs the pressure.',
        'The crew checking the gauges, tested the valve, and logged the pressure.',
      ],
      target: 'The crew checked the gauges, tested the valve, and logged the pressure.',
    },
    {
      id: 'pl-gr-4', strand: 'grammar', strandLabel: 'Section B · Grammar & Syntax', zone: 2,
      prompt: 'Choose the best connecting word: "The prototype overheated during trial one, ___ engineers added cooling vents."',
      choices: ['so', 'but', 'because', 'unless'],
      target: 'so',
    },
    {
      id: 'pl-gr-5', strand: 'grammar', strandLabel: 'Section B · Grammar & Syntax', zone: 2,
      prompt: 'Which sentence is written and punctuated correctly?',
      choices: [
        'Although evening buses run less often, free student passes boosted attendance.',
        'Although evening buses run less often, but free student passes boosted attendance.',
        'Although evening buses run less often; free student passes boosted attendance.',
        'Although evening buses run less often free student passes boosted attendance.',
      ],
      target: 'Although evening buses run less often, free student passes boosted attendance.',
    },
    {
      id: 'pl-gr-6', strand: 'grammar', strandLabel: 'Section B · Grammar & Syntax', zone: 2,
      prompt: 'Which sentence uses commas correctly around the extra description?',
      choices: [
        'Giant kelp, a fast-growing brown algae, shelters coastal fish.',
        'Giant kelp, a fast-growing brown algae shelters coastal fish.',
        'Giant kelp a fast-growing brown algae, shelters coastal fish.',
        'Giant kelp, a fast-growing brown algae, shelters, coastal fish.',
      ],
      target: 'Giant kelp, a fast-growing brown algae, shelters coastal fish.',
    },
    {
      id: 'pl-gr-7', strand: 'grammar', strandLabel: 'Section B · Grammar & Syntax', zone: 3,
      prompt: 'Which revision fixes the unclear sentence "Peering through the microscope, the pond cells swam rapidly"?',
      choices: [
        'Peering through the microscope, the students watched the pond cells swim rapidly.',
        'Peering through the microscope, the slide showed pond cells swimming rapidly.',
        'The pond cells swam rapidly, peering through the microscope.',
        'Peering through the microscope, rapid movement was visible in the cells.',
      ],
      target: 'Peering through the microscope, the students watched the pond cells swim rapidly.',
    },
    {
      id: 'pl-gr-8', strand: 'grammar', strandLabel: 'Section B · Grammar & Syntax', zone: 3,
      prompt: 'Which sentence keeps the list items in a matching form?',
      choices: [
        'Urban trees cool sidewalks, filter stormwater, and trap airborne dust.',
        'Urban trees cool sidewalks, filtering stormwater, and they trap airborne dust.',
        'Urban trees cool sidewalks, filter stormwater, and to trap airborne dust.',
        'Urban trees cooling sidewalks, filter stormwater, and trap airborne dust.',
      ],
      target: 'Urban trees cool sidewalks, filter stormwater, and trap airborne dust.',
    },

    // SECTION C: Reading Comprehension & Context Vocabulary (8 items: 4 Hi-Lo Z1/Z2 + 4 HS Z2/Z3)
    {
      id: 'pl-cp-1', strand: 'comprehension', strandLabel: 'Section C · Comprehension (Passage 1)', zone: 1,
      passageTitle: 'The Oakridge Tool Library',
      passage: PASSAGE_HILO,
      prompt: 'What is the central idea of "The Oakridge Tool Library"?',
      choices: [
        'Sharing neighborhood tools saves families money and reduces waste from rarely used gear.',
        'Power drills cost less than library cards in most neighborhoods.',
        'Volunteers repair broken household shelves inside residents’ homes for free.',
        'Most home tools are used every single day throughout the year.',
      ],
      target: 'Sharing neighborhood tools saves families money and reduces waste from rarely used gear.',
    },
    {
      id: 'pl-cp-2', strand: 'comprehension', strandLabel: 'Section C · Comprehension (Passage 1)', zone: 1,
      passageTitle: 'The Oakridge Tool Library',
      passage: PASSAGE_HILO,
      prompt: 'According to Paragraph 2, what must members complete before borrowing a tool?',
      choices: [
        'A five-minute safety check with a volunteer mechanic',
        'A seventy-dollar cash deposit for each power drill',
        'An eleven-month membership waiting period',
        'A written essay explaining their shelf repair plan',
      ],
      target: 'A five-minute safety check with a volunteer mechanic',
    },
    {
      id: 'pl-cp-3', strand: 'comprehension', strandLabel: 'Section C · Comprehension (Passage 1)', zone: 1,
      passageTitle: 'The Oakridge Tool Library',
      passage: PASSAGE_HILO,
      prompt: 'Why does the author mention that most home tools sit unused for eleven months a year?',
      choices: [
        'To show why sharing tools makes more financial and environmental sense than every household buying its own.',
        'To argue that sewing machines break faster than power drills.',
        'To prove that closets are too small to store neighborhood tools.',
        'To explain why the library only opens on Friday afternoons.',
      ],
      target: 'To show why sharing tools makes more financial and environmental sense than every household buying its own.',
    },
    {
      id: 'pl-cp-4', strand: 'comprehension', strandLabel: 'Section C · Comprehension (Passage 1)', zone: 2,
      passageTitle: 'The Oakridge Tool Library',
      passage: PASSAGE_HILO,
      prompt: 'In Paragraph 2, why does returning tools clean and on time matter most to the community?',
      choices: [
        'It keeps shared equipment available and ready for the next neighbor who needs it.',
        'It lowers the retail price of drills sold at hardware stores.',
        'It replaces the need for volunteer safety checks.',
        'It prevents local landfills from accepting paper library cards.',
      ],
      target: 'It keeps shared equipment available and ready for the next neighbor who needs it.',
    },
    {
      id: 'pl-cp-5', strand: 'comprehension', strandLabel: 'Section C · Comprehension (Passage 2)', zone: 2,
      passageTitle: 'Running Electric Buses in Freezing Winters',
      passage: PASSAGE_HS,
      prompt: 'According to Paragraph 1, why do electric buses lose driving range on subfreezing mornings?',
      choices: [
        'Warming the passenger cabin and battery pack consumes substantial power before the route even starts.',
        'Depot chargers stop delivering electricity whenever temperatures drop below freezing.',
        'Overhead charging arms freeze shut at every downtown transfer hub.',
        'Diesel exhaust slows down lithium-ion motors along school corridors.',
      ],
      target: 'Warming the passenger cabin and battery pack consumes substantial power before the route even starts.',
    },
    {
      id: 'pl-cp-6', strand: 'comprehension', strandLabel: 'Section C · Comprehension (Passage 2)', zone: 3,
      passageTitle: 'Running Electric Buses in Freezing Winters',
      passage: PASSAGE_HS,
      prompt: 'Why do mechanics preheat buses while they are still plugged into depot chargers overnight?',
      choices: [
        'Drawing heating power from the depot grid preserves onboard battery range for the actual passenger route.',
        'Overnight preheating eliminates the need for bus routes during winter.',
        'Plugged-in buses require no cabin heat once passengers board.',
        'Depot chargers only operate when temperatures stay above freezing.',
      ],
      target: 'Drawing heating power from the depot grid preserves onboard battery range for the actual passenger route.',
    },
    {
      id: 'pl-cp-7', strand: 'comprehension', strandLabel: 'Section C · Comprehension (Passage 2)', zone: 3,
      passageTitle: 'Running Electric Buses in Freezing Winters',
      passage: PASSAGE_HS,
      prompt: 'In Paragraph 2, what does "retain" mean in "retain a small reserve of hybrid buses"?',
      choices: [
        'Keep on hand for backup use rather than getting rid of completely',
        'Sell immediately to fund overhead charging arms',
        'Convert into diesel-only vehicles during autumn',
        'Park permanently outdoors during cold snaps',
      ],
      target: 'Keep on hand for backup use rather than getting rid of completely',
    },
    {
      id: 'pl-cp-8', strand: 'comprehension', strandLabel: 'Section C · Comprehension (Passage 2)', zone: 3,
      passageTitle: 'Running Electric Buses in Freezing Winters',
      passage: PASSAGE_HS,
      prompt: 'What overall argument does the author make about electric transit in cold regions?',
      choices: [
        'Cold weather creates real range limits, yet practical operational adaptations let agencies keep service reliable while cutting diesel exhaust.',
        'Northern cities should avoid electric buses until winter temperatures disappear.',
        'Hybrid buses produce zero exhaust compared with all-electric fleets.',
        'Transfer hubs cannot safely install overhead charging equipment.',
      ],
      target: 'Cold weather creates real range limits, yet practical operational adaptations let agencies keep service reliable while cutting diesel exhaust.',
    },
  ];

  // ---------------------------------------------------------------------------
  // Embedded CSS & Self-Contained Adapters
  // ---------------------------------------------------------------------------
  var EXTRA_CSS = [
    '.hp-wrap{display:grid;gap:14px}',
    '.hp-note{margin:0;padding:10px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--soft);font-size:.9rem;line-height:1.45}',
    '.hp-badge{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font-size:.82rem;font-weight:800}',
    '.hp-passage{padding:12px 14px;border-radius:12px;border:2px solid var(--line);background:var(--bg);display:grid;gap:8px;line-height:1.6}',
    '.hp-passage-title{margin:0;font-size:1rem;font-weight:800}',
    '.hp-passage p{margin:0}',
    '.hp-prompt{margin:0;font-size:1.06rem;font-weight:700;line-height:1.45}',
    '.hp-choices{display:grid;gap:10px}',
    '.hp-choice{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:48px;padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;text-align:start;cursor:pointer;line-height:1.4}',
    '.hp-choice:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.hp-choice[aria-pressed="true"]{border-color:var(--accent);background:var(--soft);font-weight:700}',
    '.hp-key{flex:none;width:28px;height:28px;border-radius:999px;background:var(--soft);border:1.5px solid var(--accent);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.86rem}',
    '.hp-card-grid{display:grid;gap:12px}',
    '.hp-strand-card{padding:14px;border-radius:14px;border:2px solid var(--accent);background:var(--card);display:grid;gap:4px}',
    '.hp-strand-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px}',
    '.hp-strand-name{margin:0;font-size:1.05rem;font-weight:800}',
    '.hp-strand-track{display:inline-flex;padding:3px 10px;border-radius:999px;background:var(--accent);color:var(--accent-ink);font-size:.86rem;font-weight:800}',
    '.hp-strand-meta{margin:0;font-size:.9rem;color:var(--muted)}',
    '.hp-bar{height:10px;border-radius:999px;background:var(--soft);border:1px solid var(--line);overflow:hidden;margin:4px 0}',
    '.hp-fill{height:100%;background:var(--accent);border-radius:999px}',
    '.hp-next-box{padding:12px 14px;border-radius:12px;border:1.5px solid var(--accent);background:var(--soft);display:grid;gap:4px;font-size:.92rem;line-height:1.45}',
    '.hp-stepper{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.hp-step{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--muted);font-size:.78rem;font-weight:700}',
    '.hp-step.is-active{border-color:var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:800}',
    '.hp-goal-box{padding:12px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);display:grid;gap:8px}',
    '.hp-goal-row{display:flex;flex-wrap:wrap;gap:8px}',
    '.hp-goal-btn{min-height:44px;padding:6px 12px;border-radius:999px;border:1.5px solid var(--accent);background:var(--card);color:var(--ink);font:inherit;font-size:.86rem;font-weight:700;cursor:pointer}',
    '.hp-goal-btn[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}',
    '.hp-goal-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.hp-copy-status{margin:0;font-size:.86rem;color:var(--muted)}',
    '.hp-cat-callout{padding:12px 14px;border-radius:12px;border:2px solid #b45309;background:#fffbeb;color:#451a03;display:grid;gap:4px}',
    '.hp-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.hp-actions button{min-height:46px}',
    '@media (forced-colors:active){.hp-strand-card,.hp-cat-callout,.hp-choice[aria-pressed="true"]{forced-color-adjust:none;border:2px solid Highlight}}',
    '@media print{.hp-actions{display:none!important}.hp-strand-card,.hp-cat-callout{break-inside:avoid}}',
  ].join('\n');

  function renderPlacementItem(item, ctx) {
    var el = ctx.el;
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var expected = String(item.target || '').trim();
    var letters = 'ABCDEFGH';
    var buttons = [];
    var locked = false;

    var wrap = el('div', { class: 'hp-wrap', 'data-hs-placement-item': item.strand || '' });
    if (item.introNotice) {
      wrap.appendChild(el('p', { class: 'hp-note', text: item.introNotice }));
    }
    var stepSpecs = [
      { id: 'word_study', label: '1. Word Study' },
      { id: 'grammar', label: '2. Grammar' },
      { id: 'comprehension', label: '3. Comprehension' },
    ];
    wrap.appendChild(el('div', { class: 'hp-stepper', 'data-hp-stepper': '1', role: 'group', 'aria-label': '3-strand check progress' },
      stepSpecs.map(function (st) {
        var isCur = st.id === item.strand;
        var props = { class: 'hp-step' + (isCur ? ' is-active' : ''), text: st.label };
        if (isCur) props['aria-current'] = 'step';
        return el('span', props);
      })
    ));
    wrap.appendChild(el('div', {}, [
      el('span', { class: 'hp-badge', text: item.strandLabel || 'Practice-Track Finder' }),
    ]));

    if (item.passage) {
      var pBox = el('section', { class: 'hp-passage', 'aria-label': item.passageTitle || 'Short reading passage' });
      if (item.passageTitle) pBox.appendChild(el('h3', { class: 'hp-passage-title', text: item.passageTitle }));
      String(item.passage).split(/\n\s*\n+/).forEach(function (para) {
        pBox.appendChild(el('p', { text: para.trim() }));
      });
      wrap.appendChild(pBox);
    }

    wrap.appendChild(el('p', { class: 'hp-prompt', text: item.prompt || 'Choose the best answer.' }));

    var list = el('div', { class: 'hp-choices', role: 'group', 'aria-label': 'Answer choices' });
    choices.forEach(function (ch, idx) {
      var shortcutL = letters.charAt(idx) || '';
      var btn = el('button', {
        type: 'button',
        class: 'hp-choice',
        'data-hp-choice': String(idx),
        'aria-keyshortcuts': shortcutL ? (shortcutL + ' ' + (idx + 1)) : String(idx + 1),
        title: shortcutL ? ('Shortcut: ' + shortcutL + ' or ' + (idx + 1)) : ('Shortcut: ' + (idx + 1)),
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            locked = true;
            var isRight = String(ch).trim().toLowerCase() === expected.toLowerCase();
            buttons.forEach(function (b, bi) {
              b.disabled = true;
              if (bi === idx) b.setAttribute('aria-pressed', 'true');
            });
            if (ctx.sessionCache) {
              if (!Array.isArray(ctx.sessionCache.hsPlacementScores)) ctx.sessionCache.hsPlacementScores = [];
              ctx.sessionCache.hsPlacementScores.push({
                id: item.id,
                strand: item.strand,
                zone: item.zone,
                correct: isRight,
              });
            }
            // One try, neutral feedback (no spoilers mid-screener).
            ctx.answer(String(ch), isRight, {
              neutral: true,
              correctText: 'Answer recorded. Press Next to continue.',
              missedText: 'Answer recorded. Press Next to continue.',
            });
          },
        },
      }, [
        el('span', { class: 'hp-key', 'aria-hidden': 'true', text: letters.charAt(idx) || String(idx + 1) }),
        el('span', { text: String(ch) }),
      ]);
      buttons.push(btn);
      list.appendChild(btn);
    });
    wrap.appendChild(list);
    ctx.root.appendChild(wrap);

    var doc = (wrap.ownerDocument) || (typeof document !== 'undefined' ? document : null);
    function onPlacementKey(e) {
      if (locked || e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = String(e.key || '');
      var lower = k.toLowerCase();
      var pick = -1;
      if (lower.length === 1 && letters.toLowerCase().indexOf(lower) >= 0) pick = letters.toLowerCase().indexOf(lower);
      else if (/^[1-9]$/.test(k)) pick = Number(k) - 1;
      if (pick >= 0 && pick < buttons.length && !buttons[pick].disabled) {
        e.preventDefault();
        buttons[pick].focus();
        buttons[pick].click();
        return;
      }
      if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'Home' || k === 'End') {
        var idx = doc ? buttons.indexOf(doc.activeElement) : -1;
        if (idx < 0) return;
        var next = k === 'Home' ? 0 : (k === 'End' ? buttons.length - 1 : ((idx + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length));
        if (buttons[next] && !buttons[next].disabled) {
          e.preventDefault();
          buttons[next].focus();
        }
      }
    }
    if (doc && typeof doc.addEventListener === 'function') doc.addEventListener('keydown', onPlacementKey);
    function cleanupKey() {
      if (doc && typeof doc.removeEventListener === 'function') doc.removeEventListener('keydown', onPlacementKey);
    }

    return {
      stop: function (lock) { cleanupKey(); if (lock !== false) { locked = true; buttons.forEach(function (b) { b.disabled = true; }); } },
      reveal: function () { cleanupKey(); locked = true; buttons.forEach(function (b) { b.disabled = true; }); },
    };
  }

  function renderPlacementSummary(item, ctx) {
    var el = ctx.el;
    var rows = (ctx.sessionCache && Array.isArray(ctx.sessionCache.hsPlacementScores)) ? ctx.sessionCache.hsPlacementScores : [];
    var trackInfo = {
      bridge: { label: 'Foundational Bridge', range: 'Track 1 · Foundational Bridge (Weeks 1–6)', tip: 'Start with syllable division, core sentence foundations, and high-interest accessible passages.' },
      builder: { label: 'Intermediate Builder', range: 'Track 2 · Intermediate Builder (Weeks 1–6)', tip: 'Start with academic affixes & spelling shifts, clause combining & commas, and mixed-level texts.' },
      advanced: { label: 'Advanced HS Reader', range: 'Track 3 · Advanced HS Reader (Weeks 1–6)', tip: 'Start with Greek/Latin roots & prefixes, clear sentence structure, and grade-level multi-genre texts.' },
    };
    var strandSpecs = [
      { id: 'word_study', name: 'Strand 1 · Word Study & Morphology' },
      { id: 'grammar', name: 'Strand 2 · Grammar & Academic Syntax' },
      { id: 'comprehension', name: 'Strand 3 · Reading Comprehension' },
    ];
    var recommendCat = false;
    var summaryTokens = [];

    var wrap = el('div', { class: 'hp-wrap', 'data-hs-placement-summary': '' });
    wrap.appendChild(el('p', { class: 'hp-prompt', text: 'Your Per-Strand High School Reading Practice Profile' }));
    wrap.appendChild(el('p', {
      class: 'hp-note',
      text: 'Informal practice-track finder only — not a standardized test. Each strand places independently so you can practice right where it helps most.',
    }));

    var grid = el('div', { class: 'hp-card-grid' });
    var plainLines = ['3-Strand Reading Practice-Track Summary (Informal, Not Standardized)'];
    strandSpecs.forEach(function (sp) {
      var mine = rows.filter(function (r) { return r && r.strand === sp.id; });
      var total = mine.length || 8;
      var correct = mine.filter(function (r) { return !!r.correct; }).length;
      var pct = Math.round((100 * correct) / total);
      var z1 = mine.filter(function (r) { return Number(r.zone) === 1; });
      var z1Pct = z1.length ? Math.round((100 * z1.filter(function (r) { return !!r.correct; }).length) / z1.length) : pct;
      var z3 = mine.filter(function (r) { return Number(r.zone) === 3; });
      var z3Pct = z3.length ? Math.round((100 * z3.filter(function (r) { return !!r.correct; }).length) / z3.length) : pct;
      var tr = (pct < 60 || z1Pct < 60) ? 'bridge' : ((pct >= 80 && z3Pct >= 50) ? 'advanced' : 'builder');
      if (sp.id === 'word_study' && z1.length > 0 && z1Pct < 60) recommendCat = true;
      summaryTokens.push(sp.id + ':' + tr + ':' + correct + '/' + total);
      var info = trackInfo[tr];
      plainLines.push('- ' + sp.name + ': ' + info.label + ' (' + correct + '/' + total + ', ' + pct + '% — Start: ' + info.range + ')');

      var fill = el('div', { class: 'hp-fill' });
      fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
      var bar = el('div', {
        class: 'hp-bar',
        role: 'progressbar',
        'aria-valuemin': '0',
        'aria-valuemax': '100',
        'aria-valuenow': String(pct),
        'aria-label': sp.name + ' score ' + pct + ' percent',
      }, [fill]);

      grid.appendChild(el('div', { class: 'hp-strand-card', 'data-strand-result': sp.id, 'data-strand-track': tr }, [
        el('div', { class: 'hp-strand-head' }, [
          el('h3', { class: 'hp-strand-name', text: sp.name }),
          el('span', { class: 'hp-strand-track', text: info.label }),
        ]),
        bar,
        el('p', { class: 'hp-strand-meta', text: 'Items right: ' + correct + ' of ' + total + ' (' + pct + '%) \u00b7 Suggested starting point: ' + info.range }),
        el('p', { class: 'hp-strand-meta', text: info.tip }),
      ]));
    });
    wrap.appendChild(grid);

    if (recommendCat) {
      plainLines.push('Optional Decoding Note: Word Study Zone 1 < 60% — consider the 4-minute Word Reading Check (packets-cat.html).');
      wrap.appendChild(el('div', { class: 'hp-cat-callout', 'data-cat-nudge': '1', role: 'status' }, [
        el('strong', { text: 'Optional 4-Minute Word Reading Check Recommended' }),
        el('span', { text: 'Because foundational syllable patterns were tricky today, try the adaptive Word Reading Check (packets-cat.html) in the Starter Pack Library to check earlier phonics patterns respectfully with zero grade labels.' }),
      ]));
    }

    var chosenGoal = '';
    var goalOptions = [
      'Decode longer content-area words',
      'Write smoother, clearer sentences',
      'Cite stronger text evidence',
    ];
    var goalNote = el('p', { class: 'hp-strand-meta', 'data-placement-goal-chosen': '1', text: 'Optional: pick one focus goal above to include on your printed or copied Track Card.' });
    var goalBtns = [];
    var goalRow = el('div', { class: 'hp-goal-row', role: 'group', 'aria-label': 'Pick a monthly reading focus goal' },
      goalOptions.map(function (gText, gi) {
        var gb = el('button', {
          type: 'button',
          class: 'hp-goal-btn',
          'data-placement-goal-opt': String(gi),
          'aria-pressed': 'false',
          text: gText,
          on: {
            click: function () {
              chosenGoal = chosenGoal === gText ? '' : gText;
              goalBtns.forEach(function (bEl, bi) {
                bEl.setAttribute('aria-pressed', goalOptions[bi] === chosenGoal ? 'true' : 'false');
              });
              goalNote.textContent = chosenGoal
                ? ('Selected monthly focus goal: ' + chosenGoal)
                : 'Optional: pick one focus goal above to include on your printed or copied Track Card.';
            },
          },
        });
        goalBtns.push(gb);
        return gb;
      })
    );
    wrap.appendChild(el('div', { class: 'hp-goal-box', 'data-placement-goal-picker': '1' }, [
      el('strong', { text: 'My Monthly Reading Focus (Optional)' }),
      goalRow,
      goalNote,
    ]));

    wrap.appendChild(el('div', { class: 'hp-next-box', 'data-placement-next-steps': '1' }, [
      el('strong', { text: 'How to start your weekly practice' }),
      el('span', { text: '1. Click Finish below, then download your results CSV or JSON file.  2. Open My Reading Progress (packets-my-progress.html) and drop your results file to unlock your 3-Tile Launchpad & 12-Week Journey Map.  3. Download your suggested Track bundle in Reading Pathways (packets-packs.html).' }),
    ]));

    var copyStatus = el('p', { class: 'hp-copy-status', role: 'status', 'aria-live': 'polite', text: '' });
    var copyBtn = el('button', {
      type: 'button',
      'data-placement-copy': '1',
      text: 'Copy Track Summary',
      on: {
        click: function () {
          var copyText = plainLines.concat(chosenGoal ? ['Personal Monthly Focus Goal: ' + chosenGoal] : []).join('\n');
          var winRef = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
          var done = function () { copyStatus.textContent = 'Copied 3-strand track recommendation summary.'; };
          try {
            if (winRef && winRef.navigator) {
              winRef.navigator.clipboard.writeText(copyText).then(done, function () { copyStatus.textContent = copyText; });
            } else {
              copyStatus.textContent = copyText;
            }
          } catch (_) {
            copyStatus.textContent = copyText;
          }
        },
      },
    });

    var locked = false;
    var doneBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-hp-finish': '',
      text: 'Finish & unlock Save my work',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          locked = true;
          doneBtn.disabled = true;
          ctx.practice(summaryTokens.join(';'), 'Per-strand placement summary saved. Download your results CSV on the next screen.', { advance: true });
        },
      },
    });
    var printBtn = el('button', {
      type: 'button',
      text: 'Print my track card',
      on: { click: function () { try { if (ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView && typeof ctx.root.ownerDocument.defaultView.print === 'function') ctx.root.ownerDocument.defaultView.print(); } catch (_) {} } },
    });
    wrap.appendChild(el('div', { class: 'hp-actions' }, [doneBtn, copyBtn, printBtn]));
    wrap.appendChild(copyStatus);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; doneBtn.disabled = true; } },
      reveal: function () { locked = true; doneBtn.disabled = true; },
    };
  }

  var ADAPTERS = {
    hs_placement_item: {
      title: 'High School Reading Track Check',
      labels: { hs_placement_item_title: 'Reading Practice-Track Finder' },
      render: renderPlacementItem,
    },
    hs_placement_summary: {
      title: 'Per-Strand Practice Track Card',
      labels: { hs_placement_summary_title: 'Your Practice Track Card' },
      render: renderPlacementSummary,
    },
  };

  function buildLesson(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var items = PLACEMENT_ITEMS.map(function (it, idx) {
      return Object.assign({}, it, {
        choices: Array.isArray(it.choices) ? it.choices.slice() : [],
        word: it.strand + '_z' + it.zone,
        maxAttempts: 1,
        introNotice: idx === 0
          ? 'Informal Practice-Track Finder (about 8–10 minutes, not a standardized test). Answer each question once to see your independent starting track across Word Study, Grammar, and Comprehension.'
          : undefined,
      });
    });
    var title = str(opts.title, 80) || 'High School Reading Practice-Track Finder (3 Strands)';
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: 'hs-reading-placement-v1',
      revision: 1,
      title: title,
      mode: 'practice',
      measure: 'hs_reading_placement',
      learner: str(opts.learner || opts.codeName || '', 40) || undefined,
      blocks: [
        { activity: 'hs_placement_item', title: '3-Strand Reading Practice-Track Finder', items: items },
        { activity: 'hs_placement_summary', title: 'Per-Strand Practice Track Card', items: [{ id: 'pl-summary', word: 'hs_reading_placement' }] },
      ],
      meta: {
        kind: 'hs_placement',
        version: VERSION,
        measure: 'hs_reading_placement',
      },
    };
    if (!lesson.learner) delete lesson.learner;
    return lesson;
  }

  function buildHtml(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = getLoader(opts);
    if (!loader || typeof loader.buildHtml !== 'function') {
      throw new Error('AlloWordSoundsTakeHome.buildHtml is required.');
    }
    var lesson = opts.lesson || buildLesson(opts);
    var html = loader.buildHtml(lesson, {
      extraAdapters: ADAPTERS,
      extraCss: EXTRA_CSS,
      homeLanguages: opts.homeLanguages,
      stationBilingual: opts.stationBilingual,
      stationMode: !!opts.stationMode,
      qrPublicKey: opts.qrPublicKey || '',
      builderMeta: Object.assign({}, lesson.meta),
      credits: ['AlloFlow Packets 3-Strand High School Reading Practice-Track Finder (Informal, Zero AI at runtime)'],
    });
    var name = slug(lesson.title, 44) + (lesson.learner ? '__' + slug(lesson.learner, 24) : '') + '.html';
    return {
      html: html,
      lesson: lesson,
      name: name,
      fileName: name,
      itemCount: PLACEMENT_ITEMS.length + 1,
    };
  }

  var api = {
    version: VERSION,
    ACTIVITY_IDS: ACTIVITY_IDS,
    TRACKS: TRACKS,
    PLACEMENT_ITEMS: PLACEMENT_ITEMS,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    computePlacement: computePlacement,
    buildLesson: buildLesson,
    buildHtml: buildHtml,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketHsPlacement = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
