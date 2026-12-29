// Multi-Activity Unit Playlists ("Arc Builder") for offline student packets.
// Plain UMD script for browser pages (window.AlloPacketPlaylist) and Node (module.exports).
// Combines 2 to 5 distinct stages from Wave 2-4 builders into ONE verifiable offline .html student file,
// merging ONLY the extraAdapters and extraCss needed by the selected stages plus a visual Stage Roadmap banner
// and optional deterministic Mastery Branching (adaptiveScaffold + stretchItems).
// Deterministic local builder: no network calls, no markup strings.
(function (root) {
  'use strict';

  var VERSION = 1;
  var MIN_STAGES = 2;
  var MAX_STAGES = 5;

  var ROADMAP_CSS = [
    '.pl-wrap{display:grid;gap:14px}',
    '.pl-head{margin:0;font-size:1.18rem;font-weight:700;line-height:1.35}',
    '.pl-sub{margin:0;color:var(--muted);font-size:.95rem;line-height:1.45}',
    '.pl-badge-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.pl-badge{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font-size:.86rem;font-weight:700}',
    '.pl-roadmap{list-style:none;margin:0;padding:0;display:grid;gap:10px}',
    '.pl-stage{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:12px 14px;border:2px solid var(--line);border-radius:14px;background:var(--card)}',
    '@media (max-width:520px){.pl-stage{grid-template-columns:auto 1fr}.pl-count{grid-column:2}}',
    '.pl-num{min-width:34px;height:34px;border-radius:999px;background:var(--accent);color:var(--accent-ink);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.95rem}',
    '.pl-stage-body{display:grid;gap:2px}',
    '.pl-stage-domain{margin:0;font-size:.78rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}',
    '.pl-stage-title{margin:0;font-size:1.05rem;font-weight:700;line-height:1.3}',
    '.pl-count{margin:0;font-size:.88rem;font-weight:700;color:var(--muted);white-space:nowrap}',
    '.pl-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.pl-actions button{min-height:46px}',
    '@media (forced-colors:active){.pl-stage,.pl-badge{forced-color-adjust:none;border:2px solid CanvasText;background:Canvas;color:CanvasText}.pl-num{forced-color-adjust:none;background:Highlight;color:HighlightText}}',
    '@media print{.pl-actions{display:none!important}.pl-stage{break-inside:avoid}}',
  ].join('\n');

  function str(v, max) {
    var s = v == null ? '' : String(v);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 280);
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v), function (k, val) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : val;
    });
  }

  function fnv1a(text) {
    var h = 2166136261;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function slug(text, max) {
    var raw = str(text, 80);
    var s = '';
    try {
      s = raw.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
    } catch (_) {
      s = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    if (!s && raw) s = 'unit-playlist-' + fnv1a(raw);
    return (s || 'unit-playlist').slice(0, max || 44).replace(/-+$/, '') || 'unit-playlist';
  }

  function codeName(raw) {
    return str(raw, 40);
  }

  function fileName(title, learner) {
    var base = slug(title, 44);
    var who = learner ? '__' + slug(learner, 24) : '';
    return base + who + '.html';
  }

  function withSpeechManifest(html) {
    if (typeof html !== 'string' || html.indexOf('speechSynthesis') < 0) return html;
    var tag = '<script type="application/json" id="packet-manifest">';
    var start = html.indexOf(tag);
    if (start < 0) return html;
    var bodyStart = start + tag.length;
    var end = html.indexOf('</script>', bodyStart);
    if (end < 0) return html;
    try {
      var obj = JSON.parse(html.slice(bodyStart, end), function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return html;
      if (!obj.speech) {
        obj.speech = {
          engine: 'speechSynthesis',
          localOnly: true,
          when: 'only when the learner presses Read aloud',
        };
      }
      var json = JSON.stringify(obj)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      return html.slice(0, bodyStart) + json + html.slice(end);
    } catch (_) {
      return html;
    }
  }

  function withCodeName(html, learner) {
    var clean = codeName(learner);
    var tag = '<script type="application/json" id="packet-manifest">';
    var start = typeof html === 'string' ? html.indexOf(tag) : -1;
    if (start < 0) return html;
    var bodyStart = start + tag.length;
    var end = html.indexOf('</script>', bodyStart);
    if (end < 0) return html;
    try {
      var obj = JSON.parse(html.slice(bodyStart, end), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
      if (!obj || typeof obj !== 'object') return html;
      if (clean) obj.learner = clean;
      else if (Object.prototype.hasOwnProperty.call(obj, 'learner')) delete obj.learner;
      else return html;
      var json = JSON.stringify(obj)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      return html.slice(0, bodyStart) + json + html.slice(end);
    } catch (_) {
      return html;
    }
  }

  // Self-contained Stage Roadmap Banner adapter (block 0 of every playlist packet).
  function renderPlaylistRoadmap(item, ctx) {
    var stages = Array.isArray(item.stages) ? item.stages : [];
    var locked = false;
    var wrap = ctx.el('div', { class: 'pl-wrap', 'data-pl-roadmap': '' });
    wrap.appendChild(ctx.el('p', {
      class: 'pl-head',
      text: item.prompt || ('Your ' + stages.length + '-stage unit roadmap is ready. Work through each stage in order.'),
    }));

    var badges = [
      ctx.el('span', { class: 'pl-badge', text: stages.length + ' stages in this unit' }),
    ];
    if (item.adaptiveScaffold) {
      badges.push(ctx.el('span', { class: 'pl-badge', 'data-pl-adaptive-badge': '', text: 'Adaptive hints & stretch checks on' }));
    }
    wrap.appendChild(ctx.el('div', { class: 'pl-badge-row' }, badges));

    var list = ctx.el('ol', { class: 'pl-roadmap', 'aria-label': 'Unit stages in order' });
    stages.forEach(function (st, idx) {
      var n = idx + 1;
      var countLabel = st.itemCount === 1 ? '1 activity' : (st.itemCount + ' items');
      list.appendChild(ctx.el('li', { class: 'pl-stage', 'data-pl-stage': String(n) }, [
        ctx.el('span', { class: 'pl-num', 'aria-hidden': 'true', text: String(n) }),
        ctx.el('div', { class: 'pl-stage-body' }, [
          ctx.el('p', { class: 'pl-stage-domain', text: 'Stage ' + n + (st.domain ? ' \u00b7 ' + st.domain : '') }),
          ctx.el('p', { class: 'pl-stage-title', text: st.label || ('Stage ' + n) }),
        ]),
        ctx.el('p', { class: 'pl-count', text: countLabel }),
      ]));
    });
    wrap.appendChild(list);

    var startBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-pl-begin': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        ctx.support('playlistRoadmap');
        ctx.practice('roadmap', 'Starting Stage 1: ' + (stages[0] ? stages[0].label : 'First stage') + '.', { advance: true });
      } },
      text: 'Start Stage 1',
    });
    wrap.appendChild(ctx.el('div', { class: 'pl-actions' }, [startBtn]));
    ctx.root.appendChild(wrap);

    var lockUi = function () { locked = true; startBtn.disabled = true; };
    return {
      stop: function (lock) { if (lock !== false) lockUi(); },
      reveal: lockUi,
    };
  }

  var ROADMAP_ADAPTER = {
    id: 'playlist_roadmap',
    title: 'Unit Roadmap',
    labels: { playlist_roadmap_title: 'Unit Roadmap' },
    render: renderPlaylistRoadmap,
  };

  // Self-contained Offline Exit Ticket Quiz adapter (so quizzes from packets-quiz-export.html / packets-drive.html
  // compile and run seamlessly inside multi-stage Unit Playlists with unified Results CSV export).
  var EXIT_TICKET_CSS = [
    '.et-wrap{display:grid;gap:12px}',
    '.et-prompt{margin:0;font-size:1.12rem;font-weight:700;line-height:1.45}',
    '.et-choices{display:grid;gap:8px}',
    '.et-opt{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:10px 14px;border:2px solid var(--line,#cbd5e1);border-radius:10px;background:var(--card,#fff);color:var(--ink,#111);font:inherit;text-align:left;cursor:pointer}',
    '.et-opt:focus-visible,.et-input:focus-visible{outline:3px solid var(--accent,#124e45);outline-offset:2px}',
    '.et-opt.is-right{border-color:#065f46;background:#ecfdf5;font-weight:700}',
    '.et-opt.is-tried{opacity:.65;border-style:dashed}',
    '.et-opt.is-missed{border-color:#991b1b;background:#fef2f2}',
    '.et-input{width:100%;padding:10px 12px;border:2px solid var(--line,#94a3b8);border-radius:10px;font:inherit;background:var(--card,#fff);color:var(--ink,#111);box-sizing:border-box}',
    '.et-note{margin:0;font-size:.9rem;color:var(--muted,#475569)}',
    '@media (forced-colors:active){.et-opt,.et-input{border:2px solid CanvasText}}',
  ].join('');

  function renderExitTicketItem(item, ctx) {
    var locked = false;
    var letters = 'ABCDEFGHIJKL';
    var choices = (item && item.type === 'mc' && Array.isArray(item.choices) && item.choices.length) ? item.choices : [];
    var expected = String((item && (item.answer != null ? item.answer : item.target)) || '').trim();
    var wrap = ctx.el('div', { class: 'et-wrap', 'data-et-item': '' });
    wrap.appendChild(ctx.el('p', {
      class: 'et-prompt',
      text: String((item && (item.prompt || item.word)) || 'Answer the question below.'),
    }));

    var buttons = [];
    var textarea = null;
    var saveBtn = null;
    var tried = Object.create(null);

    if (choices.length) {
      var list = ctx.el('div', { class: 'et-choices', role: 'group', 'aria-label': 'Answer choices' });
      choices.forEach(function (ch, idx) {
        var labelText = (letters.charAt(idx) || String(idx + 1)) + '. ' + String(ch);
        var btn = ctx.el('button', {
          type: 'button',
          class: 'et-opt',
          'data-et-choice': String(ch),
          text: labelText,
          on: {
            click: function () {
              if (locked || ctx.isDone() || tried[idx]) return;
              if (!expected) {
                locked = true;
                buttons.forEach(function (b, bi) {
                  b.disabled = true;
                  if (bi === idx) { b.className = 'et-opt is-right'; b.setAttribute('aria-pressed', 'true'); }
                });
                ctx.practice(String(ch), 'Choice recorded for teacher review.', { advance: true });
                return;
              }
              var isRight = String(ch).trim().toLowerCase() === expected.toLowerCase();
              var outcome = ctx.answer(String(ch), isRight, {
                correctText: 'Correct!',
                retryText: 'Not quite — check the question and try another choice.',
                missedText: 'The best answer here is "' + expected + '".',
              });
              if (outcome === 'correct' || outcome === 'recorded') {
                locked = true;
                buttons.forEach(function (b, bi) {
                  b.disabled = true;
                  if (bi === idx) { b.className = 'et-opt is-right'; b.setAttribute('aria-pressed', 'true'); }
                });
              } else if (outcome === 'retry') {
                tried[idx] = true;
                btn.className = 'et-opt is-tried';
                btn.setAttribute('aria-disabled', 'true');
              } else if (outcome === 'missed') {
                locked = true;
                buttons.forEach(function (b, bi) {
                  b.disabled = true;
                  var val = String(choices[bi] || '').trim().toLowerCase();
                  if (val === expected.toLowerCase()) b.className = 'et-opt is-right';
                  else if (bi === idx) b.className = 'et-opt is-missed';
                });
              }
            },
          },
        });
        buttons.push(btn);
        list.appendChild(btn);
      });
      wrap.appendChild(list);
    } else {
      textarea = ctx.el('textarea', {
        class: 'et-input',
        rows: '3',
        maxlength: '400',
        placeholder: 'Type your response here…',
        'aria-label': 'Your response',
      });
      var noteEl = ctx.el('p', { class: 'et-note', role: 'status', text: 'Short response (recorded for teacher review).' });
      saveBtn = ctx.el('button', {
        type: 'button',
        class: 'primary',
        'data-et-submit': '',
        text: 'Save response',
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            var val = String(textarea.value || '').trim();
            if (!val) {
              noteEl.textContent = 'Type a short response above before continuing.';
              textarea.focus();
              return;
            }
            locked = true;
            textarea.disabled = true;
            saveBtn.disabled = true;
            ctx.practice(val, 'Response recorded for teacher review.', { advance: true });
          },
        },
      });
      wrap.appendChild(textarea);
      wrap.appendChild(noteEl);
      wrap.appendChild(ctx.el('div', { class: 'pl-actions' }, [saveBtn]));
    }

    ctx.root.appendChild(wrap);
    var lockUi = function () {
      locked = true;
      buttons.forEach(function (b) { b.disabled = true; });
      if (textarea) textarea.disabled = true;
      if (saveBtn) saveBtn.disabled = true;
    };
    var revealUi = function () {
      lockUi();
      if (expected && buttons.length) {
        buttons.forEach(function (b, bi) {
          if (String(choices[bi] || '').trim().toLowerCase() === expected.toLowerCase()) b.className = 'et-opt is-right';
        });
      }
    };
    return {
      stop: function (lock) { if (lock !== false) lockUi(); },
      reveal: revealUi,
    };
  }

  var EXIT_TICKET_ADAPTER = {
    id: 'exit_ticket',
    title: 'Quick Check',
    labels: { exit_ticket_title: 'Quick Check' },
    render: renderExitTicketItem,
  };

  // Curated catalog of pickable stages across Wave 2-4 builders.
  var STAGE_CATALOG = [
    { id: 'st_states_matter_sort', source: 'choice', activity: 'concept_sort', starterId: 'sci_states_matter_sort', domain: 'Science', gradeBand: 'Grades 3-5', label: 'States of Matter Concept Sort', summary: 'Sort real-world examples into Solid, Liquid, and Gas.', defaultMaxItems: 0 },
    { id: 'st_water_cycle_seq', source: 'choice', activity: 'sequence_order', starterId: 'sci_water_cycle_seq', domain: 'Science', gradeBand: 'Grades 3-5', label: 'Water Cycle Sequencing', summary: 'Order the four stages of the water cycle from evaporation to collection.', defaultMaxItems: 0 },
    { id: 'st_bill_to_law_seq', source: 'choice', activity: 'sequence_order', starterId: 'ss_bill_to_law_seq', domain: 'Social Studies', gradeBand: 'Grades 6-8', label: 'How a Bill Becomes a Law Timeline', summary: 'Sequence civic steps from proposal through committee, vote, and signature.', defaultMaxItems: 0 },
    { id: 'st_claim_evidence_write', source: 'choice', activity: 'tiered_writing', starterId: 'ela_claim_evidence_write', domain: 'Writing', gradeBand: 'Grades 6-8', label: 'Claim, Evidence & Reasoning Writing', summary: 'Tiered sentence frames and word bank for an evidence-based paragraph.', defaultMaxItems: 0 },
    { id: 'st_ecosystems_choice', source: 'choice', activity: 'choice_board', starterId: 'sci_ecosystems_choice', domain: 'Science', gradeBand: 'Grades 3-5', label: 'Ecosystems UDL Choice Board', summary: 'Student selects one of three equivalent ways to show ecosystem understanding.', defaultMaxItems: 0 },
    { id: 'st_story_elements_choice', source: 'choice', activity: 'choice_board', starterId: 'ela_story_elements_choice', domain: 'Literacy', gradeBand: 'Grades 3-5', label: 'Story Elements UDL Choice Board', summary: 'Show character, setting, and problem via sort, timeline, or frame response.', defaultMaxItems: 0 },
    { id: 'st_civic_branches_choice', source: 'choice', activity: 'choice_board', starterId: 'ss_civic_branches_choice', domain: 'Social Studies', gradeBand: 'Grades 6-8', label: 'Branches of Government UDL Choice Board', summary: 'Choose sort, cloze, or writing frame to explain legislative, executive, and judicial powers.', defaultMaxItems: 0 },
    { id: 'st_maze_pond_g23', source: 'maze', activity: 'maze_reading', starterId: 'g2_3_pond_helpers', domain: 'Reading Fluency', gradeBand: 'Grades 2-3', label: 'Maze Reading: Busy Pond (6 blanks)', summary: 'Focused 6-blank contextual reading practice from The Busy Pond.', defaultMaxItems: 6 },
    { id: 'st_maze_monarch_g45', source: 'maze', activity: 'maze_reading', starterId: 'g4_5_monarch_journey', domain: 'Reading Fluency', gradeBand: 'Grades 4-5', label: 'Maze Reading: Monarch Journey (6 blanks)', summary: 'Focused 6-blank contextual reading practice on monarch migration.', defaultMaxItems: 6 },
    { id: 'st_maze_tides_g68', source: 'maze', activity: 'maze_reading', starterId: 'g6_8_tidal_clocks', domain: 'Reading Fluency', gradeBand: 'Grades 6-8', label: 'Maze Reading: Tidal Clocks (6 blanks)', summary: 'Focused 6-blank informational reading practice on ocean tides.', defaultMaxItems: 6 },
    { id: 'st_manip_base10_g2', source: 'manipulatives', activity: 'manip_base_ten', starterId: 'b10_place_value_g2', domain: 'Math Manipulatives', gradeBand: 'Grades 2-3', label: 'Place Value Base-10 Blocks', summary: 'Build numbers using interactive hundreds flats, tens rods, and ones cubes.', defaultMaxItems: 0 },
    { id: 'st_manip_frac_equiv_g4', source: 'manipulatives', activity: 'manip_fraction_bars', starterId: 'frac_equiv_g4', domain: 'Math Manipulatives', gradeBand: 'Grades 4-5', label: 'Equivalent Fractions Bars', summary: 'Shade interactive fraction bars to build and compare equivalent fractions.', defaultMaxItems: 0 },
    { id: 'st_manip_numline_g6', source: 'manipulatives', activity: 'manip_number_line', starterId: 'nl_integers_fracs_g6', domain: 'Math Manipulatives', gradeBand: 'Grades 5-6', label: 'Number Line Jumps & Integers', summary: 'Plot values and step across positive and negative numbers on a number line.', defaultMaxItems: 0 },
    { id: 'st_manip_balance_g6', source: 'manipulatives', activity: 'manip_balance_scale', starterId: 'bal_one_step_g6', domain: 'Math Manipulatives', gradeBand: 'Grades 6-7', label: 'One-Step Equations Balance Scale', summary: 'Keep both pans balanced to isolate x visually.', defaultMaxItems: 0 },
    { id: 'st_manip_clock_g2', source: 'manipulatives', activity: 'manip_clock', starterId: 'clk_tell_time_g2', domain: 'Math Manipulatives', gradeBand: 'Grades 2-4', label: 'Clock & Elapsed Time', summary: 'Set analog clock hands and find elapsed time step by step.', defaultMaxItems: 0 },
    { id: 'st_manip_area_model_g4', source: 'manipulatives', activity: 'manip_area_model', starterId: 'am_arrays_partial_g4', domain: 'Math Manipulatives', gradeBand: 'Grades 3-5', label: 'Area Model & Partial Products', summary: 'Partition rectangles to build partial products and connect multiplication to area.', defaultMaxItems: 0 },
    { id: 'st_stem_circuit_series', source: 'stemLab', activity: 'stem_circuit', starterId: 'circuit_series_basics', domain: 'STEM Lab', gradeBand: 'Grades 4-6', label: 'Series Circuit Exploration', summary: 'Wire a battery, switch, and bulbs in an interactive circuit simulator.', defaultMaxItems: 0 },
    { id: 'st_stem_circuit_parallel', source: 'stemLab', activity: 'stem_circuit', starterId: 'circuit_parallel_lab', domain: 'STEM Lab', gradeBand: 'Grades 9-12', label: 'Parallel Circuits & Ohm Law', summary: 'Compare branch currents, switches, and resistance in a parallel circuit.', defaultMaxItems: 0 },
    { id: 'st_stem_data_plants', source: 'stemLab', activity: 'stem_data_explorer', starterId: 'data_plant_growth', domain: 'STEM Lab', gradeBand: 'Grades 3-5', label: 'Plant Growth Data Explorer', summary: 'Inspect real experiment data in an interactive bar chart and table.', defaultMaxItems: 0 },
    { id: 'st_stem_data_ramps', source: 'stemLab', activity: 'stem_data_explorer', starterId: 'data_ramp_speed', domain: 'STEM Lab', gradeBand: 'Grades 6-8', label: 'Ramp Speed Data Explorer', summary: 'Compare median and range across ramp-height trials in an interactive chart.', defaultMaxItems: 0 },
    { id: 'st_stem_geom_area', source: 'stemLab', activity: 'stem_geometry_grid', starterId: 'geom_area_perimeter', domain: 'STEM Lab', gradeBand: 'Grades 4-6', label: 'Area & Perimeter Tile Grid', summary: 'Build rectangles with target area and perimeter on a live unit grid.', defaultMaxItems: 0 },
    { id: 'st_stem_geom_angles', source: 'stemLab', activity: 'stem_geometry_grid', starterId: 'geom_angles_triangles', domain: 'STEM Lab', gradeBand: 'Grades 6-8', label: 'Angles & Triangles Geometry', summary: 'Classify acute, right, obtuse, and straight angles and solve triangle sums.', defaultMaxItems: 0 },
    { id: 'st_stem_forces_lever', source: 'stemLab', activity: 'stem_forces_lever', starterId: 'forces_simple_machines', domain: 'STEM Lab', gradeBand: 'Grades 4-8', label: 'Forces, Levers & Simple Machines', summary: 'Balance weights and fulcrums to explore torque and mechanical advantage.', defaultMaxItems: 0 },
    { id: 'st_stem_forces_torque', source: 'stemLab', activity: 'stem_forces_lever', starterId: 'forces_torque_ramps', domain: 'STEM Lab', gradeBand: 'Grades 6-12', label: 'Torque & Inclined Ramps', summary: 'Investigate lever torque equilibrium and inclined-plane mechanical advantage.', defaultMaxItems: 0 },
    { id: 'st_life_money', source: 'lifeSkills', activity: 'life_money', starterId: 'ls_money_change', domain: 'Life Skills', gradeBand: 'Grades 6-12', label: 'Making Change & Budgeting', summary: 'Count US bills and coins for exact pay, change, and a $12 grocery budget.', defaultMaxItems: 0 },
    { id: 'st_life_transit', source: 'lifeSkills', activity: 'life_transit', starterId: 'ls_transit_routes', domain: 'Life Skills', gradeBand: 'Grades 6-12', label: 'Transit & Schedule Reading', summary: 'Read departure tables, transfer platforms, and travel times.', defaultMaxItems: 0 },
    { id: 'st_life_kitchen', source: 'lifeSkills', activity: 'life_kitchen', starterId: 'ls_kitchen_safety', domain: 'Life Skills', gradeBand: 'Grades 6-12', label: 'Kitchen & Home Safety', summary: 'Practice safe stove, food handling, and home emergency routines.', defaultMaxItems: 0 },
    { id: 'st_life_laundry', source: 'lifeSkills', activity: 'life_laundry', starterId: 'ls_laundry_care', domain: 'Life Skills', gradeBand: 'Grades 6-12', label: 'Laundry Sorting & Care Tags', summary: 'Sort garments by color and care labels for safe washing and drying.', defaultMaxItems: 0 },
    { id: 'st_life_signs', source: 'lifeSkills', activity: 'life_signs', starterId: 'ls_community_signs', domain: 'Life Skills', gradeBand: 'Grades 4-12', label: 'Community & Safety Signs', summary: 'Identify exit, caution, and accessible route signs in community settings.', defaultMaxItems: 0 },
    { id: 'st_life_calendar', source: 'lifeSkills', activity: 'life_calendar', starterId: 'ls_calendar_planning', domain: 'Life Skills', gradeBand: 'Grades 6-12', label: 'Calendar & Schedule Planning', summary: 'Check appointments, spot open slots, and plan leave-by times on a weekly calendar.', defaultMaxItems: 0 },
    { id: 'st_sel_first_then', source: 'sel', activity: 'sel_first_then', starterId: 'sel_first_then_routine', domain: 'Focus & UDL', gradeBand: 'Grades K-12', label: 'First-Then & Task Checklist', summary: 'Plan the work steps before diving into the unit.', defaultMaxItems: 0 },
    { id: 'st_sel_calm', source: 'sel', activity: 'sel_calm_toolkit', starterId: 'sel_calm_reset_cards', domain: 'Focus & UDL', gradeBand: 'Grades K-12', label: 'Private Calm Reset Cards', summary: 'Optional private breathing, grounding, and stretch cards between tasks.', defaultMaxItems: 0 },
    { id: 'st_sel_udl_reflect', source: 'sel', activity: 'sel_udl_reflect', starterId: 'sel_udl_goal_check', domain: 'Focus & UDL', gradeBand: 'Grades 3-12', label: 'Private UDL Reflection & Goal Check', summary: 'Wrap up by choosing which learning supports helped most (notes private by default).', defaultMaxItems: 0 },
    { id: 'st_sel_task_chunks', source: 'sel', activity: 'sel_task_chunks', starterId: 'sel_task_chunks_routine', domain: 'Focus & UDL', gradeBand: 'Grades 3-12', label: 'Task Chunks & Step Breakdown', summary: 'Break a bigger assignment into calm, manageable steps with self-paced check-ins.', defaultMaxItems: 0 },
    { id: 'st_morph_bridge_vccv', source: 'morphology', activity: 'morph_meaning', starterId: 'morph_z1_vccv', domain: 'Word Study', gradeBand: 'Grades 6-12', label: 'Word Study · Closed Syllables (VCCV)', summary: 'Divide multisyllabic words and deduce meanings in high school context sentences.', defaultMaxItems: 4 },
    { id: 'st_morph_builder_affix', source: 'morphology', activity: 'morph_meaning', starterId: 'morph_z2_prefixes', domain: 'Word Study', gradeBand: 'Grades 6-12', label: 'Word Study · Academic Prefixes & Roots', summary: 'Peel academic prefixes (contra-, inter-, sub-, trans-) and unlock word meaning.', defaultMaxItems: 4 },
    { id: 'st_morph_adv_roots', source: 'morphology', activity: 'morph_meaning', starterId: 'morph_z3_assimilated', domain: 'Word Study', gradeBand: 'Grades 9-12', label: 'Word Study · Prefixes & Latin Roots', summary: 'Decode high school words with chameleon prefixes (ir-, il-, im-, col-, ac-) and Latin roots.', defaultMaxItems: 4 },
    { id: 'st_gram_bridge_complete', source: 'grammar', activity: 'gram_choice', starterId: 'gram_z1_complete', domain: 'Grammar & Syntax', gradeBand: 'Grades 6-12', label: 'Grammar · Complete Sentences & Run-Ons', summary: 'Spot and fix incomplete sentences and run-ons with Grammar Rule Cards.', defaultMaxItems: 4 },
    { id: 'st_gram_builder_subord', source: 'grammar', activity: 'gram_clause_build', starterId: 'gram_z2_subord', domain: 'Grammar & Syntax', gradeBand: 'Grades 6-12', label: 'Grammar · Subordinating Clauses', summary: 'Build nuanced complex sentences using although, whereas, unless, and since.', defaultMaxItems: 4 },
    { id: 'st_gram_adv_parallel', source: 'grammar', activity: 'gram_choice', starterId: 'gram_z3_parallel', domain: 'Grammar & Syntax', gradeBand: 'Grades 9-12', label: 'Grammar · Parallel Structure & Syntax', summary: 'Balance lists, correlative pairs, and academic comparisons cleanly.', defaultMaxItems: 4 },
    { id: 'st_comp_hilo_first_shift', source: 'comprehension', activity: 'comp_passage_item', starterId: 'comp_hilo_first_shift', domain: 'Comprehension', gradeBand: 'Grades 6-12', label: 'Guided Reading · First Shift (Hi-Lo)', summary: 'Split-pane informational reading with click-a-sentence evidence and Look Back hints.', defaultMaxItems: 5 },
    { id: 'st_comp_hs_urban_canopy', source: 'comprehension', activity: 'comp_passage_item', starterId: 'comp_hs_urban_canopy', domain: 'Comprehension', gradeBand: 'Grades 9-12', label: 'Guided Reading · Urban Tree Canopies', summary: 'Grade-level science reading with evidence selection, inference, and Look Back hints.', defaultMaxItems: 5 },
    { id: 'st_comp_arg_solar', source: 'comprehension', activity: 'comp_passage_item', starterId: 'comp_arg_hs_community_solar', domain: 'Comprehension', gradeBand: 'Grades 9-12', label: 'Guided Reading · Paired Solar Arguments', summary: 'Evaluate opposing claims, click text evidence, and synthesize two viewpoints.', defaultMaxItems: 5 },
    { id: 'st_math_visual_routine_g35', source: 'mathPlacement', activity: 'math_visual_routine', starterId: 'elem_visual_routines_g35', domain: 'Visual Math Lessons', gradeBand: 'Grades 3-5', label: 'Visual Math Lesson Routine', summary: 'Notice-and-wonder visual models for place value, fractions, area, and bar comparisons.', defaultMaxItems: 0 },
    { id: 'st_math_elem_multidigit_g35', source: 'mathPlacement', activity: 'math_visual_practice', starterId: 'elem_multidigit_fractions_g35', domain: 'Math Practice', gradeBand: 'Grades 3-5', label: 'Multi-Digit & Fraction Strategy Practice', summary: 'Partial products, area-model multiplication, division remainders, and equivalent fractions.', defaultMaxItems: 0 },
    { id: 'st_math_placement_g612', source: 'mathPlacement', activity: 'math_placement_item', starterId: 'hs_math_placement', domain: 'Math Placement', gradeBand: 'Grades 6-12', label: '3-Strand Math Practice-Track Check (24 items)', summary: 'Informal 3-strand diagnostic check across Rational Numbers, Algebra, and Linear/Geometry/Data.', defaultMaxItems: 0 },
    { id: 'st_math_ms_integers', source: 'mathPlacement', activity: 'math_visual_practice', starterId: 'ms_integers_order_ops', domain: 'Secondary Math', gradeBand: 'Grades 6-8', label: 'Signed Integers & Order of Operations', summary: 'Add, subtract, multiply, and divide signed integers and apply order of operations.', defaultMaxItems: 0 },
    { id: 'st_math_ms_rational_pct', source: 'mathPlacement', activity: 'math_visual_practice', starterId: 'ms_rational_percents', domain: 'Secondary Math', gradeBand: 'Grades 6-8', label: 'Rational Operations & Benchmark Percents', summary: 'Compute with signed fractions, decimals, and percent discounts or markups.', defaultMaxItems: 0 },
    { id: 'st_math_ms_ratios', source: 'mathPlacement', activity: 'math_visual_practice', starterId: 'ms_ratios_proportions', domain: 'Secondary Math', gradeBand: 'Grades 6-8', label: 'Ratios, Unit Rates & Proportions', summary: 'Compare unit rates, scale recipes and maps, and solve proportional problems.', defaultMaxItems: 0 },
    { id: 'st_math_ms_equations', source: 'mathPlacement', activity: 'math_visual_practice', starterId: 'ms_linear_equations', domain: 'Secondary Math', gradeBand: 'Grades 6-12', label: 'Linear Equations, Distribution & Inequalities', summary: 'Solve 1-step, 2-step, distributive, variables-on-both-sides equations and inequalities.', defaultMaxItems: 0 },
    { id: 'st_math_ms_geo_slope', source: 'mathPlacement', activity: 'math_visual_practice', starterId: 'ms_geometry_slope_data', domain: 'Secondary Math', gradeBand: 'Grades 6-12', label: 'Linear Slope, Geometry & Data Reasoning', summary: 'Calculate slope, surface area, volume, angle relationships, median, and IQR.', defaultMaxItems: 0 },
    { id: 'st_math_sec_rat_bridge', source: 'mathSecondary', activity: 'math_sec_rational', starterId: 'ms_rat_u1', domain: 'Secondary Math', gradeBand: 'Grades 6-12', label: 'Interactive Signed Integers & Number Line', summary: 'Add and subtract signed integers on a visual number line with 3-stage adaptive rescue.', defaultMaxItems: 0 },
    { id: 'st_math_sec_rat_builder', source: 'mathSecondary', activity: 'math_sec_rational', starterId: 'ms_rat_u6', domain: 'Secondary Math', gradeBand: 'Grades 6-12', label: 'Interactive Order of Operations Step Evaluator', summary: 'Pick the first valid operation step and evaluate multi-step expressions with adaptive rescue.', defaultMaxItems: 0 },
    { id: 'st_math_sec_alg_builder', source: 'mathSecondary', activity: 'math_sec_algebra', starterId: 'ms_alg_u5', domain: 'Secondary Math', gradeBand: 'Grades 6-12', label: 'Interactive 2-Step Equation Solver', summary: 'Solve 1- and 2-step equations line by line with inverse operations on both sides.', defaultMaxItems: 0 },
    { id: 'st_math_sec_alg_stretch', source: 'mathSecondary', activity: 'math_sec_algebra', starterId: 'ms_alg_u7', domain: 'Secondary Math', gradeBand: 'Grades 6-12', label: 'Interactive Inequality Ray Plotter', summary: 'Solve 1- and 2-step inequalities, flip negative signs, and plot open/closed rays.', defaultMaxItems: 0 },
    { id: 'st_math_sec_geo_builder', source: 'mathSecondary', activity: 'math_sec_geometry', starterId: 'ms_geo_u2', domain: 'Secondary Math', gradeBand: 'Grades 6-12', label: 'Interactive Rise/Run Slope Triangle', summary: 'Find slope from coordinate graphs and two points with rise-over-run scaffolding.', defaultMaxItems: 0 },
    { id: 'st_math_sec_geo_stretch', source: 'mathSecondary', activity: 'math_sec_geometry', starterId: 'ms_geo_u8', domain: 'Secondary Math', gradeBand: 'Grades 6-12', label: 'Interactive Dot-Plot & Box-Plot Data Explorer', summary: 'Sort data sets and compute median, mean, and IQR using visual plots.', defaultMaxItems: 0 },
  ];

  // 7 Curated Cross-Curricular Starter Unit Arcs spanning Grades 2-12 and Transition.
  var STARTER_ARCS = [
    {
      id: 'arc_sci_lit_g35',
      gradeBand: 'Grades 3-5',
      subject: 'Science & Literacy',
      name: 'Grades 3-5 Science & Literacy Arc',
      title: 'Science & Literacy Unit Arc',
      summary: 'Sort states of matter, analyze plant growth data in a mini-STEM lab, and close with a private UDL support reflection.',
      adaptiveScaffold: true,
      stageIds: ['st_states_matter_sort', 'st_stem_data_plants', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Matter: { es: 'Materia', ar: '\u0627\u0644\u0645\u0627\u062f\u0629' },
        Solid: { es: 'S\u00f3lido', ar: '\u0635\u0644\u0628' },
        Liquid: { es: 'L\u00edquido', ar: '\u0633\u0627\u0626\u0644' },
        Gas: { es: 'Gas', ar: '\u063a\u0627\u0632' },
        Sprout: { es: 'Brote', ar: '\u0628\u0631\u0639\u0645' },
        Sunlight: { es: 'Luz solar', ar: '\u0636\u0648\u0621 \u0627\u0644\u0634\u0645\u0633' },
      },
    },
    {
      id: 'arc_frac_area_g46',
      gradeBand: 'Grades 4-6',
      subject: 'Math & STEM',
      name: 'Grades 4-6 Fractions & Area Arc',
      title: 'Fractions & Area Unit Arc',
      summary: 'Build equivalent fractions with visual bars, construct area and perimeter rectangles on a tile grid, and reflect on UDL supports.',
      adaptiveScaffold: true,
      stageIds: ['st_manip_frac_equiv_g4', 'st_stem_geom_area', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631' },
        Equivalent: { es: 'Equivalente', ar: '\u0645\u062a\u0643\u0627\u0641\u0626' },
        Numerator: { es: 'Numerador', ar: '\u0627\u0644\u0628\u0633\u0637' },
        Denominator: { es: 'Denominador', ar: '\u0627\u0644\u0645\u0642\u0627\u0645' },
        Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' },
        Perimeter: { es: 'Per\u00edmetro', ar: '\u0627\u0644\u0645\u062d\u064a\u0637' },
      },
    },
    {
      id: 'arc_evidence_civics_g68',
      gradeBand: 'Grades 6-8',
      subject: 'ELA & Social Studies',
      name: 'Grades 6-8 Evidence & Civic Timeline Arc',
      title: 'Evidence & Civic Timeline Arc',
      summary: 'Read a 6-blank Maze passage, sequence how a bill becomes a law, draft a claim with evidence, and check learning supports.',
      adaptiveScaffold: true,
      stageIds: ['st_maze_tides_g68', 'st_bill_to_law_seq', 'st_claim_evidence_write', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Claim: { es: 'Afirmaci\u00f3n', ar: '\u0627\u062f\u0639\u0627\u0621' },
        Evidence: { es: 'Evidencia', ar: '\u062f\u0644\u064a\u0644' },
        Reasoning: { es: 'Razonamiento', ar: '\u062a\u0639\u0644\u064a\u0644' },
        Congress: { es: 'Congreso', ar: '\u0627\u0644\u0643\u0648\u0646\u063a\u0631\u0633' },
        Veto: { es: 'Veto', ar: '\u0646\u0642\u0636' },
        Law: { es: 'Ley', ar: '\u0642\u0627\u0646\u0648\u0646' },
      },
    },
    {
      id: 'arc_transition_focus',
      gradeBand: 'Grades 6-12 / Transition',
      subject: 'Life Skills & Focus',
      name: 'Transition Daily Skills & Focus Arc',
      title: 'Daily Transition & Focus Arc',
      summary: 'Start with a First-Then plan, practice US money and transit schedules, and finish with private calm-down strategy cards.',
      adaptiveScaffold: true,
      stageIds: ['st_sel_first_then', 'st_life_money', 'st_life_transit', 'st_sel_calm'],
      suggestedGlossary: {
        Schedule: { es: 'Horario', ar: '\u062c\u062f\u0648\u0644 \u0632\u0645\u0646\u064a' },
        Budget: { es: 'Presupuesto', ar: '\u0645\u064a\u0632\u0627\u0646\u064a\u0629' },
        Change: { es: 'Cambio', ar: '\u0627\u0644\u0628\u0627\u0642\u064a' },
        Route: { es: 'Ruta', ar: '\u0645\u0633\u0627\u0631' },
        Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
        Strategy: { es: 'Estrategia', ar: '\u0627\u0633\u062a\u0631\u0627\u062a\u064a\u062c\u064a\u0629' },
      },
    },
    {
      id: 'arc_early_elem_g23',
      gradeBand: 'Grades 2-3',
      subject: 'Early Literacy & Math',
      name: 'Grades 2-3 Reading, Place Value & Time Arc',
      title: 'Reading, Place Value & Time Arc',
      summary: 'Read a 6-blank Busy Pond passage, build numbers with Base-10 blocks, practice analog clocks, and wrap up with a calm reset card.',
      adaptiveScaffold: true,
      stageIds: ['st_maze_pond_g23', 'st_manip_base10_g2', 'st_manip_clock_g2', 'st_sel_calm'],
      suggestedGlossary: {
        Pond: { es: 'Estanque', ar: '\u0628\u0631\u0643\u0629' },
        Hundred: { es: 'Centena', ar: '\u0645\u0626\u0629' },
        Ten: { es: 'Decena', ar: '\u0639\u0634\u0631\u0629' },
        One: { es: 'Unidad', ar: '\u0648\u0627\u062d\u062f' },
        Hour: { es: 'Hora', ar: '\u0633\u0627\u0639\u0629' },
        Minute: { es: 'Minuto', ar: '\u062f\u0642\u064a\u0642\u0629' },
      },
    },
    {
      id: 'arc_stem_engineering_g58',
      gradeBand: 'Grades 5-8',
      subject: 'STEM Engineering',
      name: 'Grades 5-8 Circuits, Levers & Angles Arc',
      title: 'Circuits, Levers & Angles Arc',
      summary: 'Wire a series circuit, balance simple-machine levers, classify geometric angles, and close with a private UDL support check.',
      adaptiveScaffold: true,
      stageIds: ['st_stem_circuit_series', 'st_stem_forces_lever', 'st_stem_geom_angles', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Circuit: { es: 'Circuito', ar: '\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629' },
        Switch: { es: 'Interruptor', ar: '\u0645\u0641\u062a\u0627\u062d' },
        Voltage: { es: 'Voltaje', ar: '\u0627\u0644\u062c\u0647\u062f' },
        Lever: { es: 'Palanca', ar: '\u0631\u0627\u0641\u0639\u0629' },
        Force: { es: 'Fuerza', ar: '\u0642\u0648\u0629' },
        Angle: { es: '\u00c1ngulo', ar: '\u0632\u0627\u0648\u064a\u0629' },
      },
    },
    {
      id: 'arc_community_indep_g912',
      gradeBand: 'Grades 9-12 / Transition',
      subject: 'Community & Executive Function',
      name: 'High School & Transition Independence Arc',
      title: 'Community Independence & Focus Arc',
      summary: 'Plan tasks in calm chunks, practice community signs, weekly calendars, and garment care sorting, and reflect on helpful supports.',
      adaptiveScaffold: true,
      stageIds: ['st_sel_task_chunks', 'st_life_signs', 'st_life_calendar', 'st_life_laundry', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Caution: { es: 'Precauci\u00f3n', ar: '\u062d\u0630\u0631' },
        Exit: { es: 'Salida', ar: '\u0645\u062e\u0631\u062c' },
        Appointment: { es: 'Cita', ar: '\u0645\u0648\u0639\u062f' },
        Calendar: { es: 'Calendario', ar: '\u062a\u0642\u0648\u064a\u0645' },
        Temperature: { es: 'Temperatura', ar: '\u062f\u0631\u062c\u0629 \u0627\u0644\u062d\u0631\u0627\u0631\u0629' },
        Priority: { es: 'Prioridad', ar: '\u0623\u0648\u0644\u0648\u064a\u0629' },
      },
    },
    {
      id: 'arc_math_cra_di_g35',
      gradeBand: 'Grades 3-5',
      subject: 'Math Direct Instruction',
      name: 'Grades 3-5 Math DI Arc (CRA -> Visual Grid -> Reflection)',
      title: 'Math Direct Instruction CRA Arc',
      summary: 'Explicit CRA sequence: build place value with Base-10 blocks, bridge to partial-products area models, apply on a unit grid, and close with UDL reflection.',
      adaptiveScaffold: true,
      stageIds: ['st_manip_base10_g2', 'st_manip_area_model_g4', 'st_stem_geom_area', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Place: { es: 'Valor posicional', ar: '\u0627\u0644\u0642\u064a\u0645\u0629 \u0627\u0644\u0645\u0643\u0627\u0646\u064a\u0629' },
        Product: { es: 'Producto', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628' },
        Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' },
        Grid: { es: 'Cuadr\u00edcula', ar: '\u0634\u0628\u0643\u0629' },
      },
    },
    {
      id: 'arc_lit_comp_di_g46',
      gradeBand: 'Grades 4-6',
      subject: 'Literacy Direct Instruction',
      name: 'Grades 4-6 Literacy DI Arc (Context -> Sequence -> Writing)',
      title: 'Literacy Direct Instruction Comprehension Arc',
      summary: 'Explicit reading-to-writing arc: practice context clues in Maze Reading, sequence key events, write an evidence-based explanation with frames, and reflect.',
      adaptiveScaffold: true,
      stageIds: ['st_maze_monarch_g45', 'st_water_cycle_seq', 'st_claim_evidence_write', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Context: { es: 'Contexto', ar: '\u0627\u0644\u0633\u064a\u0627\u0642' },
        Sequence: { es: 'Secuencia', ar: '\u0627\u0644\u062a\u0633\u0644\u0633\u0644' },
        Evidence: { es: 'Evidencia', ar: '\u062f\u0644\u064a\u0644' },
        Explain: { es: 'Explicar', ar: '\u0634\u0631\u062d' },
      },
    },
    {
      id: 'arc_foundations_di_k2',
      gradeBand: 'Grades K-2',
      subject: 'Early Foundations Direct Instruction',
      name: 'Grades K-2 DI Arc (First-Then -> Time -> Context Reading -> Story)',
      title: 'Early Foundations Direct Instruction Arc',
      summary: 'Explicit K-2 routine: preview expectations with First-Then, practice reading clocks, check context meaning in Pond Maze, and apply with Story Elements.',
      adaptiveScaffold: true,
      stageIds: ['st_sel_first_then', 'st_manip_clock_g2', 'st_maze_pond_g23', 'st_story_elements_choice'],
      suggestedGlossary: {
        First: { es: 'Primero', ar: '\u0623\u0648\u0644\u0627\u064b' },
        Hour: { es: 'Hora', ar: '\u0633\u0627\u0639\u0629' },
        Character: { es: 'Personaje', ar: '\u0634\u062e\u0635\u064a\u0629' },
        Setting: { es: 'Escenario', ar: '\u0627\u0644\u0645\u0643\u0627\u0646' },
      },
    },
    {
      id: 'arc_stem_life_di_g58',
      gradeBand: 'Grades 5-8',
      subject: 'STEM & Life Skills Direct Instruction',
      name: 'Grades 5-8 Applied DI Arc (Forces -> Data -> Money -> Calendar)',
      title: 'Applied STEM & Life Skills Direct Instruction Arc',
      summary: 'Explicit applied problem-solving arc: balance lever torque, analyze ramp experiment data, count up change on a cash register, and schedule on a monthly calendar.',
      adaptiveScaffold: true,
      stageIds: ['st_stem_forces_lever', 'st_stem_data_ramps', 'st_life_money', 'st_life_calendar'],
      suggestedGlossary: {
        Torque: { es: 'Torque', ar: '\u0639\u0632\u0645 \u0627\u0644\u062f\u0648\u0631\u0627\u0646' },
        Median: { es: 'Mediana', ar: '\u0627\u0644\u0648\u0633\u064a\u0637' },
        Change: { es: 'Cambio', ar: '\u0627\u0644\u0628\u0627\u0642\u064a' },
        Schedule: { es: 'Horario', ar: '\u062c\u062f\u0648\u0644' },
      },
    },
    {
      id: 'arc_algebra_integers_di_g68',
      gradeBand: 'Grades 6-8',
      subject: 'Pre-Algebra & Integers Direct Instruction',
      name: 'Grades 6-8 Pre-Algebra & Integers DI Arc (Number Line -> Balance Scale -> Geometry -> Circuits)',
      title: 'Pre-Algebra & Integers Direct Instruction Arc',
      summary: 'Explicit middle-grades CRA sequence: plot signed numbers on a number line, solve equations by inverse balance moves, measure angles on a coordinate grid, and test Ohm\u2019s Law circuits.',
      adaptiveScaffold: true,
      stageIds: ['st_manip_numline_g6', 'st_manip_balance_g6', 'st_stem_geom_angles', 'st_stem_circuit_parallel'],
      suggestedGlossary: {
        Integer: { es: 'Entero', ar: '\u0639\u062f\u062f \u0635\u062d\u064a\u062d' },
        Inverse: { es: 'Inverso', ar: '\u0639\u0643\u0633\u064a' },
        Variable: { es: 'Variable', ar: '\u0645\u062a\u063a\u064a\u0631' },
        Angle: { es: '\u00c1ngulo', ar: '\u0632\u0627\u0648\u064a\u0629' },
      },
    },
  ];

  // Structured Grades 3-5, 6-8, and 9-12 Math Unit Playlists (kept separate from STARTER_ARCS to preserve its 12-item pin).
  var MATH_STARTER_ARCS = [
    {
      id: 'arc_math_fluency_routines_g35',
      gradeBand: 'Grades 3-5',
      subject: 'Math Fluency & Visual Routines',
      name: 'Grades 3-5 Visual Routines, Multi-Digit & Area Model Arc',
      title: 'Visual Math Routines & Multi-Digit Unit',
      summary: 'Start with a notice-and-wonder visual routine, practice partial-product multiplication and fractions, build area models, and reflect on helpful supports.',
      adaptiveScaffold: true,
      stageIds: ['st_math_visual_routine_g35', 'st_math_elem_multidigit_g35', 'st_manip_area_model_g4', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Product: { es: 'Producto', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628' },
        Quotient: { es: 'Cociente', ar: '\u062e\u0627\u0631\u062c \u0627\u0644\u0642\u0633\u0645\u0629' },
        Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631' },
        Equivalent: { es: 'Equivalente', ar: '\u0645\u062a\u0643\u0627\u0641\u0626' },
      },
    },
    {
      id: 'arc_math_rational_algebra_g68',
      gradeBand: 'Grades 6-8',
      subject: 'Middle Grades Math',
      name: 'Grades 6-8 Integers, Ratios & Linear Equations Arc',
      title: 'Middle Grades Rational & Algebra Unit',
      summary: 'Combine signed integer operations, proportional unit rates, and 1- to 2-step equation solving with worked models and UDL reflection.',
      adaptiveScaffold: true,
      stageIds: ['st_math_ms_integers', 'st_math_ms_ratios', 'st_math_ms_equations', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Integer: { es: 'Entero', ar: '\u0639\u062f\u062f \u0635\u062d\u064a\u062d' },
        Ratio: { es: 'Raz\u00f3n', ar: '\u0646\u0633\u0628\u0629' },
        Equation: { es: 'Ecuaci\u00f3n', ar: '\u0645\u0639\u0627\u062f\u0644\u0629' },
        Variable: { es: 'Variable', ar: '\u0645\u062a\u063a\u064a\u0631' },
      },
    },
    {
      id: 'arc_math_linear_geo_data_g912',
      gradeBand: 'Grades 9-12',
      subject: 'High School Math Foundations',
      name: 'Grades 9-12 Percents, Multi-Step Equations & Slope/Data Arc',
      title: 'High School Algebra, Slope & Data Unit',
      summary: 'Connect rational percents and markups, multi-step equations with variables on both sides, and linear slope, geometry, and data reasoning.',
      adaptiveScaffold: true,
      stageIds: ['st_math_ms_rational_pct', 'st_math_ms_equations', 'st_math_ms_geo_slope', 'st_sel_udl_reflect'],
      suggestedGlossary: {
        Slope: { es: 'Pendiente', ar: '\u0627\u0644\u0645\u064a\u0644' },
        Inequality: { es: 'Desigualdad', ar: '\u0645\u062a\u0628\u0627\u064a\u0646\u0629' },
        Percent: { es: 'Porcentaje', ar: '\u0646\u0633\u0628\u0629 \u0645\u0626\u0648\u064a\u0629' },
        Median: { es: 'Mediana', ar: '\u0627\u0644\u0648\u0633\u064a\u0637' },
      },
    },
  ];

  function allStarterArcs() {
    return STARTER_ARCS.concat(MATH_STARTER_ARCS);
  }

  function stageById(id) {
    for (var i = 0; i < STAGE_CATALOG.length; i++) {
      if (STAGE_CATALOG[i].id === id) return STAGE_CATALOG[i];
    }
    return null;
  }

  function arcById(id) {
    for (var i = 0; i < STARTER_ARCS.length; i++) {
      if (STARTER_ARCS[i].id === id) return STARTER_ARCS[i];
    }
    for (var j = 0; j < MATH_STARTER_ARCS.length; j++) {
      if (MATH_STARTER_ARCS[j].id === id) return MATH_STARTER_ARCS[j];
    }
    return null;
  }

  function resolveBuilders(given) {
    var g = given && typeof given === 'object' ? given : {};
    return {
      choice: g.choice || root.AlloPacketChoice || null,
      sortWrite: g.sortWrite || root.AlloPacketSortWriteAdapters || null,
      maze: g.maze || root.AlloPacketMaze || null,
      manipulatives: g.manipulatives || root.AlloPacketManipulatives || null,
      stemLab: g.stemLab || root.AlloPacketStemLab || null,
      lifeSkills: g.lifeSkills || root.AlloPacketLifeSkills || null,
      sel: g.sel || root.AlloPacketSel || null,
      aac: g.aac || root.AlloPacketAac || null,
      morphology: g.morphology || root.AlloPacketMorphology || (typeof require === 'function' ? (function () { try { return require('./packet_morphology_builder.js'); } catch (_) { return null; } })() : null),
      comprehension: g.comprehension || root.AlloPacketComprehension || (typeof require === 'function' ? (function () { try { return require('./packet_comprehension_builder.js'); } catch (_) { return null; } })() : null),
      grammar: g.grammar || root.AlloPacketGrammar || (typeof require === 'function' ? (function () { try { return require('./packet_grammar_builder.js'); } catch (_) { return null; } })() : null),
      mathPlacement: g.mathPlacement || root.AlloPacketMathPlacement || (typeof require === 'function' ? (function () { try { return require('./packet_math_placement_builder.js'); } catch (_) { return null; } })() : null),
      mathSecondary: g.mathSecondary || root.AlloPacketMathSecondary || (typeof require === 'function' ? (function () { try { return require('./packet_math_secondary_builder.js'); } catch (_) { return null; } })() : null),
    };
  }

  function resolveLoader(given) {
    if (given && typeof given.buildHtml === 'function') return given;
    if (root && root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome.buildHtml === 'function') return root.AlloWordSoundsTakeHome;
    throw new Error('buildPlaylistPacket needs AlloWordSoundsTakeHome loader');
  }

  var ACTIVITY_META = {
    concept_sort: { source: 'choice', domain: 'Choice & Sort', badge: 'Choice & Sort', label: 'Concept Sort', summary: 'Sort examples into categories.', defaultStarterId: 'sci_states_matter_sort' },
    sequence_order: { source: 'choice', domain: 'Choice & Sort', badge: 'Choice & Sort', label: 'Sequence & Timeline', summary: 'Arrange steps or events in order.', defaultStarterId: 'sci_water_cycle_seq' },
    tiered_writing: { source: 'choice', domain: 'Writing', badge: 'Writing', label: 'Tiered Frame Writing', summary: 'Draft a response using sentence frames and a word bank.', defaultStarterId: 'ela_claim_evidence_write' },
    choice_board: { source: 'choice', domain: 'Choice & Sort', badge: 'Choice & Sort', label: 'UDL Choice Board', summary: 'Choose one of three equivalent ways to show understanding.', defaultStarterId: 'sci_ecosystems_choice' },
    maze_reading: { source: 'maze', domain: 'Reading Fluency', badge: 'Reading Fluency', label: 'Maze Reading', summary: 'Choose the word that fits each passage blank in context.', defaultStarterId: 'g2_3_pond_helpers' },
    manip_base_ten: { source: 'manipulatives', domain: 'Math Manipulatives', badge: 'Math Manipulatives', label: 'Place Value Base-10 Blocks', summary: 'Build numbers using interactive hundreds flats, tens rods, and ones cubes.', defaultStarterId: 'b10_place_value_g2' },
    manip_fraction_bars: { source: 'manipulatives', domain: 'Math Manipulatives', badge: 'Math Manipulatives', label: 'Equivalent Fractions Bars', summary: 'Shade interactive fraction bars to build and compare equivalent fractions.', defaultStarterId: 'frac_equiv_g4' },
    manip_number_line: { source: 'manipulatives', domain: 'Math Manipulatives', badge: 'Math Manipulatives', label: 'Number Line Jumps & Integers', summary: 'Plot values and step across positive and negative numbers on a number line.', defaultStarterId: 'nl_integers_fracs_g6' },
    manip_balance_scale: { source: 'manipulatives', domain: 'Math Manipulatives', badge: 'Math Manipulatives', label: 'One-Step Equations Balance Scale', summary: 'Keep both pans balanced to isolate x visually.', defaultStarterId: 'bal_one_step_g6' },
    manip_clock: { source: 'manipulatives', domain: 'Math Manipulatives', badge: 'Math Manipulatives', label: 'Clock & Elapsed Time', summary: 'Set analog clock hands and find elapsed time step by step.', defaultStarterId: 'clk_tell_time_g2' },
    manip_area_model: { source: 'manipulatives', domain: 'Math Manipulatives', badge: 'Math Manipulatives', label: 'Area Model & Partial Products', summary: 'Partition rectangles to build partial products and connect multiplication to area.', defaultStarterId: 'am_arrays_partial_g4' },
    stem_circuit: { source: 'stemLab', domain: 'STEM Lab', badge: 'STEM Lab', label: 'Series Circuit Exploration', summary: 'Wire a battery, switch, and bulbs in an interactive circuit simulator.', defaultStarterId: 'circuit_series_basics' },
    stem_data_explorer: { source: 'stemLab', domain: 'STEM Lab', badge: 'STEM Lab', label: 'Plant Growth Data Explorer', summary: 'Inspect real experiment data in an interactive bar chart and table.', defaultStarterId: 'data_plant_growth' },
    stem_geometry_grid: { source: 'stemLab', domain: 'STEM Lab', badge: 'STEM Lab', label: 'Area & Perimeter Tile Grid', summary: 'Build rectangles with target area and perimeter on a live unit grid.', defaultStarterId: 'geom_area_perimeter' },
    stem_forces_lever: { source: 'stemLab', domain: 'STEM Lab', badge: 'STEM Lab', label: 'Forces, Levers & Simple Machines', summary: 'Balance weights and fulcrums to explore torque and mechanical advantage.', defaultStarterId: 'forces_simple_machines' },
    life_money: { source: 'lifeSkills', domain: 'Life Skills', badge: 'Life Skills', label: 'Making Change & Budgeting', summary: 'Count US bills and coins for exact pay, change, and budgeting.', defaultStarterId: 'ls_money_change' },
    life_transit: { source: 'lifeSkills', domain: 'Life Skills', badge: 'Life Skills', label: 'Transit & Schedule Reading', summary: 'Read departure tables, transfer platforms, and travel times.', defaultStarterId: 'ls_transit_routes' },
    life_kitchen: { source: 'lifeSkills', domain: 'Life Skills', badge: 'Life Skills', label: 'Kitchen & Home Safety', summary: 'Practice safe stove, food handling, and home emergency routines.', defaultStarterId: 'ls_kitchen_safety' },
    life_laundry: { source: 'lifeSkills', domain: 'Life Skills', badge: 'Life Skills', label: 'Laundry Sorting & Care Tags', summary: 'Sort garments by color and care labels for safe washing and drying.', defaultStarterId: 'ls_laundry_care' },
    life_signs: { source: 'lifeSkills', domain: 'Life Skills', badge: 'Life Skills', label: 'Community & Safety Signs', summary: 'Identify exit, caution, and accessible route signs in community settings.', defaultStarterId: 'ls_community_signs' },
    life_calendar: { source: 'lifeSkills', domain: 'Life Skills', badge: 'Life Skills', label: 'Calendar & Schedule Planning', summary: 'Check appointments, spot open slots, and plan leave-by times on a weekly calendar.', defaultStarterId: 'ls_calendar_planning' },
    sel_first_then: { source: 'sel', domain: 'Focus & UDL', badge: 'Focus & UDL', label: 'First-Then & Task Checklist', summary: 'Plan the work steps before diving into the unit.', defaultStarterId: 'sel_first_then_routine' },
    sel_calm_toolkit: { source: 'sel', domain: 'Focus & UDL', badge: 'Focus & UDL', label: 'Private Calm Reset Cards', summary: 'Optional private breathing, grounding, and stretch cards between tasks.', defaultStarterId: 'sel_calm_reset_cards' },
    sel_udl_reflect: { source: 'sel', domain: 'Focus & UDL', badge: 'Focus & UDL', label: 'Private UDL Reflection & Goal Check', summary: 'Choose which learning supports helped most (notes private by default).', defaultStarterId: 'sel_udl_goal_check' },
    sel_task_chunks: { source: 'sel', domain: 'Focus & UDL', badge: 'Focus & UDL', label: 'Task Chunks & Step Breakdown', summary: 'Break a bigger assignment into calm, manageable steps with self-paced check-ins.', defaultStarterId: 'sel_task_chunks_routine' },
    aac_board: { source: 'aac', domain: 'AAC Boards', badge: 'AAC Boards', label: 'AAC Communication Board', summary: 'Tap core and fringe symbols to build and speak phrases offline.', defaultStarterId: '' },
    read_along: { source: 'builtin', domain: 'Read-Along', badge: 'Read-Along', label: 'Read-Along Passage', summary: 'Read and listen to a passage with sentence highlighting and supports.', defaultStarterId: '' },
    symbol_runner: { source: 'builtin', domain: 'Symbol Runner', badge: 'Symbol Runner', label: 'Symbol Runner', summary: 'Match spoken targets with symbols across offline runs.', defaultStarterId: '' },
    math_rehearsal: { source: 'builtin', domain: 'Math Fact Practice', badge: 'Math Fact Practice', label: 'Math Fact Practice', summary: 'Guided math fact rehearsal with offline feedback.', defaultStarterId: '' },
    math_ccc: { source: 'builtin', domain: 'Math Fact Practice', badge: 'Math Fact Practice', label: 'Cover-Copy-Compare Math', summary: 'Study, cover, write, and check math facts offline.', defaultStarterId: '' },
    math_computation: { source: 'builtin', domain: 'Math Check', badge: 'Math Check', label: 'Math Computation', summary: 'Solve math facts offline.', defaultStarterId: '' },
    missing_number: { source: 'builtin', domain: 'Math Check', badge: 'Math Check', label: 'Missing Number', summary: 'Find the missing number in a sequence.', defaultStarterId: '' },
    quantity_discrimination: { source: 'builtin', domain: 'Math Check', badge: 'Math Check', label: 'Quantity Comparison', summary: 'Compare two numbers and choose the larger quantity.', defaultStarterId: '' },
    vocab_meaning: { source: 'builtin', domain: 'Vocabulary', badge: 'Vocabulary', label: 'Vocabulary Meaning', summary: 'Match vocabulary words with their definitions.', defaultStarterId: '' },
    vocab_word: { source: 'builtin', domain: 'Vocabulary', badge: 'Vocabulary', label: 'Vocabulary Word Match', summary: 'Choose the word that matches a meaning.', defaultStarterId: '' },
    vocab_blank: { source: 'builtin', domain: 'Vocabulary', badge: 'Vocabulary', label: 'Vocabulary in Context', summary: 'Pick the vocabulary word that fits a sentence.', defaultStarterId: '' },
    vocab_picture: { source: 'builtin', domain: 'Vocabulary', badge: 'Vocabulary', label: 'Vocabulary Pictures', summary: 'Connect vocabulary words with offline pictures.', defaultStarterId: '' },
    vocab_picture_word: { source: 'builtin', domain: 'Vocabulary', badge: 'Vocabulary', label: 'Picture to Word', summary: 'Choose the word that matches an offline picture.', defaultStarterId: '' },
    exit_ticket: { source: 'exitTicket', domain: 'Quick Check', badge: 'Quick Check', label: 'Offline Exit Ticket Quiz', summary: 'Answer auto-graded multiple-choice and short-response exit ticket questions.', defaultStarterId: '' },
    morph_model: { source: 'morphology', domain: 'Word Study', badge: 'Word Study', label: 'Morphology Rule & Worked Model', summary: 'Preview the syllable or morpheme rule with a worked example before practice.', defaultStarterId: 'morph_z1_vccv' },
    morph_peel: { source: 'morphology', domain: 'Word Study', badge: 'Word Study', label: 'Peel & Divide Words', summary: 'Divide multisyllabic words into syllables or morpheme parts.', defaultStarterId: 'morph_z1_vccv' },
    morph_meaning: { source: 'morphology', domain: 'Word Study', badge: 'Word Study', label: 'Root-to-Meaning Deduction', summary: 'Use word parts and context sentences to deduce academic meanings.', defaultStarterId: 'morph_z2_prefixes' },
    morph_build: { source: 'morphology', domain: 'Word Study', badge: 'Word Study', label: 'Build Academic Words', summary: 'Combine prefix, root, and suffix tiles to build academic words.', defaultStarterId: 'morph_z2_suffixes' },
    morph_context: { source: 'morphology', domain: 'Word Study', badge: 'Word Study', label: 'Context Sentence Transfer', summary: 'Choose the exact multisyllabic word that fits a secondary academic sentence.', defaultStarterId: 'morph_z2_suffixes' },
    morph_syllable_sort: { source: 'morphology', domain: 'Word Study', badge: 'Word Study', label: 'Pattern & Affix Sort', summary: 'Sort multisyllabic words by syllable division or affix pattern.', defaultStarterId: 'morph_z1_vcv' },
    comp_model: { source: 'comprehension', domain: 'Comprehension', badge: 'Comprehension', label: 'Comprehension Strategy Model', summary: 'Preview the reading strategy and worked model before answering passage items.', defaultStarterId: 'comp_hs_urban_canopy' },
    comp_passage_item: { source: 'comprehension', domain: 'Comprehension', badge: 'Comprehension', label: 'Guided Comprehension', summary: 'Split-pane passage reading with Look Back paragraph hints.', defaultStarterId: 'comp_hs_urban_canopy' },
    comp_evidence_click: { source: 'comprehension', domain: 'Comprehension', badge: 'Comprehension', label: 'Text Evidence (Click a Sentence)', summary: 'Click the exact sentence in the passage that proves a claim.', defaultStarterId: 'comp_hs_urban_canopy' },
    comp_organizer: { source: 'comprehension', domain: 'Comprehension', badge: 'Comprehension', label: 'Graphic Organizer', summary: 'Map key claims, causes, plot turns, or paired-text evidence into a structured organizer.', defaultStarterId: 'comp_hs_urban_canopy' },
    comp_reflect: { source: 'comprehension', domain: 'Writing', badge: 'Writing', label: 'Written Synthesis', summary: 'Write a short text-based response using tiered scaffolds.', defaultStarterId: 'comp_hs_urban_canopy' },
    gram_model: { source: 'grammar', domain: 'Grammar & Syntax', badge: 'Grammar & Syntax', label: 'Grammar Rule & Worked Model', summary: 'Preview the grammar rule with a worked example before editing sentences.', defaultStarterId: 'gram_z1_complete' },
    gram_spot: { source: 'grammar', domain: 'Grammar & Syntax', badge: 'Grammar & Syntax', label: 'Spot & Fix Grammar', summary: 'Tap the grammar error in an academic sentence and pick the fix.', defaultStarterId: 'gram_z1_complete' },
    gram_clause_build: { source: 'grammar', domain: 'Grammar & Syntax', badge: 'Grammar & Syntax', label: 'Clause & Connector Builder', summary: 'Slot exact conjunctions, punctuation, and parallel clauses.', defaultStarterId: 'gram_z2_bbs' },
    gram_choice: { source: 'grammar', domain: 'Grammar & Syntax', badge: 'Grammar & Syntax', label: 'Academic Revision Choice', summary: 'Select the clearest, most concise, or parallel sentence revision.', defaultStarterId: 'gram_z3_combining' },
    gram_sort: { source: 'grammar', domain: 'Grammar & Syntax', badge: 'Grammar & Syntax', label: 'Structure & Function Sort', summary: 'Classify academic sentences by structure or convention.', defaultStarterId: 'gram_z1_complete' },
    gram_paragraph_edit: { source: 'grammar', domain: 'Grammar & Syntax', badge: 'Grammar & Syntax', label: 'Paragraph Editing', summary: 'Revise three connected syntax slots inside an academic paragraph.', defaultStarterId: 'gram_s2_z1_irreg_questions' },
    gram_clause_tag: { source: 'grammar', domain: 'Grammar & Syntax', badge: 'Grammar & Syntax', label: 'Visual Clause Tagging', summary: 'Tag subjects, predicates, dependent clauses, and modifiers across sentence chunks.', defaultStarterId: 'gram_s2_z1_clause_foundations' },
    math_placement_item: { source: 'mathPlacement', domain: 'Math Placement', badge: 'Math Placement', label: '3-Strand Math Practice-Track Check', summary: 'Informal 24-item math placement across Rational Numbers, Algebra, and Linear/Geometry/Data.', defaultStarterId: 'hs_math_placement' },
    math_placement_summary: { source: 'mathPlacement', domain: 'Math Placement', badge: 'Math Placement', label: 'Per-Strand Math Track Card', summary: 'Diagnostic strand bars and independent Bridge, Builder, and Stretch starting tracks.', defaultStarterId: 'hs_math_placement' },
    math_visual_practice: { source: 'mathPlacement', domain: 'Secondary Math', badge: 'Secondary Math', label: 'Math Strategy Practice', summary: 'Worked-example math practice across Grades 3-12 concepts.', defaultStarterId: 'ms_integers_order_ops' },
    math_visual_routine: { source: 'mathPlacement', domain: 'Visual Math Lessons', badge: 'Visual Math Lessons', label: 'Visual Math Lesson Routine', summary: 'Notice-and-wonder visual models for place value, fractions, area, and comparisons.', defaultStarterId: 'elem_visual_routines_g35' },
    math_sec_rational: { source: 'mathSecondary', domain: 'Secondary Math', badge: 'Secondary Math', label: 'Rational Numbers & Integers', summary: 'Interactive signed integers, rational operations, percents, and order of operations with 3-stage adaptive rescue.', defaultStarterId: 'ms_rat_u1' },
    math_sec_algebra: { source: 'mathSecondary', domain: 'Secondary Math', badge: 'Secondary Math', label: 'Proportions, Expressions & Equations', summary: 'Interactive ratio tables, distributive area boxes, line-by-line equation solvers, and inequality ray plotters.', defaultStarterId: 'ms_alg_u5' },
    math_sec_geometry: { source: 'mathSecondary', domain: 'Secondary Math', badge: 'Secondary Math', label: 'Linear, Geometry & Data Reasoning', summary: 'Interactive rise/run slope triangles, geometry & Pythagorean diagrams, and dot-plot/box-plot explorers.', defaultStarterId: 'ms_geo_u2' },
    math_studio_worksheet: { source: 'builtin', domain: 'Math Studio', badge: 'Math Studio', label: 'Math Intervention Studio Worksheet', summary: 'Targeted visual math intervention items exported from Math Intervention Studio.', defaultStarterId: '' },
  };

  function resolveSourceForActivity(act) {
    if (act === 'concept_sort' || act === 'sequence_order' || act === 'tiered_writing' || act === 'choice_board') return 'choice';
    if (act === 'maze_reading') return 'maze';
    if (act === 'morph_model' || /^morph_/.test(act)) return 'morphology';
    if (act === 'comp_model' || act === 'comp_organizer' || /^comp_/.test(act)) return 'comprehension';
    if (act === 'gram_model' || act === 'gram_paragraph_edit' || act === 'gram_clause_tag' || /^gram_/.test(act)) return 'grammar';
    if (act === 'math_placement_item' || act === 'math_placement_summary' || act === 'math_visual_practice' || act === 'math_visual_routine') return 'mathPlacement';
    if (act === 'math_sec_rational' || act === 'math_sec_algebra' || act === 'math_sec_geometry') return 'mathSecondary';
    if (/^manip_/.test(act)) return 'manipulatives';
    if (/^stem_/.test(act)) return 'stemLab';
    if (/^life_/.test(act)) return 'lifeSkills';
    if (/^sel_/.test(act)) return 'sel';
    if (act === 'aac_board') return 'aac';
    if (act === 'exit_ticket') return 'exitTicket';
    if (/^(?:vocab_|math_|read_along$|symbol_runner$|missing_number$|quantity_discrimination$)/.test(act)) return 'builtin';
    if (/^(?:isolation|blending|segmentation|counting|mapping|rhyming|sound_sort|missing_letter|word_families|word_scramble|spelling_bee|decoding|orthography|read_sentence|read_passage|sentence_match|letter_tracing|syllable_counting|syllable_blending|manipulation)$/.test(act)) return 'wordSounds';
    return '';
  }

  function describeActivity(activity) {
    var key = String(activity || '').trim();
    if (!key) return null;
    if (Object.prototype.hasOwnProperty.call(ACTIVITY_META, key)) {
      var m = ACTIVITY_META[key];
      return {
        activity: key,
        source: m.source,
        domain: m.domain,
        badge: m.badge,
        label: m.label,
        summary: m.summary,
        defaultStarterId: m.defaultStarterId,
      };
    }
    var src = resolveSourceForActivity(key);
    if (!src) return null;
    var domainMap = {
      choice: 'Choice & Sort',
      maze: 'Reading Fluency',
      manipulatives: 'Math Manipulatives',
      stemLab: 'STEM Lab',
      lifeSkills: 'Life Skills',
      sel: 'Focus & UDL',
      aac: 'AAC Boards',
      morphology: 'Word Study',
      comprehension: 'Comprehension',
      grammar: 'Grammar & Syntax',
      mathPlacement: 'Secondary Math',
      mathSecondary: 'Secondary Math',
      wordSounds: 'Word Sounds',
      builtin: 'Packet Activity',
    };
    var dom = domainMap[src] || 'Activity';
    return {
      activity: key,
      source: src,
      domain: dom,
      badge: dom,
      label: key.replace(/_/g, ' '),
      summary: '',
      defaultStarterId: '',
    };
  }

  function buildStagePayload(spec, builders) {
    var cat = spec && spec.stageId ? stageById(spec.stageId) : null;
    var activity = (spec && spec.activity) || (cat && cat.activity) || '';
    var meta = describeActivity(activity);
    var source = (spec && spec.source) || (cat && cat.source) || (meta && meta.source) || resolveSourceForActivity(activity);
    var starterId = (spec && spec.starterId) || (cat && cat.starterId) || (meta && meta.defaultStarterId) || '';
    var label = str((spec && spec.label) || (cat && cat.label) || (meta && meta.label) || activity, 80);
    var domain = str((spec && spec.domain) || (cat && cat.domain) || (meta && meta.domain) || '', 40);
    var summary = str((spec && spec.summary) || (cat && cat.summary) || (meta && meta.summary) || '', 180);
    var maxItems = (spec && spec.maxItems != null && spec.maxItems !== '')
      ? Math.max(0, Math.floor(Number(spec.maxItems) || 0))
      : (cat && cat.defaultMaxItems ? cat.defaultMaxItems : 0);

    var items = null;
    var stageMode = (spec && (spec.mode === 'probe' || spec.mode === 'check'))
      ? spec.mode
      : ((cat && (cat.mode === 'probe' || cat.mode === 'check')) ? cat.mode : undefined);
    var stretchItems = [];
    var stretchActivity = '';
    var adapter = null;
    var extraCss = '';
    var extraLabels = null;

    var multiBlocks = null;
    var multiTitles = null;

    var resolvedUnitId = (spec && spec.unitId) ? String(spec.unitId).trim() : '';

    if (source === 'morphology') {
      if (!builders.morphology || !builders.morphology.ADAPTERS) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketMorphology.');
      }
      extraCss = builders.morphology.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        adapter = builders.morphology.ADAPTERS[activity];
        items = clone(spec.items);
      } else {
        var mActs = Array.isArray(spec && spec.activities) && spec.activities.length
          ? spec.activities.slice()
          : ['morph_peel', 'morph_meaning', 'morph_build'];
        var mLes = builders.morphology.buildLesson({
          setId: starterId || 'morph_z1_vccv',
          activities: mActs,
          wordCount: Number(spec && spec.wordCount) || 6,
          includeModel: !(spec && spec.includeModel === false),
          includeTransferRecheck: !stageMode,
          mode: stageMode || 'practice',
        });
        multiBlocks = clone(mLes.blocks).map(function (b) {
          var lim = maxItems > 0 ? Math.min(b.items.length, Math.max(2, maxItems)) : Math.min(b.items.length, 3);
          return { activity: b.activity, items: b.items.slice(0, lim) };
        });
        // Only offer unseen examples from the actual activity, never the
        // introductory model, a transfer slot or a question already in the week.
        var mMeanBlk = mLes.blocks.find(function (b) { return b.activity === 'morph_meaning'; });
        var included = multiBlocks.find(function (b) { return b.activity === 'morph_meaning'; });
        if (!stageMode && mMeanBlk && included) {
          stretchActivity = 'morph_meaning';
          stretchItems = clone(mMeanBlk.items.slice(included.items.length).filter(function (q) {
            return !q.practice && !q.isTransferSlot;
          // Keep one new word per stage. The last regular item in each
          // published set is screened against the school reading samples.
          }).slice(-1));
        }
        if (mLes.activityTitles && typeof mLes.activityTitles === 'object') multiTitles = clone(mLes.activityTitles);
        items = multiBlocks[0].items;
        activity = multiBlocks[0].activity;
        adapter = builders.morphology.ADAPTERS[activity];
        extraLabels = (adapter && adapter.labels) || null;
      }
    } else if (source === 'comprehension') {
      if (!builders.comprehension || !builders.comprehension.ADAPTERS) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketComprehension.');
      }
      extraCss = builders.comprehension.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        adapter = builders.comprehension.ADAPTERS[activity];
        extraLabels = (adapter && adapter.labels) || null;
        items = clone(spec.items);
      } else {
        var cLes = builders.comprehension.buildLesson({
          passageId: starterId || 'comp_hs_urban_canopy',
          includeReflect: !!(spec && spec.includeReflect),
          includeOrganizer: !(spec && spec.includeOrganizer === false),
          maxItems: maxItems > 0 ? maxItems : 5,
          mode: stageMode || 'practice',
        });
        multiBlocks = clone(cLes.blocks);
        if (cLes.activityTitles && typeof cLes.activityTitles === 'object') multiTitles = clone(cLes.activityTitles);
        items = multiBlocks[0].items;
        activity = multiBlocks[0].activity;
        adapter = builders.comprehension.ADAPTERS[activity];
        extraLabels = (adapter && adapter.labels) || null;
      }
    } else if (source === 'grammar') {
      if (!builders.grammar || !builders.grammar.ADAPTERS) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketGrammar.');
      }
      extraCss = builders.grammar.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        adapter = builders.grammar.ADAPTERS[activity];
        extraLabels = (adapter && adapter.labels) || null;
        items = clone(spec.items);
      } else {
        var gOpts = {
          unitId: starterId || 'gram_z1_complete',
          itemCount: maxItems > 0 ? maxItems : 6,
          mode: stageMode || 'practice',
        };
        if (Array.isArray(spec && spec.formats) && spec.formats.length) {
          gOpts.formats = spec.formats.slice();
        }
        var gLes = builders.grammar.buildLesson(gOpts);
        multiBlocks = clone(gLes.blocks);
        if (gLes.activityTitles && typeof gLes.activityTitles === 'object') multiTitles = clone(gLes.activityTitles);
        if (!stageMode && gOpts.itemCount < 15) {
          var gSeen = new Set();
          gLes.blocks.forEach(function (b) { b.items.forEach(function (q) { gSeen.add(q.id); }); });
          var more = builders.grammar.buildLesson(Object.assign({}, gOpts, {
            itemCount: 15, includeModel: false, readAloud: false
          })).blocks;
          ['gram_choice', 'gram_clause_build', 'gram_spot'].some(function (kind) {
            if (!multiBlocks.some(function (b) { return b.activity === kind; })) return false;
            var reserve;
            more.some(function (b) {
              if (b.activity === kind) reserve = b.items.find(function (q) { return !q.practice && !gSeen.has(q.id); });
              return !!reserve;
            });
            if (!reserve) return false;
            stretchActivity = kind;
            stretchItems = [clone(reserve)];
            return true;
          });
        }
        items = multiBlocks[0].items;
        activity = multiBlocks[0].activity;
        adapter = builders.grammar.ADAPTERS[activity];
        extraLabels = (adapter && adapter.labels) || null;
      }
    } else if (source === 'mathPlacement') {
      if (!builders.mathPlacement || !builders.mathPlacement.ADAPTERS) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketMathPlacement.');
      }
      extraCss = builders.mathPlacement.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        adapter = builders.mathPlacement.ADAPTERS[activity] || builders.mathPlacement.ADAPTERS.math_visual_practice;
        extraLabels = (adapter && adapter.labels) || null;
        items = clone(spec.items);
      } else if (activity === 'math_placement_item' || activity === 'math_placement_summary') {
        var mpLes = builders.mathPlacement.buildLesson({ title: label || '3-Strand Math Practice-Track Check' });
        multiBlocks = clone(mpLes.blocks);
        items = multiBlocks[0].items;
        activity = multiBlocks[0].activity;
        adapter = builders.mathPlacement.ADAPTERS[activity];
        extraLabels = (adapter && adapter.labels) || null;
      } else {
        var mpAct = activity === 'math_visual_routine' ? 'math_visual_routine' : 'math_visual_practice';
        var mpPrac = builders.mathPlacement.buildPracticeLesson({
          moduleId: starterId || 'ms_integers_order_ops',
          title: label,
          maxItems: maxItems > 0 ? maxItems : 0,
          activity: mpAct,
        });
        items = clone(mpPrac.blocks[0].items);
        activity = mpAct;
        adapter = builders.mathPlacement.ADAPTERS[activity] || builders.mathPlacement.ADAPTERS.math_visual_practice;
        extraLabels = (adapter && adapter.labels) || null;
      }
    } else if (source === 'mathSecondary') {
      if (!builders.mathSecondary || !builders.mathSecondary.ADAPTERS) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketMathSecondary.');
      }
      var mrCss = (root && root.AlloPacketMathRender && typeof root.AlloPacketMathRender.MATH_RENDER_CSS === 'string')
        ? ('\n' + root.AlloPacketMathRender.MATH_RENDER_CSS)
        : '';
      extraCss = (builders.mathSecondary.EXTRA_CSS || '') + mrCss;
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        adapter = builders.mathSecondary.ADAPTERS[activity] || builders.mathSecondary.ADAPTERS.math_sec_algebra;
        extraLabels = (adapter && adapter.labels) || null;
        items = clone(spec.items);
      } else {
        var msUnitId = (spec && spec.unitId) || starterId || (activity === 'math_sec_rational' ? 'ms_rat_u1' : (activity === 'math_sec_geometry' ? 'ms_geo_u2' : 'ms_alg_u5'));
        resolvedUnitId = msUnitId;
        var msLessonOpts = {
          unitId: msUnitId,
          title: label,
          maxItems: maxItems > 0 ? maxItems : 0,
          mode: (spec && (spec.mode === 'probe' || spec.mode === 'check')) ? 'probe' : 'practice',
        };
        if (spec && (spec.form === 'A' || spec.form === 'B')) msLessonOpts.form = spec.form;
        var msLes = builders.mathSecondary.buildLesson(msLessonOpts);
        items = clone(msLes.blocks[0].items);
        activity = msLes.blocks[0].activity;
        adapter = builders.mathSecondary.ADAPTERS[activity] || builders.mathSecondary.ADAPTERS.math_sec_algebra;
        extraLabels = (adapter && adapter.labels) || null;
      }
    } else if (source === 'choice') {
      if (!builders.sortWrite || !builders.sortWrite.ADAPTERS || !builders.sortWrite.ADAPTERS[activity]) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketSortWriteAdapters.');
      }
      adapter = builders.sortWrite.ADAPTERS[activity];
      extraCss = builders.sortWrite.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        items = clone(spec.items);
      } else {
        if (!builders.choice || typeof builders.choice.templateById !== 'function') {
          throw new Error('Playlist stage "' + activity + '" requires AlloPacketChoice.');
        }
        var tpl = builders.choice.templateById(starterId);
        if (!tpl) throw new Error('Unknown choice template: ' + starterId);
        var cl = builders.choice.lessonFromChoice({ activity: tpl.activity, title: tpl.title, items: [tpl.item], mode: 'practice' }, builders.sortWrite);
        items = clone(cl.blocks[0].items);
      }
    } else if (source === 'maze') {
      if (!builders.maze || !builders.maze.ADAPTERS || !builders.maze.ADAPTERS[activity]) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketMaze.');
      }
      adapter = builders.maze.ADAPTERS[activity];
      extraCss = builders.maze.EXTRA_CSS || '';
      extraLabels = builders.maze.MAZE_LABELS || null;
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        items = clone(spec.items);
      } else {
        var psg = builders.maze.passageById(starterId);
        if (!psg) throw new Error('Unknown maze passage: ' + starterId);
        var ml = builders.maze.lessonFromMaze({ title: psg.title, passage: psg.passage, everyN: psg.everyN, mode: 'practice', includeWarmup: false });
        items = clone(ml.blocks[0].items);
      }
      if (maxItems > 0 && items.length > maxItems) {
        items = items.slice(0, maxItems);
        items.forEach(function (it, idx) {
          it.blankNum = idx + 1;
          it.blankTotal = items.length;
          it.blankNumber = idx + 1;
          it.totalBlanks = items.length;
        });
      }
    } else if (source === 'manipulatives') {
      if (!builders.manipulatives || !builders.manipulatives.ADAPTERS || !builders.manipulatives.ADAPTERS[activity]) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketManipulatives.');
      }
      adapter = builders.manipulatives.ADAPTERS[activity];
      extraCss = builders.manipulatives.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        items = clone(spec.items);
      } else {
        var mpl = builders.manipulatives.lessonFromManipulatives({ starterId: starterId, activity: activity, mode: 'practice', adaptiveScaffold: true });
        items = clone(mpl.blocks[0].items);
        if (mpl.stretchItems && Array.isArray(mpl.stretchItems[activity])) {
          stretchItems = clone(mpl.stretchItems[activity]);
        } else if (Array.isArray(mpl.stretchItems) && mpl.stretchItems.length) {
          stretchItems = clone(mpl.stretchItems);
        }
      }
    } else if (source === 'stemLab') {
      if (!builders.stemLab || !builders.stemLab.ADAPTERS || !builders.stemLab.ADAPTERS[activity]) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketStemLab.');
      }
      adapter = builders.stemLab.ADAPTERS[activity];
      extraCss = builders.stemLab.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        items = clone(spec.items);
      } else {
        var st = builders.stemLab.starterById(starterId);
        if (!st) throw new Error('Unknown STEM lab starter: ' + starterId);
        var sll = builders.stemLab.lessonFromStemLab({
          activity: st.activity,
          title: st.title,
          items: st.items,
          datasetCsv: st.datasetCsv,
          datasetTitle: st.datasetTitle,
          unit: st.unit,
          stretchItems: st.stretchItems,
          adaptiveScaffold: true,
        });
        items = clone(sll.blocks[0].items);
        if (sll.stretchItems && Array.isArray(sll.stretchItems[activity])) {
          stretchItems = clone(sll.stretchItems[activity]);
        } else if (Array.isArray(sll.stretchItems) && sll.stretchItems.length) {
          stretchItems = clone(sll.stretchItems);
        }
      }
    } else if (source === 'lifeSkills') {
      if (!builders.lifeSkills || !builders.lifeSkills.ADAPTERS || !builders.lifeSkills.ADAPTERS[activity]) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketLifeSkills.');
      }
      adapter = builders.lifeSkills.ADAPTERS[activity];
      extraCss = builders.lifeSkills.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        items = clone(spec.items);
      } else {
        var lsl = builders.lifeSkills.lessonFromLifeSkills({ starterId: starterId, activity: activity, mode: 'practice', adaptiveScaffold: true });
        items = clone(lsl.blocks[0].items);
        if (lsl.stretchItems && Array.isArray(lsl.stretchItems[activity])) {
          stretchItems = clone(lsl.stretchItems[activity]);
        } else if (Array.isArray(lsl.stretchItems) && lsl.stretchItems.length) {
          stretchItems = clone(lsl.stretchItems);
        }
      }
    } else if (source === 'sel') {
      if (!builders.sel || !builders.sel.ADAPTERS || !builders.sel.ADAPTERS[activity]) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketSel.');
      }
      adapter = builders.sel.ADAPTERS[activity];
      extraCss = builders.sel.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        items = clone(spec.items);
      } else {
        var sell = builders.sel.lessonFromSel({ starterId: starterId, activity: activity });
        items = clone(sell.blocks[0].items);
      }
    } else if (source === 'aac') {
      if (!builders.aac || !builders.aac.ADAPTERS || !builders.aac.ADAPTERS[activity]) {
        throw new Error('Playlist stage "' + activity + '" requires AlloPacketAac.');
      }
      adapter = builders.aac.ADAPTERS[activity];
      extraCss = builders.aac.EXTRA_CSS || '';
      if (Array.isArray(spec && spec.items) && spec.items.length) {
        items = clone(spec.items);
      } else {
        var aacl = builders.aac.lessonFromAac({ starterId: starterId || 'aac_core_3x4' });
        items = clone(aacl.blocks[0].items);
      }
    } else if (source === 'exitTicket' && Array.isArray(spec && spec.items) && spec.items.length) {
      adapter = EXIT_TICKET_ADAPTER;
      extraCss = EXIT_TICKET_CSS;
      extraLabels = EXIT_TICKET_ADAPTER.labels;
      items = clone(spec.items).map(function (it) {
        if (!it || typeof it !== 'object') return it;
        if (!it.word && it.prompt) it.word = str(it.prompt, 80);
        if (!it.target && it.answer != null && it.answer !== '') it.target = str(it.answer, 80);
        return it;
      });
    } else if ((source === 'builtin' || source === 'wordSounds' || (spec && spec.importedPacket)) && Array.isArray(spec && spec.items) && spec.items.length) {
      items = clone(spec.items);
    } else {
      throw new Error('Unsupported playlist stage activity: ' + activity);
    }

    if (!items || !items.length) throw new Error('Stage "' + label + '" has no ready items.');
    if (maxItems > 0 && source !== 'maze' && items.length > maxItems) {
      items = items.slice(0, maxItems);
    }

    if (stageMode === 'probe' || stageMode === 'check') {
      stretchItems = [];
      items.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        delete it.workedExample;
        delete it.hint;
        delete it.hints;
        if (Array.isArray(it.pathways)) {
          it.pathways.forEach(function (pw) {
            if (pw && pw.data && typeof pw.data === 'object') {
              delete pw.data.workedExample;
              delete pw.data.hint;
              delete pw.data.hints;
            }
          });
        }
      });
    }
    return {
      stageId: (cat && cat.id) || (spec && spec.stageId) || '',
      source: source,
      activity: activity,
      starterId: starterId,
      unitId: resolvedUnitId || undefined,
      domain: domain,
      label: label || (adapter && adapter.title) || activity,
      summary: summary,
      mode: stageMode,
      maxItems: maxItems,
      items: items,
      stretchItems: stretchItems,
      stretchActivity: stretchActivity,
      adapter: adapter,
      extraCss: extraCss,
      extraLabels: extraLabels,
      importedPacket: !!(spec && spec.importedPacket),
      blocks: multiBlocks || ((spec && Array.isArray(spec.blocks) && spec.blocks.length) ? clone(spec.blocks) : null),
      audio: (spec && spec.audio && typeof spec.audio === 'object') ? clone(spec.audio) : null,
      images: (spec && spec.images && typeof spec.images === 'object') ? clone(spec.images) : null,
      activityTitles: multiTitles || ((spec && spec.activityTitles && typeof spec.activityTitles === 'object') ? clone(spec.activityTitles) : null),
      extraMeta: (spec && spec.extraMeta && typeof spec.extraMeta === 'object') ? clone(spec.extraMeta) : null,
    };
  }

  function resolveActivityRuntime(activity, builders, loader) {
    var src = resolveSourceForActivity(activity);
    if (src === 'choice' && builders.sortWrite && builders.sortWrite.ADAPTERS && builders.sortWrite.ADAPTERS[activity]) {
      return { source: 'choice', adapter: builders.sortWrite.ADAPTERS[activity], extraCss: builders.sortWrite.EXTRA_CSS || '', extraLabels: null, needsWsCore: false };
    }
    if (src === 'maze' && builders.maze && builders.maze.ADAPTERS && builders.maze.ADAPTERS[activity]) {
      return { source: 'maze', adapter: builders.maze.ADAPTERS[activity], extraCss: builders.maze.EXTRA_CSS || '', extraLabels: builders.maze.MAZE_LABELS || null, needsWsCore: false };
    }
    if (src === 'manipulatives' && builders.manipulatives && builders.manipulatives.ADAPTERS && builders.manipulatives.ADAPTERS[activity]) {
      return { source: 'manipulatives', adapter: builders.manipulatives.ADAPTERS[activity], extraCss: builders.manipulatives.EXTRA_CSS || '', extraLabels: null, needsWsCore: false };
    }
    if (src === 'stemLab' && builders.stemLab && builders.stemLab.ADAPTERS && builders.stemLab.ADAPTERS[activity]) {
      return { source: 'stemLab', adapter: builders.stemLab.ADAPTERS[activity], extraCss: builders.stemLab.EXTRA_CSS || '', extraLabels: null, needsWsCore: false };
    }
    if (src === 'lifeSkills' && builders.lifeSkills && builders.lifeSkills.ADAPTERS && builders.lifeSkills.ADAPTERS[activity]) {
      return { source: 'lifeSkills', adapter: builders.lifeSkills.ADAPTERS[activity], extraCss: builders.lifeSkills.EXTRA_CSS || '', extraLabels: null, needsWsCore: false };
    }
    if (src === 'sel' && builders.sel && builders.sel.ADAPTERS && builders.sel.ADAPTERS[activity]) {
      return { source: 'sel', adapter: builders.sel.ADAPTERS[activity], extraCss: builders.sel.EXTRA_CSS || '', extraLabels: null, needsWsCore: false };
    }
    if (src === 'aac' && builders.aac && builders.aac.ADAPTERS && builders.aac.ADAPTERS[activity]) {
      return { source: 'aac', adapter: builders.aac.ADAPTERS[activity], extraCss: builders.aac.EXTRA_CSS || '', extraLabels: null, needsWsCore: false };
    }
    if (src === 'morphology' && builders.morphology && builders.morphology.ADAPTERS) {
      var mAdapter = builders.morphology.ADAPTERS[activity] || null;
      if (mAdapter) {
        return { source: 'morphology', adapter: mAdapter, extraCss: builders.morphology.EXTRA_CSS || '', extraLabels: mAdapter.labels || null, needsWsCore: false };
      }
    }
    if (src === 'comprehension' && builders.comprehension && builders.comprehension.ADAPTERS) {
      var cAdapter = builders.comprehension.ADAPTERS[activity] || null;
      if (cAdapter) {
        return { source: 'comprehension', adapter: cAdapter, extraCss: builders.comprehension.EXTRA_CSS || '', extraLabels: cAdapter.labels || null, needsWsCore: false };
      }
    }
    if (src === 'grammar' && builders.grammar && builders.grammar.ADAPTERS) {
      var gAdapter = builders.grammar.ADAPTERS[activity] || null;
      if (gAdapter) {
        return { source: 'grammar', adapter: gAdapter, extraCss: builders.grammar.EXTRA_CSS || '', extraLabels: gAdapter.labels || null, needsWsCore: false };
      }
    }
    if (src === 'mathPlacement' && builders.mathPlacement && builders.mathPlacement.ADAPTERS) {
      var mpAdapter = builders.mathPlacement.ADAPTERS[activity] || null;
      if (mpAdapter) {
        return { source: 'mathPlacement', adapter: mpAdapter, extraCss: builders.mathPlacement.EXTRA_CSS || '', extraLabels: mpAdapter.labels || null, needsWsCore: false };
      }
    }
    if (src === 'mathSecondary' && builders.mathSecondary && builders.mathSecondary.ADAPTERS) {
      var msAdapter = builders.mathSecondary.ADAPTERS[activity] || null;
      if (msAdapter) {
        var msMrCss = (root && root.AlloPacketMathRender && typeof root.AlloPacketMathRender.MATH_RENDER_CSS === 'string')
          ? ('\n' + root.AlloPacketMathRender.MATH_RENDER_CSS)
          : '';
        return { source: 'mathSecondary', adapter: msAdapter, extraCss: (builders.mathSecondary.EXTRA_CSS || '') + msMrCss, extraLabels: msAdapter.labels || null, needsWsCore: false };
      }
    }
    if (src === 'exitTicket') {
      return { source: 'exitTicket', adapter: EXIT_TICKET_ADAPTER, extraCss: EXIT_TICKET_CSS, extraLabels: EXIT_TICKET_ADAPTER.labels, needsWsCore: false };
    }
    if (loader && loader.CHECK_ADAPTERS && loader.CHECK_ADAPTERS[activity]) {
      return { source: 'builtin', adapter: loader.CHECK_ADAPTERS[activity], extraCss: '', extraLabels: null, needsWsCore: false, isCheckAdapter: true };
    }
    if (loader && loader.ADAPTERS && loader.ADAPTERS[activity]) {
      return { source: 'wordSounds', adapter: null, extraCss: '', extraLabels: null, needsWsCore: true, isBuiltinWs: true };
    }
    return null;
  }

  // Wave 152 (P0): Restrict media-key rewriting strictly to media reference fields so bare keys like 'cat' never corrupt word/answer/id/text.
  var AUDIO_REF_KEYS = {
    audio: true, wordAudio: true, askAudio: true, choiceAudio: true, sayAudio: true, a: true,
    audioId: true, audioKey: true, sound: true, clip: true, clips: true,
    promptAudio: true, introAudio: true, answerAudio: true, letterAudio: true, lowerAudio: true,
    sentenceAudio: true, readBack: true, audios: true, instruction: true, phonemeClips: true,
    sounds: true, question: true, units: true, prompt: true
  };
  var IMAGE_REF_KEYS = { image: true, imageId: true, wordPicture: true, img: true, picture: true, pic: true, media: true, imageKey: true, diagram: true };
  function rewriteMediaRefs(node, audioMap, imageMap, depth, parentKey) {
    if ((depth || 0) > 12 || node == null) return node;
    if (typeof node === 'string') {
      if (parentKey && AUDIO_REF_KEYS[parentKey] && audioMap && Object.prototype.hasOwnProperty.call(audioMap, node)) return audioMap[node];
      if (parentKey && IMAGE_REF_KEYS[parentKey] && imageMap && Object.prototype.hasOwnProperty.call(imageMap, node)) return imageMap[node];
      return node;
    }
    if (Array.isArray(node)) {
      return node.map(function (el) { return rewriteMediaRefs(el, audioMap, imageMap, (depth || 0) + 1, parentKey); });
    }
    if (typeof node === 'object') {
      var out = {};
      Object.keys(node).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        out[k] = rewriteMediaRefs(node[k], audioMap, imageMap, (depth || 0) + 1, k);
      });
      return out;
    }
    return node;
  }

  function isSafeSvgDataUri(uri) {
    if (typeof uri !== 'string' || uri.length > 512 * 1024) return false;
    if (!/^data:image\/svg\+xml(?:;[a-z0-9._+-]+(?:=[^;,\s]+)?)*(?:;base64)?,/i.test(uri)) return false;
    var comma = uri.indexOf(',');
    if (comma < 0) return false;
    var head = uri.slice(0, comma).toLowerCase();
    var body = uri.slice(comma + 1);
    var decoded = '';
    try {
      if (/;base64/i.test(head)) {
        if (typeof atob === 'function') decoded = atob(body.replace(/\s+/g, ''));
        else if (typeof Buffer !== 'undefined') decoded = Buffer.from(body, 'base64').toString('utf8');
        else return false;
      } else {
        decoded = decodeURIComponent(body);
      }
    } catch (_) {
      return false;
    }
    if (!decoded || decoded.length > 512 * 1024) return false;
    var trimmed = decoded.replace(/^\uFEFF/, '').replace(/^(?:\s*<\?xml[\s\S]*?\?>|\s*<!--[\s\S]*?-->)+/i, '').trim();
    if (!/^<svg\b/i.test(trimmed) || !/<\/svg>\s*$/i.test(trimmed)) return false;
    if (/<!(?:DOCTYPE|ENTITY)\b/i.test(trimmed)) return false;
    if (/<\s*(?:[a-z0-9_-]+:)?(?:script|foreignObject|iframe|frame|object|embed|set|animate|animateTransform|animateMotion|handler|listener|use|style|meta|link|base)\b/i.test(trimmed)) return false;
    if (/[\s\/]on[a-z]+\s*=/i.test(trimmed)) return false;
    if (/\bxml:base\s*=/i.test(trimmed)) return false;
    if (/&#/i.test(trimmed)) return false;
    if (/javascript\s*:|vbscript\s*:|data\s*:\s*(?:text\/html|image\/svg\+xml|application\/xhtml\+xml)/i.test(trimmed)) return false;
    if (/(?:[a-z0-9_-]+:)?href\s*=\s*['"]?\s*(?:https?:|\/\/|javascript:|vbscript:|data:)/i.test(trimmed)) return false;
    if (/src\s*=\s*['"]?\s*(?:https?:|\/\/|javascript:|data:)/i.test(trimmed)) return false;
    if (/@import\b|(?:url|image-set)\s*\(\s*['"]?\s*(?:https?:|\/\/|javascript:|data:)/i.test(trimmed)) return false;
    return true;
  }

  function cleanMediaMap(raw, prefixRe, checkSvg) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var v = raw[k];
      if (typeof v !== 'string' || !prefixRe.test(v)) return;
      if (checkSvg && /^data:image\/svg\+xml/i.test(v) && !isSafeSvgDataUri(v)) return;
      out[k] = v;
    });
    return out;
  }

  function importPacketAsStage(input, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var verify = o.verifyCore || root.AlloPacketVerify;
    var fail = function (why) { return { ok: false, why: why }; };
    if (!verify || typeof verify.readParts !== 'function') {
      return fail('This page could not load the file reader. Load the page again.');
    }
    var parts = verify.readParts(input);
    if (parts.refused === 'too_big') return fail('This file is larger than 60 MB.');
    if (parts.refused === 'empty') return fail('This file is empty.');
    if (parts.refused) return fail('This browser could not read that file.');
    if (parts.kind === 'results') return fail('That is a student results file, not an activity packet. Open results on Add up results.');
    if (!parts.ok || !parts.lesson) return fail('That file is not an AlloFlow packet (.html).');
    var lesson = parts.lesson;
    var blocks = (Array.isArray(lesson.blocks) ? lesson.blocks : []).filter(function (b) {
      return b && typeof b === 'object' && b.activity && b.activity !== 'playlist_roadmap' && Array.isArray(b.items) && b.items.length > 0;
    });
    if (!blocks.length) return fail('That packet has no activity items to add.');
    if (lesson.playlist && Array.isArray(lesson.playlist.stages) && lesson.playlist.stages.length >= MIN_STAGES) {
      return fail('That file is already a Unit Playlist. Use Open a file I made at the top to edit it.');
    }
    var firstAct = String(blocks[0].activity || '');
    if (firstAct === 'sound_check' || firstAct === 'word_reading_cat') {
      return fail('Adaptive Sound Skills Check and Word Reading CAT use standalone branching engines and cannot be combined into a playlist.');
    }
    var hasSealedCheckItems = lesson.mode === 'probe' && blocks.some(function (b) {
      return (b.items || []).some(function (it) {
        return it && typeof it === 'object' && (!!it.sealed || (typeof it.key === 'string' && it.key.length >= 12 && it.answer === undefined));
      });
    });
    if (hasSealedCheckItems) {
      return fail('Sealed Check files cannot be combined into a Unit Playlist because their answers are locked. Import a Practice packet instead, or run the Check file by itself.');
    }
    var primaryMeta = describeActivity(firstAct);
    var totalItems = blocks.reduce(function (n, b) { return n + b.items.length; }, 0);
    var audio = cleanMediaMap(lesson.audio, /^data:audio\/[a-z0-9.+-]+;base64,/i, false);
    var images = cleanMediaMap(lesson.images, /^data:image\/[a-z0-9.+-]+(?:;[a-z0-9._+-]+(?:=[^;,]+)?)*(?:;base64)?,/i, true);
    var title = str(lesson.title || (parts.manifest && parts.manifest.title) || (primaryMeta && primaryMeta.label) || firstAct, 80);
    var domain = (primaryMeta && primaryMeta.domain) || 'Imported Packet';
    var extraMeta = {};
    if (lesson.showLetters === true) extraMeta.showLetters = true;
    if (lesson.glossary && typeof lesson.glossary === 'object') extraMeta.glossary = clone(lesson.glossary);
    if (lesson.pos && typeof lesson.pos === 'object') extraMeta.pos = clone(lesson.pos);
    if (lesson.feedback && typeof lesson.feedback === 'object') extraMeta.feedback = clone(lesson.feedback);

    return {
      ok: true,
      needsWordSoundsCore: blocks.some(function (b) { return resolveSourceForActivity(b.activity) === 'wordSounds'; }),
      needsAac: blocks.some(function (b) { return b.activity === 'aac_board'; }),
      stage: {
        stageId: '',
        importedPacket: true,
        mode: lesson.mode === 'probe' ? 'probe' : 'practice',
        source: blocks.length === 1 ? ((primaryMeta && primaryMeta.source) || 'imported') : 'imported',
        activity: firstAct,
        starterId: '',
        domain: domain,
        label: title,
        summary: 'Imported packet (' + totalItems + (totalItems === 1 ? ' item' : ' items') + ')',
        maxItems: 0,
        items: clone(blocks[0].items),
        blocks: blocks.map(function (b) { return { activity: String(b.activity), items: clone(b.items) }; }),
        audio: audio,
        images: images,
        activityTitles: (lesson.activityTitles && typeof lesson.activityTitles === 'object') ? clone(lesson.activityTitles) : {},
        extraMeta: extraMeta,
      },
    };
  }

  function mergeReadAloudClipsForSources(sourcesUsed, explicitClips) {
    if (explicitClips && typeof explicitClips === 'object' && explicitClips.clips) return explicitClips;
    var reg = root && root.AlloPacketReadAloudClips;
    if (!reg || typeof reg !== 'object') return null;
    var keyMap = {
      manipulatives: 'manipulatives',
      stemLab: 'stem_lab',
      lifeSkills: 'life_skills',
      mathSecondary: 'math_secondary',
      mathPlacement: 'math_secondary',
    };
    var merged = { clips: {}, modes: {}, spoken: {}, glue: [], voice: '', humanReviewed: false };
    var count = 0;
    var spokenCount = 0;
    (sourcesUsed || []).forEach(function (src) {
      var rk = keyMap[src];
      var store = rk && reg[rk];
      if (!store || typeof store !== 'object' || !store.clips) return;
      if (!merged.voice && store.voice) merged.voice = store.voice;
      if (Array.isArray(store.glue)) store.glue.forEach(function (g) { if (merged.glue.indexOf(g) < 0) merged.glue.push(g); });
      Object.keys(store.clips).forEach(function (k) {
        if (!Object.prototype.hasOwnProperty.call(merged.clips, k)) {
          merged.clips[k] = store.clips[k];
          if (store.modes && store.modes[k]) merged.modes[k] = store.modes[k];
          count++;
        }
      });
      if (store.spoken && typeof store.spoken === 'object') {
        Object.keys(store.spoken).forEach(function (sk) {
          if (!Object.prototype.hasOwnProperty.call(merged.spoken, sk)) {
            merged.spoken[sk] = store.spoken[sk];
            spokenCount++;
          }
        });
      }
    });
    if (!spokenCount) delete merged.spoken;
    return count ? merged : null;
  }

  function normalizeGlossary(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 80).forEach(function (k) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var term = str(k, 80);
      var map = raw[k];
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype' || !map || typeof map !== 'object' || Array.isArray(map)) return;
      var kept = {};
      Object.keys(map).forEach(function (lang) {
        if (/^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps)$/.test(lang) && typeof map[lang] === 'string' && map[lang].trim()) {
          kept[lang] = str(map[lang], 180);
        }
      });
      if (Object.keys(kept).length) out[term] = kept;
    });
    return out;
  }

  function resolveStageSpecs(cfg) {
    var arc = cfg.arcId ? arcById(cfg.arcId) : null;
    if (Array.isArray(cfg.stages) && cfg.stages.length) {
      return {
        arc: arc,
        specs: cfg.stages.map(function (st) {
          return typeof st === 'string' ? { stageId: st } : st;
        }),
      };
    }
    var pickedArc = arc || STARTER_ARCS[0];
    return {
      arc: pickedArc,
      specs: pickedArc.stageIds.map(function (id) { return { stageId: id }; }),
    };
  }

  function assemblePlaylist(options) {
    var cfg = options && typeof options === 'object' ? options : {};
    var builders = resolveBuilders(cfg.builders);
    var loader = cfg.loader || (root && root.AlloWordSoundsTakeHome) || null;
    var resolved = resolveStageSpecs(cfg);
    var specs = resolved.specs;
    if (specs.length < MIN_STAGES || specs.length > MAX_STAGES) {
      throw new Error('A unit playlist needs between ' + MIN_STAGES + ' and ' + MAX_STAGES + ' stages.');
    }

    var builtStages = specs.map(function (sp) { return buildStagePayload(sp, builders); });
    var adaptiveOn = cfg.adaptiveScaffold !== false;
    var title = str(cfg.title || (resolved.arc && resolved.arc.title) || 'Unit Learning Playlist', 80);

    var homeLanguages = Array.isArray(cfg.homeLanguages)
      ? cfg.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps)$/.test(c); })
      : [];
    var bilingualGlossary = normalizeGlossary(cfg.bilingualGlossary);
    var hasGlossary = Object.keys(bilingualGlossary).length > 0;

    // Assign globally unique item IDs across stages, namespace imported media, and attach adaptive skill tags/hints.
    var seenIds = Object.create(null);
    var stretchMap = {};
    var blocks = [];
    var stageMeta = [];
    var actCounts = Object.create(null);
    var mergedAudio = {};
    var mergedImages = {};
    var mergedFeedback = { correct: [], retry: null };
    var mergedReadAlongMeta = {};
    var needsWsCore = false;

    builtStages.forEach(function (st) {
      var stBlocks = (st.blocks && st.blocks.length) ? st.blocks : [{ activity: st.activity, items: st.items }];
      stBlocks.forEach(function (b) {
        actCounts[b.activity] = (actCounts[b.activity] || 0) + 1;
      });
    });

    builtStages.forEach(function (st, sIdx) {
      var audioMap = null;
      var imageMap = null;
      if (st.audio && Object.keys(st.audio).length) {
        audioMap = Object.create(null);
        Object.keys(st.audio).forEach(function (k) {
          var nk = 'st' + (sIdx + 1) + '_' + k;
          audioMap[k] = nk;
          mergedAudio[nk] = st.audio[k];
        });
      }
      if (st.images && Object.keys(st.images).length) {
        imageMap = Object.create(null);
        Object.keys(st.images).forEach(function (k) {
          var nk = 'st' + (sIdx + 1) + '_' + k;
          imageMap[k] = nk;
          mergedImages[nk] = st.images[k];
        });
      }
      if (st.extraMeta) {
        if (st.extraMeta.showLetters) mergedReadAlongMeta.showLetters = true;
        if (st.extraMeta.glossary && !mergedReadAlongMeta.glossary) {
          mergedReadAlongMeta.glossary = (audioMap || imageMap)
            ? rewriteMediaRefs(clone(st.extraMeta.glossary), audioMap, imageMap, 0)
            : clone(st.extraMeta.glossary);
        }
        if (st.extraMeta.pos && !mergedReadAlongMeta.pos) mergedReadAlongMeta.pos = clone(st.extraMeta.pos);
        if (st.extraMeta.feedback && audioMap) {
          if (Array.isArray(st.extraMeta.feedback.correct) && !mergedFeedback.correct.length) {
            mergedFeedback.correct = st.extraMeta.feedback.correct.map(function (k) { return audioMap[k] || k; });
          }
          if (st.extraMeta.feedback.retry && !mergedFeedback.retry) {
            mergedFeedback.retry = audioMap[st.extraMeta.feedback.retry] || st.extraMeta.feedback.retry;
          }
        }
      }

      var isStageCheck = st.mode === 'probe' || st.mode === 'check';
      var stBlocks = (st.blocks && st.blocks.length) ? st.blocks : [{ activity: st.activity, items: st.items }];
      var stageItemCount = 0;
      stBlocks.forEach(function (b) {
        var cleanItems = b.items.map(function (orig, iIdx) {
          var it = (audioMap || imageMap) ? rewriteMediaRefs(clone(orig), audioMap, imageMap, 0) : clone(orig);
          var rawId = str(it.id, 40) || (b.activity + '-' + (iIdx + 1));
          if (seenIds[rawId]) rawId = 's' + (sIdx + 1) + '-' + rawId;
          seenIds[rawId] = true;
          it.id = rawId;
          if (b.activity === 'exit_ticket') {
            if (!it.word && it.prompt) it.word = str(it.prompt, 80);
            if (!it.target && it.answer != null && it.answer !== '') it.target = str(it.answer, 80);
          }
          if (isStageCheck) {
            delete it.workedExample;
            delete it.hint;
            delete it.hints;
            if (Array.isArray(it.pathways)) {
              it.pathways.forEach(function (pw) {
                if (pw && pw.data && typeof pw.data === 'object') {
                  delete pw.data.workedExample;
                  delete pw.data.hint;
                  delete pw.data.hints;
                }
              });
            }
          } else if (adaptiveOn) {
            if (!it.skill && !it.skillTag) it.skill = b.activity;
            if (!it.hint) it.hint = 'Re-read the prompt carefully and check each part of your answer before trying again.';
          }
          return it;
        });
        stageItemCount += cleanItems.length;
        blocks.push({ activity: b.activity, items: cleanItems });
      });

      stageMeta.push({
        stageId: st.stageId,
        source: st.source,
        activity: st.activity,
        starterId: st.starterId,
        unitId: st.unitId || undefined,
        domain: st.domain,
        label: st.label,
        summary: st.summary || '',
        mode: st.mode || undefined,
        maxItems: st.maxItems,
        itemCount: stageItemCount,
        importedPacket: !!st.importedPacket,
        blockCount: stBlocks.length,
      });
      if (adaptiveOn && !isStageCheck && Array.isArray(st.stretchItems) && st.stretchItems.length) {
        var kind = st.stretchActivity || st.activity;
        // The roadmap occupies block 0. Keep the extension tied to the
        // last matching block of this stage if the subject occurs twice.
        var targetBlock = blocks.length;
        if (st.stretchActivity) {
          while (targetBlock > blocks.length - stBlocks.length && blocks[targetBlock - 1].activity !== kind) targetBlock--;
          if (targetBlock <= blocks.length - stBlocks.length) return;
        }
        stretchMap[kind] = (stretchMap[kind] || []).concat(st.stretchItems.slice(0, 2).map(function (si, siIdx) {
          var cp = (audioMap || imageMap) ? rewriteMediaRefs(clone(si), audioMap, imageMap, 0) : clone(si);
          cp.id = str(cp.id, 40) || ('stretch-' + kind + '-' + (siIdx + 1));
          if (st.stretchActivity) { cp.activity = kind; cp.blockIndex = targetBlock; }
          return cp;
        }));
      }
    });

    var allStagesCheck = stageMeta.length > 0 && stageMeta.every(function (m) {
      return m && (m.mode === 'probe' || m.mode === 'check');
    });

    // Prepend Stage 0 Visual Roadmap Banner block.
    var roadmapBlock = {
      activity: 'playlist_roadmap',
      items: [{
        id: 'pl-roadmap',
        word: title,
        prompt: 'Follow the ' + stageMeta.length + ' stages below in order. Your progress saves on this device as you go.',
        stages: stageMeta.map(function (m) {
          return { domain: m.domain, label: m.label, itemCount: m.itemCount, activity: m.activity };
        }),
        adaptiveScaffold: adaptiveOn && !allStagesCheck,
      }],
    };
    var allBlocks = [roadmapBlock].concat(blocks);

    // Selectively collect ONLY adapters, CSS, and labels for used stages + stretch items.
    var extraAdapters = { playlist_roadmap: ROADMAP_ADAPTER };
    var cssParts = [ROADMAP_CSS];
    var seenSources = Object.create(null);
    var mergedLabels = {};
    var activityTitles = { playlist_roadmap: 'Unit Roadmap' };

    builtStages.forEach(function (st, sIdx) {
      var stBlocks = (st.blocks && st.blocks.length) ? st.blocks : [{ activity: st.activity, items: st.items }];
      stBlocks.forEach(function (b) {
        var act = b.activity;
        var rt = st.adapter && act === st.activity
          ? { source: st.source, adapter: st.adapter, extraCss: st.extraCss, extraLabels: st.extraLabels, needsWsCore: false }
          : resolveActivityRuntime(act, builders, loader);
        if (!rt) {
          throw new Error('Playlist stage activity "' + act + '" is missing its required builder.');
        }
        if (rt.needsWsCore) needsWsCore = true;
        if (rt.adapter && !extraAdapters[act]) {
          extraAdapters[act] = rt.adapter;
        }
        if (rt.extraCss && !seenSources[rt.source]) {
          seenSources[rt.source] = true;
          cssParts.push(rt.extraCss);
        } else if (rt.source && !seenSources[rt.source]) {
          seenSources[rt.source] = true;
        }
        if (rt.extraLabels) {
          Object.assign(mergedLabels, rt.extraLabels);
        }
        var stageHeading = actCounts[act] === 1
          ? ('Stage ' + (sIdx + 1) + ' of ' + builtStages.length + ': ' + (stBlocks.length === 1 ? st.label : ((st.activityTitles && st.activityTitles[act]) || st.label)))
          : ((st.activityTitles && st.activityTitles[act]) || (rt.adapter && rt.adapter.title) || st.label);
        activityTitles[act] = stageHeading;
        mergedLabels[act + '_title'] = stageHeading;
      });
    });

    var introStages = stageMeta.map(function (m, i) { return (i + 1) + '. ' + m.label; }).join(' ');
    mergedLabels.intro = 'This ' + stageMeta.length + '-stage offline unit playlist runs without AI or internet: ' + introStages + '.';

    var basis = JSON.stringify({
      v: VERSION,
      title: title,
      stages: stageMeta,
      adaptiveScaffold: adaptiveOn,
      homeLanguages: homeLanguages,
      bilingualGlossary: bilingualGlossary,
      stationMode: !!cfg.stationMode,
    });
    // A changed prompt, option, key or passage must change the revision.
    // Keep catalog IDs stable for weekly return matching. Exclude recorded media.
    var readingContent = allBlocks.filter(function (b) {
      return /^(?:comp_|gram_|morph_)/.test(b.activity);
    });
    var offered = new Set();
    Object.keys(stretchMap).forEach(function (kind) {
      if (!/^(?:gram_|morph_)/.test(kind)) return;
      stretchMap[kind] = stretchMap[kind].filter(function (q) {
        if (seenIds[q.id] || offered.has(q.id)) return false;
        offered.add(q.id);
        return true;
      });
      if (stretchMap[kind].length) readingContent.push({ activity: kind, extensions: stretchMap[kind] });
      else delete stretchMap[kind];
    });
    var readingVersion = JSON.stringify(readingContent, function (k, v) {
      if (/audio|clip|image/i.test(k) || (typeof v === 'string' && /^data:(audio|image)\//.test(v))) return undefined;
      return v;
    });
    var rev = readingContent.length ? 'r3-' + fnv1a(basis + readingVersion) : 'p' + fnv1a(basis);
    // A weekly unit keeps its catalog ID through both CSV and JSON. Different
    // school tracks share learner-facing titles. The revision still distinguishes versions.
    var lessonId = typeof cfg.weeklyPackId === 'string' && /^oer_(hs|ms)_t[123]_w(1[0-2]|[1-9])$/.test(cfg.weeklyPackId)
      ? cfg.weeklyPackId
      : slug(title, 34) + '-playlist-' + (readingContent.length ? rev : rev.slice(0, 5));

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: lessonId,
      revision: rev,
      title: title,
      language: 'en',
      mode: 'practice',
      blocks: allBlocks,
      activityTitles: activityTitles,
      audio: mergedAudio,
      images: mergedImages,
      feedback: mergedFeedback,
      playlist: {
        version: VERSION,
        arcId: resolved.arc ? resolved.arc.id : '',
        stages: stageMeta,
      },
    };
    if (mergedReadAlongMeta.showLetters) lesson.showLetters = true;
    if (mergedReadAlongMeta.glossary) lesson.glossary = mergedReadAlongMeta.glossary;
    if (mergedReadAlongMeta.pos) lesson.pos = mergedReadAlongMeta.pos;
    if (adaptiveOn && !allStagesCheck) {
      lesson.adaptiveScaffold = { missThreshold: 2, streakThreshold: 4, maxReinforcements: 4 };
      if (Object.keys(stretchMap).length) lesson.stretchItems = stretchMap;
    }
    if (homeLanguages.length) lesson.homeLanguages = homeLanguages;
    if (lesson.mode !== 'probe' && !allStagesCheck && hasGlossary) lesson.bilingualGlossary = bilingualGlossary;
    if (cfg.stationMode === true) lesson.stationMode = true;

    return {
      lesson: lesson,
      extraAdapters: extraAdapters,
      extraCss: cssParts.join('\n'),
      labels: mergedLabels,
      stages: stageMeta,
      allStagesCheck: allStagesCheck,
      sourcesUsed: Object.keys(seenSources),
      needsWsCore: needsWsCore,
    };
  }

  function lessonFromPlaylist(options) {
    return assemblePlaylist(options).lesson;
  }

  function buildPlaylistPacket(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = resolveLoader(opts.loader);
    var builders = resolveBuilders(opts.builders);
    var assembled = assemblePlaylist(Object.assign({}, opts, { loader: loader, builders: builders }));
    var lesson = assembled.lesson;
    var isProbe = lesson.mode === 'probe' || assembled.allStagesCheck === true;
    if (isProbe && lesson.bilingualGlossary) delete lesson.bilingualGlossary;
    var rawLangs = opts.homeLanguages != null ? opts.homeLanguages : lesson.homeLanguages;
    var hasLangs = Array.isArray(rawLangs) ? rawLangs.length > 0 : !!(typeof rawLangs === 'string' && rawLangs.trim());
    var rawGloss = isProbe ? null : (opts.bilingualGlossary != null ? opts.bilingualGlossary : lesson.bilingualGlossary);
    var hasGloss = !isProbe && !!(rawGloss && typeof rawGloss === 'object' && Object.keys(rawGloss).length > 0);
    var readAloudOn = isProbe
      ? (opts.allowReadAloudInCheck === true || opts.readAloud === true)
      : (opts.readAloud !== false);
    var extraAdapters = Object.assign({}, assembled.extraAdapters);
    var extraCss = assembled.extraCss;
    if (readAloudOn && assembled.sourcesUsed.indexOf('choice') >= 0 && builders.choice && typeof builders.choice.wrapChoiceAdapters === 'function') {
      var choiceMap = {};
      ['concept_sort', 'sequence_order', 'tiered_writing', 'choice_board'].forEach(function (cid) {
        if (extraAdapters[cid]) choiceMap[cid] = extraAdapters[cid];
      });
      if (Object.keys(choiceMap).length) {
        Object.assign(extraAdapters, builders.choice.wrapChoiceAdapters(choiceMap, false));
        if (builders.choice.READ_ALOUD_CSS) extraCss = extraCss + '\n' + builders.choice.READ_ALOUD_CSS;
      }
    }
    var readAloudClips = readAloudOn ? mergeReadAloudClipsForSources(assembled.sourcesUsed, opts.readAloudClips) : null;
    if (readAloudOn && lesson && Array.isArray(lesson.blocks) && (assembled.sourcesUsed.indexOf('mathSecondary') >= 0 || assembled.sourcesUsed.indexOf('mathPlacement') >= 0)) {
      var mathRender = opts.mathRender || (root && root.AlloPacketMathRender) || null;
      var sbAudio = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
      var spLang = Array.isArray(rawLangs) && rawLangs.length === 1 ? String(rawLangs[0] || 'en') : 'en';
      var clipKeyFn = loader && typeof loader.readAloudClipKey === 'function' ? loader.readAloudClipKey : null;
      lesson.blocks.forEach(function (blk) {
        if (!blk || !/^(?:math_sec_|math_placement_|math_visual_)/.test(String(blk.activity || ''))) return;
        (blk.items || []).forEach(function (it) {
          if (!it || !it.prompt || it.spokenPrompt) return;
          if (spLang === 'en' && readAloudClips && readAloudClips.spoken && clipKeyFn) {
            var ck = clipKeyFn(it.prompt);
            if (ck && readAloudClips.spoken[ck]) { it.spokenPrompt = readAloudClips.spoken[ck]; return; }
          }
          if (mathRender && typeof mathRender.toSpokenMath === 'function') {
            try { it.spokenPrompt = mathRender.toSpokenMath(it.prompt, spLang, sbAudio); } catch (_) {}
          }
        });
      });
    }

    var buildOpts = {
      core: assembled.needsWsCore ? (opts.core || root.WS_CORE || (typeof root.createWordSoundsCore === 'function' ? root.createWordSoundsCore() : undefined)) : opts.core,
      extraAdapters: extraAdapters,
      extraCss: extraCss,
      labels: Object.assign({}, assembled.labels, opts.labels || {}),
      adaptiveScaffold: lesson.adaptiveScaffold || false,
      readAloud: readAloudOn,
      readAloudClips: readAloudClips || undefined,
      qrPublicKey: opts.qrPublicKey,
      qrCrypto: opts.qrCrypto,
      stationMode: opts.stationMode === true || lesson.stationMode === true,
      homeLanguages: hasLangs ? rawLangs : undefined,
      bilingualGlossary: hasGloss ? rawGloss : undefined,
      stationBilingual: opts.stationBilingual || root.AlloPacketStationBilingual,
    };

    var baseHtml = withSpeechManifest(loader.buildHtml(lesson, buildOpts));
    var cleanLearner = codeName(opts.learner || '');
    var html = cleanLearner ? withCodeName(baseHtml, cleanLearner) : baseHtml;
    var plain = fileName(lesson.title, '');
    var name = fileName(lesson.title, cleanLearner);
    var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(html).length : html.length;
    var itemCount = lesson.blocks.reduce(function (n, b) {
      return n + (b.activity === 'playlist_roadmap' ? 0 : (Array.isArray(b.items) ? b.items.length : 0));
    }, 0);

    return {
      html: html,
      baseHtml: baseHtml,
      bytes: bytes,
      lesson: lesson,
      name: name,
      plain: plain,
      learner: cleanLearner,
      stages: assembled.stages,
      sourcesUsed: assembled.sourcesUsed,
      mode: 'practice',
      itemCount: itemCount,
      revision: lesson.revision,
    };
  }

  function readPlaylistPacket(input, verifyCore) {
    var verify = verifyCore || root.AlloPacketVerify;
    var fail = function (kind, why, page) {
      return { ok: false, kind: kind, why: why, page: page || null, notes: [] };
    };
    if (!verify || typeof verify.readParts !== 'function') {
      return fail('other', 'This page could not load the file reader. Load the page again.');
    }
    var parts = verify.readParts(input);
    if (parts.refused === 'too_big') return fail('other', 'This file is larger than 60 MB.');
    if (parts.refused === 'empty') return fail('other', 'This file is empty.');
    if (parts.refused) return fail('other', 'This browser could not read the file.');
    if (parts.kind === 'results') {
      return fail('results', 'This is a results file, not a unit playlist. Add up results reads it.', { href: 'packets-results.html', name: 'Add up results' });
    }
    if (!parts.ok || !parts.lesson) {
      return fail('other', 'This is not a packet file made with this page. Choose the .html file you saved in step 3.');
    }
    var lesson = parts.lesson;
    var manifest = parts.manifest || {};
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
    var isPlaylist = !!(lesson.playlist && Array.isArray(lesson.playlist.stages) && lesson.playlist.stages.length >= MIN_STAGES)
      || (blocks.length >= MIN_STAGES + 1 && blocks[0] && blocks[0].activity === 'playlist_roadmap');
    if (!isPlaylist) {
      return fail('other', 'This packet is not a multi-stage unit playlist. Open it in the maker page that built it.', { href: 'packets.html', name: 'Packets home' });
    }
    var stageBlocks = blocks.filter(function (b) { return b && b.activity !== 'playlist_roadmap' && Array.isArray(b.items); });
    var metaList = (lesson.playlist && Array.isArray(lesson.playlist.stages)) ? lesson.playlist.stages : [];
    var lessonAudio = cleanMediaMap(lesson.audio, /^data:audio\/[a-z0-9.+-]+;base64,/i);
    var lessonImages = cleanMediaMap(lesson.images, /^data:image\/[a-z0-9.+-]+(?:;[a-z0-9._+-]+(?:=[^;,]+)?)*(?:;base64)?,/i, true);
    var stages = [];
    var blockCursor = 0;
    var stageCount = metaList.length || stageBlocks.length;
    for (var idx = 0; idx < stageCount && blockCursor < stageBlocks.length; idx++) {
      var m = metaList[idx] || {};
      var span = Math.max(1, Math.min(stageBlocks.length - blockCursor, Number(m.blockCount) || 1));
      var slice = stageBlocks.slice(blockCursor, blockCursor + span);
      blockCursor += span;
      var b0 = slice[0];
      var cat = m.stageId ? stageById(m.stageId) : null;
      var meta = describeActivity(b0.activity);
      var isImported = !!m.importedPacket || span > 1 || (resolveSourceForActivity(b0.activity) === 'builtin') || (resolveSourceForActivity(b0.activity) === 'wordSounds') || (resolveSourceForActivity(b0.activity) === 'aac');
      var stObj = {
        stageId: m.stageId || (cat ? cat.id : ''),
        source: m.source || (cat ? cat.source : '') || (meta ? meta.source : '') || resolveSourceForActivity(b0.activity),
        activity: b0.activity,
        starterId: m.starterId || (cat ? cat.starterId : '') || (meta ? meta.defaultStarterId : ''),
        unitId: m.unitId || undefined,
        domain: m.domain || (cat ? cat.domain : '') || (meta ? meta.domain : ''),
        label: str(m.label || (cat ? cat.label : '') || (meta ? meta.label : '') || b0.activity, 80),
        summary: str(m.summary || (cat ? cat.summary : '') || (meta ? meta.summary : ''), 180),
        maxItems: (m.maxItems != null && m.maxItems !== '') ? Math.max(0, Math.floor(Number(m.maxItems) || 0)) : 0,
        items: clone(b0.items),
      };
      if (m.mode === 'probe' || m.mode === 'check') stObj.mode = m.mode;
      else if (cat && (cat.mode === 'probe' || cat.mode === 'check')) stObj.mode = cat.mode;
      if (isImported) {
        stObj.importedPacket = true;
        stObj.blocks = slice.map(function (sb) { return { activity: sb.activity, items: clone(sb.items) }; });
        var prefix = 'st' + (idx + 1) + '_';
        var stAud = {}, stImg = {};
        Object.keys(lessonAudio).forEach(function (k) { if (k.indexOf(prefix) === 0) stAud[k] = lessonAudio[k]; });
        Object.keys(lessonImages).forEach(function (k) { if (k.indexOf(prefix) === 0) stImg[k] = lessonImages[k]; });
        if (Object.keys(stAud).length) stObj.audio = stAud;
        if (Object.keys(stImg).length) stObj.images = stImg;
        var stExtra = {};
        if (lesson.showLetters) stExtra.showLetters = true;
        if (lesson.glossary && typeof lesson.glossary === 'object' && slice.some(function (sb) { return sb && sb.activity === 'read_along'; })) {
          stExtra.glossary = clone(lesson.glossary);
        }
        if (lesson.pos && typeof lesson.pos === 'object' && slice.some(function (sb) { return sb && sb.activity === 'read_along'; })) {
          stExtra.pos = clone(lesson.pos);
        }
        if (lesson.feedback && typeof lesson.feedback === 'object') {
          var fbCor = Array.isArray(lesson.feedback.correct)
            ? lesson.feedback.correct.filter(function (k) { return typeof k === 'string' && k.indexOf(prefix) === 0; })
            : [];
          var fbRet = (typeof lesson.feedback.retry === 'string' && lesson.feedback.retry.indexOf(prefix) === 0) ? lesson.feedback.retry : '';
          if (fbCor.length || fbRet) stExtra.feedback = { correct: fbCor, retry: fbRet };
        }
        if (Object.keys(stExtra).length) stObj.extraMeta = stExtra;
      }
      stages.push(stObj);
    }
    var homeLanguages = [];
    if (lesson.bilingual && Array.isArray(lesson.bilingual.codes)) {
      homeLanguages = lesson.bilingual.codes.map(function (c) { return String(c || '').toLowerCase(); }).filter(Boolean);
    } else if (Array.isArray(lesson.homeLanguages)) {
      homeLanguages = lesson.homeLanguages.slice();
    }
    return {
      ok: true,
      kind: 'playlist',
      title: str(lesson.title || manifest.title, 80),
      arcId: (lesson.playlist && typeof lesson.playlist.arcId === 'string') ? lesson.playlist.arcId : '',
      stages: stages,
      adaptiveScaffold: !!lesson.adaptiveScaffold,
      homeLanguages: homeLanguages,
      bilingualGlossary: lesson.bilingual && lesson.bilingual.glossary && typeof lesson.bilingual.glossary === 'object' ? normalizeGlossary(lesson.bilingual.glossary) : {},
      stationMode: lesson.stationMode === true || manifest.stationMode === true,
      qrPublicKey: (lesson.qr && typeof lesson.qr.k === 'string') ? lesson.qr.k : '',
      learner: codeName(manifest.learner || ''),
      notes: [],
    };
  }

  function workspaceTypeForMathItem(it, act) {
    var k = String((it && it.kind) || '').toLowerCase();
    var a = String(act || '').toLowerCase();
    var p = String((it && it.prompt) || '').toLowerCase();
    if (k === 'slope_triangle' || /\bslope\b|coordinate|\by\s*=|graph\b/.test(p)) return 'coordinate_grid';
    if (k === 'ratio_table' || /\bratio\b|unit rate|proportion|percent/.test(p)) return 'ratio_table';
    if (k === 'data_plot' || /\bmedian\b|\bmean\b|\biqr\b|box plot|quartile/.test(p)) return 'data_plot';
    if (k === 'area_box' || a === 'manip_area_model') return 'area_model';
    if (k === 'number_line_signed' || k === 'inequality_ray' || a === 'manip_number_line') return 'number_line';
    if (a === 'manip_base_ten') return 'columns';
    if (a === 'manip_fraction_bars') return 'bar_model';
    if (k === 'equation_steps' || k === 'order_ops' || k === 'geometry_visual' || a === 'manip_balance_scale' || a === 'math_sec_algebra' || /\bsolve\b|equation|=/.test(p)) return 'equation_steps';
    return 'box';
  }

  function buildMathCompanionDocxModel(resultOrLesson, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var lesson = resultOrLesson && resultOrLesson.lesson ? resultOrLesson.lesson : resultOrLesson;
    if (!lesson || !Array.isArray(lesson.blocks)) return null;
    var stageMeta = (resultOrLesson && Array.isArray(resultOrLesson.stages))
      ? resultOrLesson.stages
      : ((lesson.playlist && Array.isArray(lesson.playlist.stages)) ? lesson.playlist.stages : []);
    var title = str(o.title || lesson.title || 'Math Unit Companion Handout', 110);
    var isCheck = o.mode === 'probe' || o.mode === 'check' || lesson.mode === 'probe';
    var homeLanguages = Array.isArray(o.homeLanguages)
      ? o.homeLanguages.slice()
      : (Array.isArray(lesson.homeLanguages) ? lesson.homeLanguages.slice() : []);
    var biLang = o.bilingualLang != null ? String(o.bilingualLang).trim().toLowerCase() : (homeLanguages[0] || '');
    var sb = o.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var glossary = isCheck ? undefined : (o.bilingualGlossary || lesson.bilingualGlossary || undefined);
    if (!isCheck && !glossary && biLang && sb && typeof sb.getMathGlossary === 'function') {
      try {
        var gRes = sb.getMathGlossary('secondary', biLang);
        if (gRes && gRes.glossary && Object.keys(gRes.glossary).length) glossary = gRes.glossary;
      } catch (_) {}
    }

    var sections = [];
    var workedExamples = [];
    var seenWorked = Object.create(null);
    var mathActRe = /^(?:math_sec_|math_visual_|math_placement_|manip_|math_rehearsal$|math_ccc$|math_computation$|missing_number$|quantity_discrimination$|stem_geometry_grid$|math_studio_worksheet$)/i;
    var blockMetaList = [];
    stageMeta.forEach(function (m) {
      var span = Math.max(1, Number(m && m.blockCount) || 1);
      for (var bi = 0; bi < span; bi++) blockMetaList.push(m || {});
    });
    var blockCursor = 0;

    lesson.blocks.forEach(function (blk) {
      if (!blk || blk.activity === 'playlist_roadmap') return;
      var meta = blockMetaList[blockCursor] || {};
      blockCursor++;
      var act = String(blk.activity || '');
      if (!mathActRe.test(act)) return;
      if (act === 'math_placement_summary') return;
      var rawItems = Array.isArray(blk.items) ? blk.items : [];
      if (!rawItems.length) return;
      var stIsCheck = isCheck || meta.mode === 'probe' || meta.mode === 'check';
      var secHeading = str(meta.label || (lesson.activityTitles && lesson.activityTitles[act]) || act, 90);
      var secWs = workspaceTypeForMathItem(rawItems[0], act);
      var secItems = [];

      rawItems.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        var promptTxt = str(it.prompt || it.question || it.word || '', 360);
        if (!promptTxt) return;
        var ansTxt = it.answer != null ? String(it.answer)
          : (it.target != null ? String(it.target)
            : (it.expected != null ? String(it.expected) : ''));
        var ws = workspaceTypeForMathItem(it, act);
        var outIt = {
          prompt: promptTxt,
          expression: it.expression ? str(it.expression, 200) : '',
          answer: str(ansTxt, 180),
          workspaceType: ws,
        };
        if (Array.isArray(it.choices) && it.choices.length) {
          outIt.choices = it.choices.map(function (c) {
            return typeof c === 'string' ? c : String((c && (c.text || c.label || c.value)) || '');
          }).filter(Boolean).slice(0, 6);
        }
        if (Array.isArray(it.solutionSteps) && it.solutionSteps.length) {
          outIt.steps = it.solutionSteps.slice(0, 6);
        } else if (it.rescue && Array.isArray(it.rescue.workedSteps) && it.rescue.workedSteps.length) {
          outIt.steps = it.rescue.workedSteps.slice(0, 6);
        }
        if (!stIsCheck && it.hint) outIt.hint = str(it.hint, 220);
        if (ws === 'ratio_table' && it.table && Array.isArray(it.table.headers) && it.table.headers.length >= 2) {
          outIt.workspaceLabels = [String(it.table.headers[0]), String(it.table.headers[1])];
        }
        secItems.push(outIt);

        if (!stIsCheck && workedExamples.length < 3) {
          if (it.rescue && it.rescue.modelProblem) {
            var mk = String(it.rescue.modelProblem).trim();
            if (mk && !seenWorked[mk]) {
              seenWorked[mk] = true;
              workedExamples.push({
                label: 'Worked Model — ' + secHeading,
                prompt: mk,
                steps: Array.isArray(it.rescue.workedSteps) ? it.rescue.workedSteps.slice(0, 5) : [],
              });
            }
          } else if (it.workedExample) {
            var wk = String(it.workedExample).trim();
            if (wk && !seenWorked[wk]) {
              seenWorked[wk] = true;
              workedExamples.push({
                label: 'Worked Example — ' + secHeading,
                prompt: wk,
                steps: [],
              });
            }
          }
        }
      });

      if (secItems.length) {
        sections.push({
          heading: secHeading,
          workspaceType: secWs,
          items: secItems,
        });
      }
    });

    if (!sections.length) return null;
    return {
      title: title,
      subtitle: str(o.subtitle || 'Companion Math Handout & Teacher Answer Key', 120),
      mode: isCheck ? 'probe' : 'practice',
      directions: str(o.directions || 'Show your work using the structured math workspace for each problem, then write your final answer clearly.', 260),
      bilingualLang: biLang || '',
      homeLanguages: homeLanguages,
      bilingualGlossary: glossary,
      workedExamples: isCheck ? [] : workedExamples,
      sections: sections,
      answerKeyOn: o.answerKeyOn !== false,
      fontFamily: o.fontFamily || undefined,
      pageSize: o.pageSize || undefined,
    };
  }

  var api = {
    VERSION: VERSION,
    MIN_STAGES: MIN_STAGES,
    MAX_STAGES: MAX_STAGES,
    ROADMAP_CSS: ROADMAP_CSS,
    ROADMAP_ADAPTER: ROADMAP_ADAPTER,
    STAGE_CATALOG: STAGE_CATALOG,
    ACTIVITY_META: ACTIVITY_META,
    STARTER_ARCS: STARTER_ARCS,
    MATH_STARTER_ARCS: MATH_STARTER_ARCS,
    allStarterArcs: allStarterArcs,
    describeActivity: describeActivity,
    stageById: stageById,
    arcById: arcById,
    importPacketAsStage: importPacketAsStage,
    lessonFromPlaylist: lessonFromPlaylist,
    buildPlaylistPacket: buildPlaylistPacket,
    buildMathCompanionDocxModel: buildMathCompanionDocxModel,
    readPlaylistPacket: readPlaylistPacket,
    codeName: codeName,
    withCodeName: withCodeName,
    fileName: fileName,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketPlaylist = api;
})(typeof window !== 'undefined' ? window : globalThis);
