// 3-Strand Informal Adolescent Reading Placement Packet Builder (Zero AI, Zero Network).
// Plain UMD script for browser pages (window.AlloPacketHsPlacement) and Node (module.exports).
// Compiles an offline ~8-10 minute single-file HTML practice-track finder (24 items across 3 strands:
//   - Section A: Word Study & Multisyllabic Decoding (8 items across Zones 1-3)
//   - Section B: Grammar & Academic Syntax (8 items across Zones 1-3)
//   - Section C: Comprehension & Context Vocabulary (8 items across 1 Hi-Lo + 1 Grade-Level passage)
// Ends with an independent per-strand Practice Track Recommendation Card (Foundational Bridge,
// Intermediate Builder, or Advanced Reader) plus an automatic Word Reading Check (packets-cat.html)
// nudge if Word Study Zone 1 < 60%. Zero elementary grade labels; honest non-standardized disclaimer.
(function (root) {
  'use strict';

  var VERSION = 2;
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
      packRange: 'Reading Track 1 (Foundational Bridge · Weeks 1–6)',
      packPrefix: 'oer_hs_t1_w',
      summary: 'Focus on syllable division, core sentence foundations, and high-interest accessible passages.',
    },
    builder: {
      id: 'builder',
      label: 'Intermediate Builder',
      packRange: 'Reading Track 2 (Intermediate Builder · Weeks 1–6)',
      packPrefix: 'oer_hs_t2_w',
      summary: 'Focus on academic affixes & spelling shifts, clause combining & punctuation, and mixed-level texts.',
    },
    advanced: {
      id: 'advanced',
      label: 'Advanced Reader',
      packRange: 'Reading Track 3 (Advanced Reader · Weeks 1–6)',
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
        provisional: true,
        complete: total === 8,
        needsTeacherCheck: true,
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

  // A form has eight items per strand. The first authoring value is the key.
  // IDs belong to the authored option, never to its position on the screen.
  var CHECK_FORMS = {
    A: {
      passages: [['A library for tools', PASSAGE_HILO], ['Keeping winter buses running', PASSAGE_HS]],
      rows: [
        ['Split “submit” between the two middle consonants.', 'sub · mit', 'su · bmit', 'subm · it', 's · ubmit'],
        ['Which split keeps the last consonant and le together in “candle”?', 'can · dle', 'cand · le', 'ca · ndle', 'candl · e'],
        ['A rapid test gives a result before the bus leaves. What does rapid mean?', 'quick to finish', 'easy to repeat', 'hard to measure', 'ready to collect'],
        ['How does a witness contradict an earlier statement?', 'Say the opposite', 'Restate the point', 'Explain the wording', 'Read the words aloud'],
        ['Add -ing to “occur”. Which spelling is correct?', 'occurring', 'ocuring', 'occuring', 'occurreing'],
        ['Add -able to “rely”. Which spelling is correct?', 'reliable', 'relyable', 'relieble', 'relyible'],
        ['What does irreversible mean?', 'Unable to be undone', 'Hard to carry out', 'Ready to be repeated', 'Slow to change course'],
        ['Which energy source fits the roots in geothermal?', 'Heat inside Earth', 'Motion of ocean waves', 'Light from the sun', 'Wind across a field'],
        ['Which joins the ideas into one complete sentence?', 'The bus ran late, but we made it.', 'The bus ran late, we made it.', 'Although the bus ran late and we made it.', 'The bus running late, still on time.'],
        ['Yesterday the stack of lab notebooks ___ beside the sink.', 'was', 'were', 'are', 'have been'],
        ['Which sentence keeps the verbs in past tense?', 'We tested the hose and logged the result.', 'We test the hose and logged the result.', 'We tested the hose and log the result.', 'We test the hose and will log the result.'],
        ['Show the result. The motor overheated, ___ we added vents.', 'so', 'but', 'or', 'yet'],
        ['Which sentence uses the opening clause correctly?', 'Although it rained, the buses ran.', 'Although it rained, but the buses ran.', 'Although it rained the buses ran.', 'Although it rained, the buses running.'],
        ['Which sentence sets off the extra information about kelp?', 'Kelp, a brown alga, shelters fish.', 'Kelp, a brown alga shelters fish.', 'Kelp a brown alga, shelters fish.', 'Kelp, a brown alga, shelters, fish.'],
        ['Which sentence makes it clear who used the microscope?', 'Using a microscope, we saw the cells.', 'Using a microscope, the cells came into view.', 'The cells moved, using a microscope.', 'Using a microscope, motion was visible.'],
        ['Which list has parallel verb forms?', 'Trees cool streets, filter water and trap dust.', 'Trees cool streets, filtering water and trap dust.', 'Trees cool streets, filter water and to trap dust.', 'Trees cooling streets, filter water and trap dust.'],
        ['Which idea connects both paragraphs?', 'Sharing tools can cut costs and waste.', 'Safety lessons make tool repairs easier.', 'Volunteers can earn money repairing drills.', 'Families save time by storing tools at home.'],
        ['What must a member do before borrowing a tool?', 'Complete a short safety check', 'Pay a deposit for the repair', 'Wait until the end of the year', 'Volunteer at the repair counter'],
        ['Why mention the months that tools sit unused?', 'To show how borrowing can cut the cost per use', 'To set a deadline for returning a drill', 'To explain why repairs take months to finish', 'To show when the lending program is closed'],
        ['Who benefits most when a member returns a clean tool on time?', 'The next person who needs it', 'The shop that sold the drill', 'The person selling new shelves', 'The supplier of library cards'],
        ['What reduces range before the first stop?', 'Heating the cabin and battery', 'Changing drivers at the depot', 'Charging during the route', 'Waiting at crowded transfer hubs'],
        ['Why preheat while the bus is plugged in?', 'To keep battery power for the bus route', 'To shorten the route past schools', 'To warm the reserve fleet at the hub', 'To increase the number of charging stops'],
        ['What does “retain” mean in the second paragraph?', 'Keep available', 'Order in advance', 'Send for repair', 'Replace in stages'],
        ['Which conclusion best reflects the passage?', 'Winter adjustments can preserve service and cut exhaust.', 'Reserve buses replace the need for charging in winter.', 'Longer winter routes limit energy lost to heating.', 'Moving stops closer can preserve battery range.']
      ]
    },
    B: {
      passages: [
        ['A second shift at the garden', '[P1] Most helpers at the school garden used to arrive on Saturday mornings. They planted every bed, but by Wednesday many seedlings had wilted. The soil under the surface was dry.\n\n[P2] The garden club moved half the volunteers to Wednesday afternoons. They checked the soil and watered only the beds that needed it. After a month, more seedlings survived. The club had the same number of helpers and spent less money on replacement plants.'],
        ['The quiet side of the station', '[P1] Residents near a station asked for a barrier to reduce train noise at night. A vendor demonstrated a solid panel beside the nearest house. A meter there recorded a sharp drop in noise. Across the tracks, however, a second meter recorded a rise. Sound was bouncing off the smooth surface.\n\n[P2] The town tested a panel with a rough, absorbent lining. The drop at the nearest house was smaller, but readings fell on both sides. Before ordering the panels, the council requested a longer trial. The first tests had included only passenger trains, although freight trains accounted for most complaints.']
      ],
      rows: [
        ['Divide “basket” between the two middle consonants.', 'bas · ket', 'ba · sket', 'bask · et', 'b · asket'],
        ['Which split keeps the last consonant and le together in “bundle”?', 'bun · dle', 'bund · le', 'bu · ndle', 'bundl · e'],
        ['A brief pause lasted just a few seconds. What does brief mean?', 'short', 'steady', 'quiet', 'sudden'],
        ['What do you do when you misjudge a distance?', 'Estimate it incorrectly', 'Measure it a second time', 'Compare it with a map', 'Record it in smaller units'],
        ['Add -ing to “begin”. Which spelling is correct?', 'beginning', 'begining', 'beggining', 'beginnning'],
        ['Add -able to “deny”. Which spelling is correct?', 'deniable', 'denyable', 'denieble', 'denyible'],
        ['What does inflexible mean in “an inflexible rule”?', 'Hard to change', 'Easy to overlook', 'Ready to apply', 'Useful for a while'],
        ['What does the root in “aquatic” tell you about a habitat?', 'It is in water', 'It is under soil', 'It is above ground', 'It is among trees'],
        ['Which complete sentence explains why we walked?', 'We missed the train, so we walked.', 'We missed the train, we walked.', 'Because we missed the train and walked.', 'We missing the train, walking home.'],
        ['Last night the box of cables ___ under the desk.', 'was', 'were', 'are', 'have been'],
        ['Which sentence keeps the action in the past?', 'I packed the bags and shut the door.', 'I pack the bags and shut the door.', 'I packed the bags and close the door.', 'I pack the bags and will close the door.'],
        ['Show a contrast. The path was steep, ___ we kept going.', 'but', 'so', 'or', 'for'],
        ['Which sentence correctly joins the time clause to the main clause?', 'When we arrived, the gym was full.', 'When we arrived the gym was full.', 'When we arrived, and the gym was full.', 'When we arrived, the gym being full.'],
        ['Which sentence sets off the extra information about Mars?', 'Mars, the red planet, has two moons.', 'Mars, the red planet has two moons.', 'Mars the red planet, has two moons.', 'Mars, the red planet, has, two moons.'],
        ['Which sentence identifies who held the camera?', 'Holding the camera, Jo filmed the race.', 'Holding the camera, the race began.', 'The race began, holding the camera.', 'Holding the camera, a bell sounded.'],
        ['Which sentence uses parallel verb forms?', 'We plan routes, check maps and radio home.', 'We plan routes, checking maps and radio home.', 'We plan routes, check maps and to radio home.', 'We planning routes, check maps and radio home.'],
        ['Which change helped the garden most?', 'Spreading visits across the week', 'Filling more beds on Saturdays', 'Replacing the oldest plants first', 'Recruiting a larger team of helpers'],
        ['How did the volunteers decide when to water?', 'They checked the garden soil.', 'They counted the beds.', 'They compared plant prices.', 'They timed the visits.'],
        ['Why mention that the number of volunteers stayed the same?', 'To separate scheduling from adding people', 'To explain the shortage of replacement plants', 'To compare the sizes of different garden beds', 'To justify an increase in Saturday helpers'],
        ['Why did the club spend less on plants?', 'Fewer seedlings needed replacing.', 'More people donated seedlings.', 'Helpers paid for beds themselves.', 'The club left half the beds empty.'],
        ['Why did noise rise across the tracks?', 'The smooth panel reflected sound.', 'The second meter was moved closer.', 'More freight trains used the station.', 'The lining directed sound across.'],
        ['Why might the council prefer the lined panel?', 'Noise fell on both sides of the railway.', 'The nearest house had the biggest drop.', 'The test included the loudest trains.', 'The vendor measured the full station.'],
        ['What does “accounted for” mean in the final sentence?', 'Were the cause of', 'Kept records of', 'Responded to', 'Reduced the number of'],
        ['What would most improve the next trial?', 'Measure both sides during freight traffic.', 'Test more panels beside the nearest house.', 'Repeat the demonstration on passenger trains.', 'Check the smooth surface from a single point.']
      ]
    }
  };

  function placementItems(form, seed) {
    var bank = CHECK_FORMS[form], state = form === 'B' ? 23519 : 5591;
    String(seed || '').split('').forEach(function (ch) { state = (Math.imul(31, state) + ch.charCodeAt(0)) >>> 0; });
    function shuffle(values) {
      for (var i = values.length - 1; i > 0; i--) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        var j = Math.floor((state / 4294967296) * (i + 1));
        var swap = values[i]; values[i] = values[j]; values[j] = swap;
      }
      return values;
    }
    var slots;
    return bank.rows.map(function (row, i) {
      var s = Math.floor(i / 8), n = i % 8;
      if (!n) slots = shuffle([0, 1, 2, 3, 0, 1, 2, 3]);
      var id = 'pl-' + ['ws', 'gr', 'cp'][s] + '-' + (n + 1) + '-v2' + form;
      var order = shuffle([1, 2, 3]);
      order.splice(slots[n], 0, 0);
      var item = {
        id: id, strand: ['word_study', 'grammar', 'comprehension'][s],
        strandLabel: ['Section A · Word Study', 'Section B · Grammar', 'Section C · Comprehension'][s],
        zone: n < 3 ? 1 : n < 6 ? 2 : 3,
        prompt: row[0], target: row[1],
        choices: order.map(function (k) { return row[k + 1]; }),
        optionIds: order.map(function (k) { return id + '-' + k; }),
        targetId: id + '-0'
      };
      if (s === 2) {
        var text = bank.passages[n < 4 ? 0 : 1];
        item.passageTitle = text[0]; item.passage = text[1];
      }
      return item;
    });
  }

  var PLACEMENT_ITEMS = placementItems('A');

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
    '.hp-read-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '@media (forced-colors:active){.hp-strand-card,.hp-cat-callout,.hp-choice[aria-pressed="true"]{forced-color-adjust:none;border:2px solid Highlight}}',
    '@media print{.hp-actions,.hp-read-row{display:none!important}.hp-strand-card,.hp-cat-callout{break-inside:avoid}}',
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
            var isRight = item.targetId && Array.isArray(item.optionIds)
              ? item.optionIds[idx] === item.targetId
              : String(ch).trim().toLowerCase() === expected.toLowerCase();
            buttons.forEach(function (b, bi) {
              b.disabled = true;
              if (bi === idx) b.setAttribute('aria-pressed', 'true');
            });
            if (ctx.sessionCache) {
              if (!Array.isArray(ctx.sessionCache.hsPlacementScores)) ctx.sessionCache.hsPlacementScores = [];
              ctx.sessionCache.hsPlacementScores = ctx.sessionCache.hsPlacementScores.filter(function (r) { return r.id !== item.id; });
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

    var baseHandle = {
      stop: function (lock) { cleanupKey(); if (lock !== false) { locked = true; buttons.forEach(function (b) { b.disabled = true; }); } },
      reveal: function () { cleanupKey(); locked = true; buttons.forEach(function (b) { b.disabled = true; }); },
    };
    if (ctx && typeof ctx.readAloud === 'function') {
      var cleanSpeech = function (raw) {
        return String(raw == null ? '' : raw)
          .replace(/\[P\d+\]\s*/g, '')
          .replace(/_{2,}/g, ' blank ')
          .replace(/\s*\u00b7\s*/g, ', ')
          .replace(/\s+/g, ' ')
          .trim();
      };
      return ctx.readAloud({
        handle: baseHandle,
        rowClass: 'hp-read-row',
        wrapSelector: '.hp-wrap',
        anchorSelectors: ['.hp-prompt', '.hp-passage'],
        getParts: function () {
          var parts = [];
          var add = function (s) {
            var t = cleanSpeech(s);
            if (t && parts.indexOf(t) < 0) parts.push(t);
          };
          if (item.passageTitle) add(item.passageTitle);
          if (item.passage) add(item.passage);
          add(item.prompt || 'Choose the best answer.');
          choices.forEach(function (ch, idx) {
            var ltr = letters.charAt(idx) || String(idx + 1);
            add('Option ' + ltr + ': ' + String(ch));
          });
          return parts;
        },
        getText: function () {
          return this.getParts().map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
        },
      });
    }
    return baseHandle;
  }

  function renderPlacementSummary(item, ctx) {
    var el = ctx.el;
    var rows = (ctx.sessionCache && Array.isArray(ctx.sessionCache.hsPlacementScores)) ? ctx.sessionCache.hsPlacementScores : [];
    var trackInfo = {
      bridge: { label: 'Foundational Bridge', range: 'Track 1 · Foundational Bridge (Weeks 1–6)', tip: 'Start with syllable division, core sentence foundations, and high-interest accessible passages.' },
      builder: { label: 'Intermediate Builder', range: 'Track 2 · Intermediate Builder (Weeks 1–6)', tip: 'Start with academic affixes & spelling shifts, clause combining & commas, and mixed-level texts.' },
      advanced: { label: 'Advanced Reader', range: 'Track 3 · Advanced Reader (Weeks 1–6)', tip: 'Start with Greek/Latin roots & assimilated prefixes, advanced syntax (modifiers/parallelism), and grade-level multi-genre texts.' },
    };
    var strandSpecs = [
      { id: 'word_study', name: 'Strand 1 · Word Study & Morphology' },
      { id: 'grammar', name: 'Strand 2 · Grammar & Academic Syntax' },
      { id: 'comprehension', name: 'Strand 3 · Reading Comprehension' },
    ];
    var recommendCat = false;
    var summaryTokens = [];

    var wrap = el('div', { class: 'hp-wrap', 'data-hs-placement-summary': '' });
    wrap.appendChild(el('p', { class: 'hp-prompt', text: 'Your Reading Practice Profile' }));
    wrap.appendChild(el('p', {
      class: 'hp-note',
      text: 'Practice suggestions only. Before changing groups, check a new word, a sentence and a different passage with your teacher.',
    }));

    var grid = el('div', { class: 'hp-card-grid' });
    var plainLines = ['3-Strand Reading Practice-Track Summary (Informal, Not Standardized)', 'Teacher confirmation on a new task is needed before regrouping.'];
    strandSpecs.forEach(function (sp) {
      var mine = rows.filter(function (r) { return r && r.strand === sp.id; });
      var total = mine.length;
      var correct = mine.filter(function (r) { return !!r.correct; }).length;
      var pct = total ? Math.round((100 * correct) / total) : 0;
      var z1 = mine.filter(function (r) { return Number(r.zone) === 1; });
      var z1Pct = z1.length ? Math.round((100 * z1.filter(function (r) { return !!r.correct; }).length) / z1.length) : pct;
      var z3 = mine.filter(function (r) { return Number(r.zone) === 3; });
      var z3Pct = z3.length ? Math.round((100 * z3.filter(function (r) { return !!r.correct; }).length) / z3.length) : pct;
      var tr = (pct < 60 || z1Pct < 60) ? 'bridge' : ((pct >= 80 && z3Pct >= 50) ? 'advanced' : 'builder');
      if (sp.id === 'word_study' && z1.length > 0 && z1Pct < 60) recommendCat = true;
      if (total !== 8) {
        var note = sp.name + ' · ' + total + ' of 8 recorded. Finish a full check before choosing a track.';
        plainLines.push(note);
        var pending = el('div', { class: 'hp-strand-card' }, [
          el('p', { role: 'status', text: note }),
          el('div', { class: 'hp-bar', role: 'progressbar', 'aria-label': sp.name + ' questions answered',
            'aria-valuemin': '0', 'aria-valuemax': '8', 'aria-valuenow': String(Math.min(8, total)) },
            [el('div', { class: 'hp-fill' })])
        ]);
        pending.querySelector('.hp-fill').style.width = String(Math.min(100, total * 12.5)) + '%';
        grid.appendChild(pending);
        return;
      }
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
        el('p', { class: 'hp-strand-meta', text: 'Items right: ' + correct + ' of ' + total + ' (' + pct + '%) \u00b7 Try with your teacher · ' + info.range }),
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
      el('span', { text: '1. Click Finish below, then download your results CSV or JSON file.  2. Open My Reading Progress (packets-my-progress.html) and drop your results file to unlock your 3-Tile Launchpad & 12-Week Journey Map.  3. Check the suggestions with your teacher on new material before choosing a weekly bundle.' }),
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

    var baseHandle = {
      stop: function (lock) { if (lock !== false) { locked = true; doneBtn.disabled = true; } },
      reveal: function () { locked = true; doneBtn.disabled = true; },
    };
    if (ctx && typeof ctx.readAloud === 'function') {
      var cleanSum = function (raw) {
        return String(raw == null ? '' : raw)
          .replace(/\s*\u00b7\s*/g, ', ')
          .replace(/\s+/g, ' ')
          .trim();
      };
      return ctx.readAloud({
        handle: baseHandle,
        rowClass: 'hp-read-row',
        wrapSelector: '.hp-wrap',
        anchorSelectors: ['.hp-note', '.hp-prompt'],
        getParts: function () {
          var parts = [];
          plainLines.forEach(function (line) {
            var t = cleanSum(line);
            if (t && parts.indexOf(t) < 0) parts.push(t);
          });
          if (chosenGoal) parts.push(cleanSum('Personal Monthly Focus Goal: ' + chosenGoal));
          return parts;
        },
        getText: function () {
          return this.getParts().map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
        },
      });
    }
    return baseHandle;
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
    var form = /^(?:form )?b$/i.test(String(opts.placementForm || opts.form || '')) ? 'B' : 'A';
    var items = placementItems(form, opts.seed || opts.codeName || opts.learner).map(function (it, idx) {
      return Object.assign({}, it, {
        choices: Array.isArray(it.choices) ? it.choices.slice() : [],
        word: it.strand + '_z' + it.zone,
        maxAttempts: 1,
        introNotice: idx === 0
          ? 'Informal reading check · Form ' + form + ' (about 8–10 minutes). Choose once for each question. Your teacher will help you choose practice after a second example.'
          : undefined,
      });
    });
    var title = (str(opts.title, 65) || 'Reading Practice-Track Finder (3 Strands)') + ' · Form ' + form;
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: 'hs-reading-placement-v2-' + form,
      revision: VERSION,
      form: form,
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
        form: form,
        measure: 'hs_reading_placement',
      },
    };
    if (!lesson.learner) delete lesson.learner;
    if (opts.deviceVoice === true || opts.readAloud === true) lesson.deviceVoice = true;
    return lesson;
  }

  function buildHtml(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = getLoader(opts);
    if (!loader || typeof loader.buildHtml !== 'function') {
      throw new Error('AlloWordSoundsTakeHome.buildHtml is required.');
    }
    var lesson = opts.lesson || buildLesson(opts);
    var wantVoice = opts.deviceVoice === true || opts.readAloud === true || lesson.deviceVoice === true || lesson.readAloud === true;
    var buildOpts = {
      extraAdapters: ADAPTERS,
      extraCss: EXTRA_CSS,
      homeLanguages: opts.homeLanguages,
      stationBilingual: opts.stationBilingual,
      stationMode: !!opts.stationMode,
      qrPublicKey: opts.qrPublicKey || '',
      builderMeta: Object.assign({}, lesson.meta),
      credits: ['AlloFlow Packets 3-Strand High School Reading Practice-Track Finder (Informal, Zero AI at runtime)'],
    };
    if (wantVoice) {
      lesson = Object.assign({}, lesson, { deviceVoice: true });
      buildOpts.readAloud = true;
    }
    var html = loader.buildHtml(lesson, buildOpts);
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
