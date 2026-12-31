// Closed-loop follow-up packet planning, 1-page printable student progress and UDL supports summary,
// and local MTSS triage export for the Add up results page (packets-results.html).
// One plain script for a browser page (window.AlloPacketFollowup) and for Node (module.exports).
// Runs locally in the browser with zero network calls and zero markup strings (DOM textContent only).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-packet-followup/1';
  var MTSS_EXPORT_KIND = 'alloflow-packets-mtss-triage';
  var MTSS_EXPORT_VERSION = 1;
  var MIN_GROWTH = 6;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var HONEST = 'This compares students in these files with each other. It does not compare them with any published scores. Compare only results gathered the same way.';

  var WORD_SOUNDS_ACTIVITIES = {
    rhyming: true,
    syllable_counting: true,
    syllable_blending: true,
    word_families: true,
    isolation: true,
    sound_sort: true,
    blending: true,
    segmentation: true,
    counting: true,
    manipulation: true,
    mapping: true,
    missing_letter: true,
    orthography: true,
    word_scramble: true,
    spelling_bee: true,
    decoding: true,
    read_sentence: true,
    sentence_match: true,
    read_passage: true,
    heart_words: true,
    word_chain: true,
    sound_box_dictation: true,
    contrast_warmup: true,
    decodable_transfer: true,
  };

  var TOOL_LABELS = {
    textLarger: 'larger text',
    textLargest: 'largest text',
    textExtraLarge: 'extra large text',
    contrastHigh: 'high contrast',
    contrastSoft: 'soft contrast',
    colorsDark: 'dark colors',
    colorsOcean: 'ocean colors',
    colorsSunny: 'sunny colors',
    colorsForest: 'forest colors',
    colorsRose: 'rose colors',
    spacingWide: 'wider spacing',
    spacingExtraWide: 'Extra-wide spacing',
    lettersLexend: 'Lexend letters',
    lettersAtkinson: 'Atkinson letters',
    lettersBook: 'book letters',
    lettersRounded: 'rounded letters',
    lettersMono: 'monospace letters',
    lettersOpenDyslexic: 'OpenDyslexic letters',
    readingFocus: 'reading focus line',
    readingRuler: 'Reading ruler',
    boldStart: 'Bold word starts',
    magnifier: 'magnifier',
    readChoices: 'read choices aloud',
    readAloud: 'Read aloud',
    slowAudio: 'Slower audio (0.75x)',
    switchScan: 'Switch auto-scan',
  };

  var ITEM_SUPPORT_LABELS = {
    wordReplays: 'Word audio replay',
    wordReplay: 'Word audio replay',
    replay: 'Audio replay',
    replays: 'Audio replay',
    soundReplay: 'Sound audio replay',
    soundReplays: 'Sound audio replay',
    phonemeReplay: 'Sound audio replay',
    sentenceReplay: 'Sentence audio replay',
    readAloud: 'Read-aloud support',
    audio: 'Audio support',
    copied: 'Copy-and-compare model',
    copyModel: 'Copy-and-compare model',
    study: 'Study model shown',
    hint: 'Worked hint',
    hints: 'Worked hint',
    hint_shown: 'Worked hint',
    workedExample: 'Worked example',
    workedexample: 'Worked example',
    worked_example: 'Worked example',
    planningTip: 'Planning tip',
    planTip: 'Planning tip',
    choicePlan: 'Planning tip',
    adaptiveHint: 'Step-by-step hint',
    picture: 'Picture support',
    pictureHint: 'Picture support',
    slow: 'Slower playback',
    slowAudio: 'Slower playback',
    syllables: 'Syllable breakdown',
    bilingual: 'Home-language support',
    bilingualBridge: 'Bilingual bridge',
    bilingual_bridge: 'Bilingual bridge',
    bilingual_dir: 'Home-language directions',
    homeLang: 'Home-language support',
    home_lang_dir: 'Home-language directions',
    efChecklist: 'First-Then checklist',
    ef_checklist: 'First-Then checklist',
    calmBreak: 'Calm-down break card',
    calm_break: 'Calm-down break card',
    calmBreath: 'Box breathing guide',
    calmGround: '5-4-3-2-1 grounding card',
    calmStretch: 'Seated movement break',
    focusTimer: 'Focus timer',
    focus_timer: 'Focus timer',
    regroup: 'Base-ten regrouping',
    balanceStep: 'Balance-scale step',
    playlistRoadmap: 'Unit playlist roadmap',
    aac_scan_used: 'Switch scanning (AAC)',
    aac_sentence_spoken: 'AAC sentence bar voice',
    aac_audio_clip: 'Recorded AAC voice clip',
    aac_core_tap: 'AAC core symbol tap',
    aac_fringe_tap: 'AAC fringe symbol tap',
    aac_tab_switch: 'AAC folder switch',
    tier_frames: 'Sentence frames (Level 1)',
    tier_starters: 'Sentence starters (Level 2)',
    tier_independent: 'Independent writing (Level 3)',
    stretch: 'Stretch challenge item',
    stretch_item: 'Stretch challenge item',
    lab_data_filter: 'Data Explorer filter',
    lab_chart_switch: 'Data Explorer chart view',
    lab_circuit: 'Interactive circuit builder',
    lab_circuit_toggle: 'Circuit switch trial',
    lab_tile_toggle: 'Geometry grid exploration',
    lab_number_line: 'Interactive number line',
    lab_fraction_bars: 'Interactive fraction bars',
    lab_geoboard: 'Interactive geoboard',
    manip_number_line: 'Interactive number line',
    manip_fraction_bars: 'Interactive fraction bars',
    manip_base_ten: 'Base-ten blocks',
    manip_clock: 'Interactive analog clock',
    manip_area_model: 'Area model & partial products',
    stem_forces_lever: 'Forces & simple machines lab',
    life_calendar: 'Calendar & appointment planner',
    sel_task_chunks: 'Step-by-step task breakdown',
    taskChunksFocus: 'Single-step focus mode',
    leverBalance: 'Lever balance trial',
    clockDial: 'Interactive clock dial',
    areaModel: 'Partial products grid',
    calendarGrid: 'Calendar planner view',
    taughtFact: 'Teach card shown (fact, worked)',
    afterTeaching: 'Answered after a teach card',
    adultMathFact: 'Flagged for adult teaching (missed again)',
    mathScaffold: 'Visual math retry scaffold',
    diag_regroup_trade: 'Misconception cue: regrouping trade needed',
    diag_digit_swap: 'Misconception cue: tens/ones place value',
    diag_zero_placeholder: 'Misconception cue: zero placeholder',
    diag_whole_num_bias: 'Misconception cue: denominator size comparison',
    diag_added_denoms: 'Misconception cue: adding denominators',
    diag_additive_equiv: 'Misconception cue: additive fraction equivalence',
    diag_wrong_direction: 'Misconception cue: number-line hop direction',
    diag_tick_count: 'Misconception cue: line-mark vs. jump counting',
    diag_forgot_divide: 'Misconception cue: dividing by coefficient',
    diag_inverse_sign: 'Misconception cue: inverse operation sign',
    diag_clock_ampm: 'Misconception cue: AM/PM rollover',
    diag_clock_numeral_min: 'Misconception cue: 5-minute clock numerals',
    step_down_rescue: 'Step-down worked rescue model',
    guided_rescue_pass: 'Guided rescue micro-check pass',
    rescue_transfer_pass: 'Fresh isomorphic transfer pass',
    diag_order_ops_ltr: 'Misconception cue: left-to-right order of operations',
    diag_one_side_only: 'Misconception cue: changed only one side of equation',
    diag_wrong_inverse: 'Misconception cue: used same operation instead of inverse',
    diag_distribute_second_term: 'Misconception cue: missed second term when distributing',
    diag_inequality_flip_sign: 'Misconception cue: forgot to flip inequality sign on negative multiply/divide',
    diag_slope_inverted_run_rise: 'Misconception cue: inverted slope (run/rise instead of rise/run)',
    diag_area_perimeter_swap: 'Misconception cue: swapped area and perimeter formulas',
    diag_median_unsorted: 'Misconception cue: found median without sorting values first',
    diag_sign_error: 'Misconception cue: sign error on negative integers',
    diag_frac_add_den: 'Misconception cue: added fraction denominators instead of common denominator',
    diag_decimal_place: 'Misconception cue: decimal place-value alignment',
    diag_eq_inverse: 'Misconception cue: used same operation instead of inverse in equation',
    diag_regroup_carry: 'Misconception cue: missed carrying 10 ones into tens column',
    diag_regroup_borrow: 'Misconception cue: missed borrowing 1 ten into 10 ones',
    diag_ratio_scale: 'Misconception cue: added instead of scaling multiplicatively in ratio',
    diag_remainder_drop: 'Misconception cue: dropped or misread remainder in division',
    diag_area_partial: 'Misconception cue: missed partial-product box in area model',
    diag_smaller_from_larger: 'Misconception cue: subtracted smaller digit from larger instead of regrouping',
    diag_missed_box: 'Misconception cue: missed partial-product or partial-quotient box',
    diag_like_terms: 'Misconception cue: did not combine matching variable like terms',
    diag_keyword_trap: 'Misconception cue: picked operation from surface keyword instead of schema',
    diag_guessed_quotient: 'Misconception cue: guessed quotient without checking multiplication',
    diag_reversed_symbol: 'Misconception cue: reversed comparison symbol (< vs. >)',
    diag_lost_jump_part: 'Misconception cue: lost part of a number-line jump',
    diag_unbalanced_move: 'Misconception cue: changed only one side of balance equation',
    diag_hour_100_min: 'Misconception cue: treated 1 hour as 100 minutes',
    diag_duration_vs_clock: 'Misconception cue: confused duration with clock-face time',
    diag_wrong_quantity: 'Misconception cue: solved for a different quantity than asked',
    diag_fraction_live_reteach: 'Live Studio reteach: fraction comparison modeling',
    diag_place_value_live_reteach: 'Live Studio reteach: Base-10 regrouping model',
    diag_area_model_live_reteach: 'Live Studio reteach: area-model partial products',
    diag_time_live_reteach: 'Live Studio reteach: clock and elapsed-time model',
    diag_balance_live_reteach: 'Live Studio reteach: balance-scale inverse operation',
    diag_number_line_live_reteach: 'Live Studio reteach: open number-line jumps',
    diag_studio_path_0: 'Math Intervention Studio: guided strategy-model step needed',
    diag_studio_path_1: 'Math Intervention Studio: alternative concrete model needed',
    error_analysis_pass: 'Spotted the mistake in worked-example error analysis',
    hint_step_1: 'Hint Ladder Step 1 (conceptual cue)',
    hint_step_2: 'Hint Ladder Step 2 (visual model focus)',
    hint_step_3: 'Hint Ladder Step 3 (parallel worked example)',
    visual_check: 'Visual Math Exit Check (no hints)',
    math_sec_rational: 'Grades 6\u201312 Rational Numbers & Operations',
    math_sec_algebra: 'Grades 6\u201312 Proportional Reasoning & Linear Algebra',
    math_sec_geometry: 'Grades 6\u201312 Linear Relationships, Geometry & Data',
    diag_clock_drift: 'Misconception cue: hour-hand drift',
    diag_clock_hand_swap: 'Misconception cue: hour vs. minute hand',
    diag_tens_zero: 'Misconception cue: tens-place zero in partial products',
    diag_add_not_mul: 'Added the factors instead of multiplying',
    diag_wrong_operation: 'Used a different operation',
    diag_group_count: 'Check the number and size of equal groups',
    diag_zero_rule: 'Check what zero does in this operation',
    diag_area_perimeter_swap: 'Misconception cue: area vs. perimeter',
    diag_change_countup: 'Count-up making-change guide',
    diag_circuit_loop: 'Circuit loop / Ohm\u2019s Law cue',
    diag_data_measure: 'Mean / median / range & scale cue',
    diag_forces_torque: 'Lever torque / ramp IMA cue',
    diag_transit_schedule: 'Transit schedule row / AM-PM cue',
    diag_kitchen_safety: 'Kitchen sequence / safety cue',
    diag_laundry_symbol: 'Garment care-tag / sorting cue',
    diag_safety_sign: 'Safety sign icon / action cue',
    diag_calendar_grid: 'Calendar week-row (+7 days) cue',
    adultVocabWord: 'Flagged for adult teaching (word missed again)',
    preteachWords: 'Pre-reading key words box',
    echoRead: 'Echo reading fluency pacing',
    evidenceJump: 'Evidence-sentence re-read jump',
    diag_maze_grammar: 'Maze grammar-fit context cue',
    diag_maze_meaning: 'Maze meaning-fit context cue',
    diag_sort_rule: 'Concept Sort category-rule reminder',
    diag_seq_anchor: 'Sequence Order anchor-step cue',
    diag_sr_letter_cue: 'Letter/sound visual anchor cue',
    help: 'Requested worked-example help (Math Studio)',
    steps_shown: 'Showed step-by-step work (Math Studio)',
    tools: 'Concrete visual model tool (Math Studio)',
    teacher_modeled: 'Modeled live in Math Teach Studio',
    math_hint: 'Used a math hint',
    math_retrieval: 'Started with the answer covered',
    math_independent: 'Independent on the first try',
    math_prompted: 'Correct with a prompt',
    math_corrected: 'Corrected on return',
    math_retained: 'Retained on review',
    math_transferred: 'Transferred to a new problem',
    math_pending: 'Not yet correct',
    firm_up: '1-minute firm-up review fact',
    fraction_bars: 'Fraction Bars Studio (visual equivalence)',
    bar_model: 'Word-Problem Schema Studio (bar model)',
    base10_regroup_studio: 'Place Value & Regrouping Studio (Base-10)',
    area_model_studio: 'Area Model & Partial Products Studio',
    clock_elapsed_studio: 'Analog Clock & Elapsed Time Studio',
    balance_scale_studio: 'Balance-Scale Equations Studio',
    number_line_studio: 'Open Number Line Studio',
    elkonin_boxes: 'Spelling Studio (Elkonin sound boxes)',
    word_chain_swap: 'Word-Chaining Studio (sound swap)',
    word_chain_add: 'Word-Chaining Studio (sound add)',
    word_chain_delete: 'Word-Chaining Studio (sound delete)',
    word_chain_start: 'Word-Chaining Studio (anchor word)',
    echo_read: 'Fluency Studio (Echo Reading)',
    flagged_during_echo: 'Flagged tricky word in Echo Reading',
    sentence_routine: 'Sentence Building Studio (syntax routine)',
    morpheme_tiles: 'Morphology Studio (color-coded morpheme tiles)',
    lookback_used: 'Passage look-back hint',
    rule_card_used: 'Rule card shown',
    transfer_recheck: 'Delayed transfer check',
    step_down_rescue: 'In-packet step-down rescue',
    delayed_return: 'Live Studio (delayed-return review item)',
    offline_quiz: 'Air-gapped Offline Student Quiz (exit ticket)',
    hint_1: 'Guided hint (stage 1)',
    hint_2: 'Worked hint (stage 2)',
    hint_3: 'Full worked model (stage 3)',
  };

  var GUIDED_MATH_STEPS = {
    1: { name: 'Make-10 & Early Number Jumps', studioHref: 'packets-math-teach.html', studioLabel: 'Math Facts Studio' },
    2: { name: 'Tens, Ones & Place-Value Trading', studioHref: 'packets-place-value-teach.html', studioLabel: 'Place Value & Regrouping Studio' },
    3: { name: 'Open Number-Line Addition & Subtraction', studioHref: 'packets-number-line-teach.html', studioLabel: 'Open Number Lines & Integers Studio' },
    4: { name: 'Three-Digit Place Value & Hundreds Trading', studioHref: 'packets-place-value-teach.html', studioLabel: 'Place Value & Regrouping Studio' },
    5: { name: 'Multiplication Arrays & Equal Groups', studioHref: 'packets-area-model-teach.html', studioLabel: 'Multiplication Area-Model Studio' },
    6: { name: 'Partial Products & Area Models', studioHref: 'packets-area-model-teach.html', studioLabel: 'Multiplication Area-Model Studio' },
    7: { name: 'Unit Fractions & Equivalent Fraction Bars', studioHref: 'packets-fraction-teach.html', studioLabel: 'Fraction Comparison & Equivalence Studio' },
    8: { name: 'Comparing & Adding Fractions Visually', studioHref: 'packets-fraction-teach.html', studioLabel: 'Fraction Comparison & Equivalence Studio' },
    9: { name: 'Analog Clocks, Elapsed Time & Fraction Lines', studioHref: 'packets-time-teach.html', studioLabel: 'Analog Clock & Elapsed Time Studio' },
    10: { name: 'Balance-Scale 1- & 2-Step Equations', studioHref: 'packets-balance-teach.html', studioLabel: 'Balance-Scale Equations Studio' },
    11: { name: 'HS RTI 1: Signed Integers & Rational Fractions', studioHref: 'packets-number-line-teach.html', studioLabel: 'Open Number Lines & Integers Studio' },
    12: { name: 'HS RTI 2: Expressions, Order of Operations & Distributive Property', studioHref: 'packets-area-model-teach.html', studioLabel: 'Multiplication Area-Model Studio' },
    13: { name: 'HS RTI 3: Multi-Step Linear Equations', studioHref: 'packets-balance-teach.html', studioLabel: 'Balance-Scale Equations Studio' },
    14: { name: 'HS RTI 4: Slope, Intercepts & Linear Graphing', studioHref: 'packets-balance-teach.html', studioLabel: 'Balance-Scale Equations Studio' },
    15: { name: 'HS RTI 5: Systems of Linear Equations', studioHref: 'packets-balance-teach.html', studioLabel: 'Balance-Scale Equations Studio' },
    16: { name: 'HS RTI 6: Exponents, Radicals & Scientific Notation', studioHref: 'packets-math-studio.html', studioLabel: 'Math Intervention Studio' },
    17: { name: 'HS RTI 7: Quadratics, Factoring & Vertex/Roots', studioHref: 'packets-math-studio.html', studioLabel: 'Math Intervention Studio' },
    18: { name: 'HS RTI 8: Geometry, Pythagorean Theorem & Right-Triangle Trig', studioHref: 'packets-math-studio.html', studioLabel: 'Math Intervention Studio' },
    19: { name: 'HS RTI 9: Data, Statistics & Probability', studioHref: 'packets-math-studio.html', studioLabel: 'Math Intervention Studio' },
    20: { name: 'HS RTI 10: SAT / PSAT Math Passport & Problem-Solving Readiness', studioHref: 'packets-math-studio.html', studioLabel: 'Math Intervention Studio' },
  };

  function isMathPathwayActivity(act) {
    var low = String(act || '').trim().toLowerCase();
    return low === 'guided_math_pathway' || low === 'math_pathway' || low === 'math_pathway_story' || low === 'hs_rti_problem';
  }

  function isMathPathwaySession(s) {
    if (!s || typeof s !== 'object') return false;
    var act = String(s.activity || '').trim().toLowerCase();
    if (isMathPathwayActivity(act)) return true;
    var pid = String(s.packetId || '');
    if (/^(?:guided-math-pathway|hs-math-rti)(?:$|[-_])/i.test(pid)) return true;
    var dom = String(s.domain || '').trim().toLowerCase();
    var title = String(s.title || '');
    if (dom === 'math' && (Number(s.pathwayStep) > 0 || Number(s.currentStep) > 0 || /math\s*pathway|hs\s*math\s*rti/i.test(title))) return true;
    if (/guided\s+math\s+pathway|hs\s+math\s+rti/i.test(title)) return true;
    return false;
  }

  function extractMathPathwayStep(it, s) {
    var direct = it && Number(it.step);
    if (isFinite(direct) && direct >= 1 && direct <= 20) return Math.round(direct);
    var probes = [
      it && it.itemId,
      it && it.missedSound,
      it && it.missed_sound,
      it && it.target,
      it && it.word,
      s && s.packetId,
      s && s.title,
    ];
    for (var i = 0; i < probes.length; i++) {
      var raw = String(probes[i] || '');
      if (!raw) continue;
      var m = /(?:^|[^a-z])(?:mp-s|step[_\s-]?)(\d{1,2})(?:$|[^0-9])/i.exec(raw);
      if (m) {
        var n = Number(m[1]);
        if (n >= 1 && n <= 20) return n;
      }
    }
    var sessStep = Number((s && (s.pathwayStep != null ? s.pathwayStep : s.currentStep)) || 0);
    if (isFinite(sessStep) && sessStep >= 1 && sessStep <= 20) return Math.round(sessStep);
    return 1;
  }

  var CHOICE_PATHWAY_LABELS = {
    concept_sort: 'Concept Sort',
    sequence_order: 'Sequencing & Timeline',
    tiered_writing: 'Tiered Writing',
    cloze_short: 'Fill-in-the-Blank',
  };

  var MAZE_STOP_WORDS = {
    that: true, with: true, from: true, this: true, they: true, them: true,
    when: true, what: true, into: true, have: true, were: true, been: true,
    will: true, just: true, some: true, more: true, than: true, very: true,
    also: true, then: true, only: true, each: true, about: true, after: true,
    before: true, while: true, where: true, which: true, their: true, there: true,
    these: true, those: true, would: true, could: true, should: true, other: true,
    over: true, under: true, through: true, between: true, because: true,
    without: true, around: true, across: true, during: true, every: true,
    many: true, much: true, most: true, both: true, such: true, here: true,
    your: true, does: true, done: true, make: true, made: true, said: true,
    went: true, come: true, came: true, like: true, back: true, down: true,
    even: true, still: true, well: true, good: true, long: true, away: true,
    onto: true, upon: true, until: true,
  };

  function mazeContentWord(it) {
    var raw = String((it && (it.word || it.target)) || '').trim().toLowerCase();
    if (!raw || !/^[a-z]{4,20}$/.test(raw) || own(MAZE_STOP_WORDS, raw)) return '';
    return raw;
  }

  function own(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function isUnsafeKey(key) {
    return key === '__proto__' || key === 'constructor' || key === 'prototype';
  }

  function countWord(n, one, many) {
    return n + ' ' + (n === 1 ? one : (many || one + 's'));
  }

  function unitFor(value, unitName) {
    return Number(value) === 1
      ? String(unitName || '').replace(/^digits /, 'digit ').replace(/^items /, 'item ')
      : String(unitName || '');
  }

  function round1(n) {
    return Math.round(Number(n) * 10) / 10;
  }

  function signed(n) {
    var r = round1(n);
    if (r === 0) return '0';
    return (r > 0 ? '+' : '') + r;
  }

  function showDate(iso, short) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m || !MONTHS[Number(m[2]) - 1]) return 'No date';
    return MONTHS[Number(m[2]) - 1] + ' ' + Number(m[3]) + (short ? '' : ', ' + m[1]);
  }

  function dateRange(first, last) {
    if (!first) return '';
    if (!last || first === last) return showDate(first);
    return showDate(first, first.slice(0, 4) === last.slice(0, 4)) + ' to ' + showDate(last);
  }

  function dayNumber(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000 : 0;
  }

  function formatDuration(ms) {
    var sec = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    if (sec < 60) return sec + ' s';
    var min = Math.floor(sec / 60);
    var rem = sec % 60;
    if (min < 60) return min + ' min' + (rem ? ' ' + rem + ' s' : '');
    var hr = Math.floor(min / 60);
    return hr + ' h' + (min % 60 ? ' ' + (min % 60) + ' min' : '');
  }

  function two(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
  }

  function slugOf(text) {
    return String(text || 'set')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'set';
  }

  function csvGuard(value) {
    var raw = value == null ? '' : String(value);
    var s = /^[\t\r\n]/.test(raw) || /^\s*[=+\-@|]/.test(raw) ? "'" + raw : raw;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function parseMathFact(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s || s.length > 80) return null;
    // Standardize unicode minus and surrounding spaces for parsing while preserving display text
    var cleanExpr = s
      .replace(/[\u2013\u2014\u2212]/g, '-')
      .replace(/\u00D7/g, 'x')
      .replace(/\u00F7/g, '/');

    // 1. Missing-operand equations: "__ + 8 = 14", "14 - __ = 8", "7 x ? = 56", "8 = 14 - __"
    if (/(?:_{1,4}|\?)/.test(cleanExpr) && /=/.test(cleanExpr) && /\d/.test(cleanExpr)) {
      var mOpMatch = /[+\-x*/:]/.exec(cleanExpr);
      var mOp = mOpMatch ? (mOpMatch[0] === '*' ? 'x' : (mOpMatch[0] === ':' ? '/' : mOpMatch[0])) : '=';
      var mKey = 'missing:' + cleanExpr.replace(/\s+/g, '').replace(/\?/g, '__').replace(/_{1,4}/g, '__').replace(/\*/g, 'x').replace(/:/g, '/');
      return { text: s, a: '', b: '', op: mOp, key: mKey, turnaroundKey: '', kind: 'missing' };
    }

    // Helper for cleaning optional parens around a signed operand like (-5)
    var cleanOpd = function (tok) {
      var t = String(tok || '').trim();
      if (t.charAt(0) === '(' && t.charAt(t.length - 1) === ')') t = t.slice(1, -1).trim();
      return t.replace(/\s+/g, ' ');
    };

    // 2. Binary operation with fractions, mixed numbers, decimals, or signed integers.
    // Operand token supports: optional parens, optional '-', mixed "1 1/2", fraction "3/4", decimal "3.25", integer "1248".
    var opd = '(?:\\(\\s*-?(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:\\.\\d+)?)\\s*\\)|-?(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:\\.\\d+)?))';
    // Match +, -, x, X, *, : first (safe with fractions that contain '/', no regex lookbehind for Safari/P33 parity)
    var m1 = new RegExp('^(' + opd + ')\\s*([+xX*:])\\s*(' + opd + ')$').exec(cleanExpr);
    if (!m1) {
      // Subtraction: match binary '-' after a complete operand
      m1 = new RegExp('^(' + opd + ')\\s*-(?![=])\\s*(' + opd + ')$').exec(cleanExpr);
      if (m1) m1 = [m1[0], m1[1], '-', m1[2]];
    }
    if (!m1) {
      // Division with '/' or ':' where neither side is a mixed/fraction (or explicit spaces around '/')
      var numOnly = '(?:\\(\\s*-?\\d+(?:\\.\\d+)?\\s*\\)|-?\\d+(?:\\.\\d+)?)';
      m1 = new RegExp('^(' + numOnly + ')\\s*([/:])\\s*(' + numOnly + ')$').exec(cleanExpr);
    }
    if (!m1) {
      // Fraction division written with explicit spaces around '/': "5/6 / 1/2"
      m1 = new RegExp('^(' + opd + ')\\s+([/:])\\s+(' + opd + ')$').exec(cleanExpr);
    }
    if (m1) {
      var a = cleanOpd(m1[1]);
      var rawOp = String(m1[2] || '').trim();
      var b = cleanOpd(m1[3]);
      var op = rawOp === '+' ? '+'
        : rawOp === '-' ? '-'
        : (rawOp === 'x' || rawOp === 'X' || rawOp === '*') ? 'x'
        : '/';
      var key = a + op + b;
      var turnaroundKey = (op === '+' || op === 'x') && a !== b ? (b + op + a) : '';
      return { text: s, a: a, b: b, op: op, key: key, turnaroundKey: turnaroundKey };
    }

    // 3. Algebraic / multi-step equations or multi-term numeric expressions (never silently drop missed check items)
    if (/\d/.test(cleanExpr) && (/[=]/.test(cleanExpr) || /[+\-x*/]/.test(cleanExpr)) && !/[<>]/.test(cleanExpr)) {
      if (/^[0-9a-zA-Z\s+\-x*/=().^%]+$/.test(cleanExpr)) {
        var eKey = 'expr:' + cleanExpr.replace(/\s+/g, '').replace(/\*/g, 'x').toLowerCase();
        return { text: s, a: '', b: '', op: /=/.test(cleanExpr) ? '=' : '+', key: eKey, turnaroundKey: '', kind: 'equation' };
      }
    }
    return null;
  }

  var ITEM_SUPPORT_LABELS_LOWER = Object.create(null);
  Object.keys(ITEM_SUPPORT_LABELS).forEach(function (k) {
    ITEM_SUPPORT_LABELS_LOWER[k.toLowerCase()] = ITEM_SUPPORT_LABELS[k];
  });

  function humanSupportLabel(key) {
    if (own(ITEM_SUPPORT_LABELS, key)) return ITEM_SUPPORT_LABELS[key];
    var low = String(key || '').toLowerCase();
    if (own(ITEM_SUPPORT_LABELS_LOWER, low)) return ITEM_SUPPORT_LABELS_LOWER[low];
    var mi = typeof root !== 'undefined' && root && root.AlloPacketMathInstruction;
    if (mi && /^diag_/.test(low)) {
      if (typeof mi.resolveDiagCoaching === 'function') {
        var cCoach = mi.resolveDiagCoaching(low);
        if (cCoach && cCoach.label) return 'Misconception cue: ' + cCoach.label;
      }
      if (mi.DIAG_ALIASES && own(mi.DIAG_ALIASES, low)) {
        var canonLow = String(mi.DIAG_ALIASES[low] || '').toLowerCase();
        if (own(ITEM_SUPPORT_LABELS_LOWER, canonLow)) return ITEM_SUPPORT_LABELS_LOWER[canonLow];
      }
    }
    if (/^(?:bilingual_|lang_|home_lang_)/.test(low)) return 'Home-language support';
    if (/^lab_/.test(low)) {
      var labPart = low.slice(4).replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
      return labPart ? ('STEM lab: ' + labPart) : 'STEM lab tool';
    }
    if (/^manip_/.test(low)) {
      var manipPart = low.slice(6).replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
      return manipPart ? ('Math manipulative: ' + manipPart) : 'Math manipulative';
    }
    var spaced = String(key || '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!spaced) return '';
    return spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();
  }

  // Wave 152 (P1): Exclude psychometric/examiner telemetry keys written into item.supports from UDL support efficacy & summaries.
  var NON_SUPPORT_TELEMETRY_KEYS = {
    source: true, slow: true, repeats: true, attempted: true, errors: true, accuracy_pct: true,
    substitutions: true, omissions: true, insertions: true, self_corrections: true, told_3s: true, wwr: true,
    level: true, tier: true, b: true, automatic: true, correctslot: true, slot: true,
    ms_after_audio: true, choice_listens: true, replays: true, items_attempted: true, items_correct: true,
  };
  function isNonSupportTelemetryKey(k) {
    return !!NON_SUPPORT_TELEMETRY_KEYS[String(k || '').trim().toLowerCase()];
  }

  function parseItemSupports(raw) {
    var keys = [];
    var totalCount = 0;
    if (!raw) return { totalCount: 0, keys: keys };
    if (typeof raw === 'string') {
      raw.split(/[;,]+/).forEach(function (part) {
        var trimmed = part.trim();
        if (!trimmed) return;
        var at = trimmed.indexOf(':');
        if (at < 0) at = trimmed.indexOf('=');
        var k = (at >= 0 ? trimmed.slice(0, at) : trimmed).trim();
        var v = at >= 0 ? trimmed.slice(at + 1).trim() : '1';
        if (!k || isUnsafeKey(k) || isNonSupportTelemetryKey(k)) return;
        var low = v.toLowerCase();
        if (low === '' || low === '0' || low === 'false' || low === 'no' || low === 'none') return;
        var num = Number(v);
        var count = isFinite(num) && num > 0 ? Math.round(num) : 1;
        totalCount += count;
        keys.push({ key: k, label: humanSupportLabel(k), count: count });
      });
    } else if (typeof raw === 'object' && !Array.isArray(raw)) {
      Object.keys(raw).forEach(function (k) {
        if (!k || isUnsafeKey(k) || isNonSupportTelemetryKey(k)) return;
        var val = raw[k];
        if (val === false || val === null || val === undefined || val === '' || val === 0 || val === '0') return;
        var num = Number(val);
        var count = isFinite(num) && num > 0 ? Math.round(num) : 1;
        totalCount += count;
        keys.push({ key: k, label: humanSupportLabel(k), count: count });
      });
    }
    return { totalCount: totalCount, keys: keys };
  }

  var FINAL_E_EXCEPTIONS = {
    are: true, come: true, done: true, give: true, gone: true, have: true,
    live: true, love: true, none: true, one: true, some: true, were: true,
  };

  function detectWordSoundsPattern(words) {
    var list = (words || []).map(function (w) { return String(w || '').trim().toLowerCase(); }).filter(Boolean);
    if (!list.length) return '';
    var counts = [
      ['digraphs', 0, /(?:ch|sh|th|wh|ck|ph|ng)/],
      ['vowel teams', 0, /(?:ai|ay|ea|ee|oa|oe|ow|oo|oi|oy|ou|igh|ew|aw|au)/],
      ['r-controlled vowels', 0, /(?:ar|er|ir|or|ur)/],
      ['final e', 0, /^[bcdfghjklmnpqrstvwxyz]+[aeiou][bcdfghjklmnpqrstvwxyz]e$/],
      ['blends', 0, /^(?:bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tr|tw)/],
      ['short vowels', 0, /^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfghjklmnpqrstvwxyz]$/],
    ];
    list.forEach(function (w) {
      for (var i = 0; i < counts.length; i++) {
        if (counts[i][0] === 'final e' && FINAL_E_EXCEPTIONS[w]) continue;
        if (counts[i][2].test(w)) {
          counts[i][1] += 1;
          break;
        }
      }
    });
    counts.sort(function (a, b) { return b[1] - a[1]; });
    // Require a clear majority (strictly > 50% when 2+ words) so a mixed list (e.g. girl, house, make, came)
    // is never mislabeled as a single narrow pattern like "final e".
    var enough = list.length === 1 ? counts[0][1] === 1 : counts[0][1] * 2 > list.length;
    return enough ? counts[0][0] : '';
  }

  // Interleave missed/retried targets with mastered review items (roughly 2 missed : 1 review).
  function interleaveItems(missed, review, maxTotal) {
    var m = Array.isArray(missed) ? missed.slice() : [];
    var r = Array.isArray(review) ? review.slice() : [];
    var cap = Number(maxTotal) > 0 ? Math.floor(Number(maxTotal)) : (m.length + r.length);
    var out = [];
    var mi = 0;
    var ri = 0;
    while (out.length < cap && (mi < m.length || ri < r.length)) {
      if (mi < m.length) out.push(m[mi++]);
      if (out.length < cap && mi < m.length && (m.length - mi >= r.length - ri || ri >= r.length)) {
        out.push(m[mi++]);
      }
      if (out.length < cap && ri < r.length) {
        out.push(r[ri++]);
      }
    }
    return out;
  }

  function isWordSoundsActivity(act, reader) {
    if (!act || act === 'letter_tracing') return false;
    if (reader && reader.ACTIVITIES && own(reader.ACTIVITIES, act)) return true;
    return own(WORD_SOUNDS_ACTIVITIES, act);
  }

  var MAZE_FORMS = [
    'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
    'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
    'AA', 'BB', 'CC', 'DD',
  ];
  var ORF_TARGET_WCPM = { '1': 50, '2': 80, '3': 95, '4': 110, '5': 125 };
  var NWF_TARGET_CLS = 50;
  var LNF_TARGET_LPM = 50;
  var MAZE_TARGET_ITEMS = 20;

  function normalizeMazeForm(rawForm, title, packetId) {
    var rf = String(rawForm || '').trim();
    var m = /^(?:form\s*)?(AA|BB|CC|DD|[A-Z])$/i.exec(rf) || /\bform\s*(AA|BB|CC|DD|[A-Z])\b/i.exec(rf) || /^\d+(AA|BB|CC|DD|[A-Z])$/i.exec(rf);
    if (m) return m[1].toUpperCase();
    var t = String(title || '').trim();
    var mt = /\bform\s*(AA|BB|CC|DD|[A-Z])\b/i.exec(t) || /\(\s*\d+(AA|BB|CC|DD|[A-Z])\s*\)/i.exec(t);
    if (mt) return mt[1].toUpperCase();
    var pid = String(packetId || '').trim();
    var mp = /(?:^|[-_])(?:form[-_]?)(aa|bb|cc|dd|[a-z])$/i.exec(pid) || /(?:^|[-_])(aa|bb|cc|dd|[a-d])$/i.exec(pid);
    if (mp) return mp[1].toUpperCase();
    return '';
  }

  function extractMazeBandKey(rawGrade, packetId, title) {
    var hay = [rawGrade, packetId, title].map(function (v) { return String(v || '').trim().toLowerCase(); }).join(' ');
    if (/\bhilo[-_ ]?6[-_ ]?12\b|grades?\s*6[-–]12,\s*easier/.test(hay)) return 'hilo-6-12';
    var m = /\b(2-3|4-5|6-8|9-12)\b/.exec(hay);
    return m ? m[1] : '';
  }

  // Forms A, B, C are seasonal check forms (Fall, Winter, Spring); Forms D..DD are weekly progress-monitoring forms.
  // Follow-up monitoring rotates strictly through D..DD so it never consumes a future seasonal check form.
  var MAZE_WEEKLY_FORMS = MAZE_FORMS.slice(3);
  function nextMazeParallelForm(lastForm) {
    var cleanForm = normalizeMazeForm(lastForm);
    var wIdx = MAZE_WEEKLY_FORMS.indexOf(cleanForm);
    if (wIdx >= 0) return MAZE_WEEKLY_FORMS[(wIdx + 1) % MAZE_WEEKLY_FORMS.length];
    return MAZE_WEEKLY_FORMS[0]; // 'D'
  }

  function cbmKindOfSession(s) {
    if (!s) return '';
    var m = String(s.measure || '').toLowerCase();
    if (m === 'cbm_nwf_cls' || m === 'nwf' || m === 'nwf_cls') return 'nwf';
    if (m === 'cbm_lnf_lpm' || m === 'lnf') return 'lnf';
    if (m === 'cbm_ran_sec' || m === 'cbm_ran_ipm' || m === 'ran') return 'ran';
    if (m === 'cbm_orf_wcpm' || m === 'orf') return 'orf';
    if (m === 'maze_correct_3m' || m === 'maze') return 'maze';
    var items = Array.isArray(s.items) ? s.items : [];
    for (var i = 0; i < items.length; i++) {
      var act = String((items[i] && items[i].activity) || '').toLowerCase();
      if (act === 'cbm_nwf' || act === 'nwf') return 'nwf';
      if (act === 'cbm_lnf' || act === 'lnf') return 'lnf';
      if (act === 'cbm_ran' || act === 'ran') return 'ran';
      if (act === 'cbm_orf' || act === 'orf') return 'orf';
      if (act === 'maze_reading') return 'maze';
    }
    return '';
  }

  function isAudioCompanionSession(s) {
    if (!s) return false;
    var m = String(s.measure || '').toLowerCase();
    var pid = String(s.packetId || '');
    var items = Array.isArray(s.items) ? s.items : [];
    var firstAct = String((items[0] && items[0].activity) || '').toLowerCase();
    if (/^vocab_/i.test(firstAct) || firstAct === 'read_along' || /^worksheet-audio-(?:vocab|read-along)-/i.test(pid)) {
      return false;
    }
    if (m === 'audio_companion') return true;
    if (/^worksheet-audio-/i.test(pid)) return true;
    if (String(s.form || '').toLowerCase() === 'paper+audio') return true;
    return items.some(function (it) {
      if (!it) return false;
      if (String(it.activity || '').toLowerCase() === 'audio_companion') return true;
      if (/^ws-audio-/i.test(String(it.itemId || ''))) return true;
      return typeof it.supports === 'string' && /source:paper_audio/i.test(it.supports);
    });
  }

  function normalizeAudioCompanionActivity(act, it, s, reader) {
    var cleanAct = String(act || '').trim().toLowerCase();
    if (isWordSoundsActivity(cleanAct, reader)) return cleanAct;
    var hintText = [cleanAct, it && it.activityTitle, s && s.title].filter(Boolean).join(' ').toLowerCase();
    if (/elision|delet|swap|manip/.test(hintText)) return 'manipulation';
    if (/blend/.test(hintText)) return 'blending';
    if (/segment|break/.test(hintText)) return 'segmentation';
    if (/isolat|first|last|initial|final|sound/.test(hintText)) return 'isolation';
    if (/rhyme/.test(hintText)) return 'rhyming';
    if (/syllable/.test(hintText)) return 'syllable_counting';
    if (/map|letter/.test(hintText)) return 'mapping';
    return 'blending';
  }

  function extractAudioCompanionWord(it) {
    if (!it) return '';
    var candidates = [it.word, it.target];
    for (var i = 0; i < candidates.length; i++) {
      var raw = String(candidates[i] || '').trim().replace(/^[^a-z]+|[^a-z]+$/gi, '');
      if (/^[a-z]{2,16}$/i.test(raw)) return raw.toLowerCase();
    }
    return '';
  }

  function parseRawSupportsMap(raw) {
    var out = Object.create(null);
    if (!raw) return out;
    if (typeof raw === 'string') {
      raw.split(/[;,]+/).forEach(function (part) {
        var trimmed = part.trim();
        if (!trimmed) return;
        var at = trimmed.indexOf(':');
        if (at < 0) at = trimmed.indexOf('=');
        if (at < 1) return;
        var k = trimmed.slice(0, at).trim().toLowerCase();
        var v = trimmed.slice(at + 1).trim();
        if (!k || isUnsafeKey(k)) return;
        var num = Number(v);
        out[k] = v !== '' && isFinite(num) ? num : v;
      });
    } else if (typeof raw === 'object' && !Array.isArray(raw)) {
      Object.keys(raw).forEach(function (k) {
        var kl = String(k || '').trim().toLowerCase();
        if (!kl || isUnsafeKey(kl)) return;
        var v = raw[k];
        var num = Number(v);
        out[kl] = v !== '' && v !== null && v !== undefined && typeof v !== 'boolean' && isFinite(num) ? num : v;
      });
    }
    return out;
  }

  function extractGradeCode(s) {
    var sources = [s && s.grade, s && s.packetId, s && s.title];
    for (var i = 0; i < sources.length; i++) {
      var raw = String(sources[i] || '').trim().toLowerCase();
      if (!raw) continue;
      if (/^(?:k|kinder|kindergarten|g?k)$/.test(raw)) return 'K';
      var m = /(?:^|[\s_-]g?|(?:grade\s*))([1-8])(?:st|nd|rd|th)?(?:$|[\s_-])/i.exec(raw);
      if (m) return m[1];
      if (/^[1-8]$/.test(raw)) return raw;
    }
    return '';
  }

  function extractCbmMetrics(s) {
    var items = Array.isArray(s && s.items) ? s.items : [];
    var sup = Object.create(null);
    var missedItemCount = 0;
    var attemptedItemCount = 0;
    var correctItemCount = 0;

    items.forEach(function (it) {
      if (!it || it.practice) return;
      if (it.attempted) {
        attemptedItemCount += 1;
        if (it.correct) correctItemCount += 1;
        else missedItemCount += 1;
      }
      var parsed = parseRawSupportsMap(it.supports);
      Object.keys(parsed).forEach(function (k) {
        if (typeof parsed[k] === 'number' && isFinite(parsed[k])) {
          if (k === 'accuracy_pct') sup[k] = parsed[k];
          else sup[k] = (typeof sup[k] === 'number' ? sup[k] : 0) + parsed[k];
        }
      });
    });

    var sub = Number(sup.substitutions) || 0;
    var om = Number(sup.omissions) || 0;
    var ins = Number(sup.insertions) || 0;
    var sc = Number(sup.self_corrections != null ? sup.self_corrections : sup.selfcorrections) || 0;
    var told = Number(sup.told_3s != null ? sup.told_3s : (sup.told3s != null ? sup.told3s : sup.told)) || 0;
    var miscueErrors = sub + om + ins + told;

    var attempted = typeof sup.attempted === 'number' && sup.attempted > 0
      ? Math.round(sup.attempted)
      : (s && s.score && Number(s.score.itemsAttempted) > 0 ? Math.round(Number(s.score.itemsAttempted)) : attemptedItemCount);

    var errors = 0;
    if (typeof sup.errors === 'number') {
      errors = Math.max(0, Math.round(sup.errors));
    } else if (miscueErrors > 0) {
      errors = miscueErrors;
    } else if (s && s.score && Number(s.score.itemsAttempted) > 0 && s.score.itemsCorrect != null && Number(s.score.itemsAttempted) >= Number(s.score.itemsCorrect)) {
      errors = Math.max(0, Math.round(Number(s.score.itemsAttempted) - Number(s.score.itemsCorrect)));
    } else {
      errors = missedItemCount;
    }

    var accuracyPct = null;
    if (typeof sup.accuracy_pct === 'number' && isFinite(sup.accuracy_pct)) {
      accuracyPct = Math.max(0, Math.min(100, Math.round(sup.accuracy_pct)));
    } else if (attempted > 0 && (typeof sup.attempted === 'number' || typeof sup.errors === 'number' || miscueErrors > 0 || attemptedItemCount > 1 || (s && s.score && Number(s.score.itemsAttempted) > 1))) {
      accuracyPct = Math.max(0, Math.min(100, Math.round(((Math.max(0, attempted - errors)) / attempted) * 100)));
    } else if (attemptedItemCount > 0 && missedItemCount > 0) {
      accuracyPct = Math.round((correctItemCount / attemptedItemCount) * 100);
    }

    var value = (s && s.value !== null && s.value !== undefined && isFinite(Number(s.value))) ? Number(s.value) : null;
    return {
      value: value,
      attempted: attempted,
      errors: errors,
      accuracyPct: accuracyPct,
      miscues: {
        substitutions: sub,
        omissions: om,
        insertions: ins,
        selfCorrections: sc,
        told3s: told,
      },
      miscueErrorTotal: miscueErrors,
      grade: extractGradeCode(s),
    };
  }

  function topOrfMiscue(miscues) {
    if (!miscues) return null;
    var errorKinds = [
      ['substitutions', 'Substitutions', Number(miscues.substitutions) || 0],
      ['omissions', 'Omissions', Number(miscues.omissions) || 0],
      ['insertions', 'Insertions', Number(miscues.insertions) || 0],
      ['told3s', 'Told (3s hesitation)', Number(miscues.told3s) || 0],
    ];
    errorKinds.sort(function (a, b) { return (b[2] - a[2]) || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0); });
    if (errorKinds[0][2] > 0) {
      return {
        key: errorKinds[0][0],
        label: errorKinds[0][1],
        count: errorKinds[0][2],
        text: errorKinds[0][1] + ' (' + errorKinds[0][2] + ')',
      };
    }
    var sc = Number(miscues.selfCorrections) || 0;
    if (sc > 0) {
      return {
        key: 'selfCorrections',
        label: 'Self-corrections',
        count: sc,
        text: 'Self-corrections (' + sc + ')',
      };
    }
    return null;
  }

  function sessionChronKey(s, orderIdx) {
    return {
      date: String((s && s.date) || ''),
      start: Number(s && s.start) || 0,
      sid: String((s && s.sessionId) || ''),
      order: orderIdx,
    };
  }

  function isLaterChron(a, b) {
    if (!b) return true;
    if (a.date !== b.date) return a.date > b.date;
    if (a.start !== b.start) return a.start > b.start;
    if (a.sid !== b.sid) return a.sid > b.sid;
    return a.order > b.order;
  }

  function seriesGoalForSession(opts, learnerKey, s) {
    if (!opts || !opts.goals || typeof learnerKey !== 'string' || !s || !s.measure) return null;
    var sk = mtssSeriesKeyOf(s);
    var gv = mapLookup(opts.goals, learnerKey, sk, opts.canonKey);
    return gv !== undefined && gv !== null && isFinite(Number(gv)) && Number(gv) > 0 ? Number(gv) : null;
  }

  // ---------------------------------------------------------------------------
  // 1. Closed-loop follow-up analysis and draft builders
  // ---------------------------------------------------------------------------
  function analyzeFollowup(input, options) {
    var opts = options || {};
    var reader = opts.reader || (root && root.AlloPacketResults) || null;
    var scope = input && input.scope === 'group' ? 'group' : 'student';
    var learners = scope === 'group'
      ? (Array.isArray(input && input.learners) ? input.learners : [])
      : (input && input.learner ? [input.learner] : []);
    var totalLearners = scope === 'group'
      ? Math.max(learners.length, Number(input && input.totalLearners) || learners.length)
      : learners.length;
    var query = scope === 'group' ? String((input && input.query) || '').trim() : '';
    var maxMissed = Math.max(1, Math.min(20, Number(opts.maxMissed) || 10));
    var includeAllCbm = !!opts.includeAllCbm;

    var wsMissedMap = Object.create(null);
    var wsMissedList = [];
    var wsMasteredMap = Object.create(null);
    var wsMasteredList = [];
    var wsActivityMisses = Object.create(null);
    var wsDirectMisses = 0;
    var audioCompanionMisses = 0;
    var audioCompanionWordSeen = Object.create(null);
    var audioCompanionWords = [];

    var vocabMissedMap = Object.create(null);
    var vocabMissedList = [];
    var vocabMasteredMap = Object.create(null);
    var vocabMasteredList = [];
    var vocabDirectMisses = 0;
    var mazeVocabMisses = 0;

    var mathMissedMap = Object.create(null);
    var mathMissedList = [];
    var mathMasteredMap = Object.create(null);
    var mathMasteredList = [];
    var mathBlocked = Object.create(null);
    var mathFactDiags = Object.create(null);
    var mathStudioCheckAcc = {
      students: [], seenStu: Object.create(null), total: 0, correct: 0, helped: 0,
      items: [], seenItem: Object.create(null), skills: Object.create(null),
      tiers: Object.create(null), diags: Object.create(null), strands: Object.create(null),
    };

    var nwfAcc = { students: [], seenStu: Object.create(null), sessions: 0, errors: 0, values: [], accs: [], latestCls: null, latestAcc: null, latestChron: null };
    var lnfAcc = { students: [], seenStu: Object.create(null), sessions: 0, errors: 0, values: [], accs: [], latestLpm: null, latestAcc: null, latestChron: null };
    var ranAcc = { students: [], seenStu: Object.create(null), sessions: 0, errors: 0, values: [], perMinValues: [], accs: [], latestSec: null, latestSecChron: null, latestPerMin: null, latestPerMinChron: null, latestAcc: null, latestChron: null };
    var orfAcc = {
      students: [], seenStu: Object.create(null), sessions: 0, errors: 0, values: [], accs: [],
      latestWcpm: null, latestAcc: null, latestChron: null,
      miscues: { substitutions: 0, omissions: 0, insertions: 0, selfCorrections: 0, told3s: 0 },
    };
    var mazeAcc = {
      students: [], seenStu: Object.create(null), sessions: 0, errors: 0, values: [], accs: [],
      ceilingCount: 0, latestForm: '', latestChron: null, missedWords: [], seenWord: Object.create(null),
      anySessionForm: '', anySessionChron: null,
    };
    var catAcc = {
      students: [], seenStu: Object.create(null), sessions: 0, errors: 0, tiers: [],
      latestPool: '', latestChron: null, latestTier: 3, missedWords: [], seenWord: Object.create(null),
    };
    var soundCheckAcc = {
      students: [], seenStu: Object.create(null), sessions: 0, errors: 0,
      latestForm: '', latestChron: null, latestLevel: 3,
    };
    var manipAcc = { students: [], seenStu: Object.create(null), errors: 0, items: [], seenItem: Object.create(null), acts: Object.create(null) };
    var stemAcc = { students: [], seenStu: Object.create(null), errors: 0, items: [], seenItem: Object.create(null), acts: Object.create(null) };
    var lifeAcc = { students: [], seenStu: Object.create(null), errors: 0, items: [], seenItem: Object.create(null), acts: Object.create(null) };
    var choiceAcc = { students: [], seenStu: Object.create(null), errors: 0, items: [], seenItem: Object.create(null), acts: Object.create(null) };
    var numSenseAcc = { students: [], seenStu: Object.create(null), errors: 0, items: [], seenItem: Object.create(null), measures: Object.create(null) };
    var morphAcc = { students: [], seenStu: Object.create(null), total: 0, firstTry: 0, errors: 0, ruleCards: 0, items: [], seenItem: Object.create(null), acts: Object.create(null) };
    var compAcc = { students: [], seenStu: Object.create(null), total: 0, firstTry: 0, errors: 0, lookbacks: 0, items: [], seenItem: Object.create(null), acts: Object.create(null) };
    var gramAcc = { students: [], seenStu: Object.create(null), total: 0, firstTry: 0, errors: 0, ruleCards: 0, items: [], seenItem: Object.create(null), acts: Object.create(null) };
    var hsPlaceAcc = { students: [], seenStu: Object.create(null), sessions: 0, wsZ1Total: 0, wsZ1Right: 0, wsTotal: 0, wsRight: 0, grTotal: 0, grRight: 0, cpTotal: 0, cpRight: 0 };
    var visualMathAcc = { students: [], seenStu: Object.create(null), total: 0, firstTry: 0, errors: 0, scaffolds: 0, items: [], seenItem: Object.create(null), routines: Object.create(null) };
    var mathStudioAcc = { students: [], seenStu: Object.create(null), total: 0, helped: 0, items: [], seenItem: Object.create(null), matKinds: Object.create(null), skills: Object.create(null) };
    var visualPracticeAcc = { students: [], seenStu: Object.create(null), total: 0, firstTry: 0, errors: 0, hints: 0, items: [], seenItem: Object.create(null), forms: Object.create(null) };
    var hsMathPlaceAcc = {
      students: [], seenStu: Object.create(null), sessions: 0,
      adaptive: false, hsReadyHint: false,
      ratTotal: 0, ratRight: 0, ratZ1Total: 0, ratZ1Right: 0, ratZ3Total: 0, ratZ3Right: 0, ratHsTotal: 0, ratHsRight: 0,
      algTotal: 0, algRight: 0, algZ1Total: 0, algZ1Right: 0, algZ3Total: 0, algZ3Right: 0, algHsTotal: 0, algHsRight: 0,
      geoTotal: 0, geoRight: 0, geoZ1Total: 0, geoZ1Right: 0, geoZ3Total: 0, geoZ3Right: 0, geoHsTotal: 0, geoHsRight: 0,
      summaryTracks: Object.create(null),
      diags: Object.create(null),
      missed: [], seenMissed: Object.create(null),
    };
    var makeSecMathAcc = function (strandKey, studioHref, studioName, label) {
      return {
        strandKey: strandKey, studioHref: studioHref, studioName: studioName, label: label,
        students: [], seenStu: Object.create(null), total: 0, firstTry: 0, errors: 0,
        rescues: 0, guidedPasses: 0, transferPasses: 0, scaffolds: 0,
        units: Object.create(null), diags: Object.create(null),
        items: [], seenItem: Object.create(null),
      };
    };
    var secMathAcc = {
      math_sec_rational: makeSecMathAcc('rational_ops', 'packets-number-line-teach.html', 'Open Number-Line Studio', 'Grades 6\u201312 Rational Numbers & Operations'),
      math_sec_algebra: makeSecMathAcc('proportions_algebra', 'packets-balance-teach.html', 'Balance-Scale Equations Studio', 'Grades 6\u201312 Proportional Reasoning & Linear Algebra'),
      math_sec_geometry: makeSecMathAcc('geometry_data', 'packets-math-routines.html', 'Visual Math Lessons', 'Grades 6\u201312 Linear Relationships, Geometry & Data'),
    };
    var mathPathwayAcc = {
      students: [], seenStu: Object.create(null),
      total: 0, firstTry: 0, errors: 0, hints: 0, hsRtiCount: 0,
      latestStep: 0, latestChron: null,
      stepCounts: Object.create(null), stepMisses: Object.create(null),
      needsTeacherSteps: [], seenNeedsStep: Object.create(null),
      items: [], seenItem: Object.create(null),
    };

    function addStudentCode(bucket, label) {
      var code = String(label || '').trim();
      if (!code || bucket.seenStu[code]) return;
      bucket.seenStu[code] = true;
      bucket.students.push(code);
    }

    function bumpEntry(map, list, key, display, learnerSeen, studentKey) {
      var entry = map[key];
      if (!entry) {
        entry = map[key] = { key: key, display: display, misses: 0, unresolved: 0, retries: 0, successes: 0, students: 0 };
        list.push(entry);
      }
      if (learnerSeen && studentKey && !learnerSeen[key]) {
        learnerSeen[key] = true;
        entry.students += 1;
      }
      return entry;
    }

    var sessionOrder = 0;

    learners.forEach(function (learner, idx) {
      if (!learner) return;
      var studentKey = String(learner.key || learner.label || ('s-' + idx));
      var studentLabel = String(learner.label || 'Student').trim();
      var wsMissSeen = Object.create(null);
      var wsOkSeen = Object.create(null);
      var vocabMissSeen = Object.create(null);
      var vocabOkSeen = Object.create(null);
      var mathMissSeen = Object.create(null);
      var mathOkSeen = Object.create(null);

      (learner.sessions || []).forEach(function (s) {
        if (!s) return;
        sessionOrder += 1;
        var chron = sessionChronKey(s, sessionOrder);
        var cbmKind = cbmKindOfSession(s);
        var isAudio = isAudioCompanionSession(s);
        var isMathPathSess = isMathPathwaySession(s);

        if (cbmKind === 'nwf' || cbmKind === 'lnf' || cbmKind === 'ran' || cbmKind === 'orf' || cbmKind === 'maze') {
          var metrics = extractCbmMetrics(s);
          var customGoal = seriesGoalForSession(opts, learner.key, s);
          if (cbmKind === 'nwf') {
            var nwfTarget = customGoal !== null ? customGoal : NWF_TARGET_CLS;
            var nwfNeeds = includeAllCbm
              || metrics.errors > 0
              || (metrics.accuracyPct !== null && metrics.accuracyPct < 90)
              || (metrics.value !== null && metrics.value < nwfTarget);
            if (nwfNeeds) {
              addStudentCode(nwfAcc, studentLabel);
              nwfAcc.sessions += 1;
              nwfAcc.errors += metrics.errors;
              if (metrics.value !== null) nwfAcc.values.push(metrics.value);
              if (metrics.accuracyPct !== null) nwfAcc.accs.push(metrics.accuracyPct);
              if (isLaterChron(chron, nwfAcc.latestChron)) {
                nwfAcc.latestChron = chron;
                nwfAcc.latestCls = metrics.value;
                nwfAcc.latestAcc = metrics.accuracyPct;
              }
            }
          } else if (cbmKind === 'lnf') {
            var lnfTarget = customGoal !== null ? customGoal : LNF_TARGET_LPM;
            var lnfNeeds = includeAllCbm
              || metrics.errors > 0
              || (metrics.accuracyPct !== null && metrics.accuracyPct < 90)
              || (metrics.value !== null && metrics.value < lnfTarget);
            if (lnfNeeds) {
              addStudentCode(lnfAcc, studentLabel);
              lnfAcc.sessions += 1;
              lnfAcc.errors += metrics.errors;
              if (metrics.value !== null) lnfAcc.values.push(metrics.value);
              if (metrics.accuracyPct !== null) lnfAcc.accs.push(metrics.accuracyPct);
              if (isLaterChron(chron, lnfAcc.latestChron)) {
                lnfAcc.latestChron = chron;
                lnfAcc.latestLpm = metrics.value;
                lnfAcc.latestAcc = metrics.accuracyPct;
              }
            }
          } else if (cbmKind === 'ran') {
            // 2026-12-09: no built-in target time (none had a source): speed counts only against a goal the teacher set.
            // A check the clock stopped is items per minute, where higher is better.
            var ranPerMin = String(s.measure || '').toLowerCase() === 'cbm_ran_ipm';
            var ranNeeds = includeAllCbm
              || metrics.errors > 0
              || (metrics.accuracyPct !== null && metrics.accuracyPct < 90)
              || (customGoal !== null && metrics.value !== null && (ranPerMin ? metrics.value < customGoal : metrics.value > customGoal));
            if (ranNeeds) {
              addStudentCode(ranAcc, studentLabel);
              ranAcc.sessions += 1;
              ranAcc.errors += metrics.errors;
              if (metrics.value !== null) (ranPerMin ? ranAcc.perMinValues : ranAcc.values).push(metrics.value);
              if (metrics.accuracyPct !== null) ranAcc.accs.push(metrics.accuracyPct);
              if (isLaterChron(chron, ranAcc.latestChron)) {
                ranAcc.latestChron = chron;
                ranAcc.latestAcc = metrics.accuracyPct;
              }
              if (ranPerMin && isLaterChron(chron, ranAcc.latestPerMinChron)) {
                ranAcc.latestPerMinChron = chron;
                ranAcc.latestPerMin = metrics.value;
              } else if (!ranPerMin && isLaterChron(chron, ranAcc.latestSecChron)) {
                ranAcc.latestSecChron = chron;
                ranAcc.latestSec = metrics.value;
              }
            }
          } else if (cbmKind === 'orf') {
            var orfTarget = customGoal !== null ? customGoal : (own(ORF_TARGET_WCPM, metrics.grade) ? ORF_TARGET_WCPM[metrics.grade] : 90);
            var orfNeeds = includeAllCbm
              || metrics.errors > 0
              || metrics.miscueErrorTotal > 0
              || (metrics.accuracyPct !== null && metrics.accuracyPct < 95)
              || (metrics.value !== null && metrics.value < orfTarget);
            if (orfNeeds) {
              addStudentCode(orfAcc, studentLabel);
              orfAcc.sessions += 1;
              orfAcc.errors += metrics.errors;
              if (metrics.value !== null) orfAcc.values.push(metrics.value);
              if (metrics.accuracyPct !== null) orfAcc.accs.push(metrics.accuracyPct);
              orfAcc.miscues.substitutions += metrics.miscues.substitutions;
              orfAcc.miscues.omissions += metrics.miscues.omissions;
              orfAcc.miscues.insertions += metrics.miscues.insertions;
              orfAcc.miscues.selfCorrections += metrics.miscues.selfCorrections;
              orfAcc.miscues.told3s += metrics.miscues.told3s;
              if (isLaterChron(chron, orfAcc.latestChron)) {
                orfAcc.latestChron = chron;
                orfAcc.latestWcpm = metrics.value;
                orfAcc.latestAcc = metrics.accuracyPct;
              }
            }
          } else if (cbmKind === 'maze') {
            // Practice sessions do not consume a future progress-monitoring check form,
            // but still fall through to item-level missed-word harvesting below.
            if (String(s.mode || '').toLowerCase() !== 'practice') {
              var mForm = normalizeMazeForm(s.form, s.title, s.packetId);
              var mBand = extractMazeBandKey(s.grade, s.packetId, s.title);
              if (isLaterChron(chron, mazeAcc.anySessionChron)) {
                mazeAcc.anySessionChron = chron;
                mazeAcc.anySessionForm = mForm;
                if (mBand) mazeAcc.anySessionBand = mBand;
              }
              var hasCeiling = !!(s.mazeCeiling || (Array.isArray(s.flags) && s.flags.indexOf('three_consecutive_errors') >= 0));
              var mazeTarget = customGoal !== null ? customGoal : MAZE_TARGET_ITEMS;
              var mazeNeeds = includeAllCbm
                || metrics.errors >= 3
                || hasCeiling
                || (metrics.accuracyPct !== null && metrics.accuracyPct < 90)
                || (metrics.value !== null && metrics.value < mazeTarget);
              if (mazeNeeds) {
                addStudentCode(mazeAcc, studentLabel);
                mazeAcc.sessions += 1;
                mazeAcc.errors += metrics.errors;
                if (hasCeiling) mazeAcc.ceilingCount += 1;
                if (metrics.value !== null) mazeAcc.values.push(metrics.value);
                if (metrics.accuracyPct !== null) mazeAcc.accs.push(metrics.accuracyPct);
                if (isLaterChron(chron, mazeAcc.latestChron)) {
                  mazeAcc.latestChron = chron;
                  mazeAcc.latestForm = mForm;
                  if (mBand) mazeAcc.latestBand = mBand;
                }
              }
            }
          }
        }
        if (s.measure === 'word_reading_cat' || (s.items && s.items.some(function (x) { return x && x.activity === 'word_reading_cat'; }))) {
          var cPool = String(s.form || '').trim().toLowerCase();
          var cTier = Number(s.value);
          addStudentCode(catAcc, studentLabel);
          catAcc.sessions += 1;
          if (isFinite(cTier) && cTier >= 1 && cTier <= 8) catAcc.tiers.push(Math.round(cTier));
          if (isLaterChron(chron, catAcc.latestChron)) {
            catAcc.latestChron = chron;
            if (/^pool-\d{2}$/.test(cPool)) catAcc.latestPool = cPool;
            if (isFinite(cTier) && cTier >= 1 && cTier <= 8) catAcc.latestTier = Math.round(cTier);
          }
        }
        if (s.measure === 'sound_skills_check' || s.measure === 'sound_check' || (s.items && s.items.some(function (x) { return x && x.activity === 'sound_check'; }))) {
          var scForm = String(s.form || '').trim().toUpperCase();
          var scNext = s.score && isFinite(Number(s.score.teachNextLevel)) ? Math.round(Number(s.score.teachNextLevel)) : 0;
          addStudentCode(soundCheckAcc, studentLabel);
          soundCheckAcc.sessions += 1;
          if (isLaterChron(chron, soundCheckAcc.latestChron)) {
            soundCheckAcc.latestChron = chron;
            if (/^[ABC]$/.test(scForm)) soundCheckAcc.latestForm = scForm;
            if (scNext >= 1 && scNext <= 7) soundCheckAcc.latestLevel = scNext;
          }
        }

        (s.items || []).forEach(function (it) {
          if (!it) return;
          var rawAct = String(it.activity || '');
          var rawTk = String(it.teachKind || it.teach_kind || '').toLowerCase();
          if (isMathPathSess && (rawAct.toLowerCase() === 'pathway_needs_teacher' || rawTk === 'needs_teacher')) {
            var ntStep = extractMathPathwayStep(it, s);
            addStudentCode(mathPathwayAcc, studentLabel);
            if (!mathPathwayAcc.seenNeedsStep[ntStep]) {
              mathPathwayAcc.seenNeedsStep[ntStep] = true;
              mathPathwayAcc.needsTeacherSteps.push(ntStep);
            }
            mathPathwayAcc.stepMisses[ntStep] = (mathPathwayAcc.stepMisses[ntStep] || 0) + 1;
            if (isLaterChron(chron, mathPathwayAcc.latestChron)) {
              mathPathwayAcc.latestChron = chron;
              mathPathwayAcc.latestStep = ntStep;
            }
            var ntLabel = String(it.word || it.target || ('Step ' + ntStep)).trim().slice(0, 60);
            var ntKey = ntLabel.toLowerCase();
            if (ntLabel && !mathPathwayAcc.seenItem[ntKey] && mathPathwayAcc.items.length < maxMissed) {
              mathPathwayAcc.seenItem[ntKey] = true;
              mathPathwayAcc.items.push(ntLabel);
            }
            return;
          }
          if (it.practice || !it.attempted) return;
          var act = rawAct;
          var masteredOnItem = !!(it.firstTry && it.correct);

          if (isMathPathwayActivity(act) || (isMathPathSess && /^manip_/i.test(act))) {
            var mpStep = extractMathPathwayStep(it, s);
            addStudentCode(mathPathwayAcc, studentLabel);
            mathPathwayAcc.total += 1;
            mathPathwayAcc.stepCounts[mpStep] = (mathPathwayAcc.stepCounts[mpStep] || 0) + 1;
            if (act.toLowerCase() === 'hs_rti_problem' || mpStep >= 11) mathPathwayAcc.hsRtiCount += 1;
            if (isLaterChron(chron, mathPathwayAcc.latestChron) || !mathPathwayAcc.latestStep) {
              mathPathwayAcc.latestChron = chron;
              mathPathwayAcc.latestStep = mpStep;
            }
            if (masteredOnItem) {
              mathPathwayAcc.firstTry += 1;
            } else {
              mathPathwayAcc.errors += 1;
              mathPathwayAcc.stepMisses[mpStep] = (mathPathwayAcc.stepMisses[mpStep] || 0) + 1;
              var mpLabel = String(it.word || it.target || ('Step ' + mpStep)).trim().slice(0, 60);
              var mpKey = mpLabel.toLowerCase();
              if (mpLabel && !mathPathwayAcc.seenItem[mpKey] && mathPathwayAcc.items.length < maxMissed) {
                mathPathwayAcc.seenItem[mpKey] = true;
                mathPathwayAcc.items.push(mpLabel);
              }
            }
            var mpSup = parseRawSupportsMap(it.supports);
            if (Number(mpSup.hint) > 0 || Number(mpSup.hint_1) > 0 || Number(mpSup.hint_2) > 0 || Number(mpSup.hint_3) > 0
              || Number(mpSup.workedexample) > 0 || Number(mpSup.math_hint) > 0 || Number(it.helpLevel) > 0) {
              mathPathwayAcc.hints += 1;
            }
            return;
          }

          if (act === 'word_reading_cat') {
            var cw = String(it.word || it.target || '').trim().toLowerCase();
            if (!cw) return;
            if (!masteredOnItem) {
              catAcc.errors += 1;
              if (!catAcc.seenWord[cw] && catAcc.missedWords.length < 12) {
                catAcc.seenWord[cw] = true;
                catAcc.missedWords.push(cw);
              }
              var wce = bumpEntry(wsMissedMap, wsMissedList, cw, cw, wsMissSeen, studentKey);
              wce.misses += 1;
              if (!it.correct) wce.unresolved += 1;
              var itemTier = Number(it.tier != null ? it.tier : s.value) || 0;
              var catActs = itemTier >= 7
                ? ['syllable_counting', 'syllable_blending', 'mapping']
                : ['decoding', 'mapping', 'blending'];
              catActs.forEach(function (ca) {
                wsActivityMisses[ca] = (wsActivityMisses[ca] || 0) + 1;
              });
            }
            return;
          }

          if (/^math_(?:computation|ccc|rehearsal)$/i.test(act)) {
            var mfSup = parseRawSupportsMap(it.supports);
            Object.keys(mfSup).forEach(function (dk) {
              if (dk === 'diag_sign_error' || dk === 'diag_frac_add_den' || dk === 'diag_decimal_place' || dk === 'diag_eq_inverse') {
                mathFactDiags[dk] = (mathFactDiags[dk] || 0) + Number(mfSup[dk] || 1);
              }
            });
            var mf = parseMathFact(it.word);
            if (!mf) return;
            if (!masteredOnItem) {
              mathBlocked[mf.key] = true;
              if (mf.turnaroundKey) mathBlocked[mf.turnaroundKey] = true;
              var me = bumpEntry(mathMissedMap, mathMissedList, mf.key, mf.text, mathMissSeen, studentKey);
              me.misses += 1;
              if (!it.correct) me.unresolved += 1;
              if (Number(it.tries) > 1) me.retries += 1;
            } else {
              var mok = bumpEntry(mathMasteredMap, mathMasteredList, mf.key, mf.text, mathOkSeen, studentKey);
              mok.successes += 1;
            }
            return;
          }

          if (act === 'math_studio_check') {
            addStudentCode(mathStudioCheckAcc, studentLabel);
            mathStudioCheckAcc.total += 1;
            var mscSupStr = String(it.supports || '');
            var mscSup = parseRawSupportsMap(mscSupStr);
            Object.keys(mscSup).forEach(function (dk) {
              if (dk.indexOf('diag_') === 0) {
                mathStudioCheckAcc.diags[dk] = (mathStudioCheckAcc.diags[dk] || 0) + Number(mscSup[dk] || 1);
              }
            });
            var mscSkillMatch = /(?:^|;)\s*skill:([A-Za-z0-9_-]{1,50})(?:;|$)/i.exec(mscSupStr);
            var mscTierMatch = /(?:^|;)\s*tier:([a-z]{1,24})(?:;|$)/i.exec(mscSupStr);
            var mscSkill = String(it.skillId || s.skillId || (mscSkillMatch ? mscSkillMatch[1] : '')).trim();
            var mscTier = String(s.masteryTier || (mscTierMatch ? mscTierMatch[1] : '')).trim().toLowerCase();
            var mscStrand = String(s.studioStrand || '').trim();
            if (mscSkill) mathStudioCheckAcc.skills[mscSkill] = (mathStudioCheckAcc.skills[mscSkill] || 0) + 1;
            if (mscTier) mathStudioCheckAcc.tiers[mscTier] = (mathStudioCheckAcc.tiers[mscTier] || 0) + 1;
            if (mscStrand) mathStudioCheckAcc.strands[mscStrand] = (mathStudioCheckAcc.strands[mscStrand] || 0) + 1;
            var mscHelped = !it.correct || it.flag === 'prompted' || /(?:^|;)\s*prompted(?:;|$)/i.test(mscSupStr);
            if (it.correct && !mscHelped) mathStudioCheckAcc.correct += 1;
            if (mscHelped) {
              mathStudioCheckAcc.helped += 1;
              var mscLbl = String(it.word || it.target || 'Studio check item').trim().slice(0, 80);
              var mscKey = mscLbl.toLowerCase();
              if (mscLbl && !mathStudioCheckAcc.seenItem[mscKey] && mathStudioCheckAcc.items.length < maxMissed) {
                mathStudioCheckAcc.seenItem[mscKey] = true;
                mathStudioCheckAcc.items.push(mscLbl);
              }
            }
            return;
          }

          if (/^vocab_/i.test(act) || act === 'cognate_match') {
            var vw = String(it.word || it.target || '').trim();
            if (!vw) return;
            var vk = vw.toLowerCase();
            if (!masteredOnItem) {
              var ve = bumpEntry(vocabMissedMap, vocabMissedList, vk, vw, vocabMissSeen, studentKey);
              ve.misses += 1;
              if (!it.correct) ve.unresolved += 1;
              if (Number(it.tries) > 1) ve.retries += 1;
              vocabDirectMisses += 1;
            } else {
              var vok = bumpEntry(vocabMasteredMap, vocabMasteredList, vk, vw, vocabOkSeen, studentKey);
              vok.successes += 1;
            }
            return;
          }

          if (act === 'maze_reading') {
            var mw = mazeContentWord(it);
            if (!mw) return;
            if (!masteredOnItem) {
              var mve = bumpEntry(vocabMissedMap, vocabMissedList, mw, mw, vocabMissSeen, studentKey);
              mve.misses += 1;
              if (!it.correct) mve.unresolved += 1;
              if (Number(it.tries) > 1) mve.retries += 1;
              mazeVocabMisses += 1;
              if (!mazeAcc.seenWord[mw] && mazeAcc.missedWords.length < 12) {
                mazeAcc.seenWord[mw] = true;
                mazeAcc.missedWords.push(mw);
              }
            } else {
              var mvok = bumpEntry(vocabMasteredMap, vocabMasteredList, mw, mw, vocabOkSeen, studentKey);
              mvok.successes += 1;
            }
            return;
          }

          if (isAudio) {
            var aw = extractAudioCompanionWord(it);
            if (!aw) return;
            var mappedAct = normalizeAudioCompanionActivity(act, it, s, reader);
            if (!masteredOnItem) {
              var ae = bumpEntry(wsMissedMap, wsMissedList, aw, aw, wsMissSeen, studentKey);
              ae.misses += 1;
              if (!it.correct) ae.unresolved += 1;
              if (Number(it.tries) > 1) ae.retries += 1;
              wsActivityMisses[mappedAct] = (wsActivityMisses[mappedAct] || 0) + 1;
              audioCompanionMisses += 1;
              if (!audioCompanionWordSeen[aw]) {
                audioCompanionWordSeen[aw] = true;
                audioCompanionWords.push(aw);
              }
            } else {
              var aok = bumpEntry(wsMasteredMap, wsMasteredList, aw, aw, wsOkSeen, studentKey);
              aok.successes += 1;
            }
            return;
          }

          if (isWordSoundsActivity(act, reader)) {
            // 2026-12-07: a made-up follow-up word ("shib") checks a taught sound; it is never a word to practice or review.
            if (it.transferType === 'made-up') return;
            var wwRaw = String(it.word || '').trim();
            var tgtRaw = String(it.target || '').trim();
            var ww = /^[a-z]{2,16}$/i.test(wwRaw) ? wwRaw
              : (/^[a-z]{2,16}$/i.test(tgtRaw) ? tgtRaw : '');
            if (!ww && (act === 'contrast_warmup' || act === 'decodable_transfer' || act === 'heart_words' || act === 'word_chain' || act === 'sound_box_dictation')) {
              var tokM = /[a-z]{2,16}/i.exec(tgtRaw || wwRaw);
              if (tokM) ww = tokM[0];
            }
            if (!ww || !/^[a-z]{2,16}$/i.test(ww)) return;
            var wk = ww.toLowerCase();
            if (!masteredOnItem) {
              var we = bumpEntry(wsMissedMap, wsMissedList, wk, wk, wsMissSeen, studentKey);
              we.misses += 1;
              if (!it.correct) we.unresolved += 1;
              if (Number(it.tries) > 1) we.retries += 1;
              wsActivityMisses[act] = (wsActivityMisses[act] || 0) + 1;
              wsDirectMisses += 1;
            } else {
              var wok = bumpEntry(wsMasteredMap, wsMasteredList, wk, wk, wsOkSeen, studentKey);
              wok.successes += 1;
            }
            return;
          }

          if (/^morph_/i.test(act)) {
            addStudentCode(morphAcc, studentLabel);
            morphAcc.total += 1;
            if (masteredOnItem) morphAcc.firstTry += 1;
            else {
              morphAcc.errors += 1;
              morphAcc.acts[act] = (morphAcc.acts[act] || 0) + 1;
              var mLabel = String(it.word || it.target || act).trim().slice(0, 60);
              var mKey = mLabel.toLowerCase();
              if (mLabel && !morphAcc.seenItem[mKey] && morphAcc.items.length < maxMissed) {
                morphAcc.seenItem[mKey] = true;
                morphAcc.items.push(mLabel);
              }
            }
            var mSup = parseRawSupportsMap(it.supports);
            if (Number(mSup.rule_card_used) > 0 || Number(mSup.rulecard) > 0) morphAcc.ruleCards += 1;
            return;
          }

          if (act === 'comp_passage_item' || act === 'comp_evidence_click' || act === 'comp_organizer') {
            addStudentCode(compAcc, studentLabel);
            compAcc.total += 1;
            if (masteredOnItem) compAcc.firstTry += 1;
            else {
              compAcc.errors += 1;
              compAcc.acts[act] = (compAcc.acts[act] || 0) + 1;
              var cLabel = String(it.word || it.target || act).trim().slice(0, 60);
              var cKey = cLabel.toLowerCase();
              if (cLabel && !compAcc.seenItem[cKey] && compAcc.items.length < maxMissed) {
                compAcc.seenItem[cKey] = true;
                compAcc.items.push(cLabel);
              }
            }
            var cSup = parseRawSupportsMap(it.supports);
            if (Number(cSup.lookback_used) > 0 || Number(cSup.lookback) > 0) compAcc.lookbacks += 1;
            return;
          }

          if (/^gram_/i.test(act)) {
            addStudentCode(gramAcc, studentLabel);
            gramAcc.total += 1;
            if (masteredOnItem) gramAcc.firstTry += 1;
            else {
              gramAcc.errors += 1;
              gramAcc.acts[act] = (gramAcc.acts[act] || 0) + 1;
              var gLabel = String(it.word || it.target || act).trim().slice(0, 60);
              var gKey = gLabel.toLowerCase();
              if (gLabel && !gramAcc.seenItem[gKey] && gramAcc.items.length < maxMissed) {
                gramAcc.seenItem[gKey] = true;
                gramAcc.items.push(gLabel);
              }
            }
            var gSup = parseRawSupportsMap(it.supports);
            if (Number(gSup.rule_card_used) > 0 || Number(gSup.rulecard) > 0) gramAcc.ruleCards += 1;
            return;
          }

          if (act === 'hs_placement_item') {
            addStudentCode(hsPlaceAcc, studentLabel);
            var idLow = String(it.itemId || '').toLowerCase();
            var wLow = String(it.word || '').toLowerCase();
            if (/^ws_|^pl-ws-|word_study|morph/.test(idLow) || /^(ws|word_study)/.test(wLow)) {
              hsPlaceAcc.wsTotal += 1;
              if (it.correct) hsPlaceAcc.wsRight += 1;
              if (/z1|bridge/.test(idLow + ' ' + wLow)) {
                hsPlaceAcc.wsZ1Total += 1;
                if (it.correct) hsPlaceAcc.wsZ1Right += 1;
              }
            } else if (/^gr_|^pl-gr-|gram/.test(idLow) || /^gr/.test(wLow)) {
              hsPlaceAcc.grTotal += 1;
              if (it.correct) hsPlaceAcc.grRight += 1;
            } else {
              hsPlaceAcc.cpTotal += 1;
              if (it.correct) hsPlaceAcc.cpRight += 1;
            }
            return;
          }

          if (act === 'math_placement_item') {
            addStudentCode(hsMathPlaceAcc, studentLabel);
            if (/adaptive|mst/i.test(String(s.form || '')) || s.adaptive === true) hsMathPlaceAcc.adaptive = true;
            var mpSup = parseRawSupportsMap(it.supports);
            if (Number(mpSup.adaptive) > 0 || Number(mpSup.mst) > 0 || Number(mpSup.mst_adaptive) > 0) hsMathPlaceAcc.adaptive = true;
            var mpId = String(it.itemId || '').toLowerCase();
            var mpW = String(it.word || '').toLowerCase();
            var isHs = /_(?:9|10)$/.test(mpId) || /\b(?:hs_ceiling|hs_stretch)\b/.test(mpId + ' ' + mpW) || Number(mpSup.hs_ceiling_item) > 0;
            var isZ1 = !isHs && (/z1|bridge/.test(mpId) || /z1|bridge/.test(mpW) || /_[123]$/.test(mpId));
            var isZ3 = isHs || (!isZ1 && (/z3|stretch/.test(mpId) || /z3|stretch/.test(mpW) || /_[78]$/.test(mpId)));
            if (/^ms_rat_|rational/.test(mpId) || /^ms_rat/.test(mpW)) {
              hsMathPlaceAcc.ratTotal += 1;
              if (it.correct) hsMathPlaceAcc.ratRight += 1;
              if (isHs) { hsMathPlaceAcc.ratHsTotal += 1; if (it.correct) hsMathPlaceAcc.ratHsRight += 1; }
              if (isZ1) { hsMathPlaceAcc.ratZ1Total += 1; if (it.correct) hsMathPlaceAcc.ratZ1Right += 1; }
              else if (isZ3) { hsMathPlaceAcc.ratZ3Total += 1; if (it.correct) hsMathPlaceAcc.ratZ3Right += 1; }
            } else if (/^ms_alg_|alg|prop/.test(mpId) || /^ms_alg/.test(mpW)) {
              hsMathPlaceAcc.algTotal += 1;
              if (it.correct) hsMathPlaceAcc.algRight += 1;
              if (isHs) { hsMathPlaceAcc.algHsTotal += 1; if (it.correct) hsMathPlaceAcc.algHsRight += 1; }
              if (isZ1) { hsMathPlaceAcc.algZ1Total += 1; if (it.correct) hsMathPlaceAcc.algZ1Right += 1; }
              else if (isZ3) { hsMathPlaceAcc.algZ3Total += 1; if (it.correct) hsMathPlaceAcc.algZ3Right += 1; }
            } else {
              hsMathPlaceAcc.geoTotal += 1;
              if (it.correct) hsMathPlaceAcc.geoRight += 1;
              if (isHs) { hsMathPlaceAcc.geoHsTotal += 1; if (it.correct) hsMathPlaceAcc.geoHsRight += 1; }
              if (isZ1) { hsMathPlaceAcc.geoZ1Total += 1; if (it.correct) hsMathPlaceAcc.geoZ1Right += 1; }
              else if (isZ3) { hsMathPlaceAcc.geoZ3Total += 1; if (it.correct) hsMathPlaceAcc.geoZ3Right += 1; }
            }
            var mpMi = typeof root !== 'undefined' && root && root.AlloPacketMathInstruction;
            Object.keys(mpSup).forEach(function (dk) {
              if (dk.indexOf('diag_') !== 0) return;
              var canonDk = (mpMi && typeof mpMi.canonicalDiagCode === 'function') ? (mpMi.canonicalDiagCode(dk) || dk) : dk;
              hsMathPlaceAcc.diags[canonDk] = (hsMathPlaceAcc.diags[canonDk] || 0) + Number(mpSup[dk] || 1);
            });
            if (it.diag && typeof it.diag === 'string' && it.diag.indexOf('diag_') === 0) {
              var cDirect = (mpMi && typeof mpMi.canonicalDiagCode === 'function') ? (mpMi.canonicalDiagCode(it.diag) || it.diag) : it.diag;
              hsMathPlaceAcc.diags[cDirect] = (hsMathPlaceAcc.diags[cDirect] || 0) + 1;
            }
            if (!it.correct) {
              var mpLbl = String(it.word || it.itemId || '').trim().slice(0, 60);
              var mpKey = mpLbl.toLowerCase();
              if (mpLbl && !hsMathPlaceAcc.seenMissed[mpKey] && hsMathPlaceAcc.missed.length < maxMissed) {
                hsMathPlaceAcc.seenMissed[mpKey] = true;
                hsMathPlaceAcc.missed.push(mpLbl);
              }
            }
            return;
          }

          if (act === 'math_placement_summary') {
            addStudentCode(hsMathPlaceAcc, studentLabel);
            hsMathPlaceAcc.sessions += 1;
            var mpsSup = parseRawSupportsMap(it.supports);
            if (Number(mpsSup.adaptive) > 0 || Number(mpsSup.mst) > 0 || Number(mpsSup.mst_adaptive) > 0) hsMathPlaceAcc.adaptive = true;
            if (Number(mpsSup.hsready) > 0 || Number(mpsSup.hs_ready) > 0) hsMathPlaceAcc.hsReadyHint = true;
            var mpsMi = typeof root !== 'undefined' && root && root.AlloPacketMathInstruction;
            Object.keys(mpsSup).forEach(function (dk) {
              if (dk.indexOf('diag_') !== 0) return;
              var canonDk = (mpsMi && typeof mpsMi.canonicalDiagCode === 'function') ? (mpsMi.canonicalDiagCode(dk) || dk) : dk;
              hsMathPlaceAcc.diags[canonDk] = (hsMathPlaceAcc.diags[canonDk] || 0) + Number(mpsSup[dk] || 1);
            });
            var mpsResp = Array.isArray(it.responses) ? it.responses : [];
            var mpsTok = String(mpsResp[mpsResp.length - 1] || '').trim();
            mpsTok.split(';').forEach(function (part) {
              var tr = part.trim();
              if (!tr) return;
              if (/^(?:adaptive(?:[:=](?:1|true|yes))?|mode[:=]adaptive|mst(?:[:=](?:1|true|yes))?)$/i.test(tr)) {
                hsMathPlaceAcc.adaptive = true;
                return;
              }
              if (/^hs[_-]?ready(?:[:=](?:1|true|yes))?$/i.test(tr)) {
                hsMathPlaceAcc.hsReadyHint = true;
                return;
              }
              var dm = /^(diag_[a-z0-9_]+)(?:[:=](\d+))?$/i.exec(tr);
              if (dm) {
                var cCode = (mpsMi && typeof mpsMi.canonicalDiagCode === 'function') ? (mpsMi.canonicalDiagCode(dm[1]) || dm[1].toLowerCase()) : dm[1].toLowerCase();
                hsMathPlaceAcc.diags[cCode] = (hsMathPlaceAcc.diags[cCode] || 0) + (dm[2] ? Number(dm[2]) : 1);
                return;
              }
              var pm = /^(rational_ops|proportions_algebra|geometry_data):(bridge|builder|stretch):(\d+)\/(\d+)/i.exec(tr);
              if (pm) hsMathPlaceAcc.summaryTracks[pm[1].toLowerCase()] = pm[2].toLowerCase();
            });
            return;
          }

          if (act === 'math_sec_rational' || act === 'math_sec_algebra' || act === 'math_sec_geometry') {
            var smA = secMathAcc[act];
            addStudentCode(smA, studentLabel);
            var smSup = parseRawSupportsMap(it.supports);
            if (Number(smSup.step_down_rescue) > 0) smA.rescues += Number(smSup.step_down_rescue);
            if (Number(smSup.guided_rescue_pass) > 0) smA.guidedPasses += Number(smSup.guided_rescue_pass);
            if (Number(smSup.rescue_transfer_pass) > 0) smA.transferPasses += Number(smSup.rescue_transfer_pass);
            if (Number(smSup.math_hint) > 0 || Number(smSup.hint) > 0 || Number(smSup.workedexample) > 0) smA.scaffolds += 1;
            Object.keys(smSup).forEach(function (dk) {
              if (dk.indexOf('diag_') === 0) smA.diags[dk] = (smA.diags[dk] || 0) + Number(smSup[dk] || 1);
            });
            var unitMatch = /(?:^|[^a-z0-9])(ms_(?:rat|alg|geo)_u(?:10|[1-9]))(?![0-9])/i.exec(String(it.itemId || s.packetId || it.word || ''));
            if (unitMatch) {
              var uKey = unitMatch[1].toLowerCase();
              smA.units[uKey] = (smA.units[uKey] || 0) + 1;
            }
            if (it.part === 'teaching') return;
            smA.total += 1;
            if (masteredOnItem) smA.firstTry += 1;
            else {
              smA.errors += 1;
              var smLbl = String(it.word || it.target || act).trim().slice(0, 80);
              var smKey = smLbl.toLowerCase();
              if (smLbl && !smA.seenItem[smKey] && smA.items.length < maxMissed) {
                smA.seenItem[smKey] = true;
                smA.items.push(smLbl);
              }
            }
            return;
          }

          if (act === 'math_visual_routine' || (act === 'math_studio_worksheet' && String(s.form || '').toLowerCase() === 'math-routine')) {
            addStudentCode(visualMathAcc, studentLabel);
            visualMathAcc.total += 1;
            var vmSup = parseRawSupportsMap(it.supports);
            var vmHelped = Number(vmSup.math_hint) > 0 || Number(vmSup.math_prompted) > 0 || Number(vmSup.math_model) > 0 || Number(vmSup.hint) > 0;
            if (vmHelped) visualMathAcc.scaffolds += 1;
            if (masteredOnItem && !vmHelped) visualMathAcc.firstTry += 1;
            else if (!masteredOnItem) {
              visualMathAcc.errors += 1;
              var vmLbl = String(it.word || it.target || 'Visual math item').trim().slice(0, 80);
              var vmKey = vmLbl.toLowerCase();
              if (vmLbl && !visualMathAcc.seenItem[vmKey] && visualMathAcc.items.length < maxMissed) {
                visualMathAcc.seenItem[vmKey] = true;
                visualMathAcc.items.push(vmLbl);
              }
            }
            var rmMatch = /^math-([a-z][a-z0-9-]{0,57})$/.exec(String(s.packetId || ''));
            if (rmMatch) visualMathAcc.routines[rmMatch[1]] = (visualMathAcc.routines[rmMatch[1]] || 0) + 1;
            return;
          }

          if (act === 'math_visual_practice' || (act === 'math_studio_worksheet' && String(s.form || '').toLowerCase() === 'wordprob-teach')) {
            addStudentCode(visualPracticeAcc, studentLabel);
            visualPracticeAcc.total += 1;
            var vpSup = parseRawSupportsMap(it.supports);
            var vpHint = Number(vpSup.math_hint) > 0 || Number(vpSup.hint) > 0;
            if (vpHint) visualPracticeAcc.hints += 1;
            if (masteredOnItem) visualPracticeAcc.firstTry += 1;
            else {
              visualPracticeAcc.errors += 1;
              var vpLbl = String(it.word || it.target || 'Math problem').trim().slice(0, 80);
              var vpKey = vpLbl.toLowerCase();
              if (vpLbl && !visualPracticeAcc.seenItem[vpKey] && visualPracticeAcc.items.length < maxMissed) {
                visualPracticeAcc.seenItem[vpKey] = true;
                visualPracticeAcc.items.push(vpLbl);
              }
            }
            var vpForm = String(s.form || 'pv-practice').toLowerCase();
            visualPracticeAcc.forms[vpForm] = (visualPracticeAcc.forms[vpForm] || 0) + 1;
            return;
          }

          if (act === 'math_studio_worksheet') {
            addStudentCode(mathStudioAcc, studentLabel);
            mathStudioAcc.total += 1;
            var msSup = parseRawSupportsMap(it.supports);
            var msHelped = Number(msSup.help) > 0 || it.flag === 'asked_help' || !it.correct;
            if (msHelped) {
              mathStudioAcc.helped += 1;
              var msLbl = String(it.word || it.target || 'Math Studio problem').trim().slice(0, 80);
              var msKey = msLbl.toLowerCase();
              if (msLbl && !mathStudioAcc.seenItem[msKey] && mathStudioAcc.items.length < maxMissed) {
                mathStudioAcc.seenItem[msKey] = true;
                mathStudioAcc.items.push(msLbl);
              }
            }
            var mk = String(it.matKind || s.matKind || '').trim().toLowerCase();
            if (!mk && it.supports) {
              if (/fraction|strip/i.test(it.supports)) mk = 'fraction_bars';
              else if (/base.?ten|place.?value|regroup|digit_col/i.test(it.supports)) mk = 'place_value';
              else if (/area.?model|partial.?product|equal.?group/i.test(it.supports)) mk = 'area_model';
              else if (/number.?line|jump|integer/i.test(it.supports)) mk = 'number_line';
              else if (/balance|scale|equation/i.test(it.supports)) mk = 'balance_scale';
              else if (/bar|tape|schema|story|word/i.test(it.supports)) mk = 'word_problem';
              else if (/ten.?frame|counter|dot/i.test(it.supports)) mk = 'ten_frame';
            }
            if (mk) mathStudioAcc.matKinds[mk] = (mathStudioAcc.matKinds[mk] || 0) + 1;
            var skId = String(s.skillId || it.skillId || '').trim();
            if (skId) mathStudioAcc.skills[skId] = (mathStudioAcc.skills[skId] || 0) + 1;
            return;
          }

          if (!masteredOnItem) {
            var extLabel = String(it.word || it.target || act).trim().slice(0, 60);
            var extKey = extLabel.toLowerCase();
            if (/^manip_/i.test(act)) {
              addStudentCode(manipAcc, studentLabel);
              manipAcc.errors += 1;
              manipAcc.acts[act] = (manipAcc.acts[act] || 0) + 1;
              if (extLabel && !manipAcc.seenItem[extKey] && manipAcc.items.length < maxMissed) {
                manipAcc.seenItem[extKey] = true;
                manipAcc.items.push(extLabel);
              }
            } else if (/^stem_/i.test(act)) {
              addStudentCode(stemAcc, studentLabel);
              stemAcc.errors += 1;
              stemAcc.acts[act] = (stemAcc.acts[act] || 0) + 1;
              if (extLabel && !stemAcc.seenItem[extKey] && stemAcc.items.length < maxMissed) {
                stemAcc.seenItem[extKey] = true;
                stemAcc.items.push(extLabel);
              }
            } else if (/^life_/i.test(act)) {
              addStudentCode(lifeAcc, studentLabel);
              lifeAcc.errors += 1;
              lifeAcc.acts[act] = (lifeAcc.acts[act] || 0) + 1;
              if (extLabel && !lifeAcc.seenItem[extKey] && lifeAcc.items.length < maxMissed) {
                lifeAcc.seenItem[extKey] = true;
                lifeAcc.items.push(extLabel);
              }
            } else if (act === 'concept_sort' || act === 'sequence_order' || act === 'choice_board') {
              addStudentCode(choiceAcc, studentLabel);
              choiceAcc.errors += 1;
              choiceAcc.acts[act] = (choiceAcc.acts[act] || 0) + 1;
              if (extLabel && !choiceAcc.seenItem[extKey] && choiceAcc.items.length < maxMissed) {
                choiceAcc.seenItem[extKey] = true;
                choiceAcc.items.push(extLabel);
              }
            } else if (act === 'quantity_discrimination' || act === 'missing_number' || s.measure === 'quantity_discrimination' || s.measure === 'missing_number') {
              var nm = act === 'missing_number' || s.measure === 'missing_number' ? 'missing_number' : 'quantity_discrimination';
              addStudentCode(numSenseAcc, studentLabel);
              numSenseAcc.errors += 1;
              numSenseAcc.measures[nm] = (numSenseAcc.measures[nm] || 0) + 1;
              if (extLabel && !numSenseAcc.seenItem[extKey] && numSenseAcc.items.length < maxMissed) {
                numSenseAcc.seenItem[extKey] = true;
                numSenseAcc.items.push(extLabel);
              }
            }
          }
        });
      });
    });

    function sortMissed(a, b) {
      return (b.students - a.students)
        || (b.misses - a.misses)
        || (b.unresolved - a.unresolved)
        || (b.retries - a.retries)
        || (a.display < b.display ? -1 : a.display > b.display ? 1 : 0);
    }

    function sortMastered(a, b) {
      return (b.students - a.students)
        || (b.successes - a.successes)
        || (a.display < b.display ? -1 : a.display > b.display ? 1 : 0);
    }

    wsMissedList.sort(sortMissed);
    vocabMissedList.sort(sortMissed);
    mathMissedList.sort(sortMissed);

    // 2026-12-07: the sounds that were taught in a file and did not hold (their follow-up items were not all right
    // alone, or the file asked for an adult), across these students. The results reader decides which; the sound most
    // students need comes first. The Word Sounds draft below carries the first one with Dynamic practice.
    var wsTaughtSounds = [];
    if (reader && typeof reader.dynamicResponsivenessReport === 'function') {
      var wsSoundMap = Object.create(null);
      var wsSoundOk = function (v) { return typeof v === 'string' && /^[a-z][a-z0-9_]{0,11}$/.test(v); };
      learners.forEach(function (learner) {
        if (!learner || !Array.isArray(learner.sessions)) return;
        var dynRep = null;
        try { dynRep = reader.dynamicResponsivenessReport(learner.sessions); } catch (_) { dynRep = null; }
        (dynRep && Array.isArray(dynRep.soundsToWorkOn) ? dynRep.soundsToWorkOn : []).forEach(function (sw, rank) {
          if (!sw || !wsSoundOk(sw.sound)) return;
          var se = wsSoundMap[sw.sound];
          if (!se) {
            se = wsSoundMap[sw.sound] = { sound: sw.sound, students: 0, notYet: 0, needsAdult: 0, confusedBy: Object.create(null), format: '', rank: rank, right: 0, total: 0 };
            wsTaughtSounds.push(se);
          }
          se.students += 1;
          if (sw.outcome === 'not_yet') se.notYet += 1;
          if (sw.needsAdult) se.needsAdult += 1;
          if (wsSoundOk(sw.confused) && sw.confused !== sw.sound) se.confusedBy[sw.confused] = (se.confusedBy[sw.confused] || 0) + 1;
          if (!se.format && (sw.format === 'graduated' || sw.format === 'sandwich')) se.format = sw.format;
          se.right += Math.max(0, Number(sw.followupRight) || 0);
          se.total += Math.max(0, Number(sw.followupTotal) || 0);
          se.rank = Math.min(se.rank, rank);
        });
      });
      wsTaughtSounds.sort(function (a, b) {
        return (b.students - a.students) || (b.notYet - a.notYet) || (a.rank - b.rank) || (a.sound < b.sound ? -1 : a.sound > b.sound ? 1 : 0);
      });
    }

    var wsReviewPool = wsMasteredList.filter(function (row) { return !wsMissedMap[row.key]; }).sort(sortMastered);
    var vocabReviewPool = vocabMasteredList.filter(function (row) { return !vocabMissedMap[row.key]; }).sort(sortMastered);
    var mathReviewPool = mathMasteredList.filter(function (row) { return !mathBlocked[row.key]; }).sort(sortMastered);

    var who = scope === 'student' && learners[0]
      ? String(learners[0].label || 'Student')
      : (query ? 'Group (' + query + ')' : 'Group');

    function clipTitle(text) {
      return String(text || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    }

    function avgInt(arr) {
      if (!arr || !arr.length) return null;
      var sum = 0;
      for (var i = 0; i < arr.length; i++) sum += arr[i];
      return Math.round(sum / arr.length);
    }

    var targets = {
      word_sounds: null,
      vocab: null,
      math_practice: null,
      cbm_nwf: null,
      cbm_lnf_ran: null,
      cbm_orf: null,
      cbm_maze: null,
    };

    if (wsMissedList.length) {
      var wsMissedWords = wsMissedList.slice(0, maxMissed).map(function (r) { return r.display; });
      var wsReviewCap = Math.min(4, Math.max(2, Math.ceil(wsMissedWords.length / 2)));
      var wsReviewWords = wsReviewPool.slice(0, wsReviewCap).map(function (r) { return r.display; });
      var wsMixed = interleaveItems(wsMissedWords, wsReviewWords, 14);
      var wsActs = Object.keys(wsActivityMisses)
        .sort(function (a, b) { return (wsActivityMisses[b] - wsActivityMisses[a]) || (a < b ? -1 : a > b ? 1 : 0); })
        .slice(0, 4);
      var wsPattern = detectWordSoundsPattern(wsMissedWords);
      if (!wsPattern && audioCompanionMisses > 0 && wsDirectMisses === 0) {
        wsPattern = 'Audio Companion phonological words';
      }
      var wsTitle = clipTitle((scope === 'group' ? 'Follow-up phonics practice: ' : 'Follow-up phonics practice - ') + who);
      var wsSpec = {
        target: 'word_sounds',
        name: 'Phonics & Sounds',
        href: 'packets-make.html',
        buttonLabel: scope === 'group' ? 'Make group follow-up phonics and sound practice' : 'Make follow-up phonics and sound practice',
        missedItems: wsMissedWords,
        reviewItems: wsReviewWords,
        items: wsMixed,
        missedCount: wsMissedWords.length,
        reviewCount: wsReviewWords.length,
        activities: wsActs,
        activityHint: wsActs[0] || '',
        pattern: wsPattern,
        fromAudioCompanion: audioCompanionMisses > 0,
        draft: {
          kind: 'word_sounds',
          title: wsTitle,
          lang: 'en',
          words: wsMixed,
          pattern: wsPattern,
          activities: wsActs,
          pictures: {},
        },
      };
      if (audioCompanionMisses > 0) {
        wsSpec.audioCompanionWords = audioCompanionWords.slice(0, maxMissed);
      }
      if (wsTaughtSounds.length) {
        // A sound was taught and did not hold: the draft asks for Dynamic practice on that sound. helpMode is a field
        // the draft hand-off already carries; sound, confused and dynamicFormat are for the maker to read.
        var wsTop = wsTaughtSounds[0];
        var wsConfused = Object.keys(wsTop.confusedBy).sort(function (a, b) { return (wsTop.confusedBy[b] - wsTop.confusedBy[a]) || (a < b ? -1 : 1); })[0] || '';
        wsSpec.helpMode = 'dynamic';
        wsSpec.targetSound = wsTop.sound;
        wsSpec.targetSounds = wsTaughtSounds.slice(0, 6).map(function (r) { return r.sound; });
        wsSpec.teachingNote = 'Target sound /' + wsTop.sound + '/' + (wsConfused ? ' (picked /' + wsConfused + '/ instead)' : '')
          + '. It was taught and ' + (wsTop.total ? wsTop.right + ' of ' + wsTop.total + ' follow-up items were right alone' : 'no follow-up item was answered')
          + '. Help: Dynamic check';
        wsSpec.draft.helpMode = 'dynamic';
        wsSpec.draft.sound = wsTop.sound;
        if (wsConfused) wsSpec.draft.confused = wsConfused;
        if (wsTop.format) wsSpec.draft.dynamicFormat = wsTop.format;
        wsSpec.draft.focusSummary = wsSpec.teachingNote;
      }
      targets.word_sounds = wsSpec;
    }

    if (vocabMissedList.length) {
      var vocabMissedWords = vocabMissedList.slice(0, maxMissed).map(function (r) { return r.display; });
      var vocabMinReview = vocabMissedWords.length < 4 ? (4 - vocabMissedWords.length) : 2;
      var vocabReviewCap = Math.min(4, Math.max(vocabMinReview, Math.ceil(vocabMissedWords.length / 2)));
      var vocabReviewWords = vocabReviewPool.slice(0, vocabReviewCap).map(function (r) { return r.display; });
      var vocabMixed = interleaveItems(vocabMissedWords, vocabReviewWords, 14);
      var vocabPattern = mazeVocabMisses > 0
        ? (vocabDirectMisses > 0 ? 'Vocabulary and Maze reading' : 'Maze reading words')
        : '';
      var vocabTitle = clipTitle((scope === 'group' ? 'Follow-up Vocabulary: ' : 'Follow-up Vocabulary - ') + who);
      targets.vocab = {
        target: 'vocab',
        name: 'Vocabulary',
        href: 'packets-vocab.html',
        buttonLabel: scope === 'group' ? 'Make group follow-up Vocabulary packet' : 'Make follow-up Vocabulary packet',
        missedItems: vocabMissedWords,
        reviewItems: vocabReviewWords,
        items: vocabMixed,
        missedCount: vocabMissedWords.length,
        reviewCount: vocabReviewWords.length,
        pattern: vocabPattern,
        fromMaze: mazeVocabMisses > 0,
        draft: {
          kind: 'vocab',
          title: vocabTitle,
          lang: 'en',
          mode: 'practice',
          teachMissed: true,
          repeatMissed: true,
          previewWords: true,
          entries: vocabMixed.map(function (w) {
            return { word: w, meaning: '', example: '', pos: '', tier: '', imgUri: '', alt: '' };
          }),
        },
      };
    }

    function resolveMathDiagStudio(diagCode, skillId, strand) {
      var d = String(diagCode || '').toLowerCase();
      var sk = String(skillId || '').toLowerCase();
      var st = String(strand || '').toLowerCase();
      if (d === 'diag_sign_error' || d === 'diag_wrong_direction' || d === 'diag_tick_count') {
        return ['packets-number-line-teach.html', 'Open Number-Line Studio'];
      }
      if (d === 'diag_frac_add_den' || d === 'diag_added_denoms' || d === 'diag_whole_num_bias') {
        return ['packets-fraction-teach.html', 'Fraction Comparison Studio'];
      }
      if (d === 'diag_decimal_place' || d === 'diag_regroup_carry' || d === 'diag_regroup_borrow' || d === 'diag_regroup_trade') {
        return ['packets-place-value-teach.html', 'Place Value Teaching Studio'];
      }
      if (d === 'diag_eq_inverse' || d === 'diag_inverse_sign' || d === 'diag_forgot_divide') {
        return ['packets-balance-teach.html', 'Balance-Scale Equations Studio'];
      }
      if (d === 'diag_area_partial' || d === 'diag_tens_zero' || d === 'diag_remainder_drop') {
        return ['packets-area-model-teach.html', 'Area-Model Teaching Studio'];
      }
      if (d === 'diag_ratio_scale' || /ratio|rate|proport|percent/.test(sk) || /ratio|proport/.test(st)) {
        return ['packets-math-secondary.html#strand=proportions_algebra', 'Grades 6\u201312 Interactive Math Studio'];
      }
      if (/fraction|frac/.test(sk) || /fraction/.test(st)) return ['packets-fraction-teach.html', 'Fraction Comparison Studio'];
      if (/decimal|place|regroup|carry|borrow/.test(sk)) return ['packets-place-value-teach.html', 'Place Value Teaching Studio'];
      if (/eq|algebra|balance|missing/.test(sk) || /algebra/.test(st)) return ['packets-balance-teach.html', 'Balance-Scale Equations Studio'];
      if (/signed|integer|negat|number.?line/.test(sk)) return ['packets-number-line-teach.html', 'Open Number-Line Studio'];
      if (/area|partial|remainder|divis/.test(sk)) return ['packets-area-model-teach.html', 'Area-Model Teaching Studio'];
      return ['packets-math-studio.html', 'Math Intervention Studio'];
    }

    if (mathMissedList.length) {
      var mathMissedFacts = mathMissedList.slice(0, maxMissed).map(function (r) { return r.display; });
      var mathReviewCap = Math.min(6, Math.max(3, Math.ceil(mathMissedFacts.length / 2)));
      var mathReviewFacts = mathReviewPool.slice(0, mathReviewCap).map(function (r) { return r.display; });
      var mathMixed = interleaveItems(mathMissedFacts, mathReviewFacts, 16);
      var mathMethod = mathReviewFacts.length >= 3 ? 'rehearsal' : 'ccc';
      var mathTitle = clipTitle((scope === 'group' ? 'Follow-up Math Facts: ' : 'Follow-up Math Facts - ') + who);
      var topMathFactDiag = Object.keys(mathFactDiags).sort(function (a, b) {
        return (mathFactDiags[b] - mathFactDiags[a]) || (a < b ? -1 : 1);
      })[0] || '';
      var mathDiagTarget = topMathFactDiag ? resolveMathDiagStudio(topMathFactDiag, '', '') : null;
      var mathDiagHref = mathDiagTarget
        ? (mathDiagTarget[0] + (mathDiagTarget[0].indexOf('#') >= 0 ? '&' : '#') + 'problems=' + encodeURIComponent(mathMissedFacts.slice(0, 8).join('\n')))
        : '';
      targets.math_practice = {
        target: 'math_practice',
        name: 'Math Facts',
        href: 'packets-math-practice.html',
        buttonLabel: scope === 'group' ? 'Make group follow-up Math Facts packet' : 'Make follow-up Math Facts packet',
        missedItems: mathMissedFacts,
        reviewItems: mathReviewFacts,
        items: mathMixed,
        missedCount: mathMissedFacts.length,
        reviewCount: mathReviewFacts.length,
        method: mathMethod,
        topDiagnostic: topMathFactDiag || undefined,
        diagnosticStudioHref: mathDiagHref || undefined,
        diagnosticStudioLabel: mathDiagTarget ? ('Reteach live in ' + mathDiagTarget[1]) : undefined,
        diagnosticNote: topMathFactDiag ? humanSupportLabel(topMathFactDiag) : undefined,
        draft: {
          kind: 'math_practice',
          title: mathTitle,
          missedFacts: mathMissedFacts,
          reviewFacts: mathReviewFacts,
          facts: mathMixed,
          method: mathMethod,
          teachMissed: true,
          repeatMissed: true,
          topDiagnostic: topMathFactDiag || undefined,
          diagnosticStudioHref: mathDiagHref || undefined,
        },
      };
    }

    if (nwfAcc.sessions > 0) {
      var nwfAvgCls = avgInt(nwfAcc.values);
      var nwfAvgAcc = avgInt(nwfAcc.accs);
      var nwfHint = (nwfAvgAcc !== null && nwfAvgAcc < 80) || nwfAcc.errors >= 6 ? 'mapping' : 'blending';
      var nwfActivities = nwfHint === 'mapping' ? ['mapping', 'blending'] : ['blending', 'mapping'];
      var nwfMetricBits = [];
      if (nwfAcc.latestCls !== null) nwfMetricBits.push((scope === 'group' && nwfAvgCls !== null ? 'avg ' + nwfAvgCls : nwfAcc.latestCls) + ' CLS/min');
      if (nwfAvgAcc !== null) nwfMetricBits.push(nwfAvgAcc + '% accuracy');
      if (nwfAcc.errors > 0) nwfMetricBits.push(countWord(nwfAcc.errors, 'error'));
      var nwfFocus = 'CVC Blending / Sound Mapping practice' + (nwfMetricBits.length ? ' (' + nwfMetricBits.join(', ') + ')' : '');
      var nwfTitle = clipTitle((scope === 'group' ? 'Follow-up NWF CVC Blending & Mapping: ' : 'Follow-up NWF CVC Blending & Mapping - ') + who);
      var nwfSummaryItems = nwfMetricBits.length ? nwfMetricBits : ['CVC blending', 'Sound mapping'];
      targets.cbm_nwf = {
        target: 'cbm_nwf',
        name: 'Nonsense Word Fluency (NWF)',
        href: 'packets-make.html',
        buttonLabel: scope === 'group' ? 'Make group NWF CVC Blending & Mapping practice' : 'Make NWF CVC Blending & Mapping practice',
        missedItems: nwfSummaryItems,
        reviewItems: [],
        items: nwfSummaryItems,
        missedCount: Math.max(nwfAcc.errors, nwfAcc.sessions),
        reviewCount: 0,
        activityHint: nwfHint,
        activities: nwfActivities,
        pattern: 'CVC blending and sound mapping',
        studentCodes: nwfAcc.students.slice(),
        focusSummary: nwfFocus,
        summaryLine: 'Nonsense Word Fluency (NWF): ' + nwfFocus + ' \u2014 ' + countWord(nwfAcc.students.length, 'student') + '.',
        launchDetail: 'CVC ' + (nwfHint === 'mapping' ? 'Sound Mapping & Blending' : 'Blending & Sound Mapping'),
        draft: {
          kind: 'cbm_nwf',
          title: nwfTitle,
          lang: 'en',
          activityHint: nwfHint,
          activities: nwfActivities,
          studentCodes: nwfAcc.students.slice(),
          focusSummary: nwfFocus,
          metrics: {
            latestCls: nwfAcc.latestCls,
            avgCls: nwfAvgCls,
            accuracyPct: nwfAvgAcc,
            errors: nwfAcc.errors,
            sessions: nwfAcc.sessions,
          },
        },
      };
    }

    if (lnfAcc.sessions > 0 || ranAcc.sessions > 0) {
      var hasLnf = lnfAcc.sessions > 0;
      var hasRan = ranAcc.sessions > 0;
      var lnfRanStudents = [];
      var lnfRanSeen = Object.create(null);
      lnfAcc.students.concat(ranAcc.students).forEach(function (code) {
        if (!lnfRanSeen[code]) { lnfRanSeen[code] = true; lnfRanStudents.push(code); }
      });
      var lnfAvg = avgInt(lnfAcc.values);
      var lnfAvgAcc = avgInt(lnfAcc.accs);
      var ranAvg = avgInt(ranAcc.values);
      var ranPerMinAvg = avgInt(ranAcc.perMinValues);
      var ranAvgAcc = avgInt(ranAcc.accs);
      var paceParts = [];
      if (hasLnf) {
        var lBits = [];
        if (lnfAcc.latestLpm !== null) lBits.push((scope === 'group' && lnfAvg !== null ? 'avg ' + lnfAvg : lnfAcc.latestLpm) + ' LPM');
        if (lnfAvgAcc !== null) lBits.push(lnfAvgAcc + '% accuracy');
        if (lnfAcc.errors > 0) lBits.push(countWord(lnfAcc.errors, 'error'));
        paceParts.push('LNF ' + (lBits.length ? lBits.join(', ') : countWord(lnfAcc.sessions, 'session')));
      }
      if (hasRan) {
        var rBits = [];
        if (ranAcc.latestSec !== null) rBits.push((scope === 'group' && ranAvg !== null ? 'avg ' + ranAvg : ranAcc.latestSec) + ' s');
        if (ranAcc.latestPerMin !== null) rBits.push((scope === 'group' && ranPerMinAvg !== null ? 'avg ' + ranPerMinAvg : ranAcc.latestPerMin) + ' items per minute');
        if (ranAvgAcc !== null) rBits.push(ranAvgAcc + '% accuracy');
        if (ranAcc.errors > 0) rBits.push(countWord(ranAcc.errors, 'error'));
        paceParts.push('RAN ' + (rBits.length ? rBits.join(', ') : countWord(ranAcc.sessions, 'session')));
      }
      var lnfRanName = hasLnf && hasRan
        ? 'Letter & Rapid Naming (LNF / RAN)'
        : hasLnf ? 'Letter Naming Fluency (LNF)' : 'Rapid Naming (RAN)';
      var lnfRanMeasures = (hasLnf ? ['lnf'] : []).concat(hasRan ? ['ran'] : []);
      var lnfRanPaceSummary = paceParts.join('; ');
      var lnfRanFocus = 'Letter Naming / Rapid Naming fluency practice (' + lnfRanPaceSummary + ')';
      var lnfRanTitle = clipTitle((scope === 'group' ? 'Follow-up ' + lnfRanName + ': ' : 'Follow-up ' + lnfRanName + ' - ') + who);
      targets.cbm_lnf_ran = {
        target: 'cbm_lnf_ran',
        name: lnfRanName,
        href: 'packets-symbol-runner.html',
        buttonLabel: scope === 'group' ? ('Open group ' + lnfRanName + ' in Quick Naming') : ('Open ' + lnfRanName + ' in Quick Naming'),
        missedItems: paceParts,
        reviewItems: [],
        items: paceParts,
        missedCount: Math.max(lnfAcc.errors + ranAcc.errors, lnfAcc.sessions + ranAcc.sessions),
        reviewCount: 0,
        measures: lnfRanMeasures,
        pattern: 'Letter and rapid naming fluency',
        studentCodes: lnfRanStudents,
        paceSummary: lnfRanPaceSummary,
        focusSummary: lnfRanFocus,
        summaryLine: lnfRanName + ': ' + lnfRanPaceSummary + ' \u2014 ' + countWord(lnfRanStudents.length, 'student') + '.',
        launchDetail: lnfRanPaceSummary,
        draft: {
          kind: 'cbm_lnf_ran',
          title: lnfRanTitle,
          measures: lnfRanMeasures,
          mode: hasLnf ? 'letters' : 'ran',
          studentCodes: lnfRanStudents,
          paceSummary: lnfRanPaceSummary,
          focusSummary: lnfRanFocus,
          metrics: {
            lnf: hasLnf ? { latestLpm: lnfAcc.latestLpm, avgLpm: lnfAvg, accuracyPct: lnfAvgAcc, errors: lnfAcc.errors, sessions: lnfAcc.sessions } : null,
            ran: hasRan ? { latestSec: ranAcc.latestSec, avgSec: ranAvg, latestPerMin: ranAcc.latestPerMin, avgPerMin: ranPerMinAvg, accuracyPct: ranAvgAcc, errors: ranAcc.errors, sessions: ranAcc.sessions } : null,
          },
        },
      };
    }

    if (orfAcc.sessions > 0) {
      var orfAvgWcpm = avgInt(orfAcc.values);
      var orfAvgAcc = avgInt(orfAcc.accs);
      var orfTopMiscue = topOrfMiscue(orfAcc.miscues);
      var orfMetricBits = [];
      if (orfAcc.latestWcpm !== null) orfMetricBits.push((scope === 'group' && orfAvgWcpm !== null ? 'avg ' + orfAvgWcpm : orfAcc.latestWcpm) + ' WCPM');
      if (orfAvgAcc !== null) orfMetricBits.push(orfAvgAcc + '% accuracy');
      if (orfAcc.errors > 0 && !orfTopMiscue) orfMetricBits.push(countWord(orfAcc.errors, 'error'));
      var orfWcpmSummary = orfMetricBits.join(', ') || countWord(orfAcc.sessions, 'session');
      var orfMiscueText = orfTopMiscue ? orfTopMiscue.text : '';
      var orfFocus = 'Repeated Reading / Read-Along fluency practice (' + orfWcpmSummary
        + (orfMiscueText ? '; top miscue: ' + orfMiscueText : '') + ')';
      var orfTitle = clipTitle((scope === 'group' ? 'Follow-up ORF Read-Along: ' : 'Follow-up ORF Read-Along - ') + who);
      var orfItems = orfMetricBits.concat(orfMiscueText ? ['Top miscue: ' + orfMiscueText] : []);
      targets.cbm_orf = {
        target: 'cbm_orf',
        name: 'Oral Reading Fluency (ORF)',
        href: 'packets-read-along.html',
        buttonLabel: scope === 'group' ? 'Open group ORF Read-Along practice' : 'Open ORF Read-Along fluency practice',
        missedItems: orfItems,
        reviewItems: [],
        items: orfItems,
        missedCount: Math.max(orfAcc.errors, orfAcc.sessions),
        reviewCount: 0,
        pattern: orfMiscueText ? ('Repeated reading \u2014 ' + orfMiscueText) : 'Repeated reading fluency',
        studentCodes: orfAcc.students.slice(),
        wcpmSummary: orfWcpmSummary,
        topMiscuePattern: orfMiscueText,
        miscues: Object.assign({}, orfAcc.miscues),
        focusSummary: orfFocus,
        summaryLine: 'Oral Reading Fluency (ORF): ' + orfWcpmSummary
          + (orfMiscueText ? ' \u2014 top miscue: ' + orfMiscueText : '')
          + ' (' + countWord(orfAcc.students.length, 'student') + ').',
        launchDetail: orfWcpmSummary + (orfMiscueText ? ', ' + orfMiscueText : ''),
        draft: {
          kind: 'cbm_orf',
          title: orfTitle,
          lang: 'en',
          activityHint: 'repeated_reading',
          studentCodes: orfAcc.students.slice(),
          wcpmSummary: orfWcpmSummary,
          topMiscuePattern: orfMiscueText,
          miscues: Object.assign({}, orfAcc.miscues),
          focusSummary: orfFocus,
          metrics: {
            latestWcpm: orfAcc.latestWcpm,
            avgWcpm: orfAvgWcpm,
            accuracyPct: orfAvgAcc,
            errors: orfAcc.errors,
            sessions: orfAcc.sessions,
          },
        },
      };
    }

    if (mazeAcc.sessions > 0) {
      var latestMazeForm = mazeAcc.latestForm || mazeAcc.anySessionForm || '';
      var latestMazeBand = mazeAcc.latestBand || mazeAcc.anySessionBand || '';
      var nextMazeForm = nextMazeParallelForm(latestMazeForm);
      var mazeLastDisplay = latestMazeForm ? ('Form ' + latestMazeForm) : 'unknown form';
      var mazeAvgScore = avgInt(mazeAcc.values);
      var mazeAvgAcc = avgInt(mazeAcc.accs);
      var mazeDetailBits = ['Check mode: Form ' + nextMazeForm + ' (next weekly monitoring form after ' + mazeLastDisplay + ')'];
      if (mazeAcc.ceilingCount > 0) mazeDetailBits.push('3-consecutive-error caution noted');
      var mazeFocus = 'Maze Check on Form ' + nextMazeForm + ' (last administered: ' + mazeLastDisplay
        + (mazeAcc.ceilingCount > 0 ? '; 3-consecutive-error caution noted' : '') + ')';
      var mazeTitle = clipTitle((scope === 'group' ? 'Follow-up Maze Check (Form ' + nextMazeForm + '): ' : 'Follow-up Maze Check (Form ' + nextMazeForm + ') - ') + who);
      targets.cbm_maze = {
        target: 'cbm_maze',
        name: 'CBM-Maze Reading',
        href: 'packets-maze.html',
        buttonLabel: scope === 'group'
          ? ('Open group Maze Check (Form ' + nextMazeForm + ')')
          : ('Open Maze Check (Form ' + nextMazeForm + ')'),
        missedItems: mazeAcc.missedWords.length ? mazeAcc.missedWords.slice(0, maxMissed) : ['Form ' + nextMazeForm],
        reviewItems: [],
        items: mazeDetailBits,
        missedCount: Math.max(mazeAcc.errors, mazeAcc.sessions),
        reviewCount: 0,
        mode: 'probe',
        lastForm: latestMazeForm || 'unknown',
        recommendedForm: nextMazeForm,
        pattern: 'Weekly Form ' + nextMazeForm + ' check',
        studentCodes: mazeAcc.students.slice(),
        ceilingFlagged: mazeAcc.ceilingCount > 0,
        focusSummary: mazeFocus,
        summaryLine: 'CBM-Maze Reading: recommend Check mode on weekly Form ' + nextMazeForm
          + ' (last administered: ' + mazeLastDisplay + '; ' + countWord(mazeAcc.students.length, 'student') + ').',
        launchDetail: 'Check Form ' + nextMazeForm,
        draft: {
          kind: 'cbm_maze',
          title: mazeTitle,
          mode: 'probe',
          lastForm: latestMazeForm || 'unknown',
          recommendedForm: nextMazeForm,
          form: 'Form ' + nextMazeForm,
          bandKey: latestMazeBand || undefined,
          studentCodes: mazeAcc.students.slice(),
          missedWords: mazeAcc.missedWords.slice(0, maxMissed),
          ceilingFlagged: mazeAcc.ceilingCount > 0,
          focusSummary: mazeFocus,
          metrics: {
            avgScore: mazeAvgScore,
            accuracyPct: mazeAvgAcc,
            errors: mazeAcc.errors,
            sessions: mazeAcc.sessions,
          },
        },
      };
    }

    if (catAcc.sessions > 0) {
      var lastPoolNum = /^pool-(\d{2})$/.test(catAcc.latestPool) ? Number(catAcc.latestPool.slice(5)) : 0;
      var nextPoolNum = lastPoolNum >= 1 && lastPoolNum <= 10 ? ((lastPoolNum % 10) + 1) : 1;
      var nextPoolId = 'pool-' + (nextPoolNum < 10 ? '0' : '') + nextPoolNum;
      var nextPoolLabel = 'Pool ' + nextPoolNum;
      var recStartTier = Math.max(1, Math.min(8, catAcc.latestTier || 3));
      targets.word_reading_cat = {
        target: 'word_reading_cat',
        name: 'Word Reading Check',
        href: 'packets-cat.html',
        buttonLabel: 'Open Word Reading Check (' + nextPoolLabel + ')',
        missedItems: catAcc.missedWords.length ? catAcc.missedWords.slice(0, maxMissed) : [nextPoolLabel],
        reviewItems: [],
        items: ['Next fresh pool: ' + nextPoolLabel + ' (starting at Step ' + recStartTier + ')'],
        missedCount: Math.max(catAcc.errors, catAcc.sessions),
        reviewCount: 0,
        mode: 'student',
        lastPool: catAcc.latestPool || 'unknown',
        recommendedPool: nextPoolId,
        recommendedPoolLabel: nextPoolLabel,
        recommendedStartTier: recStartTier,
        studentCodes: catAcc.students.slice(),
        focusSummary: 'Word Reading Check on ' + nextPoolLabel + ' starting at Step ' + recStartTier,
        summaryLine: 'Word Reading Check: recommend ' + nextPoolLabel + ' starting at Step ' + recStartTier + ' (' + countWord(catAcc.students.length, 'student') + ').',
        launchDetail: nextPoolLabel + ', Step ' + recStartTier,
        draft: {
          kind: 'word_reading_cat',
          poolId: nextPoolId,
          startTier: recStartTier,
          mode: 'student',
          studentCodes: catAcc.students.slice(),
          missedWords: catAcc.missedWords.slice(0, maxMissed),
        },
      };
    }

    if (soundCheckAcc.sessions > 0) {
      var scForms = ['A', 'B', 'C'];
      var scIdx = scForms.indexOf(soundCheckAcc.latestForm);
      var nextScForm = scIdx >= 0 ? scForms[(scIdx + 1) % scForms.length] : 'A';
      var recScLevel = Math.max(1, Math.min(7, soundCheckAcc.latestLevel || 3));
      targets.sound_check = {
        target: 'sound_check',
        name: 'Sound Skills Check',
        href: 'packets-sound-check.html',
        buttonLabel: 'Open Sound Skills Check (Form ' + nextScForm + ')',
        missedItems: ['Form ' + nextScForm],
        reviewItems: [],
        items: ['Next matched version: Form ' + nextScForm + ' (starting at Level ' + recScLevel + ')'],
        missedCount: Math.max(soundCheckAcc.errors, soundCheckAcc.sessions),
        reviewCount: 0,
        mode: 'adult',
        lastForm: soundCheckAcc.latestForm || 'unknown',
        recommendedForm: nextScForm,
        recommendedStartLevel: recScLevel,
        studentCodes: soundCheckAcc.students.slice(),
        focusSummary: 'Sound Skills Check on Form ' + nextScForm + ' starting at Level ' + recScLevel,
        summaryLine: 'Sound Skills Check: recommend Form ' + nextScForm + ' starting at Level ' + recScLevel + ' (' + countWord(soundCheckAcc.students.length, 'student') + ').',
        launchDetail: 'Form ' + nextScForm + ', Level ' + recScLevel,
        draft: {
          kind: 'sound_check',
          form: nextScForm,
          startLevel: recScLevel,
          mode: 'adult',
          studentCodes: soundCheckAcc.students.slice(),
        },
      };
    }

    function topKey(map) {
      var keys = Object.keys(map || {});
      if (!keys.length) return '';
      keys.sort(function (a, b) { return (map[b] - map[a]) || (a < b ? -1 : a > b ? 1 : 0); });
      return keys[0];
    }

    if (manipAcc.errors > 0) {
      var topManip = topKey(manipAcc.acts);
      var manipLabel = humanSupportLabel(topManip) || 'Visual Math Manipulatives';
      targets.manipulatives = {
        target: 'manipulatives',
        name: 'Visual Math Manipulatives',
        href: 'packets-manipulatives.html',
        buttonLabel: scope === 'group' ? 'Open group Visual Math practice' : 'Open Visual Math follow-up practice',
        missedItems: manipAcc.items.slice(),
        reviewItems: [],
        items: manipAcc.items.slice(),
        missedCount: manipAcc.errors,
        reviewCount: 0,
        activityHint: topManip,
        studentCodes: manipAcc.students.slice(),
        focusSummary: manipLabel + ' (' + countWord(manipAcc.errors, 'missed item') + ')',
        summaryLine: 'Visual Math (' + manipLabel + '): ' + countWord(manipAcc.errors, 'item') + ' to revisit (' + countWord(manipAcc.students.length, 'student') + ').',
        launchDetail: manipLabel,
        draft: {
          kind: 'manipulatives',
          title: clipTitle('Follow-up Visual Math - ' + who),
          activity: topManip,
          missedItems: manipAcc.items.slice(),
          studentCodes: manipAcc.students.slice(),
        },
      };
    }

    if (stemAcc.errors > 0) {
      var topStem = topKey(stemAcc.acts);
      var stemLabel = humanSupportLabel(topStem) || 'STEM Quick Checks';
      targets.stem_lab = {
        target: 'stem_lab',
        name: 'STEM Quick Checks',
        href: 'packets-stem-lab.html',
        buttonLabel: scope === 'group' ? 'Open group STEM practice' : 'Open STEM follow-up practice',
        missedItems: stemAcc.items.slice(),
        reviewItems: [],
        items: stemAcc.items.slice(),
        missedCount: stemAcc.errors,
        reviewCount: 0,
        activityHint: topStem,
        studentCodes: stemAcc.students.slice(),
        focusSummary: stemLabel + ' (' + countWord(stemAcc.errors, 'missed item') + ')',
        summaryLine: 'STEM Lab (' + stemLabel + '): ' + countWord(stemAcc.errors, 'item') + ' to revisit (' + countWord(stemAcc.students.length, 'student') + ').',
        launchDetail: stemLabel,
        draft: {
          kind: 'stem_lab',
          title: clipTitle('Follow-up STEM Practice - ' + who),
          activity: topStem,
          missedItems: stemAcc.items.slice(),
          studentCodes: stemAcc.students.slice(),
        },
      };
    }

    if (lifeAcc.errors > 0) {
      var topLife = topKey(lifeAcc.acts);
      var lifeLabel = humanSupportLabel(topLife) || 'Life Skills & Transition';
      targets.life_skills = {
        target: 'life_skills',
        name: 'Life Skills & Transition',
        href: 'packets-life-skills.html',
        buttonLabel: scope === 'group' ? 'Open group Life Skills practice' : 'Open Life Skills follow-up practice',
        missedItems: lifeAcc.items.slice(),
        reviewItems: [],
        items: lifeAcc.items.slice(),
        missedCount: lifeAcc.errors,
        reviewCount: 0,
        activityHint: topLife,
        studentCodes: lifeAcc.students.slice(),
        focusSummary: lifeLabel + ' (' + countWord(lifeAcc.errors, 'missed item') + ')',
        summaryLine: 'Life Skills (' + lifeLabel + '): ' + countWord(lifeAcc.errors, 'item') + ' to revisit (' + countWord(lifeAcc.students.length, 'student') + ').',
        launchDetail: lifeLabel,
        draft: {
          kind: 'life_skills',
          title: clipTitle('Follow-up Life Skills - ' + who),
          activity: topLife,
          missedItems: lifeAcc.items.slice(),
          studentCodes: lifeAcc.students.slice(),
        },
      };
    }

    if (choiceAcc.errors > 0) {
      var topChoice = topKey(choiceAcc.acts);
      var choiceLabel = CHOICE_PATHWAY_LABELS[topChoice] || 'Choice, Sort & Write';
      targets.choice_board = {
        target: 'choice_board',
        name: 'Choice, Sort & Write',
        href: 'packets-choice.html',
        buttonLabel: scope === 'group' ? 'Open group Choice & Sort practice' : 'Open Choice & Sort follow-up practice',
        missedItems: choiceAcc.items.slice(),
        reviewItems: [],
        items: choiceAcc.items.slice(),
        missedCount: choiceAcc.errors,
        reviewCount: 0,
        activityHint: topChoice,
        studentCodes: choiceAcc.students.slice(),
        focusSummary: choiceLabel + ' (' + countWord(choiceAcc.errors, 'missed item') + ')',
        summaryLine: 'Choice & Sort (' + choiceLabel + '): ' + countWord(choiceAcc.errors, 'item') + ' to revisit (' + countWord(choiceAcc.students.length, 'student') + ').',
        launchDetail: choiceLabel,
        draft: {
          kind: 'choice_board',
          title: clipTitle('Follow-up Choice & Sort - ' + who),
          activity: topChoice,
          missedItems: choiceAcc.items.slice(),
          studentCodes: choiceAcc.students.slice(),
        },
      };
    }

    if (numSenseAcc.errors > 0) {
      var topNum = topKey(numSenseAcc.measures) || 'quantity_discrimination';
      var numLabel = topNum === 'missing_number' ? 'Missing Number' : 'Quantity Discrimination';
      var hasTwoDigitQd = numSenseAcc.items.some(function (x) { return /\b\d{2,}\b/.test(String(x || '')); });
      var hasAlgMn = numSenseAcc.items.some(function (x) { return /[\u00D7\u00F7*/]|[a-z]/i.test(String(x || '')); });
      var numBaseHref = topNum === 'missing_number'
        ? (hasAlgMn ? 'packets-balance-teach.html' : 'packets-number-line-teach.html')
        : (hasTwoDigitQd ? 'packets-place-value-teach.html' : 'packets-math-routines.html');
      var numHashParts = [];
      if (numSenseAcc.students.length) numHashParts.push('learners=' + encodeURIComponent(numSenseAcc.students.slice(0, 6).join(',')));
      if (topNum === 'missing_number' && numSenseAcc.items.length) {
        numHashParts.push('problems=' + encodeURIComponent(numSenseAcc.items.slice(0, 8).join('\n')));
      }
      var numHref = numHashParts.length ? (numBaseHref + '#' + numHashParts.join('&')) : numBaseHref;
      var numStudioTitle = numBaseHref === 'packets-balance-teach.html' ? 'Balance-Scale Equations Studio'
        : numBaseHref === 'packets-number-line-teach.html' ? 'Open Number-Line Studio'
        : numBaseHref === 'packets-place-value-teach.html' ? 'Place Value Teaching Studio'
        : 'Visual Math Lessons';
      targets.math_number_sense = {
        target: 'math_number_sense',
        name: 'Early Math Number Sense',
        href: numHref,
        buttonLabel: scope === 'group' ? ('Reteach group in ' + numStudioTitle) : ('Reteach in ' + numStudioTitle),
        recommendationBand: 'reteach',
        missedItems: numSenseAcc.items.slice(),
        reviewItems: [],
        items: numSenseAcc.items.slice(),
        missedCount: numSenseAcc.errors,
        reviewCount: 0,
        measure: topNum,
        studentCodes: numSenseAcc.students.slice(),
        focusSummary: numLabel + ' (' + countWord(numSenseAcc.errors, 'missed item') + ') — reteach visually in ' + numStudioTitle,
        summaryLine: numLabel + ': ' + countWord(numSenseAcc.errors, 'item') + ' missed (' + countWord(numSenseAcc.students.length, 'student') + ') — teach with visual models before re-checking.',
        launchDetail: numStudioTitle,
        draft: {
          kind: 'math_number_sense',
          title: clipTitle('Follow-up ' + numLabel + ' - ' + who),
          measure: topNum,
          recommendationBand: 'reteach',
          missedItems: numSenseAcc.items.slice(),
          studentCodes: numSenseAcc.students.slice(),
        },
      };
    }

    if (visualMathAcc.total > 0) {
      var vmPct = Math.round((visualMathAcc.firstTry / visualMathAcc.total) * 100);
      var vmHeavy = visualMathAcc.scaffolds >= Math.max(2, Math.ceil(visualMathAcc.total * 0.35));
      var vmTier = (vmPct >= 85 && !vmHeavy) ? 'advance' : (vmPct >= 65 && !vmHeavy ? 'parallel' : 'reteach');
      var topRoutine = topKey(visualMathAcc.routines);
      var vmHash = [];
      if (topRoutine) vmHash.push('routine=' + encodeURIComponent(topRoutine));
      if (visualMathAcc.students.length) vmHash.push('learners=' + encodeURIComponent(visualMathAcc.students.slice(0, 6).join(',')));
      var vmHref = vmTier === 'advance'
        ? 'packets-math-studio.html'
        : ('packets-math-routines.html' + (vmHash.length ? ('#' + vmHash.join('&')) : ''));
      var vmAction = vmTier === 'advance'
        ? 'Advance to the next Visual Math Lesson or Math Intervention Studio skill'
        : (vmTier === 'reteach'
          ? 'Reteach live with worked visual steps and fading prompts in Visual Math Lessons'
          : 'Assign a parallel Fresh Numbers practice set on the same Visual Math Lesson');
      targets.math_visual_routine = {
        target: 'math_visual_routine',
        name: 'Visual Math Lessons',
        href: vmHref,
        buttonLabel: vmTier === 'advance' ? 'Advance in Math Intervention Studio' : (vmTier === 'reteach' ? 'Reteach in Visual Math Lessons' : 'Open Parallel Visual Math Practice'),
        recommendationBand: vmTier,
        firstTryPct: vmPct,
        scaffoldCount: visualMathAcc.scaffolds,
        missedItems: visualMathAcc.items.slice(),
        reviewItems: [],
        items: visualMathAcc.items.length ? visualMathAcc.items.slice() : [vmPct + '% first-try accuracy'],
        missedCount: visualMathAcc.errors,
        reviewCount: 0,
        routineId: topRoutine,
        studentCodes: visualMathAcc.students.slice(),
        focusSummary: vmAction + ' (' + vmPct + '% first-try)',
        summaryLine: 'Visual Math Lessons (' + vmPct + '% first-try): ' + vmAction + '.',
        launchDetail: vmAction,
        draft: {
          kind: 'math_visual_routine',
          title: clipTitle('Follow-up Visual Math - ' + who),
          recommendationBand: vmTier,
          routineId: topRoutine,
          missedItems: visualMathAcc.items.slice(),
          studentCodes: visualMathAcc.students.slice(),
        },
      };
    }

    if (mathStudioAcc.total > 0) {
      var msIndependent = Math.max(0, mathStudioAcc.total - mathStudioAcc.helped);
      var msPct = Math.round((msIndependent / mathStudioAcc.total) * 100);
      var msTier = msPct >= 85 ? 'advance' : (msPct >= 65 ? 'parallel' : 'reteach');
      var topMat = topKey(mathStudioAcc.matKinds);
      var topSkill = topKey(mathStudioAcc.skills);
      var matStudioMap = {
        fraction_bars: ['packets-fraction-teach.html', 'Fraction Comparison Studio'],
        place_value: ['packets-place-value-teach.html', 'Place Value Teaching Studio'],
        digit_columns: ['packets-place-value-teach.html', 'Place Value Teaching Studio'],
        area_model: ['packets-area-model-teach.html', 'Area-Model Teaching Studio'],
        equal_groups: ['packets-area-model-teach.html', 'Area-Model Teaching Studio'],
        number_line: ['packets-number-line-teach.html', 'Open Number-Line Studio'],
        balance_scale: ['packets-balance-teach.html', 'Balance-Scale Equations Studio'],
        word_problem: ['packets-word-problem-teach.html', 'Word-Problem Schema Studio'],
        ten_frame: ['packets-math-teach.html', 'Math Facts Studio'],
      };
      var msTargetPair = own(matStudioMap, topMat) ? matStudioMap[topMat] : ['packets-math-studio.html', 'Math Intervention Studio'];
      var msParts = [];
      if (msTier === 'reteach' && msTargetPair[0] !== 'packets-math-studio.html') {
        if (mathStudioAcc.students.length) msParts.push('learners=' + encodeURIComponent(mathStudioAcc.students.slice(0, 6).join(',')));
        if (mathStudioAcc.items.length) msParts.push('problems=' + encodeURIComponent(mathStudioAcc.items.slice(0, 8).join('\n')));
      } else {
        msParts.push('from=results');
        if (topSkill) msParts.push('skill=' + encodeURIComponent(topSkill));
        if (mathStudioAcc.students.length) msParts.push('learners=' + encodeURIComponent(mathStudioAcc.students.slice(0, 6).join(',')));
      }
      var msBase = msTier === 'reteach' ? msTargetPair[0] : 'packets-math-studio.html';
      var msHref = msBase + (msParts.length ? ('#' + msParts.join('&')) : '');
      var msAction = msTier === 'advance'
        ? 'Advance to the next Math Intervention Studio skill'
        : (msTier === 'reteach'
          ? ('Reteach live with concrete models in ' + msTargetPair[1])
          : 'Assign a fresh parallel version (A–F) in Math Intervention Studio');
      targets.math_studio_worksheet = {
        target: 'math_studio_worksheet',
        name: 'Math Intervention Studio',
        href: msHref,
        buttonLabel: msTier === 'reteach' ? ('Reteach in ' + msTargetPair[1]) : (msTier === 'advance' ? 'Advance in Math Intervention Studio' : 'Open Parallel Math Studio Set'),
        recommendationBand: msTier,
        firstTryPct: msPct,
        matKind: topMat,
        skillId: topSkill,
        missedItems: mathStudioAcc.items.slice(),
        reviewItems: [],
        items: mathStudioAcc.items.length ? mathStudioAcc.items.slice() : [msPct + '% independent'],
        missedCount: mathStudioAcc.helped,
        reviewCount: 0,
        studentCodes: mathStudioAcc.students.slice(),
        focusSummary: msAction + ' (' + msPct + '% independent)',
        summaryLine: 'Math Intervention Studio (' + msPct + '% independent): ' + msAction + '.',
        launchDetail: msAction,
        draft: {
          kind: 'math_studio_worksheet',
          title: clipTitle('Follow-up Math Studio - ' + who),
          recommendationBand: msTier,
          matKind: topMat,
          skillId: topSkill,
          missedItems: mathStudioAcc.items.slice(),
          studentCodes: mathStudioAcc.students.slice(),
        },
      };
    }

    if (mathStudioCheckAcc.total > 0) {
      var mscPct = Math.round((mathStudioCheckAcc.correct / mathStudioCheckAcc.total) * 100);
      var topMscSkill = topKey(mathStudioCheckAcc.skills);
      var topMscTier = topKey(mathStudioCheckAcc.tiers);
      var topMscDiag = topKey(mathStudioCheckAcc.diags);
      var topMscStrand = topKey(mathStudioCheckAcc.strands);
      var mscBand = (topMscTier === 'ready' || (mscPct >= 80 && mathStudioCheckAcc.helped === 0)) ? 'advance'
        : ((topMscTier === 'reteach' || topMscTier === 'access' || mscPct < 60) ? 'reteach' : 'parallel');
      var mscStudioPair = resolveMathDiagStudio(topMscDiag, topMscSkill, topMscStrand);
      var mscBase = mscBand === 'reteach' ? mscStudioPair[0] : 'packets-math-studio.html';
      var mscParts = [];
      if (mscBase === 'packets-math-studio.html') {
        mscParts.push('from=results');
        if (topMscSkill) mscParts.push('skill=' + encodeURIComponent(topMscSkill));
        if (mathStudioCheckAcc.students.length) mscParts.push('learners=' + encodeURIComponent(mathStudioCheckAcc.students.slice(0, 6).join(',')));
      } else {
        if (mathStudioCheckAcc.students.length) mscParts.push('learners=' + encodeURIComponent(mathStudioCheckAcc.students.slice(0, 6).join(',')));
        if (mathStudioCheckAcc.items.length) mscParts.push('problems=' + encodeURIComponent(mathStudioCheckAcc.items.slice(0, 8).join('\n')));
      }
      var mscSep = mscBase.indexOf('#') >= 0 ? '&' : '#';
      var mscHref = mscParts.length ? (mscBase + mscSep + mscParts.join('&')) : mscBase;
      var mscAction = mscBand === 'advance'
        ? 'Advance to the next Math Intervention Studio skill or mixed transfer'
        : (mscBand === 'reteach'
          ? ('Reteach live with concrete models in ' + mscStudioPair[1])
          : 'Assign a parallel Series B review check in Math Intervention Studio');
      var mscDiagText = topMscDiag ? (' \u00b7 Top cue: ' + humanSupportLabel(topMscDiag)) : '';
      targets.math_studio_check = {
        target: 'math_studio_check',
        name: 'Math Intervention Studio Check',
        href: mscHref,
        buttonLabel: mscBand === 'reteach' ? ('Reteach in ' + mscStudioPair[1]) : (mscBand === 'advance' ? 'Advance in Math Intervention Studio' : 'Open Parallel Studio Series B'),
        recommendationBand: mscBand,
        masteryTier: topMscTier || '',
        firstTryPct: mscPct,
        skillId: topMscSkill,
        topDiagnostic: topMscDiag || '',
        missedItems: mathStudioCheckAcc.items.slice(),
        reviewItems: [],
        items: mathStudioCheckAcc.items.length ? mathStudioCheckAcc.items.slice() : [mscPct + '% independent'],
        missedCount: mathStudioCheckAcc.helped,
        reviewCount: 0,
        studentCodes: mathStudioCheckAcc.students.slice(),
        focusSummary: mscAction + ' (' + mscPct + '% independent' + mscDiagText + ')',
        summaryLine: 'Math Intervention Studio Check (' + mscPct + '% independent): ' + mscAction + '.',
        launchDetail: mscAction,
        draft: {
          kind: 'math_studio_check',
          title: clipTitle('Follow-up Math Studio Check - ' + who),
          recommendationBand: mscBand,
          masteryTier: topMscTier || '',
          skillId: topMscSkill,
          topDiagnostic: topMscDiag || '',
          missedItems: mathStudioCheckAcc.items.slice(),
          studentCodes: mathStudioCheckAcc.students.slice(),
        },
      };
    }

    if (visualPracticeAcc.total > 0) {
      var vpPct = Math.round((visualPracticeAcc.firstTry / visualPracticeAcc.total) * 100);
      var vpHeavy = visualPracticeAcc.hints >= Math.max(2, Math.ceil(visualPracticeAcc.total * 0.35));
      var vpTier = (vpPct >= 85 && !vpHeavy) ? 'advance' : (vpPct >= 65 && !vpHeavy ? 'parallel' : 'reteach');
      var topVpForm = topKey(visualPracticeAcc.forms) || 'pv-practice';
      var vpStudioMap = {
        'pv-practice': ['packets-place-value-teach.html', 'Place Value Teaching Studio'],
        'am-practice': ['packets-area-model-teach.html', 'Area-Model Teaching Studio'],
        'wp-practice': ['packets-word-problem-teach.html', 'Word-Problem Schema Studio'],
        'wordprob-teach': ['packets-word-problem-teach.html', 'Word-Problem Schema Studio'],
        'fr-practice': ['packets-fraction-teach.html', 'Fraction Comparison Studio'],
        'tm-practice': ['packets-time-teach.html', 'Clocks & Elapsed Time Studio'],
        'bs-practice': ['packets-balance-teach.html', 'Balance-Scale Equations Studio'],
        'nl-practice': ['packets-number-line-teach.html', 'Open Number-Line Studio'],
      };
      var vpPair = own(vpStudioMap, topVpForm) ? vpStudioMap[topVpForm] : ['packets-math-teach.html', 'Math Teach Studio'];
      var vpHash = [];
      if (visualPracticeAcc.students.length) vpHash.push('learners=' + encodeURIComponent(visualPracticeAcc.students.slice(0, 6).join(',')));
      if (visualPracticeAcc.items.length) vpHash.push('problems=' + encodeURIComponent(visualPracticeAcc.items.slice(0, 8).join('\n')));
      var vpHref = vpPair[0] + (vpHash.length ? ('#' + vpHash.join('&')) : '');
      var vpAction = vpTier === 'advance'
        ? ('Advance to the next problem deck or transfer check in ' + vpPair[1])
        : (vpTier === 'reteach'
          ? ('Reteach missed models live in ' + vpPair[1] + ' with visual scaffolds')
          : ('Assign a parallel visual practice set from ' + vpPair[1]));
      targets.math_visual_practice = {
        target: 'math_visual_practice',
        name: 'Visual Teach Studio Practice',
        href: vpHref,
        buttonLabel: vpTier === 'reteach' ? ('Reteach in ' + vpPair[1]) : ('Open ' + vpPair[1]),
        recommendationBand: vpTier,
        firstTryPct: vpPct,
        scaffoldCount: visualPracticeAcc.hints,
        form: topVpForm,
        missedItems: visualPracticeAcc.items.slice(),
        reviewItems: [],
        items: visualPracticeAcc.items.length ? visualPracticeAcc.items.slice() : [vpPct + '% first-try accuracy'],
        missedCount: visualPracticeAcc.errors,
        reviewCount: 0,
        studentCodes: visualPracticeAcc.students.slice(),
        focusSummary: vpAction + ' (' + vpPct + '% first-try; ' + countWord(visualPracticeAcc.hints, 'hint') + ')',
        summaryLine: vpPair[1] + ' (' + vpPct + '% first-try): ' + vpAction + '.',
        launchDetail: vpAction,
        draft: {
          kind: 'math_visual_practice',
          title: clipTitle('Follow-up ' + vpPair[1] + ' - ' + who),
          recommendationBand: vpTier,
          form: topVpForm,
          missedItems: visualPracticeAcc.items.slice(),
          studentCodes: visualPracticeAcc.students.slice(),
        },
      };
    }

    if (hsMathPlaceAcc.ratTotal + hsMathPlaceAcc.algTotal + hsMathPlaceAcc.geoTotal > 0) {
      var mpTotalAll = hsMathPlaceAcc.ratTotal + hsMathPlaceAcc.algTotal + hsMathPlaceAcc.geoTotal;
      var mpHsTotal = hsMathPlaceAcc.ratHsTotal + hsMathPlaceAcc.algHsTotal + hsMathPlaceAcc.geoHsTotal;
      var mpHsCorrect = hsMathPlaceAcc.ratHsRight + hsMathPlaceAcc.algHsRight + hsMathPlaceAcc.geoHsRight;
      var mpHsReady = hsMathPlaceAcc.hsReadyHint || (mpHsTotal > 0 && (mpHsCorrect / mpHsTotal) >= 0.5);
      var mpAdaptive = hsMathPlaceAcc.adaptive
        || (mpHsTotal > 0 && Math.max(hsMathPlaceAcc.ratTotal, hsMathPlaceAcc.algTotal, hsMathPlaceAcc.geoTotal) <= 5)
        || (hsMathPlaceAcc.ratTotal === 5 && hsMathPlaceAcc.algTotal === 5 && hsMathPlaceAcc.geoTotal === 5);
      var mpZ1Low = (hsMathPlaceAcc.ratZ1Total > 0 && (hsMathPlaceAcc.ratZ1Right / hsMathPlaceAcc.ratZ1Total) < 0.6)
        || (hsMathPlaceAcc.algZ1Total > 0 && (hsMathPlaceAcc.algZ1Right / hsMathPlaceAcc.algZ1Total) < 0.6)
        || (hsMathPlaceAcc.geoZ1Total > 0 && (hsMathPlaceAcc.geoZ1Right / hsMathPlaceAcc.geoZ1Total) < 0.6);
      var mpTrackLabelOf = function (key) {
        if (key === 'bridge') return 'Foundational Bridge';
        if (key === 'stretch') return 'Stretch & Mastery';
        return 'Core Builder';
      };
      var mpTrackOf = function (strandKey, r, t, z1R, z1T, z3R, z3T) {
        if (hsMathPlaceAcc.summaryTracks[strandKey]) return mpTrackLabelOf(hsMathPlaceAcc.summaryTracks[strandKey]);
        if (!t) return 'Foundational Bridge';
        var p = Math.round((r / t) * 100);
        var z1P = z1T > 0 ? Math.round((z1R / z1T) * 100) : p;
        var z3P = z3T > 0 ? Math.round((z3R / z3T) * 100) : p;
        if (p < 60 || z1P < 60) return 'Foundational Bridge';
        if (p >= 80 && z3P >= 50) return 'Stretch & Mastery';
        return 'Core Builder';
      };
      var ratTrack = mpTrackOf('rational_ops', hsMathPlaceAcc.ratRight, hsMathPlaceAcc.ratTotal, hsMathPlaceAcc.ratZ1Right, hsMathPlaceAcc.ratZ1Total, hsMathPlaceAcc.ratZ3Right, hsMathPlaceAcc.ratZ3Total);
      var algTrack = mpTrackOf('proportions_algebra', hsMathPlaceAcc.algRight, hsMathPlaceAcc.algTotal, hsMathPlaceAcc.algZ1Right, hsMathPlaceAcc.algZ1Total, hsMathPlaceAcc.algZ3Right, hsMathPlaceAcc.algZ3Total);
      var geoTrack = mpTrackOf('geometry_data', hsMathPlaceAcc.geoRight, hsMathPlaceAcc.geoTotal, hsMathPlaceAcc.geoZ1Right, hsMathPlaceAcc.geoZ1Total, hsMathPlaceAcc.geoZ3Right, hsMathPlaceAcc.geoZ3Total);
      var mpTier = mpZ1Low || (ratTrack === 'Foundational Bridge' && algTrack === 'Foundational Bridge' && geoTrack === 'Foundational Bridge')
        ? 'reteach'
        : ((ratTrack === 'Stretch & Mastery' && algTrack === 'Stretch & Mastery' && geoTrack === 'Stretch & Mastery') ? 'advance' : 'parallel');
      var mpMi = typeof root !== 'undefined' && root && root.AlloPacketMathInstruction;
      var mpCoachingCards = Object.keys(hsMathPlaceAcc.diags).filter(function (k) { return Number(hsMathPlaceAcc.diags[k]) > 0; }).sort(function (a, b) {
        return (hsMathPlaceAcc.diags[b] - hsMathPlaceAcc.diags[a]) || a.localeCompare(b);
      }).slice(0, 6).map(function (code) {
        var coach = (mpMi && typeof mpMi.resolveDiagCoaching === 'function') ? mpMi.resolveDiagCoaching(code) : null;
        return {
          code: code,
          count: Number(hsMathPlaceAcc.diags[code]) || 1,
          label: (coach && coach.label) ? coach.label : humanSupportLabel(code),
          summary: (coach && coach.summary) || '',
          concrete: (coach && coach.concrete) || '',
          representational: (coach && coach.representational) || '',
          abstract: (coach && coach.abstract) || '',
          studioHref: (coach && coach.studioHref) || 'packets-math-secondary.html',
          studioLabel: (coach && coach.studioLabel) || '',
          coaching: coach || null,
        };
      });
      var mpTopDiag = mpCoachingCards.length ? mpCoachingCards[0].code : '';
      var mpDiagSuffix = mpCoachingCards.length ? (' · Top cue: ' + mpCoachingCards[0].label) : '';
      var mpHsSuffix = mpHsReady ? (' · HS Stretch Ready (' + mpHsCorrect + '/' + mpHsTotal + ')') : '';
      var mpSummary = 'Rational Ops: ' + ratTrack
        + ' | Proportions & Equations: ' + algTrack
        + ' | Linear, Geometry & Data: ' + geoTrack
        + (mpZ1Low ? ' (Zone 1 < 60%: bridge to foundational K–5 visual math routines & checks)' : '')
        + mpHsSuffix
        + mpDiagSuffix;
      var mpLearnersHash = hsMathPlaceAcc.students.length ? ('#learners=' + encodeURIComponent(hsMathPlaceAcc.students.slice(0, 6).join(','))) : '';
      var mpHref = mpZ1Low
        ? ('packets-math-routines.html' + mpLearnersHash)
        : (algTrack === 'Foundational Bridge' ? ('packets-balance-teach.html' + mpLearnersHash)
          : (ratTrack === 'Foundational Bridge' ? ('packets-number-line-teach.html' + mpLearnersHash)
            : ('packets-math-secondary.html' + mpLearnersHash)));
      targets.hs_math_placement = {
        target: 'hs_math_placement',
        name: 'Grades 6\u201312 3-Strand Math Placement',
        href: mpHref,
        buttonLabel: mpZ1Low ? 'Open Foundational Visual Math Bridge' : 'Open Grades 6\u201312 Interactive Math Studio',
        recommendationBand: mpTier,
        adaptive: mpAdaptive,
        mode: mpAdaptive ? 'adaptive' : 'fixed',
        totalItems: mpTotalAll,
        hsTotal: mpHsTotal,
        hsCorrect: mpHsCorrect,
        hsReady: mpHsReady,
        diagCounts: Object.assign({}, hsMathPlaceAcc.diags),
        topDiag: mpTopDiag,
        coachingCards: mpCoachingCards,
        bridgeNudge: mpZ1Low,
        k5BridgeNudge: mpZ1Low,
        tracks: { rationalOps: ratTrack, proportionsAlgebra: algTrack, geometryData: geoTrack },
        missedItems: hsMathPlaceAcc.missed.length ? hsMathPlaceAcc.missed.slice() : [mpSummary],
        reviewItems: [],
        items: [mpSummary],
        missedCount: (hsMathPlaceAcc.ratTotal - hsMathPlaceAcc.ratRight) + (hsMathPlaceAcc.algTotal - hsMathPlaceAcc.algRight) + (hsMathPlaceAcc.geoTotal - hsMathPlaceAcc.geoRight),
        reviewCount: 0,
        studentCodes: hsMathPlaceAcc.students.slice(),
        focusSummary: mpSummary,
        summaryLine: 'Grades 6–12 Math Placement — ' + mpSummary + '.',
        launchDetail: mpSummary,
        draft: {
          kind: 'hs_math_placement',
          title: clipTitle('Grades 6-12 Math Track Plan - ' + who),
          recommendationBand: mpTier,
          adaptive: mpAdaptive,
          hsTotal: mpHsTotal,
          hsCorrect: mpHsCorrect,
          hsReady: mpHsReady,
          topDiag: mpTopDiag,
          coachingCards: mpCoachingCards,
          bridgeNudge: mpZ1Low,
          studentCodes: hsMathPlaceAcc.students.slice(),
        },
      };
    }

    ['math_sec_rational', 'math_sec_algebra', 'math_sec_geometry'].forEach(function (secAct) {
      var smA = secMathAcc[secAct];
      if (!smA || smA.total <= 0) return;
      var smPct = Math.round((smA.firstTry / smA.total) * 100);
      var smTier = (smPct >= 85 && smA.rescues === 0) ? 'advance'
        : (smPct < 65 || smA.rescues >= 2 ? 'reteach' : 'parallel');
      var smTrack = smTier === 'reteach' ? 'bridge' : (smTier === 'advance' ? 'stretch' : 'builder');
      var smUnit = topKey(smA.units);
      var smTopDiag = topKey(smA.diags);
      var smPracticeParts = ['strand=' + encodeURIComponent(smA.strandKey), 'track=' + encodeURIComponent(smTrack)];
      if (smUnit) smPracticeParts.push('unit=' + encodeURIComponent(smUnit));
      if (smA.students.length) smPracticeParts.push('learners=' + encodeURIComponent(smA.students.slice(0, 6).join(',')));
      var smPracticeHref = 'packets-math-secondary.html#' + smPracticeParts.join('&');
      var smReteachParts = [];
      if (smA.students.length) smReteachParts.push('learners=' + encodeURIComponent(smA.students.slice(0, 6).join(',')));
      if (smA.items.length) smReteachParts.push('problems=' + encodeURIComponent(smA.items.slice(0, 6).join('\n')));
      var smStudioHref = smReteachParts.length ? (smA.studioHref + '#' + smReteachParts.join('&')) : smA.studioHref;
      var smHref = smTier === 'reteach' ? smStudioHref : smPracticeHref;
      var smAction = smTier === 'advance'
        ? 'Advance to the next Secondary Math unit or Stretch track'
        : (smTier === 'reteach'
          ? ('Reteach foundational concept live in ' + smA.studioName + ', then assign Bridge practice')
          : 'Assign parallel Core Builder practice before advancing');
      var smDiagNote = smTopDiag ? (' · Top cue: ' + humanSupportLabel(smTopDiag)) : '';
      var smRescueNote = smA.rescues > 0 ? ('; ' + smA.rescues + ' rescue / ' + smA.transferPasses + ' transfer') : '';
      targets[secAct] = {
        target: secAct,
        name: smA.label,
        href: smHref,
        practiceHref: smPracticeHref,
        studioHref: smStudioHref,
        buttonLabel: smTier === 'reteach' ? ('Open ' + smA.studioName) : ('Open Grades 6\u201312 Interactive Math (' + smTrack + ')'),
        recommendationBand: smTier,
        recommendedTrack: smTrack,
        unit: smUnit,
        firstTryPct: smPct,
        rescues: smA.rescues,
        guidedRescuePasses: smA.guidedPasses,
        rescueTransferPasses: smA.transferPasses,
        missedItems: smA.items.slice(),
        reviewItems: [],
        items: smA.items.length ? smA.items.slice() : [smPct + '% first-try accuracy'],
        missedCount: smA.errors,
        reviewCount: 0,
        studentCodes: smA.students.slice(),
        focusSummary: smAction + ' (' + smPct + '% first-try' + smRescueNote + smDiagNote + ')',
        summaryLine: smA.label + ' (' + smPct + '% first-try' + smRescueNote + '): ' + smAction + '.',
        launchDetail: smAction,
        draft: {
          kind: secAct,
          strand: smA.strandKey,
          unit: smUnit,
          track: smTrack,
          recommendationBand: smTier,
          practiceHref: smPracticeHref,
          title: clipTitle('Follow-up ' + smA.label + ' - ' + who),
          missedItems: smA.items.slice(),
          studentCodes: smA.students.slice(),
        },
      };
    });

    if (morphAcc.total > 0) {
      var mPct = Math.round((morphAcc.firstTry / morphAcc.total) * 100);
      var mHeavyRule = morphAcc.ruleCards >= Math.max(2, Math.ceil(morphAcc.total * 0.35));
      var mTier = (mPct >= 85 && !mHeavyRule) ? 'advance' : (mPct >= 65 && !mHeavyRule ? 'parallel' : 'reteach');
      var mHref = mTier === 'advance' ? 'packets-packs.html#path=path_912_reading'
        : (mTier === 'reteach' ? 'packets-morphology-teach.html' : 'packets-morphology.html');
      var mAction = mTier === 'advance'
        ? 'Try a different example and check it again on another day before changing tracks'
        : (mTier === 'reteach'
          ? 'Reteach live in Morphology Studio + assign Foundational Bridge practice (check packets-cat.html if decoding breaks down)'
          : 'Assign a parallel Morphology & Word Study practice set in the same zone');
      targets.word_study_morphology = {
        target: 'word_study_morphology',
        name: 'Word Study & Morphology',
        href: mHref,
        buttonLabel: mTier === 'advance' ? 'Open HS Reading Pathway' : (mTier === 'reteach' ? 'Open Morphology Teaching Studio' : 'Open Morphology Practice Maker'),
        recommendationBand: mTier,
        firstTryPct: mPct,
        scaffoldCount: morphAcc.ruleCards,
        missedItems: morphAcc.items.slice(),
        reviewItems: [],
        items: morphAcc.items.length ? morphAcc.items.slice() : [mPct + '% first-try accuracy'],
        missedCount: morphAcc.errors,
        reviewCount: 0,
        studentCodes: morphAcc.students.slice(),
        focusSummary: mAction + ' (' + mPct + '% first-try; ' + countWord(morphAcc.ruleCards, 'rule card') + ')',
        summaryLine: 'Word Study & Morphology (' + mPct + '% first-try): ' + mAction + '.',
        launchDetail: mAction,
        draft: {
          kind: 'morphology',
          title: clipTitle('Follow-up Word Study - ' + who),
          recommendationBand: mTier,
          words: morphAcc.items.slice(),
          studentCodes: morphAcc.students.slice(),
        },
      };
    }

    if (compAcc.total > 0) {
      var cPct = Math.round((compAcc.firstTry / compAcc.total) * 100);
      var cHeavyLookback = compAcc.lookbacks >= Math.max(2, Math.ceil(compAcc.total * 0.35));
      var cTier = (cPct >= 85 && !cHeavyLookback) ? 'advance' : (cPct >= 65 && !cHeavyLookback ? 'parallel' : 'reteach');
      var cHref = cTier === 'advance' ? 'packets-packs.html#path=path_912_reading'
        : (cTier === 'reteach' ? 'packets-fluency-teach.html' : 'packets-comprehension.html');
      var cAction = cTier === 'advance'
        ? 'Try a different example and check it again on another day before changing tracks'
        : (cTier === 'reteach'
          ? 'Model evidence look-backs live in Fluency/Echo Reading Studio + pair with Hi-Lo Guided Comprehension'
          : 'Assign a parallel Guided Comprehension passage in the same zone');
      targets.comprehension_strategy = {
        target: 'comprehension_strategy',
        name: 'Guided Comprehension',
        href: cHref,
        buttonLabel: cTier === 'advance' ? 'Open HS Reading Pathway' : (cTier === 'reteach' ? 'Open Fluency & Echo Reading Studio' : 'Open Guided Comprehension Maker'),
        recommendationBand: cTier,
        firstTryPct: cPct,
        scaffoldCount: compAcc.lookbacks,
        missedItems: compAcc.items.slice(),
        reviewItems: [],
        items: compAcc.items.length ? compAcc.items.slice() : [cPct + '% first-try accuracy'],
        missedCount: compAcc.errors,
        reviewCount: 0,
        studentCodes: compAcc.students.slice(),
        focusSummary: cAction + ' (' + cPct + '% first-try; ' + countWord(compAcc.lookbacks, 'look-back hint') + ')',
        summaryLine: 'Guided Comprehension (' + cPct + '% first-try): ' + cAction + '.',
        launchDetail: cAction,
        draft: {
          kind: 'comprehension',
          title: clipTitle('Follow-up Comprehension - ' + who),
          recommendationBand: cTier,
          missedItems: compAcc.items.slice(),
          studentCodes: compAcc.students.slice(),
        },
      };
    }

    if (gramAcc.total > 0) {
      var gPct = Math.round((gramAcc.firstTry / gramAcc.total) * 100);
      var gHeavyRule = gramAcc.ruleCards >= Math.max(2, Math.ceil(gramAcc.total * 0.35));
      var gTier = (gPct >= 85 && !gHeavyRule) ? 'advance' : (gPct >= 65 && !gHeavyRule ? 'parallel' : 'reteach');
      var gHref = gTier === 'advance' ? 'packets-packs.html#path=path_912_reading'
        : (gTier === 'reteach' ? 'packets-sentence-teach.html' : 'packets-grammar.html');
      var gAction = gTier === 'advance'
        ? 'Try a different example and check it again on another day before changing tracks'
        : (gTier === 'reteach'
          ? 'Model clauses live in Sentence Building Studio + assign Foundational Bridge grammar practice'
          : 'Assign a parallel Grammar & Academic Syntax practice unit in the same zone');
      targets.grammar_syntax = {
        target: 'grammar_syntax',
        name: 'Grammar & Academic Syntax',
        href: gHref,
        buttonLabel: gTier === 'advance' ? 'Open HS Reading Pathway' : (gTier === 'reteach' ? 'Open Sentence Building Studio' : 'Open Grammar & Syntax Maker'),
        recommendationBand: gTier,
        firstTryPct: gPct,
        scaffoldCount: gramAcc.ruleCards,
        missedItems: gramAcc.items.slice(),
        reviewItems: [],
        items: gramAcc.items.length ? gramAcc.items.slice() : [gPct + '% first-try accuracy'],
        missedCount: gramAcc.errors,
        reviewCount: 0,
        studentCodes: gramAcc.students.slice(),
        focusSummary: gAction + ' (' + gPct + '% first-try; ' + countWord(gramAcc.ruleCards, 'rule card') + ')',
        summaryLine: 'Grammar & Academic Syntax (' + gPct + '% first-try): ' + gAction + '.',
        launchDetail: gAction,
        draft: {
          kind: 'grammar',
          title: clipTitle('Follow-up Grammar & Syntax - ' + who),
          recommendationBand: gTier,
          missedItems: gramAcc.items.slice(),
          studentCodes: gramAcc.students.slice(),
        },
      };
    }

    if (hsPlaceAcc.wsTotal + hsPlaceAcc.grTotal + hsPlaceAcc.cpTotal > 0) {
      var wsZ1Low = hsPlaceAcc.wsZ1Total > 0 && (hsPlaceAcc.wsZ1Right / hsPlaceAcc.wsZ1Total) < 0.6;
      // Never turn class totals, a historical form or a partial file into a learner's track.
      var placeSummary = 'Provisional. Choose starting work with a teacher from a fresh sample. ' +
        'Word Study ' + hsPlaceAcc.wsRight + '/' + hsPlaceAcc.wsTotal +
        ' · Grammar ' + hsPlaceAcc.grRight + '/' + hsPlaceAcc.grTotal +
        ' · Comprehension ' + hsPlaceAcc.cpRight + '/' + hsPlaceAcc.cpTotal + '.';
      targets.hs_reading_placement = {
        target: 'hs_reading_placement',
        name: 'Reading start · teacher review', provisional: true,
        href: 'packets-reading-plan.html',
        buttonLabel: 'Choose reading work and check a new example',
        catNudge: wsZ1Low,
        missedItems: [placeSummary],
        reviewItems: [],
        items: [placeSummary],
        missedCount: (hsPlaceAcc.wsTotal - hsPlaceAcc.wsRight) + (hsPlaceAcc.grTotal - hsPlaceAcc.grRight) + (hsPlaceAcc.cpTotal - hsPlaceAcc.cpRight),
        reviewCount: 0,
        studentCodes: hsPlaceAcc.students.slice(),
        focusSummary: placeSummary,
        summaryLine: 'HS Reading Placement \u2014 ' + placeSummary + '.',
        launchDetail: placeSummary,
        draft: {
          kind: 'hs_reading_placement',
          title: clipTitle('HS Reading Track Plan - ' + who),
          catNudge: wsZ1Low,
          studentCodes: hsPlaceAcc.students.slice(),
        },
      };
    }

    if (mathPathwayAcc.total > 0 || mathPathwayAcc.needsTeacherSteps.length > 0) {
      var mpNeedsSteps = mathPathwayAcc.needsTeacherSteps.slice().sort(function (a, b) { return a - b; });
      var mpMissSteps = Object.keys(mathPathwayAcc.stepMisses).map(Number).filter(function (n) { return n >= 1 && n <= 20; });
      mpMissSteps.sort(function (a, b) {
        return (mathPathwayAcc.stepMisses[b] - mathPathwayAcc.stepMisses[a]) || (a - b);
      });
      var focusStep = mpNeedsSteps.length
        ? mpNeedsSteps[0]
        : (mpMissSteps.length ? mpMissSteps[0] : (mathPathwayAcc.latestStep || 1));
      var mpPct = mathPathwayAcc.total > 0 ? Math.round((mathPathwayAcc.firstTry / mathPathwayAcc.total) * 100) : 0;
      var mpHeavyHint = mathPathwayAcc.total > 0 && mathPathwayAcc.hints >= Math.max(2, Math.ceil(mathPathwayAcc.total * 0.35));
      var mpBand = (mpNeedsSteps.length > 0 || mpPct < 65 || mpHeavyHint)
        ? 'reteach'
        : (mpPct >= 85 ? 'advance' : 'parallel');
      var targetStep = mpBand === 'advance' ? Math.min(20, focusStep + 1) : focusStep;
      var focusInfo = own(GUIDED_MATH_STEPS, focusStep) ? GUIDED_MATH_STEPS[focusStep] : { name: 'Step ' + focusStep, studioHref: 'packets-math-studio.html', studioLabel: 'Math Intervention Studio' };
      var targetInfo = own(GUIDED_MATH_STEPS, targetStep) ? GUIDED_MATH_STEPS[targetStep] : focusInfo;
      var mpBuilderHref = 'packets-math-pathway.html#step=' + targetStep + '&builder=1';
      var mpStepHref = 'packets-math-pathway.html#step=' + targetStep;
      var mpAction = mpBand === 'reteach'
        ? ('Print the Step ' + focusStep + ' Skill Builder (' + focusInfo.name + ') and model one worked example live in ' + focusInfo.studioLabel)
        : (mpBand === 'advance'
          ? (focusStep < 20
            ? ('Check one fresh Step ' + focusStep + ' example on another day, then preview Step ' + targetStep + ' (' + targetInfo.name + ') in Guided Math Pathway')
            : ('Check a fresh mixed Step 20 problem on another day and review with the Step 20 Skill Builder'))
          : ('Assign parallel Step ' + focusStep + ' practice (' + focusInfo.name + ') with the printable Skill Builder and verify on another day'));
      var mpTitle = clipTitle((scope === 'group' ? 'Guided Math Pathway Step ' + targetStep + ': ' : 'Guided Math Pathway Step ' + targetStep + ' - ') + who);
      var mpItems = mathPathwayAcc.items.length
        ? mathPathwayAcc.items.slice()
        : ['Step ' + focusStep + ': ' + focusInfo.name + (mathPathwayAcc.total ? (' (' + mpPct + '% first-try)') : '')];
      targets.guided_math_pathway = {
        target: 'guided_math_pathway',
        name: mathPathwayAcc.hsRtiCount > 0 ? 'Guided Math Pathway (HS RTI)' : 'Guided Math Pathway',
        href: mpBuilderHref,
        builderHref: mpBuilderHref,
        stepHref: mpStepHref,
        studioHref: focusInfo.studioHref,
        studioLabel: focusInfo.studioLabel,
        directNav: true,
        buttonLabel: mpBand === 'advance' && focusStep < 20
          ? ('Open Guided Math Step ' + targetStep + ' Skill Builder')
          : ('Print Math Step ' + targetStep + ' Skill Builder'),
        recommendationBand: mpBand,
        focusStep: focusStep,
        recommendedStep: targetStep,
        stepName: focusInfo.name,
        needsTeacherSteps: mpNeedsSteps,
        firstTryPct: mpPct,
        scaffoldCount: mathPathwayAcc.hints,
        missedItems: mpItems,
        reviewItems: [],
        items: mpItems,
        missedCount: Math.max(mathPathwayAcc.errors, mpNeedsSteps.length),
        reviewCount: 0,
        pattern: 'Step ' + focusStep + ' \u2014 ' + focusInfo.name,
        studentCodes: mathPathwayAcc.students.slice(),
        focusSummary: mpAction + (mathPathwayAcc.total ? (' (' + mpPct + '% first-try; ' + countWord(mathPathwayAcc.hints, 'hint/model') + ')') : ''),
        summaryLine: 'Guided Math Pathway (Step ' + focusStep + ' \u2014 ' + focusInfo.name + (mathPathwayAcc.total ? (', ' + mpPct + '% first-try') : '') + '): ' + mpAction + '.',
        launchDetail: 'Step ' + targetStep + ' Skill Builder',
        draft: {
          kind: 'guided_math_pathway',
          title: mpTitle,
          step: targetStep,
          focusStep: focusStep,
          recommendationBand: mpBand,
          studioHref: focusInfo.studioHref,
          missedItems: mathPathwayAcc.items.slice(),
          studentCodes: mathPathwayAcc.students.slice(),
        },
      };
    }

    var list = [
      targets.word_sounds,
      targets.vocab,
      targets.math_practice,
      targets.guided_math_pathway,
      targets.cbm_nwf,
      targets.cbm_lnf_ran,
      targets.cbm_orf,
      targets.cbm_maze,
      targets.word_reading_cat,
      targets.sound_check,
      targets.word_study_morphology,
      targets.comprehension_strategy,
      targets.grammar_syntax,
      targets.hs_reading_placement,
      targets.hs_math_placement,
      targets.math_sec_rational,
      targets.math_sec_algebra,
      targets.math_sec_geometry,
      targets.math_visual_routine,
      targets.math_studio_worksheet,
      targets.math_studio_check,
      targets.math_visual_practice,
      targets.manipulatives,
      targets.stem_lab,
      targets.life_skills,
      targets.choice_board,
      targets.math_number_sense,
    ].filter(Boolean);
    var scopeLabel = scope === 'student'
      ? (learners[0] ? learners[0].label : 'Selected student')
      : (query
        ? countWord(learners.length, 'filtered student') + ' of ' + totalLearners + ' matching "' + query + '"'
        : 'All ' + countWord(learners.length, 'student') + ' in this group');

    return {
      version: VERSION,
      scope: scope,
      scopeLabel: scopeLabel,
      learnerCount: learners.length,
      totalLearners: totalLearners,
      query: query,
      hasAny: list.length > 0,
      targets: targets,
      list: list,
    };
  }

  function launchFollowupDraft(targetSpec, handoff, options) {
    var opts = options || {};
    var bridge = handoff || (root && root.AlloPacketHandoff) || null;
    if (!targetSpec || !targetSpec.draft || !targetSpec.href) {
      return Promise.reject(new Error('There is no follow-up draft ready for this selection.'));
    }
    var openNewTab = opts.openNewTab !== false;
    var cleanHref = String(targetSpec.href || '').trim();
    if (targetSpec.directNav === true && /^packets[\w-]*\.html(?:#[A-Za-z0-9_=&.%-]+)?$/.test(cleanHref)) {
      var navDoc = (opts && opts.doc) || (root && root.document) || (typeof document !== 'undefined' ? document : null);
      if (navDoc && navDoc.body && typeof navDoc.createElement === 'function') {
        var navA = navDoc.createElement('a');
        navA.href = cleanHref;
        if (openNewTab) {
          navA.target = '_blank';
          navA.rel = 'noopener noreferrer';
        }
        navA.hidden = true;
        navDoc.body.appendChild(navA);
        try { navA.click(); } catch (_) {}
        if (navA.parentNode) navA.parentNode.removeChild(navA);
      }
      return Promise.resolve(true);
    }
    if (!bridge) {
      return Promise.reject(new Error('This browser cannot hand the follow-up draft to the maker right now.'));
    }
    if (openNewTab && bridge.followup && typeof bridge.followup.supports === 'function' && bridge.followup.supports(targetSpec)) {
      return Promise.resolve().then(function () { return bridge.followup.open(targetSpec); });
    }
    if (typeof bridge.redirectDraft !== 'function') {
      return Promise.reject(new Error('This browser cannot hand the follow-up draft to the maker right now.'));
    }
    return bridge.redirectDraft(targetSpec.draft, targetSpec.href, openNewTab);
  }

  // ---------------------------------------------------------------------------
  // 2. 1-page printable student progress and UDL supports summary
  // ---------------------------------------------------------------------------
  function growthSlope(points) {
    var valid = (points || [])
      .filter(function (p) { return p && p.value !== null && p.value !== undefined && p.date; })
      .slice()
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (valid.length < MIN_GROWTH) return { n: valid.length, slope: null };
    var xs = valid.map(function (p) { return dayNumber(p.date) / 7; });
    var ys = valid.map(function (p) { return Number(p.value); });
    var n = valid.length, mx = 0, my = 0, sxx = 0, sxy = 0, i;
    for (i = 0; i < n; i++) { mx += xs[i] / n; my += ys[i] / n; }
    for (i = 0; i < n; i++) { sxx += (xs[i] - mx) * (xs[i] - mx); sxy += (xs[i] - mx) * (ys[i] - my); }
    return { n: n, slope: sxx > 0 ? sxy / sxx : null };
  }

  function mapLookup(map, learnerKey, measureKey, canonKey) {
    if (!map) return undefined;
    var direct = learnerKey + '\n' + measureKey;
    if (own(map, direct)) return map[direct];
    if (typeof canonKey !== 'function') return undefined;
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var at = k.indexOf('\n');
      if (at >= 0 && k.slice(at + 1) === measureKey && canonKey(k.slice(0, at)) === learnerKey) return map[k];
    }
    return undefined;
  }

  function analyzeUdlSupports(sessions) {
    var toolCounts = Object.create(null);
    var itemSupportCounts = Object.create(null);
    var choicePathwayCounts = Object.create(null);
    var pathwaySwitchSessions = 0;
    var untimedChecks = 0;
    var directionsHeardSessions = 0;

    var withSup = { items: 0, firstTry: 0, correct: 0 };
    var withoutSup = { items: 0, firstTry: 0, correct: 0 };
    var checkWithTools = { count: 0, accSum: 0 };
    var checkWithoutTools = { count: 0, accSum: 0 };

    (sessions || []).forEach(function (s) {
      if (!s) return;
      var sessionTools = (s.score && Array.isArray(s.score.tools)) ? s.score.tools : [];
      var hasSessionTool = sessionTools.length > 0;
      sessionTools.forEach(function (code) {
        if (!code || isUnsafeKey(code)) return;
        if (!toolCounts[code]) toolCounts[code] = { code: code, label: own(TOOL_LABELS, code) ? TOOL_LABELS[code] : humanSupportLabel(code), sessions: 0 };
        toolCounts[code].sessions += 1;
      });
      if (s.untimed || (Array.isArray(s.flags) && s.flags.indexOf('untimed') >= 0)) untimedChecks += 1;
      if (s.score && s.score.directionsHeard) directionsHeardSessions += 1;

      if (s.mode === 'probe' && s.summary && s.summary.attempted > 0) {
        var checkAcc = Math.round((s.summary.correct / s.summary.attempted) * 100);
        if (hasSessionTool || s.untimed) {
          checkWithTools.count += 1;
          checkWithTools.accSum += checkAcc;
        } else {
          checkWithoutTools.count += 1;
          checkWithoutTools.accSum += checkAcc;
        }
      }

      var sPathways = Object.create(null);
      var sSwitched = false;
      var bumpPathway = function (rawKind) {
        var clean = String(rawKind || '').toLowerCase();
        if (!clean || clean === 'switch' || isUnsafeKey(clean)) return;
        var label = own(CHOICE_PATHWAY_LABELS, clean) ? CHOICE_PATHWAY_LABELS[clean] : clean.replace(/_/g, ' ');
        if (!sPathways[label]) {
          sPathways[label] = true;
          if (!choicePathwayCounts[label]) choicePathwayCounts[label] = { label: label, sessions: 0 };
          choicePathwayCounts[label].sessions += 1;
        }
      };

      (s.items || []).forEach(function (it) {
        if (!it) return;
        var actName = String(it.activity || '');
        var isNonScoredToolkit = /^(?:sel_|aac_)/.test(actName);
        if ((it.practice || !it.attempted) && !isNonScoredToolkit) return;
        var isChoiceBoard = actName === 'choice_board';
        var parsed = parseItemSupports(it.supports);
        var realSupportCount = 0;
        parsed.keys.forEach(function (entry) {
          var lowKey = String(entry.key || '').toLowerCase();
          if (isChoiceBoard && lowKey === 'modality_switch') {
            sSwitched = true;
            return;
          }
          var modMatch = isChoiceBoard ? /^modality_([a-z0-9_]+)$/.exec(lowKey) : null;
          if (modMatch) {
            bumpPathway(modMatch[1]);
            return;
          }
          realSupportCount += entry.count;
          if (!itemSupportCounts[entry.key]) {
            itemSupportCounts[entry.key] = { key: entry.key, label: entry.label, items: 0, uses: 0 };
          }
          itemSupportCounts[entry.key].items += 1;
          itemSupportCounts[entry.key].uses += entry.count;
        });
        if (isChoiceBoard && Array.isArray(it.responses)) {
          it.responses.forEach(function (raw) {
            var rm = /^mod:([a-z0-9_]+)\b/i.exec(String(raw || '').trim());
            if (rm) bumpPathway(rm[1]);
          });
        }
        if (it.practice || !it.attempted || isNonScoredToolkit) return;
        var bucket = (realSupportCount > 0 || hasSessionTool || s.untimed) ? withSup : withoutSup;
        bucket.items += 1;
        if (it.firstTry) bucket.firstTry += 1;
        if (it.correct) bucket.correct += 1;
      });
      if (sSwitched) pathwaySwitchSessions += 1;
    });

    function pct(part, total) {
      return total > 0 ? Math.round((part / total) * 100) : null;
    }

    var readingTools = Object.keys(toolCounts).map(function (k) { return toolCounts[k]; })
      .sort(function (a, b) { return (b.sessions - a.sessions) || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0); });
    var itemSupports = Object.keys(itemSupportCounts).map(function (k) { return itemSupportCounts[k]; })
      .sort(function (a, b) { return (b.items - a.items) || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0); });
    var choicePathways = Object.keys(choicePathwayCounts).map(function (k) { return choicePathwayCounts[k]; })
      .sort(function (a, b) { return (b.sessions - a.sessions) || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0); });

    var withObj = {
      items: withSup.items,
      firstTry: withSup.firstTry,
      correct: withSup.correct,
      firstTryPct: pct(withSup.firstTry, withSup.items),
      accuracyPct: pct(withSup.correct, withSup.items),
    };
    var withoutObj = {
      items: withoutSup.items,
      firstTry: withoutSup.firstTry,
      correct: withoutSup.correct,
      firstTryPct: pct(withoutSup.firstTry, withoutSup.items),
      accuracyPct: pct(withoutSup.correct, withoutSup.items),
    };
    var comparable = withObj.items > 0 && withoutObj.items > 0;

    return {
      readingTools: readingTools,
      choicePathways: choicePathways,
      pathwaySwitchSessions: pathwaySwitchSessions,
      untimedChecks: untimedChecks,
      directionsHeardSessions: directionsHeardSessions,
      itemSupports: itemSupports,
      hasAnySupports: readingTools.length > 0 || choicePathways.length > 0 || itemSupports.length > 0 || untimedChecks > 0 || directionsHeardSessions > 0,
      accuracyComparison: {
        withSupports: withObj,
        withoutSupports: withoutObj,
        comparable: comparable,
        deltaFirstTryPct: comparable ? (withObj.firstTryPct - withoutObj.firstTryPct) : null,
        deltaAccuracyPct: comparable ? (withObj.accuracyPct - withoutObj.accuracyPct) : null,
        checksWithSupports: {
          count: checkWithTools.count,
          avgAccuracyPct: checkWithTools.count > 0 ? Math.round(checkWithTools.accSum / checkWithTools.count) : null,
        },
        checksWithoutSupports: {
          count: checkWithoutTools.count,
          avgAccuracyPct: checkWithoutTools.count > 0 ? Math.round(checkWithoutTools.accSum / checkWithoutTools.count) : null,
        },
      },
    };
  }

  function summarizeReadAlong(sessions) {
    var raSessions = 0;
    var pages = 0;
    var read = 0;
    var played = 0;
    var timeMs = 0;
    var answers = 0;
    var rightAnswers = 0;
    var notRightAnswers = 0;
    var openAnswers = 0;

    (sessions || []).forEach(function (s) {
      if (!s || s.mode === 'probe' || !s.readAlong) return;
      var ra = s.readAlong;
      raSessions += 1;
      pages += Number(ra.pages) || 0;
      read += Number(ra.read) || 0;
      played += Number(ra.played) || 0;
      timeMs += Number(ra.timeMs) || 0;
      answers += Number(ra.answers) || 0;
      (ra.byPage || []).forEach(function (page) {
        (page.answers || []).forEach(function (ans) {
          if (ans.result === 'right') rightAnswers += 1;
          else if (ans.result === 'not_right') notRightAnswers += 1;
          else openAnswers += 1;
        });
      });
    });

    if (!raSessions) return null;
    return {
      sessions: raSessions,
      pages: pages,
      read: read,
      played: played,
      neither: Math.max(0, pages - read - played),
      timeMs: timeMs,
      timeText: formatDuration(timeMs),
      answers: answers,
      rightAnswers: rightAnswers,
      notRightAnswers: notRightAnswers,
      openAnswers: openAnswers,
    };
  }

  function buildStudentProgressSummary(learner, model, options) {
    var opts = options || {};
    var reader = opts.reader || (root && root.AlloPacketResults) || null;
    var canonKey = typeof opts.canonKey === 'function' ? opts.canonKey : function (k) { return k; };
    var today = opts.today || todayIso();
    var sessions = (learner && Array.isArray(learner.sessions)) ? learner.sessions : [];
    var dated = sessions.filter(function (s) { return !!s.date; });
    var firstDate = dated.length ? dated[0].date : '';
    var lastDate = (learner && learner.lastDate) || (dated.length ? dated[dated.length - 1].date : '');

    var checkSessions = sessions.filter(function (s) { return s.mode === 'probe'; });
    var readAlongSessions = sessions.filter(function (s) { return s.mode !== 'probe' && !!s.readAlong; });
    var practiceSessions = sessions.filter(function (s) { return s.mode !== 'probe' && (!s.readAlong || (s.summary && s.summary.given > 0)); });

    var seriesList = (reader && typeof reader.learnerSeries === 'function' && learner && model)
      ? reader.learnerSeries(learner, model)
      : [];

    var seenSeries = Object.create(null);
    seriesList.forEach(function (sr) { seenSeries[sr.key] = true; });
    (opts.paper || []).forEach(function (p) {
      if (!learner || canonKey(p.learner) !== learner.key || seenSeries[p.measure]) return;
      seenSeries[p.measure] = true;
      seriesList.push({ key: p.measure, kind: 'paper', name: p.name, unitName: '', percent: false, points: [], dates: 0, formKey: '' });
    });

    var trends = seriesList.map(function (series) {
      var paper = (opts.paper || []).filter(function (p) {
        return learner && canonKey(p.learner) === learner.key && p.measure === series.key;
      }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      var scored = (series.points || []).filter(function (p) { return p.value !== null && p.value !== undefined; });
      var sourcePoints = series.kind === 'paper' ? paper : series.points;
      var first = scored[0] || (series.kind === 'paper' ? paper[0] : null);
      var latest = scored[scored.length - 1] || (series.kind === 'paper' ? paper[paper.length - 1] : null);
      var delta = first && latest && (series.kind === 'paper' ? paper.length : scored.length) >= 2
        ? round1(latest.value - first.value)
        : null;
      // 2026-12-09: RAN stopped at a set time (cbm_ran_ipm) is items per minute: higher is better.
      var ranPerMinute = series.measure === 'cbm_ran_ipm' || series.unit === 'items_per_min' || series.unitName === 'items_per_min';
      var lowerIsBetter = !ranPerMinute && (series.measure === 'cbm_ran_sec'
        || series.measure === 'ran'
        || series.unit === 'seconds'
        || series.unitName === 'seconds'
        || (latest && latest.session && (latest.session.measure === 'cbm_ran_sec' || latest.session.measure === 'ran' || latest.session.unit === 'seconds'))
        || /(?:^|\t)(?:cbm_ran_sec|ran)(?:\t|$)/i.test(String(series.key || ''))
        || (series.kind === 'paper' && /\b(?:ran|rapid\s+(?:automatized\s+)?naming)\b/i.test(String(series.name || ''))));
      var direction = !latest ? 'unscored'
        : delta === null ? 'single_point'
        : lowerIsBetter
          ? (delta < 0 ? 'improving' : delta > 0 ? 'declining' : 'steady')
          : (delta > 0 ? 'improving' : delta < 0 ? 'declining' : 'steady');
      var slopeInfo = growthSlope(sourcePoints);
      var goalVal = learner ? mapLookup(opts.goals, learner.key, series.key, canonKey) : undefined;
      var goalDateVal = learner ? mapLookup(opts.goalDates, learner.key, series.key, canonKey) : undefined;
      var latestMazeNet = latest && latest.session && latest.session.mazeNet
        ? { correct: latest.session.mazeNet.correct, incorrect: latest.session.mazeNet.incorrect, net: latest.session.mazeNet.net }
        : null;
      return {
        key: series.key,
        kind: series.kind,
        name: series.name,
        unitName: series.unitName || '',
        percent: !!series.percent,
        scoredCount: series.kind === 'paper' ? paper.length : scored.length,
        firstDate: first ? first.date : '',
        latestDate: latest ? latest.date : '',
        firstValue: first ? first.value : null,
        latestValue: latest ? latest.value : null,
        latestMazeNet: latestMazeNet,
        delta: delta,
        direction: direction,
        growthPerWeek: slopeInfo.slope !== null ? round1(slopeInfo.slope) : null,
        goal: goalVal !== undefined ? goalVal : null,
        goalDate: goalDateVal || '',
        paperCount: paper.length,
      };
    });

    var udlSupports = analyzeUdlSupports(sessions);
    var readAlong = summarizeReadAlong(sessions);
    var followup = analyzeFollowup({ scope: 'student', learner: learner }, { reader: reader, goals: opts.goals, canonKey: canonKey });

    var nextFocus = [];
    followup.list.forEach(function (t) {
      var sampleList = t.missedItems.slice(0, 5).join(', ');
      var extra = t.missedItems.length > 5 ? ' (+' + (t.missedItems.length - 5) + ' more)' : '';
      var patternNote = t.pattern ? ' (' + t.pattern + ')' : '';
      nextFocus.push({
        area: t.name + patternNote,
        detail: t.focusSummary ? (t.focusSummary + '.') : ('Practice missed items: ' + sampleList + extra + '.'),
      });
    });

    var checkMissed = (reader && typeof reader.checkMissedItems === 'function')
      ? reader.checkMissedItems(sessions, 6)
      : [];
    if (checkMissed.length && nextFocus.length < 5) {
      nextFocus.push({
        area: checkMissed[0].check,
        detail: 'Review missed check items: ' + checkMissed.slice(0, 4).map(function (r) { return r.item; }).join(', ') + '.',
      });
    }

    trends
      .filter(function (tr) { return tr.kind === 'practice' && tr.latestValue !== null && tr.latestValue < 85; })
      .sort(function (a, b) { return a.latestValue - b.latestValue; })
      .forEach(function (tr) {
        if (nextFocus.length >= 5) return;
        var already = nextFocus.some(function (f) { return f.area.toLowerCase().indexOf(tr.name.toLowerCase()) >= 0; });
        if (!already) {
          nextFocus.push({
            area: tr.name,
            detail: 'Latest first-try accuracy ' + tr.latestValue + '% (' + showDate(tr.latestDate) + ').',
          });
        }
      });

    return {
      version: VERSION,
      student: {
        key: learner ? learner.key : '',
        label: learner ? learner.label : '',
        alternateLabels: learner && Array.isArray(learner.labels)
          ? learner.labels.filter(function (l) { return l !== learner.label; })
          : [],
        sessionCount: sessions.length,
        checkCount: checkSessions.length,
        practiceCount: practiceSessions.length,
        readAlongCount: readAlongSessions.length,
        firstDate: firstDate,
        lastDate: lastDate,
        dateRangeText: dateRange(firstDate, lastDate),
        preparedDate: today,
        preparedDateText: showDate(today),
        sample: !!opts.sample,
      },
      trends: trends,
      udlSupports: udlSupports,
      readAlong: readAlong,
      nextFocus: nextFocus.slice(0, 5),
      followup: followup,
      honestNote: HONEST,
    };
  }

  // ---------------------------------------------------------------------------
  // 3. Local MTSS Triage Export Bridge (compatible with AlloFlow MTSS schema)
  // ---------------------------------------------------------------------------
  function mtssTierOf(score, cutpoints) {
    var t2 = Number(cutpoints && cutpoints.tier2Cut);
    var t3 = Number(cutpoints && cutpoints.tier3Cut);
    var val = Number(score);
    if (!isFinite(val) || !isFinite(t2) || !isFinite(t3)) return null;
    if (cutpoints.higherBetter) {
      if (val >= t2) return 1;
      if (val >= t3) return 2;
      return 3;
    }
    if (val <= t2) return 1;
    if (val <= t3) return 2;
    return 3;
  }

  function medianOf(values) {
    var list = (values || []).filter(function (v) { return typeof v === 'number' && isFinite(v); }).sort(function (a, b) { return a - b; });
    if (!list.length) return null;
    var mid = list.length >> 1;
    return list.length % 2 ? list[mid] : (list[mid - 1] + list[mid]) / 2;
  }

  function buildPasteCsv(rows) {
    return ['Code,Score'].concat((rows || []).map(function (r) {
      return csvGuard(r.code) + ',' + r.score;
    })).join('\n');
  }

  function computeLocalCutpoints(rows, goalValues, higherBetter) {
    var hb = higherBetter !== false;
    var goalMed = medianOf(goalValues);
    var t2, t3, source;
    if (hb) {
      if (goalMed !== null && goalMed > 0) {
        t2 = round1(goalMed * 0.8);
        t3 = round1(goalMed * 0.6);
        source = 'teacher_goals';
      } else {
        var scores = rows.map(function (r) { return r.score; });
        var med = medianOf(scores);
        var base = med !== null && med > 0 ? med : 10;
        t2 = round1(Math.max(1, base * 0.8));
        t3 = round1(Math.max(0, base * 0.55));
        source = rows.length >= 2 ? 'local_group_median' : 'single_student_local_reference';
      }
      if (!(t3 < t2)) t3 = round1(t2 - 1);
    } else {
      if (goalMed !== null && goalMed > 0) {
        t2 = round1(goalMed * 1.2);
        t3 = round1(goalMed * 1.45);
        source = 'teacher_goals';
      } else {
        var lowScores = rows.map(function (r) { return r.score; });
        var lowMed = medianOf(lowScores);
        var lowBase = lowMed !== null && lowMed > 0 ? lowMed : 45;
        t2 = round1(Math.max(1, lowBase * 1.15));
        t3 = round1(Math.max(2, lowBase * 1.4));
        source = rows.length >= 2 ? 'local_group_median' : 'single_student_local_reference';
      }
      if (!(t3 > t2)) t3 = round1(t2 + 1);
    }
    return { cutpoints: { higherBetter: hb, tier2Cut: t2, tier3Cut: t3 }, source: source };
  }

  var TIER_LABELS = {
    1: 'Tier 1 - core range in these files',
    2: 'Tier 2 - flagged for team review (targeted range)',
    3: 'Tier 3 - flagged for team review (intensive range)',
  };

  var MOVEMENT_LABELS = {
    less_intensive: 'improved (less intensive)',
    same: 'steady',
    more_intensive: 'intensified (more intensive)',
    single_window: 'single window',
  };

  function mtssSeriesKeyOf(s) {
    var pid = ((s.measure === 'sound_skills_check' || s.measure === 'sound_check') && /^sound-skills-check-[a-z]$/i.test(String(s.packetId || '')))
      ? 'sound-skills-check'
      : s.packetId;
    // 2026-12-09: the same as packets_results_reader.js ranSeriesId.
    var ran = /^cbm-ran-(?:(pictures|letters|numbers)-g|g([12])$)/i.exec(String(pid || ''));
    if (ran) pid = ran[2] ? pid : ({ letters: 'cbm-ran-g1', numbers: 'cbm-ran-g2', pictures: 'cbm-ran-pictures' })[ran[1].toLowerCase()];
    return 'check\t' + s.measure + '\t' + pid + (s.untimed ? '\tuntimed' : '');
  }

  function computeStudentWindowMovement(learner, seriesCuts, practiceCuts) {
    var sessions = Array.isArray(learner && learner.sessions) ? learner.sessions : [];
    var checkBySeries = Object.create(null);
    var practiceByDate = Object.create(null);

    sessions.forEach(function (s) {
      if (!s || !s.date) return;
      if (s.mode === 'probe') {
        if (s.value === null || s.value === undefined) return;
        var sk = mtssSeriesKeyOf(s);
        if (!seriesCuts[sk]) return;
        if (!checkBySeries[sk]) checkBySeries[sk] = Object.create(null);
        checkBySeries[sk][s.date] = Number(s.value);
      } else if (Array.isArray(s.byStrand) && s.byStrand.length) {
        var graded = 0, firstTry = 0;
        s.byStrand.forEach(function (row) {
          if (!row || !row.graded) return;
          graded += row.graded;
          firstTry += row.firstTry;
        });
        if (!graded) return;
        if (!practiceByDate[s.date]) practiceByDate[s.date] = { graded: 0, firstTry: 0 };
        practiceByDate[s.date].graded += graded;
        practiceByDate[s.date].firstTry += firstTry;
      }
    });

    var fromTiers = [];
    var toTiers = [];
    var firstDate = '';
    var lastDate = '';

    function recordWindowPair(dFirst, tFirst, dLast, tLast) {
      if (tFirst === null || tLast === null) return;
      fromTiers.push(tFirst);
      toTiers.push(tLast);
      if (!firstDate || dFirst < firstDate) firstDate = dFirst;
      if (!lastDate || dLast > lastDate) lastDate = dLast;
    }

    Object.keys(checkBySeries).forEach(function (sk) {
      var byDate = checkBySeries[sk];
      var dates = Object.keys(byDate).sort();
      if (dates.length < 2) return;
      var cuts = seriesCuts[sk];
      var d0 = dates[0], d1 = dates[dates.length - 1];
      recordWindowPair(d0, mtssTierOf(byDate[d0], cuts), d1, mtssTierOf(byDate[d1], cuts));
    });

    var pDates = Object.keys(practiceByDate).sort();
    if (pDates.length >= 2) {
      var pd0 = pDates[0], pd1 = pDates[pDates.length - 1];
      var p0 = Math.round((practiceByDate[pd0].firstTry / practiceByDate[pd0].graded) * 100);
      var p1 = Math.round((practiceByDate[pd1].firstTry / practiceByDate[pd1].graded) * 100);
      recordWindowPair(pd0, mtssTierOf(p0, practiceCuts), pd1, mtssTierOf(p1, practiceCuts));
    }

    if (!fromTiers.length || !toTiers.length) {
      return {
        movement: 'single_window',
        firstWindowTier: null,
        latestWindowTier: null,
        firstWindowDate: '',
        latestWindowDate: '',
      };
    }

    var fromTier = Math.max.apply(null, fromTiers);
    var toTier = Math.max.apply(null, toTiers);
    var movement = toTier < fromTier ? 'less_intensive' : toTier > fromTier ? 'more_intensive' : 'same';
    return {
      movement: movement,
      firstWindowTier: fromTier,
      latestWindowTier: toTier,
      firstWindowDate: firstDate,
      latestWindowDate: lastDate,
    };
  }

  function buildMtssTriageExport(model, options) {
    var opts = options || {};
    var reader = opts.reader || (root && root.AlloPacketResults) || null;
    var canonKey = typeof opts.canonKey === 'function' ? opts.canonKey : function (k) { return k; };
    var today = opts.today || todayIso();
    var exportedAt = opts.nowLocal || (today + 'T00:00:00');
    var savedAt = Number(opts.savedAt) || Date.now();
    var learners = Array.isArray(opts.learners)
      ? opts.learners
      : (model && Array.isArray(model.learners) ? model.learners : []);
    var checks = (model && Array.isArray(model.checks)) ? model.checks : [];
    var windowText = dateRange(model && model.firstDate, model && model.lastDate) || today;

    var practiceT2 = isFinite(Number(opts.practiceTier2Cut)) ? Number(opts.practiceTier2Cut) : 80;
    var practiceT3 = isFinite(Number(opts.practiceTier3Cut)) ? Number(opts.practiceTier3Cut) : 60;
    if (!(practiceT3 < practiceT2)) { practiceT2 = 80; practiceT3 = 60; }
    var practiceCuts = { higherBetter: true, tier2Cut: practiceT2, tier3Cut: practiceT3 };

    var datasets = [];
    var studentTiersByKey = Object.create(null);
    var seriesCuts = Object.create(null);

    function recordStudentBand(learnerKey, tier, reason) {
      if (!studentTiersByKey[learnerKey]) studentTiersByKey[learnerKey] = { tiers: [], reasons: [] };
      if (tier !== null) studentTiersByKey[learnerKey].tiers.push(tier);
      if (reason) studentTiersByKey[learnerKey].reasons.push(reason);
    }

    checks.forEach(function (series) {
      var rows = [];
      var goalValues = [];
      var seenCode = Object.create(null);
      learners.forEach(function (learner) {
        var cell = learner.checks && learner.checks[series.key];
        if (!cell || cell.value === null || cell.value === undefined) return;
        var code = String(learner.label || '').trim();
        if (!code || seenCode[code]) return;
        seenCode[code] = true;
        rows.push({ code: code, score: Number(cell.value), learnerKey: learner.key });
        var gv = mapLookup(opts.goals, learner.key, series.key, canonKey);
        if (gv !== undefined && isFinite(Number(gv)) && Number(gv) > 0) goalValues.push(Number(gv));
      });
      if (!rows.length) return;
      var higherBetter = !(series.measure === 'cbm_ran_sec' || series.measure === 'ran' || series.unit === 'seconds');
      var cutInfo = computeLocalCutpoints(rows, goalValues, higherBetter);
      seriesCuts[series.key] = cutInfo.cutpoints;
      var cleanRows = rows.map(function (r) { return { code: r.code, score: r.score }; });
      datasets.push({
        id: 'md_packets_' + slugOf(series.label) + '_' + today.replace(/-/g, ''),
        label: series.label,
        window: windowText,
        cutpoints: cutInfo.cutpoints,
        cutSource: cutInfo.source,
        rows: cleanRows,
        pasteCsv: buildPasteCsv(cleanRows),
        savedAt: savedAt,
      });
      rows.forEach(function (r) {
        var tier = mtssTierOf(r.score, cutInfo.cutpoints);
        recordStudentBand(r.learnerKey, tier, series.label + ': ' + r.score + ' (local cuts T2=' + cutInfo.cutpoints.tier2Cut + ', T3=' + cutInfo.cutpoints.tier3Cut + ')');
      });
    });

    var practiceRows = [];
    var seenPracticeCode = Object.create(null);
    learners.forEach(function (learner) {
      var strandKeys = learner.strands ? Object.keys(learner.strands) : [];
      var gradedTotal = 0;
      var firstTryTotal = 0;
      strandKeys.forEach(function (sk) {
        var cell = learner.strands[sk];
        if (!cell || !cell.graded) return;
        gradedTotal += cell.graded;
        firstTryTotal += cell.firstTry;
      });
      if (!gradedTotal) return;
      var pct = Math.round((firstTryTotal / gradedTotal) * 100);
      var code = String(learner.label || '').trim();
      if (!code || seenPracticeCode[code]) return;
      seenPracticeCode[code] = true;
      practiceRows.push({ code: code, score: pct, learnerKey: learner.key });
    });

    if (practiceRows.length) {
      var cleanPracticeRows = practiceRows.map(function (r) { return { code: r.code, score: r.score }; });
      datasets.push({
        id: 'md_packets_practice_accuracy_' + today.replace(/-/g, ''),
        label: 'Practice first-try accuracy (%)',
        window: windowText,
        cutpoints: practiceCuts,
        cutSource: 'local_accuracy_default',
        rows: cleanPracticeRows,
        pasteCsv: buildPasteCsv(cleanPracticeRows),
        savedAt: savedAt,
      });
      practiceRows.forEach(function (r) {
        var tier = mtssTierOf(r.score, practiceCuts);
        recordStudentBand(r.learnerKey, tier, 'Practice first-try accuracy: ' + r.score + '% (local cuts T2=' + practiceCuts.tier2Cut + '%, T3=' + practiceCuts.tier3Cut + '%)');
      });
    }

    var students = learners.map(function (learner) {
      var summary = buildStudentProgressSummary(learner, model, {
        reader: reader,
        goals: opts.goals,
        goalDates: opts.goalDates,
        paper: opts.paper,
        canonKey: canonKey,
        today: today,
        sample: opts.sample,
      });
      var bandInfo = studentTiersByKey[learner.key] || { tiers: [], reasons: [] };
      var reasons = bandInfo.reasons.slice();

      var checkAccs = [];
      (learner.sessions || []).forEach(function (s) {
        if (s.mode !== 'probe') return;
        var kind = cbmKindOfSession(s);
        if (kind === 'nwf' || kind === 'lnf' || kind === 'ran' || kind === 'orf') {
          var cm = extractCbmMetrics(s);
          if (cm.accuracyPct !== null) {
            checkAccs.push(cm.accuracyPct);
            return;
          }
          if (s.items && s.items.length === 1 && s.summary && s.summary.attempted === 1 && cm.errors === 0) return;
        }
        if (s.summary && s.summary.attempted > 0) {
          checkAccs.push(Math.round((s.summary.correct / s.summary.attempted) * 100));
        }
      });
      if (checkAccs.length) {
        var latestCheckAcc = checkAccs[checkAccs.length - 1];
        var accTier = mtssTierOf(latestCheckAcc, practiceCuts);
        if (accTier !== null) {
          bandInfo.tiers.push(accTier);
          reasons.push('Latest check accuracy of attempted items: ' + latestCheckAcc + '%');
        }
      }

      var suggestedTier = bandInfo.tiers.length ? Math.max.apply(null, bandInfo.tiers) : null;
      var trendDirections = summary.trends.map(function (tr) { return tr.direction; });
      var decliningCount = trendDirections.filter(function (d) { return d === 'declining'; }).length;
      var improvingCount = trendDirections.filter(function (d) { return d === 'improving'; }).length;
      var trendDirection = decliningCount > improvingCount ? 'declining'
        : improvingCount > decliningCount ? 'improving'
        : (summary.trends.some(function (tr) { return tr.direction === 'steady'; }) ? 'steady' : 'single_point');

      if (decliningCount > 0) {
        reasons.push('Declining trend observed across ' + countWord(decliningCount, 'measure') + '; review with team.');
      } else if (improvingCount > 0) {
        reasons.push('Improving trend observed across ' + countWord(improvingCount, 'measure') + '.');
      }

      var supportsUsed = summary.udlSupports.readingTools.map(function (t) { return t.label; })
        .concat(summary.udlSupports.itemSupports.map(function (it) { return it.label; }));
      if (summary.udlSupports.untimedChecks > 0) supportsUsed.push('untimed check accommodation');

      var winMove = computeStudentWindowMovement(learner, seriesCuts, practiceCuts);

      return {
        studentKey: learner.key,
        studentCode: learner.label,
        sessionCount: learner.count,
        dateRange: summary.student.dateRangeText,
        suggestedTier: suggestedTier,
        tierLabel: suggestedTier ? TIER_LABELS[suggestedTier] : 'Unscored practice only (no tier band)',
        trendDirection: trendDirection,
        movement: winMove.movement,
        firstWindowTier: winMove.firstWindowTier,
        latestWindowTier: winMove.latestWindowTier,
        firstWindowDate: winMove.firstWindowDate,
        latestWindowDate: winMove.latestWindowDate,
        reasons: reasons,
        measures: summary.trends.map(function (tr) {
          var row = {
            name: tr.name,
            kind: tr.kind,
            latestValue: tr.latestValue,
            delta: tr.delta,
            direction: tr.direction,
            growthPerWeek: tr.growthPerWeek,
            unitName: tr.unitName,
          };
          if (tr.latestMazeNet) row.latestMazeNet = tr.latestMazeNet;
          return row;
        }),
        udlSupportsUsed: supportsUsed,
        choicePathways: (summary.udlSupports.choicePathways || []).map(function (cp) { return { label: cp.label, sessions: cp.sessions }; }),
        pathwaySwitchSessions: summary.udlSupports.pathwaySwitchSessions || 0,
        mazeNetSessions: (learner.sessions || []).filter(function (s) { return !!(s && s.mazeNet); }).map(function (s) {
          return {
            date: s.date || '',
            title: s.title || '',
            form: s.form || '',
            net: s.mazeNet.net,
            correct: s.mazeNet.correct,
            incorrect: s.mazeNet.incorrect,
          };
        }),
        nextFocus: summary.nextFocus.slice(0, 3).map(function (f) { return f.area; }),
      };
    });

    students.sort(function (a, b) {
      var ta = a.suggestedTier === null ? 0 : a.suggestedTier;
      var tb = b.suggestedTier === null ? 0 : b.suggestedTier;
      return (tb - ta) || (a.studentCode.toLowerCase() < b.studentCode.toLowerCase() ? -1 : a.studentCode.toLowerCase() > b.studentCode.toLowerCase() ? 1 : 0);
    });

    var counts = { totalStudents: students.length, tier1: 0, tier2: 0, tier3: 0, unscored: 0 };
    var movementSummary = { improved: 0, steady: 0, intensified: 0, singleWindow: 0, multiWindow: 0 };
    var tier2Members = [];
    var tier3Members = [];
    var groupPathways = Object.create(null);
    var groupSupports = Object.create(null);
    var studentsWithChoicePathways = 0;
    var untimedStudents = 0;
    students.forEach(function (st) {
      if (st.suggestedTier === 1) counts.tier1 += 1;
      else if (st.suggestedTier === 2) { counts.tier2 += 1; tier2Members.push(st.studentCode); }
      else if (st.suggestedTier === 3) { counts.tier3 += 1; tier3Members.push(st.studentCode); }
      else counts.unscored += 1;

      if (st.movement === 'less_intensive') { movementSummary.improved += 1; movementSummary.multiWindow += 1; }
      else if (st.movement === 'same') { movementSummary.steady += 1; movementSummary.multiWindow += 1; }
      else if (st.movement === 'more_intensive') { movementSummary.intensified += 1; movementSummary.multiWindow += 1; }
      else movementSummary.singleWindow += 1;

      if (st.choicePathways && st.choicePathways.length) {
        studentsWithChoicePathways += 1;
        var seenP = Object.create(null);
        st.choicePathways.forEach(function (cp) {
          if (cp && cp.label && !seenP[cp.label]) {
            seenP[cp.label] = true;
            groupPathways[cp.label] = (groupPathways[cp.label] || 0) + 1;
          }
        });
      }
      var seenS = Object.create(null);
      (st.udlSupportsUsed || []).forEach(function (lbl) {
        if (!lbl || seenS[lbl]) return;
        seenS[lbl] = true;
        if (lbl === 'untimed check accommodation') untimedStudents += 1;
        groupSupports[lbl] = (groupSupports[lbl] || 0) + 1;
      });
    });

    var udlSummary = {
      studentsWithChoicePathways: studentsWithChoicePathways,
      choicePathways: Object.keys(groupPathways).map(function (k) { return { label: k, students: groupPathways[k] }; })
        .sort(function (a, b) { return (b.students - a.students) || a.label.localeCompare(b.label); }),
      supportsUsed: Object.keys(groupSupports).map(function (k) { return { label: k, students: groupSupports[k] }; })
        .sort(function (a, b) { return (b.students - a.students) || a.label.localeCompare(b.label); }),
      untimedStudents: untimedStudents,
    };

    var suggestedGroups = [];
    var primaryMeasure = datasets.length ? datasets[0].label : 'Packets results';
    var groupFollowup = analyzeFollowup({ scope: 'group', learners: learners }, { reader: reader, goals: opts.goals, canonKey: canonKey });
    var sharedFocus = groupFollowup.list.map(function (t) { return t.name; }).join(', ') || 'targeted skill review';
    var learnerByCode = Object.create(null);
    learners.forEach(function (l) {
      if (l && l.label && !learnerByCode[l.label]) learnerByCode[l.label] = l;
    });
    function focusForMembers(memberCodes) {
      var subset = (memberCodes || []).map(function (c) { return learnerByCode[c]; }).filter(Boolean);
      if (!subset.length) return sharedFocus;
      var sub = analyzeFollowup({ scope: 'group', learners: subset, totalLearners: subset.length }, { reader: reader, goals: opts.goals, canonKey: canonKey, includeAllCbm: true });
      return sub.list.map(function (t) { return t.name; }).join(', ') || sharedFocus;
    }

    if (tier3Members.length) {
      suggestedGroups.push({
        id: 'mg_packets_t3_' + today.replace(/-/g, ''),
        name: 'Tier 3 review group',
        focus: focusForMembers(tier3Members),
        measure: primaryMeasure,
        window: windowText,
        members: tier3Members,
        createdAt: today,
      });
    }
    if (tier2Members.length) {
      suggestedGroups.push({
        id: 'mg_packets_t2_' + today.replace(/-/g, ''),
        name: 'Tier 2 review group',
        focus: focusForMembers(tier2Members),
        measure: primaryMeasure,
        window: windowText,
        members: tier2Members,
        createdAt: today,
      });
    }

    return {
      kind: MTSS_EXPORT_KIND,
      schemaVersion: MTSS_EXPORT_VERSION,
      exportedAt: exportedAt,
      window: windowText,
      sample: !!opts.sample,
      privacyNote: 'Student codes only. Computed locally in this browser with zero network access.',
      teamReviewNotice: 'Suggested tiers are screening bands computed locally from loaded results files for MTSS team review, never placement decisions.',
      honestNote: HONEST,
      summary: counts,
      movementSummary: movementSummary,
      udlSummary: udlSummary,
      datasets: datasets,
      suggestedGroups: suggestedGroups,
      students: students,
    };
  }

  // ---------------------------------------------------------------------------
  // DOM builders (createElement and textContent only, zero markup strings)
  // ---------------------------------------------------------------------------
  function domEl(doc, tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function domAdd(parent) {
    for (var i = 1; i < arguments.length; i++) {
      if (arguments[i]) parent.appendChild(arguments[i]);
    }
    return parent;
  }

  function hubFilterLinkForSpec(spec) {
    if (!spec || typeof spec !== 'object') return null;
    var tgt = String(spec.target || '').toLowerCase();
    var href = String(spec.href || spec.studioHref || '').toLowerCase();
    var txt = (tgt + ' ' + String(spec.name || '') + ' ' + String(spec.pattern || '') + ' ' + href).toLowerCase();
    var isMath = /(?:^|[_-])math|manipul|fraction|place[_-]?value|area[_-]?model|balance|number[_-]?line|word[_-]?problem|ratio|coord|geom|data[_-]?teach|packets-check\.html|packets-time-teach/.test(txt);
    var isLit = !isMath && /(?:phonics|word[_-]?sounds|vocab|morph|comprehen|grammar|maze|read[_-]?along|sound[_-]?check|fluency|literacy|chain|spell|sentence|choice|writing|pathway|cat|symbol[_-]?runner|packets-make\.html)/.test(txt);
    if (!isMath && !isLit) return null;
    var q = '';
    if (isMath) {
      if (/fraction/.test(txt)) q = 'fractions';
      else if (/ratio|percent|proportion/.test(txt)) q = 'ratios';
      else if (/slope|coord|linear/.test(txt)) q = 'slope';
      else if (/geom|angle|volume|area/.test(txt)) q = 'geometry';
      else if (/data|stat|probab|median|iqr/.test(txt)) q = 'statistics';
      else if (/equation|balance|algebra|inequal/.test(txt)) q = 'equations';
      else if (/time|clock/.test(txt)) q = 'time';
      else if (/place|regroup|base/.test(txt)) q = 'place value';
      else if (/number[_ -]?line|integer|signed/.test(txt)) q = 'integers';
      else if (/word[_ -]?problem|schema/.test(txt)) q = 'word problems';
      else if (/fact|rehearse|fluency|add|sub|mul|div/.test(txt)) q = 'facts';
      return {
        hub: 'math',
        href: 'packets-math.html#role=teach' + (q ? '&q=' + encodeURIComponent(q) : ''),
        label: q ? ('More ' + q + ' tools in Math Hub') : 'Browse Math Hub options',
      };
    }
    if (/morph|prefix|suffix|root|multisyllab/.test(txt)) q = 'morphology';
    else if (/comprehen|passage|evidence/.test(txt)) q = 'comprehension';
    else if (/grammar|syntax|clause|sentence/.test(txt)) q = 'grammar';
    else if (/vocab/.test(txt)) q = 'vocabulary';
    else if (/maze/.test(txt)) q = 'maze';
    else if (/fluency|orf|read[_ -]?along|echo/.test(txt)) q = 'fluency';
    else if (/spell|dictat/.test(txt)) q = 'spelling';
    else if (/writ|choice/.test(txt)) q = 'writing';
    else if (/phon|sound|chain|blend|digraph|vowel|cvc/.test(txt)) q = 'phonics';
    return {
      hub: 'literacy',
      href: 'packets-literacy.html#role=teach' + (q ? '&q=' + encodeURIComponent(q) : ''),
      label: q ? ('More ' + q + ' tools in Literacy Hub') : 'Browse Literacy Hub options',
    };
  }

  function renderFollowupCard(doc, analysis, callbacks) {
    if (!doc || !analysis || !analysis.hasAny) return null;
    var cb = callbacks || {};
    var section = domEl(doc, 'section', 'followup-card no-print');
    section.id = analysis.scope === 'group' ? 'group-followup-card' : 'learner-followup-card';
    var titleId = section.id + '-title';
    var heading = domEl(doc, 'h4', 'followup-title',
      analysis.scope === 'group' ? 'Make a follow-up packet for this group' : 'Make a follow-up packet from missed items');
    heading.id = titleId;
    section.setAttribute('aria-labelledby', titleId);

    var introText = analysis.scope === 'group'
      ? 'Interleaved practice built from missed and retried items plus mastered review items (' + analysis.scopeLabel + ').'
      : 'Interleaved practice built from missed and retried items plus mastered review items for ' + analysis.scopeLabel + '.';
    var intro = domEl(doc, 'p', 'hint followup-intro', introText);

    var breakdown = domEl(doc, 'ul', 'followup-summary');
    var row = domEl(doc, 'div', 'followup-actions');
    var status = domEl(doc, 'p', 'hint followup-status', '');
    status.setAttribute('role', 'status');

    analysis.list.forEach(function (spec) {
      var liText = spec.summaryLine
        ? spec.summaryLine
        : (spec.name + ': ' + countWord(spec.missedCount, 'missed item')
          + (spec.reviewCount ? ' + ' + countWord(spec.reviewCount, 'mastered review item') : '')
          + (spec.pattern ? ' (focus: ' + spec.pattern + ')' : '')
          + ' \u2014 ' + spec.items.slice(0, 6).join(', ') + (spec.items.length > 6 ? ', ...' : '') + '.');
      breakdown.appendChild(domEl(doc, 'li', '', liText));

      if (spec.directNav === true && spec.href && /^packets[\w-]*\.html(?:#[A-Za-z0-9_=&.%-]+)?$/.test(String(spec.href))) {
        var directLink = domEl(doc, 'a', 'btn btn-small followup-launch', spec.buttonLabel);
        directLink.href = String(spec.href);
        directLink.target = '_blank';
        directLink.rel = 'noopener noreferrer';
        directLink.setAttribute('data-followup-target', spec.target);
        directLink.setAttribute('data-followup-href', String(spec.href));
        row.appendChild(directLink);
      } else {
        var btn = domEl(doc, 'button', 'btn btn-small followup-launch', spec.buttonLabel);
        btn.type = 'button';
        btn.setAttribute('data-followup-target', spec.target);
        if (spec.href) btn.setAttribute('data-followup-href', spec.href);
        btn.addEventListener('click', function () {
          status.textContent = 'Preparing ' + spec.name + ' follow-up draft...';
          var promise = typeof cb.onLaunch === 'function'
            ? Promise.resolve(cb.onLaunch(spec))
            : launchFollowupDraft(spec, null, { openNewTab: true });
          promise.then(function () {
            var detailStr = spec.launchDetail
              ? spec.launchDetail
              : (countWord(spec.missedCount, 'missed') + (spec.reviewCount ? ', ' + countWord(spec.reviewCount, 'review') : ''));
            var okMsg = 'Opened ' + spec.name + ' follow-up draft (' + detailStr + ') in a new tab.';
            status.textContent = okMsg;
            if (typeof cb.say === 'function') cb.say(okMsg);
          }, function (err) {
            var errMsg = String((err && err.message) || 'Could not hand the follow-up draft to the maker.');
            status.textContent = errMsg;
            if (typeof cb.say === 'function') cb.say(errMsg);
          });
        });
        row.appendChild(btn);
      }
      if (spec.studioHref && spec.studioLabel && /^packets[\w-]*\.html(?:#[A-Za-z0-9_=&.%-]+)?$/.test(String(spec.studioHref))) {
        var studioLink = domEl(doc, 'a', 'btn btn-small followup-studio-link', 'Open ' + spec.studioLabel);
        studioLink.href = String(spec.studioHref);
        studioLink.target = '_blank';
        studioLink.rel = 'noopener noreferrer';
        studioLink.setAttribute('data-followup-studio', spec.target);
        row.appendChild(studioLink);
      }
      var handoffBridge = root && root.AlloPacketHandoff;
      if (handoffBridge && handoffBridge.followup && typeof handoffBridge.followup.supports === 'function' && handoffBridge.followup.supports(spec)) {
        handoffBridge.followup.offer(doc, row, spec, function (msg) {
          status.textContent = msg;
          if (typeof cb.say === 'function') cb.say(msg);
        });
      }
    });

    var seenHubs = Object.create(null);
    analysis.list.forEach(function (spec) {
      var hubInfo = hubFilterLinkForSpec(spec);
      if (!hubInfo || seenHubs[hubInfo.hub]) return;
      seenHubs[hubInfo.hub] = true;
      var hubLink = domEl(doc, 'a', 'btn btn-small followup-hub-link', hubInfo.label);
      hubLink.href = hubInfo.href;
      hubLink.target = '_blank';
      hubLink.rel = 'noopener noreferrer';
      hubLink.setAttribute('data-followup-hub', hubInfo.hub);
      row.appendChild(hubLink);
    });

    var note = domEl(doc, 'p', 'hint followup-note', 'Opens the maker in a new tab with missed and mastered review items preloaded. This page stays open.');
    return domAdd(section, heading, intro, breakdown, row, note, status);
  }

  function formatTrendLine(tr) {
    if (tr.latestValue === null) return tr.name + ': no scored results yet.';
    var valStr = tr.percent ? (tr.latestValue + '%') : (tr.unitName ? (tr.latestValue + ' ' + unitFor(tr.latestValue, tr.unitName)) : String(tr.latestValue));
    var out = tr.name + ': latest ' + valStr + ' (' + showDate(tr.latestDate) + ')';
    if (tr.latestMazeNet) {
      out += ', Maze net ' + tr.latestMazeNet.net;
    }
    if (tr.delta !== null && tr.scoredCount >= 2) {
      var unitDelta = tr.percent ? ' percentage points' : (tr.unitName ? ' ' + unitFor(Math.abs(tr.delta), tr.unitName) : '');
      out += ', change ' + signed(tr.delta) + unitDelta + ' across ' + countWord(tr.scoredCount, 'result');
    }
    if (tr.growthPerWeek !== null) {
      var perUnit = tr.percent ? ' percentage points/week' : (tr.unitName ? ' ' + unitFor(Math.abs(tr.growthPerWeek), tr.unitName) + '/week' : '/week');
      out += ', trend ' + signed(tr.growthPerWeek) + perUnit;
    }
    if (tr.goal !== null) {
      var goalStr = tr.percent ? (tr.goal + '%') : String(tr.goal);
      out += ', teacher goal ' + goalStr + (tr.goalDate ? ' by ' + showDate(tr.goalDate) : '');
    }
    return out + '.';
  }

  function renderProgressSummaryCard(doc, summary, callbacks) {
    if (!doc || !summary || !summary.student) return null;
    var cb = callbacks || {};
    var section = domEl(doc, 'section', 'progress-sheet');
    section.id = 'student-progress-summary';
    var titleId = 'progress-sheet-title';
    section.setAttribute('aria-labelledby', titleId);

    var header = domEl(doc, 'div', 'progress-sheet-head');
    var headingWrap = domEl(doc, 'div', '');
    var title = domEl(doc, 'h4', 'progress-sheet-title', '1-page progress and UDL supports summary');
    title.id = titleId;
    var sub = domEl(doc, 'p', 'hint no-print', 'Formatted for IEP meetings and parent-teacher conferences. Built in this browser and never uploaded.');
    domAdd(headingWrap, title, sub);

    var printBtn = domEl(doc, 'button', 'btn btn-small no-print', 'Print 1-page progress summary');
    printBtn.type = 'button';
    printBtn.id = 'print-progress-summary';
    printBtn.setAttribute('aria-label', 'Print 1-page progress summary for ' + summary.student.label);
    printBtn.addEventListener('click', function () {
      if (typeof cb.onPrint === 'function') {
        cb.onPrint(summary);
      } else {
        var foldNode = doc.getElementById('progress-sheet-fold');
        if (foldNode) foldNode.open = true;
      }
    });
    domAdd(header, headingWrap, printBtn);

    var fold = domEl(doc, 'details', 'progress-sheet-fold');
    fold.id = 'progress-sheet-fold';
    var foldSummary = domEl(doc, 'summary', 'no-print', 'Preview 1-page summary');

    var sheet = domEl(doc, 'div', 'progress-sheet-body');
    var metaLine = domEl(doc, 'div', 'progress-meta');
    domAdd(metaLine,
      domEl(doc, 'p', 'progress-student', summary.student.label),
      domEl(doc, 'p', 'progress-dates',
        countWord(summary.student.sessionCount, 'result')
        + (summary.student.dateRangeText ? ' \u00B7 ' + summary.student.dateRangeText : '')
        + ' \u00B7 Prepared ' + summary.student.preparedDateText
        + (summary.student.sample ? ' \u00B7 Sample results' : '')));
    if (summary.student.alternateLabels.length) {
      metaLine.appendChild(domEl(doc, 'p', 'progress-sub-note', 'Also written in files as: ' + summary.student.alternateLabels.join(', ') + '.'));
    }

    var grid = domEl(doc, 'div', 'progress-grid');

    // Panel 1: Growth and accuracy trends
    var trendPanel = domEl(doc, 'div', 'progress-block');
    trendPanel.appendChild(domEl(doc, 'p', 'progress-block-title', 'Progress and accuracy trends'));
    if (summary.trends.length) {
      var trendList = domEl(doc, 'ul', 'progress-list');
      summary.trends.forEach(function (tr) {
        trendList.appendChild(domEl(doc, 'li', '', formatTrendLine(tr)));
      });
      trendPanel.appendChild(trendList);
    } else {
      trendPanel.appendChild(domEl(doc, 'p', 'progress-empty', 'No scored progress measures in these files yet.'));
    }
    grid.appendChild(trendPanel);

    // Panel 2: UDL supports used + accuracy with vs without supports
    var supPanel = domEl(doc, 'div', 'progress-block');
    supPanel.appendChild(domEl(doc, 'p', 'progress-block-title', 'UDL supports used across sessions'));
    var sup = summary.udlSupports;
    if (sup.hasAnySupports) {
      var supList = domEl(doc, 'ul', 'progress-list');
      if (sup.choicePathways && sup.choicePathways.length) {
        supList.appendChild(domEl(doc, 'li', '', 'UDL Choice Board pathways: ' + sup.choicePathways.map(function (p) {
          return p.label + ' (' + countWord(p.sessions, 'session') + ')';
        }).join(', ') + (sup.pathwaySwitchSessions > 0 ? '; switched pathway in ' + countWord(sup.pathwaySwitchSessions, 'session') : '') + '.'));
      }
      if (sup.readingTools.length) {
        supList.appendChild(domEl(doc, 'li', '', 'Reading tools: ' + sup.readingTools.map(function (t) {
          return t.label + ' (' + countWord(t.sessions, 'session') + ')';
        }).join(', ') + '.'));
      }
      if (sup.itemSupports.length) {
        supList.appendChild(domEl(doc, 'li', '', 'Activity supports: ' + sup.itemSupports.map(function (it) {
          return it.label + ' (' + countWord(it.items, 'item') + ')';
        }).join(', ') + '.'));
      }
      if (sup.untimedChecks > 0) {
        supList.appendChild(domEl(doc, 'li', '', 'Untimed check accommodation on ' + countWord(sup.untimedChecks, 'check') + ' (kept separate from timed rates).'));
      }
      if (sup.directionsHeardSessions > 0) {
        supList.appendChild(domEl(doc, 'li', '', 'Audio directions replayed before starting on ' + countWord(sup.directionsHeardSessions, 'session') + '.'));
      }
      supPanel.appendChild(supList);
    } else {
      supPanel.appendChild(domEl(doc, 'p', 'progress-empty', 'No optional reading tools or item supports recorded in these files.'));
    }

    var cmp = sup.accuracyComparison;
    if (cmp.comparable) {
      var cmpText = 'Graded items with supports: ' + cmp.withSupports.accuracyPct + '% right (' + cmp.withSupports.firstTryPct + '% first try, n=' + cmp.withSupports.items + '). '
        + 'Without supports: ' + cmp.withoutSupports.accuracyPct + '% right (' + cmp.withoutSupports.firstTryPct + '% first try, n=' + cmp.withoutSupports.items + ').';
      supPanel.appendChild(domEl(doc, 'p', 'progress-compare', cmpText));
    } else if (cmp.withSupports.items > 0) {
      supPanel.appendChild(domEl(doc, 'p', 'progress-compare',
        'Supports were active on all ' + countWord(cmp.withSupports.items, 'graded item') + ' (' + cmp.withSupports.accuracyPct + '% right, ' + cmp.withSupports.firstTryPct + '% first try).'));
    } else if (cmp.withoutSupports.items > 0) {
      supPanel.appendChild(domEl(doc, 'p', 'progress-compare',
        'All ' + countWord(cmp.withoutSupports.items, 'graded item') + ' completed without recorded supports (' + cmp.withoutSupports.accuracyPct + '% right, ' + cmp.withoutSupports.firstTryPct + '% first try).'));
    }
    grid.appendChild(supPanel);

    // Panel 3: Read-Along summary (only when present)
    if (summary.readAlong) {
      var ra = summary.readAlong;
      var raPanel = domEl(doc, 'div', 'progress-block');
      raPanel.appendChild(domEl(doc, 'p', 'progress-block-title', 'Read-Along summary'));
      var raLine = countWord(ra.sessions, 'read-along session') + ': read ' + ra.read + ' of ' + countWord(ra.pages, 'page')
        + (ra.played ? ', ' + countWord(ra.played, 'page') + ' played aloud by the file' : '')
        + ', ' + ra.timeText + ' on pages.';
      raPanel.appendChild(domEl(doc, 'p', 'progress-text', raLine));
      if (ra.answers > 0) {
        var ansDetail = countWord(ra.answers, 'understanding answer') + ' recorded'
          + (ra.rightAnswers || ra.notRightAnswers ? ' (' + ra.rightAnswers + ' right, ' + ra.notRightAnswers + ' not right' + (ra.openAnswers ? ', ' + ra.openAnswers + ' open-ended' : '') + ')' : '') + '.';
        raPanel.appendChild(domEl(doc, 'p', 'progress-text', ansDetail));
      }
      grid.appendChild(raPanel);
    }

    // Panel 4: Top next-focus skills
    var focusPanel = domEl(doc, 'div', 'progress-block');
    focusPanel.appendChild(domEl(doc, 'p', 'progress-block-title', 'Top next-focus skills'));
    if (summary.nextFocus.length) {
      var focusList = domEl(doc, 'ul', 'progress-list');
      summary.nextFocus.forEach(function (item) {
        var li = domEl(doc, 'li', '');
        domAdd(li, domEl(doc, 'strong', '', item.area + ': '), doc.createTextNode(item.detail));
        focusList.appendChild(li);
      });
      focusPanel.appendChild(focusList);
    } else {
      focusPanel.appendChild(domEl(doc, 'p', 'progress-empty', 'No missed items recorded across these files. Continue current level or introduce next skill set.'));
    }
    grid.appendChild(focusPanel);

    var famNote = cb && cb.familyNote && typeof cb.familyNote === 'object' ? cb.familyNote : null;
    var famPanel = null;
    if (famNote && famNote.heading) {
      famPanel = domEl(doc, 'div', 'progress-block progress-family-note');
      famPanel.setAttribute('data-progress-family-note', '1');
      if (famNote.lang) famPanel.setAttribute('lang', String(famNote.lang));
      if (famNote.dir === 'rtl' || famNote.dir === 'ltr') famPanel.setAttribute('dir', famNote.dir);
      famPanel.appendChild(domEl(doc, 'p', 'progress-block-title', String(famNote.heading)));
      var introTxt = String(famNote.aboutLabel || '') + String(famNote.aboutText || '')
        + (famNote.celebrateText ? ' ' + String(famNote.celebrateText) : '');
      if (introTxt.trim()) famPanel.appendChild(domEl(doc, 'p', 'progress-text', introTxt.trim()));
      var supListArr = Array.isArray(famNote.supportLabels) ? famNote.supportLabels.filter(Boolean) : [];
      var hasSupCallout = !!(famNote.supportsLabel && (famNote.hasWorkedExample || supListArr.length));
      if (hasSupCallout) {
        var supP = domEl(doc, 'p', 'progress-text progress-family-supports');
        supP.setAttribute('data-progress-family-supports', '1');
        supP.appendChild(domEl(doc, 'strong', '', String(famNote.supportsLabel)));
        if (famNote.hasWorkedExample && famNote.workedExampleNote) {
          supP.appendChild(doc.createTextNode(String(famNote.workedExampleNote)));
        }
        if (supListArr.length) {
          if (famNote.hasWorkedExample && famNote.workedExampleNote) supP.appendChild(doc.createTextNode(' \u00B7 '));
          var toolsSpan = domEl(doc, 'span', '', supListArr.join(', '));
          if (famNote.dir === 'rtl') toolsSpan.setAttribute('dir', 'ltr');
          supP.appendChild(toolsSpan);
        }
        famPanel.appendChild(supP);
      }
    }

    var foot = domEl(doc, 'p', 'progress-foot', summary.honestNote + ' Prepared locally on this device.');
    domAdd(sheet, metaLine, grid, famPanel, foot);
    domAdd(fold, foldSummary, sheet);
    return domAdd(section, header, fold);
  }

  function formatMtssHuddleText(payload) {
    if (!payload || !payload.summary) return '';
    var s = payload.summary;
    var lines = [];
    lines.push('MTSS small-group screening summary (' + countWord(s.totalStudents, 'student') + ')');
    if (payload.window) lines.push('Window: ' + payload.window);
    if (payload.sample) lines.push('Note: Sample results with made-up code names and scores.');
    var countsLine = 'Tier 3 (intensive review): ' + s.tier3
      + ' | Tier 2 (targeted review): ' + s.tier2
      + ' | Tier 1 (on-track): ' + s.tier1;
    if (s.unscored > 0) countsLine += ' | Unscored support/practice only: ' + s.unscored;
    lines.push(countsLine);
    if (payload.movementSummary && payload.movementSummary.multiWindow > 0) {
      var mv = payload.movementSummary;
      lines.push('Window-over-window movement: ' + mv.improved + ' improved | ' + mv.steady + ' steady | ' + mv.intensified + ' intensified');
    }

    var groups = [
      { key: 3, title: 'Tier 3 — intensive review' },
      { key: 2, title: 'Tier 2 — targeted review' },
      { key: 1, title: 'Tier 1 — on-track' },
      { key: null, title: 'Unscored support or practice only (no tier band)' },
    ];
    var students = Array.isArray(payload.students) ? payload.students : [];
    groups.forEach(function (g) {
      var list = students.filter(function (st) { return st.suggestedTier === g.key; });
      if (!list.length) return;
      lines.push('');
      lines.push(g.title + ' (' + countWord(list.length, 'student') + '):');
      list.forEach(function (st) {
        var bits = [];
        bits.push(countWord(st.sessionCount, 'session'));
        if (st.trendDirection === 'improving' || st.trendDirection === 'declining') {
          bits.push('trend ' + st.trendDirection);
        }
        if (st.movement && st.movement !== 'single_window' && st.firstWindowTier != null && st.latestWindowTier != null) {
          bits.push('Tier ' + st.firstWindowTier + '->' + st.latestWindowTier + ' ' + (MOVEMENT_LABELS[st.movement] || st.movement));
        }
        var detail = [];
        if (Array.isArray(st.reasons) && st.reasons.length) detail.push(st.reasons[0]);
        if (Array.isArray(st.nextFocus) && st.nextFocus.length) detail.push('next focus: ' + st.nextFocus.slice(0, 2).join(', '));
        if (Array.isArray(st.udlSupportsUsed) && st.udlSupportsUsed.length) detail.push('supports: ' + st.udlSupportsUsed.slice(0, 3).join(', '));
        lines.push('- ' + st.studentCode + ' (' + bits.join(', ') + ')' + (detail.length ? ' — ' + detail.join('; ') : '') + '.');
      });
    });

    if (Array.isArray(payload.suggestedGroups) && payload.suggestedGroups.length) {
      lines.push('');
      lines.push('Suggested small-group review sets:');
      payload.suggestedGroups.forEach(function (grp) {
        lines.push('- ' + grp.name + ' (' + grp.members.join(', ') + '): focus on ' + grp.focus + ' (' + grp.measure + ').');
      });
    }

    var udl = payload.udlSummary;
    if (udl && ((udl.choicePathways && udl.choicePathways.length) || (udl.supportsUsed && udl.supportsUsed.length))) {
      lines.push('');
      lines.push('Group UDL pathways and supports:');
      if (udl.choicePathways && udl.choicePathways.length) {
        lines.push('- Choice pathways: ' + udl.choicePathways.map(function (cp) { return cp.label + ' (' + cp.students + ')'; }).join(', ') + '.');
      }
      if (udl.supportsUsed && udl.supportsUsed.length) {
        lines.push('- Supports recorded: ' + udl.supportsUsed.slice(0, 8).map(function (sp) { return sp.label + ' (' + sp.students + ')'; }).join(', ') + '.');
      }
    }

    lines.push('');
    lines.push(payload.teamReviewNotice || 'Suggested tiers are screening bands computed locally from loaded results files for MTSS team review, never placement decisions.');
    if (payload.honestNote) lines.push(payload.honestNote);
    return lines.join('\n');
  }

  function renderMtssHuddleCard(doc, payload, callbacks) {
    if (!doc || !payload || !payload.summary || !payload.summary.totalStudents) return null;
    var cb = callbacks || {};
    var s = payload.summary;
    var section = domEl(doc, 'section', 'mtss-huddle-card');
    section.id = 'group-mtss-card';
    section.setAttribute('aria-labelledby', 'group-mtss-heading');

    var subInfo = payload && payload.filteredSubgroup && typeof payload.filteredSubgroup.included === 'number' && typeof payload.filteredSubgroup.totalClass === 'number'
      ? (' (filtered: ' + payload.filteredSubgroup.included + ' of ' + payload.filteredSubgroup.totalClass + ' students)')
      : '';
    var heading = domEl(doc, 'h4', 'mtss-huddle-title', 'MTSS small-group screening huddle' + subInfo);
    heading.id = 'group-mtss-heading';

    var fold = domEl(doc, 'details', 'mtss-huddle-fold');
    fold.id = 'group-mtss-fold';
    var summaryParts = [
      'MTSS Tier 3: ' + s.tier3,
      'MTSS Tier 2: ' + s.tier2,
      'MTSS Tier 1: ' + s.tier1,
    ];
    if (s.unscored > 0) summaryParts.push('Unscored: ' + s.unscored);
    var foldSummary = domEl(doc, 'summary', '', 'Show small-group screening bands (' + summaryParts.join(' \u00b7 ') + ')');

    var body = domEl(doc, 'div', 'mtss-huddle-body');
    body.appendChild(domEl(doc, 'p', 'hint mtss-huddle-notice',
      payload.teamReviewNotice || 'Suggested tiers are screening bands computed locally from loaded results files for MTSS team review, never placement decisions.'));
    if (payload.movementSummary && payload.movementSummary.multiWindow > 0) {
      var mSum = payload.movementSummary;
      body.appendChild(domEl(doc, 'p', 'hint mtss-movement-summary',
        'Window-over-window movement (' + countWord(mSum.multiWindow, 'student') + ' across dates): '
        + mSum.improved + ' improved \u00b7 ' + mSum.steady + ' steady \u00b7 ' + mSum.intensified + ' intensified.'));
    }

    var grid = domEl(doc, 'div', 'mtss-tier-grid');
    var bandDefs = [
      { key: 3, cls: 'mtss-band-t3', title: 'MTSS Tier 3 — intensive review' },
      { key: 2, cls: 'mtss-band-t2', title: 'MTSS Tier 2 — targeted review' },
      { key: 1, cls: 'mtss-band-t1', title: 'MTSS Tier 1 — on-track' },
      { key: null, cls: 'mtss-band-unscored', title: 'Unscored support or practice only' },
    ];
    var students = Array.isArray(payload.students) ? payload.students : [];
    bandDefs.forEach(function (band) {
      var list = students.filter(function (st) { return st.suggestedTier === band.key; });
      if (!list.length) return;
      var bandCode = band.key === null ? 'unscored' : ('tier' + band.key);
      var block = domEl(doc, 'div', 'mtss-tier-block ' + band.cls);
      block.setAttribute('data-mtss-band', bandCode);
      var bandHead = domEl(doc, 'div', 'mtss-tier-head');
      bandHead.appendChild(domEl(doc, 'p', 'mtss-tier-title', band.title + ' (' + list.length + ')'));
      if (typeof cb.onFilterTier === 'function') {
        var active = cb.activeTier === bandCode;
        var filterBtn = domEl(doc, 'button', 'btn btn-text btn-small mtss-tier-filter-btn no-print',
          active ? 'Showing in table' : 'Filter group table');
        filterBtn.type = 'button';
        filterBtn.setAttribute('data-mtss-filter', bandCode);
        filterBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
        filterBtn.setAttribute('aria-label', (active ? 'Clear group table filter for ' : 'Filter group table to ') + band.title);
        filterBtn.addEventListener('click', function () {
          cb.onFilterTier(active ? '' : bandCode, band.title);
        });
        bandHead.appendChild(filterBtn);
      }
      block.appendChild(bandHead);
      var ul = domEl(doc, 'ul', 'mtss-student-list');
      list.forEach(function (st) {
        var li = domEl(doc, 'li', 'mtss-student-row');
        var btn = domEl(doc, 'button', 'btn btn-text mtss-student-chip', st.studentCode);
        btn.type = 'button';
        btn.setAttribute('data-mtss-student', st.studentCode);
        btn.setAttribute('aria-label', st.studentCode + ': open student view');
        btn.addEventListener('click', function () {
          if (typeof cb.onSelectStudent === 'function') cb.onSelectStudent(st.studentCode);
        });
        li.appendChild(btn);
        var detailBits = [];
        if (st.movement && st.movement !== 'single_window' && st.firstWindowTier != null && st.latestWindowTier != null) {
          var moveWord = st.movement === 'less_intensive' ? 'improved' : st.movement === 'more_intensive' ? 'intensified' : 'steady';
          detailBits.push('Tier ' + st.firstWindowTier + '\u2192' + st.latestWindowTier + ' (' + moveWord + ')');
        }
        if (st.trendDirection === 'improving' || st.trendDirection === 'declining') detailBits.push(st.trendDirection);
        if (Array.isArray(st.nextFocus) && st.nextFocus.length) detailBits.push('focus: ' + st.nextFocus.slice(0, 2).join(', '));
        else if (Array.isArray(st.reasons) && st.reasons.length) detailBits.push(st.reasons[0]);
        if (detailBits.length) {
          li.appendChild(domEl(doc, 'span', 'mtss-student-detail', ' — ' + detailBits.join(' \u00b7 ')));
        }
        ul.appendChild(li);
      });
      block.appendChild(ul);
      grid.appendChild(block);
    });
    body.appendChild(grid);

    if (Array.isArray(payload.suggestedGroups) && payload.suggestedGroups.length) {
      var sgWrap = domEl(doc, 'div', 'mtss-suggested');
      sgWrap.appendChild(domEl(doc, 'p', 'mtss-tier-title', 'Suggested small-group review sets'));
      var sgList = domEl(doc, 'ul', 'mtss-suggested-list');
      var tierMap = cb.tierFollowups && typeof cb.tierFollowups === 'object' ? cb.tierFollowups : null;
      var followupStatus = domEl(doc, 'p', 'hint mtss-followup-status no-print', '');
      followupStatus.id = 'mtss-followup-status';
      followupStatus.setAttribute('role', 'status');
      followupStatus.hidden = true;

      payload.suggestedGroups.forEach(function (grp) {
        var li = domEl(doc, 'li', 'mtss-suggested-item');
        li.appendChild(domEl(doc, 'span', '', grp.name + ' (' + grp.members.join(', ') + '): ' + grp.focus + ' — ' + grp.measure + '.'));
        var specs = tierMap && Array.isArray(tierMap[grp.id]) ? tierMap[grp.id] : [];
        var hasMembers = Array.isArray(grp.members) && grp.members.length > 0;
        if ((specs.length && typeof cb.onLaunchFollowup === 'function') || hasMembers) {
          var row = domEl(doc, 'div', 'mtss-group-actions no-print');
          if (specs.length && typeof cb.onLaunchFollowup === 'function') {
            specs.forEach(function (spec) {
              var fBtn = domEl(doc, 'button', 'btn btn-small mtss-followup-btn', spec.buttonLabel);
              fBtn.type = 'button';
              fBtn.setAttribute('data-mtss-followup-group', grp.id);
              fBtn.setAttribute('data-followup-target', spec.target);
              fBtn.addEventListener('click', function () {
                followupStatus.hidden = false;
                followupStatus.textContent = 'Preparing ' + spec.name + ' follow-up draft for ' + grp.name + '...';
                Promise.resolve(cb.onLaunchFollowup(spec)).then(function () {
                  var detailStr = spec.launchDetail
                    ? spec.launchDetail
                    : (countWord(spec.missedCount, 'missed') + (spec.reviewCount ? ', ' + countWord(spec.reviewCount, 'review') : ''));
                  var okMsg = 'Opened ' + spec.name + ' follow-up draft for ' + grp.name
                    + ' (' + detailStr + ') in a new tab.';
                  followupStatus.textContent = okMsg;
                  if (typeof cb.say === 'function') cb.say(okMsg);
                }, function (err) {
                  var errMsg = String((err && err.message) || 'Could not hand the follow-up draft to the maker.');
                  followupStatus.textContent = errMsg;
                  if (typeof cb.say === 'function') cb.say(errMsg);
                });
              });
              row.appendChild(fBtn);
            });
          }
          if (hasMembers) {
            var copyCodesBtn = domEl(doc, 'button', 'btn btn-small', 'Copy code names');
            copyCodesBtn.type = 'button';
            copyCodesBtn.setAttribute('data-mtss-copy-codes', grp.id);
            copyCodesBtn.setAttribute('aria-label', 'Copy code names for ' + grp.name);
            copyCodesBtn.addEventListener('click', function () {
              var codeText = grp.members.join('\n');
              var fallback = function () {
                followupStatus.hidden = false;
                followupStatus.textContent = grp.name + ' code names: ' + grp.members.join(', ');
                if (typeof cb.say === 'function') cb.say(followupStatus.textContent);
              };
              var win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
              var onCodesCopied = function () {
                var msg = 'Copied ' + countWord(grp.members.length, 'code name') + ' for ' + grp.name + ' (ready to paste into any maker).';
                followupStatus.hidden = false;
                followupStatus.textContent = msg;
                if (typeof cb.say === 'function') cb.say(msg);
              };
              var execFallback = function () {
                var prevFocus = doc && doc.activeElement;
                var ta = null;
                var ok = false;
                try {
                  if (doc && doc.body && typeof doc.execCommand === 'function') {
                    ta = doc.createElement('textarea'); ta.value = codeText; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
                    doc.body.appendChild(ta); ta.focus(); ta.select();
                    ok = doc.execCommand('copy');
                  }
                } catch (_) {
                } finally {
                  if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
                  try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
                }
                if (ok) { onCodesCopied(); return; }
                fallback();
              };
              try {
                if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
                  win.navigator.clipboard.writeText(codeText).then(onCodesCopied, execFallback);
                } else {
                  execFallback();
                }
              } catch (_) { execFallback(); }
            });
            row.appendChild(copyCodesBtn);

            var saveCodesBtn = domEl(doc, 'button', 'btn btn-small', 'Save code list (.txt)');
            saveCodesBtn.type = 'button';
            saveCodesBtn.setAttribute('data-mtss-save-codes', grp.id);
            saveCodesBtn.setAttribute('aria-label', 'Save code list (.txt) for ' + grp.name);
            saveCodesBtn.addEventListener('click', function () {
              var dateStamp = String((grp.createdAt || todayIso())).replace(/[^0-9-]/g, '') || todayIso();
              var fileName = slugOf(grp.name).replace(/_/g, '-') + '-codes__' + dateStamp + '.txt';
              var bodyText = grp.members.join('\r\n') + '\r\n';
              var saved = false;
              if (typeof cb.onSaveCodeList === 'function') {
                saved = !!cb.onSaveCodeList(fileName, bodyText);
              } else {
                var win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
                try {
                  if (win && typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
                    var url = win.URL.createObjectURL(new win.Blob([bodyText], { type: 'text/plain;charset=utf-8' }));
                    var a = doc.createElement('a');
                    a.href = url;
                    a.download = fileName;
                    var okDl = false;
                    try {
                      doc.body.appendChild(a);
                      a.click();
                      okDl = true;
                    } finally {
                      if (a.parentNode) a.parentNode.removeChild(a);
                      win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okDl ? 60000 : 0);
                    }
                    saved = okDl;
                  }
                } catch (_) { saved = false; }
              }
              if (saved) {
                var msg = 'Saved ' + fileName + ' (' + countWord(grp.members.length, 'code name') + '). Load it in any maker under Make one for each student.';
                followupStatus.hidden = false;
                followupStatus.textContent = msg;
                if (typeof cb.say === 'function') cb.say(msg);
              }
            });
            row.appendChild(saveCodesBtn);
          }
          li.appendChild(row);
        }
        sgList.appendChild(li);
      });
      sgWrap.appendChild(sgList);
      sgWrap.appendChild(followupStatus);
      body.appendChild(sgWrap);
    }

    var actions = domEl(doc, 'div', 'mtss-huddle-actions no-print');
    if (typeof cb.onPrintHuddle === 'function') {
      var printBtn = domEl(doc, 'button', 'btn btn-small', 'Print 1-page MTSS huddle');
      printBtn.type = 'button';
      printBtn.id = 'print-mtss-huddle';
      printBtn.addEventListener('click', function () { cb.onPrintHuddle(payload); });
      actions.appendChild(printBtn);
    }
    var copyBtn = domEl(doc, 'button', 'btn btn-small', 'Copy MTSS huddle notes');
    copyBtn.type = 'button';
    copyBtn.id = 'copy-mtss-huddle';
    var copySaid = domEl(doc, 'p', 'hint mtss-copy-said no-print', '');
    copySaid.id = 'copy-mtss-huddle-said';
    copySaid.setAttribute('role', 'status');
    copySaid.hidden = true;
    var copyBox = domEl(doc, 'div', 'mtss-copy-box no-print');
    copyBox.id = 'copy-mtss-huddle-box';
    copyBox.hidden = true;

    copyBtn.addEventListener('click', function () {
      var text = formatMtssHuddleText(payload);
      var manual = function () {
        copyBox.textContent = '';
        var area = domEl(doc, 'textarea', 'copy-summary-box');
        area.readOnly = true;
        area.rows = 10;
        area.setAttribute('aria-label', 'Plain-text MTSS small-group huddle notes');
        area.value = text;
        copyBox.appendChild(area);
        copyBox.hidden = false;
        copySaid.textContent = 'This browser did not let the page copy. Select all of the text below and copy it.';
        copySaid.hidden = false;
        area.focus();
        area.select();
        if (typeof cb.say === 'function') cb.say(copySaid.textContent);
      };
      var win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
      var onHuddleCopied = function () {
        copyBox.hidden = true;
        copySaid.textContent = 'Copied MTSS huddle notes for ' + countWord(s.totalStudents, 'student') + '.';
        copySaid.hidden = false;
        if (typeof cb.say === 'function') cb.say(copySaid.textContent);
      };
      var execFallback = function () {
        var prevFocus = doc && doc.activeElement;
        var ta = null;
        var ok = false;
        try {
          if (doc && doc.body && typeof doc.execCommand === 'function') {
            ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
            doc.body.appendChild(ta); ta.focus(); ta.select();
            ok = doc.execCommand('copy');
          }
        } catch (_) {
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
          try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
        }
        if (ok) { onHuddleCopied(); return; }
        manual();
      };
      try {
        if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(text).then(onHuddleCopied, execFallback);
        } else {
          execFallback();
        }
      } catch (_) { execFallback(); }
    });
    actions.appendChild(copyBtn);

    if (typeof cb.onExportCsv === 'function') {
      var csvBtn = domEl(doc, 'button', 'btn btn-small', 'Save MTSS table (CSV)');
      csvBtn.type = 'button';
      csvBtn.id = 'mtss-huddle-csv';
      csvBtn.addEventListener('click', function () { cb.onExportCsv(payload); });
      actions.appendChild(csvBtn);
    }

    if (typeof cb.onExportJson === 'function') {
      var expBtn = domEl(doc, 'button', 'btn btn-small', 'Export MTSS triage JSON');
      expBtn.type = 'button';
      expBtn.id = 'mtss-huddle-export';
      expBtn.addEventListener('click', function () { cb.onExportJson(); });
      actions.appendChild(expBtn);
    }

    domAdd(body, actions, copySaid, copyBox);
    domAdd(fold, foldSummary, body);
    return domAdd(section, heading, fold);
  }

  function buildMtssCsv(payload) {
    if (!payload || !Array.isArray(payload.students)) return '';
    var header = [
      'student_code',
      'suggested_tier',
      'tier_label',
      'sessions',
      'date_range',
      'trend_direction',
      'primary_reason',
      'next_focus',
      'choice_pathways',
      'udl_supports',
      'window_movement',
      'first_window_tier',
      'latest_window_tier',
    ];
    var rows = [header];
    payload.students.forEach(function (st) {
      var tierVal = st.suggestedTier === null || st.suggestedTier === undefined ? 'unscored' : ('Tier ' + st.suggestedTier);
      var primaryReason = Array.isArray(st.reasons) && st.reasons.length ? st.reasons[0] : '';
      var focusStr = Array.isArray(st.nextFocus) ? st.nextFocus.join('; ') : '';
      var pathwaysStr = Array.isArray(st.choicePathways)
        ? st.choicePathways.map(function (cp) { return cp.label + ' (' + cp.sessions + ')'; }).join('; ')
        : '';
      var supportsStr = Array.isArray(st.udlSupportsUsed) ? st.udlSupportsUsed.join('; ') : '';
      var firstTierVal = st.firstWindowTier === null || st.firstWindowTier === undefined ? '' : ('Tier ' + st.firstWindowTier);
      var latestTierVal = st.latestWindowTier === null || st.latestWindowTier === undefined ? '' : ('Tier ' + st.latestWindowTier);
      rows.push([
        st.studentCode || '',
        tierVal,
        st.tierLabel || '',
        String(st.sessionCount || 0),
        st.dateRange || '',
        st.trendDirection || '',
        primaryReason,
        focusStr,
        pathwaysStr,
        supportsStr,
        st.movement || 'single_window',
        firstTierVal,
        latestTierVal,
      ]);
    });
    return String.fromCharCode(0xFEFF)
      + rows.map(function (cells) { return cells.map(csvGuard).join(','); }).join('\r\n')
      + '\r\n';
  }

  function buildTierFollowupSpecs(payload, learners, options) {
    var out = Object.create(null);
    if (!payload || !Array.isArray(payload.suggestedGroups) || !Array.isArray(learners) || !learners.length) return out;
    var byCode = Object.create(null);
    learners.forEach(function (l) {
      if (l && l.label && !byCode[l.label]) byCode[l.label] = l;
    });
    var analysisOpts = Object.assign({}, options || {}, { includeAllCbm: true });
    payload.suggestedGroups.forEach(function (grp) {
      if (!grp || !grp.id || !Array.isArray(grp.members) || !grp.members.length) return;
      var subset = grp.members.map(function (code) { return byCode[code]; }).filter(Boolean);
      if (!subset.length) return;
      var analysis = analyzeFollowup({ scope: 'group', learners: subset, totalLearners: subset.length }, analysisOpts);
      if (!analysis || !analysis.list || !analysis.list.length) return;
      out[grp.id] = analysis.list.map(function (spec) {
        var draftCopy = Object.assign({}, spec.draft);
        var baseTitle = String(draftCopy.title || (spec.name + ' follow-up')).trim();
        draftCopy.title = (grp.name + ': ' + baseTitle).slice(0, 120);
        if (Array.isArray(draftCopy.studentCodes)) {
          draftCopy.studentCodes = grp.members.slice();
        }
        var btnLabel = spec.target === 'cbm_maze' && spec.recommendedForm
          ? ('Make CBM-Maze ' + (draftCopy.mode === 'probe' ? 'Check' : 'Practice') + ' (Form ' + spec.recommendedForm + ') for ' + grp.name)
          : ('Make ' + spec.name + ' packet for ' + grp.name);
        return Object.assign({}, spec, {
          groupId: grp.id,
          groupName: grp.name,
          groupMembers: grp.members.slice(),
          buttonLabel: btnLabel,
          draft: draftCopy,
        });
      });
    });
    return out;
  }

  // 2026-11-30: Deterministic L1-to-English contrastive phonology interpretive lens (optional, teacher-only,
  // in-memory only, zero storage/export, non-diagnostic). Mirrors packets_l1_phonology.js when loaded standalone.
  var L1_GUARDRAIL = 'Cross-linguistic transfer is an expected part of learning a new language, not a sign of a reading disability. Dialect and prior schooling vary widely across speakers. Use this as an instructional lens alongside other classroom evidence, never as a diagnosis.';
  var L1_RTL_CODES = Object.assign(Object.create(null), { ar: true, fa: true, ps: true, ur: true });
  function l1DirOf(code) {
    var k = String(code || '').trim().toLowerCase();
    return L1_RTL_CODES[k] ? 'rtl' : 'ltr';
  }
  var L1_BUILTIN_LANGUAGES = [
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Espa\u00f1ol',
      dir: 'ltr',
      summary: 'Spanish has a five-vowel system without English lax vowels (/a/ as in "cat", /i/ vs. /ee/, /u/ as in "cup", lax /oo/ as in "book"), several English consonants (/v/, /z/, /sh/, /th/, /dh/) do not contrast in Spanish, and Spanish syllables restrict initial s-clusters and final consonant clusters.',
      sources: ['ASHA Phonemic Inventories: Spanish', 'Helman (2004), The Reading Teacher, 57(5)', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'es-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i'], ['i', 'e']], note: 'Spanish has /i/ (like English "ee") without a separate lax short /i/ (as in "ship"), so these vowels frequently overlap.' },
        { id: 'es-short-a', label: 'Short /a/ (as in cat)', examplePair: 'cat / cot', makerPosition: 'middle', sounds: ['a'], targetTokens: ['a'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*a(?![rwuiy]|ll?\b)[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['a', 'o'], ['a', 'e']], note: 'Spanish has low central /a/ (closer to English "o" in "cot") without English front /a/ (as in "cat" or "fast"), so pairs like "cat/cot" or "bat/bet" often overlap.' },
        { id: 'es-short-u', label: 'Short /u/ (as in cup)', examplePair: 'cup / cop', makerPosition: 'middle', sounds: ['u'], targetTokens: ['u'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*u(?![rie])[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['u', 'o'], ['u', 'a'], ['u', 'oo']], note: 'Spanish has no central short /u/ (as in "cup" or "sun"), so English short /u/ is often heard or spelled like /o/ or /a/.' },
        { id: 'es-oo-short', label: 'Short /oo/ vs. long /oo/', examplePair: 'pull / pool', makerPosition: 'middle', sounds: ['oo_short'], targetTokens: ['oo_short'], wordRegex: /(?:ook|ood|oot|ull|ush)$/i, confusionPairs: [['oo_short', 'oo'], ['oo', 'oo_short']], note: 'Spanish has tense /oo/ without English lax short /oo/ (as in "book" or "pull"), so pairs like "pull/pool" or "full/fool" often overlap.' },
        { id: 'es-v-b', label: '/v/ and /b/ contrast', examplePair: 'vat / bat', makerPosition: 'any', sounds: ['v'], targetTokens: ['v'], wordRegex: /v/i, confusionPairs: [['v', 'b'], ['b', 'v']], note: 'In Spanish, "b" and "v" represent the same phoneme, so distinguishing English /v/ from /b/ often takes explicit practice.' },
        { id: 'es-sh-ch', label: '/sh/ and /ch/ contrast', examplePair: 'ship / chip', makerPosition: 'any', sounds: ['sh'], targetTokens: ['sh'], wordRegex: /sh/i, confusionPairs: [['sh', 'ch'], ['ch', 'sh']], note: 'Most Spanish varieties do not contrast /sh/ with /ch/, so students may substitute one for the other.' },
        { id: 'es-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['th', 's'], ['th', 'd'], ['dh', 'd'], ['dh', 't']], note: 'English /th/ and /dh/ do not map directly onto Latin American Spanish consonants and may be heard as /t/, /d/, or /s/.' },
        { id: 'es-z-s', label: 'Voiced /z/ vs. /s/', examplePair: 'zip / sip', makerPosition: 'any', sounds: ['z'], targetTokens: ['z'], wordRegex: /z/i, confusionPairs: [['z', 's']], note: 'Spanish does not use /z/ as a separate phoneme from /s/, so English /z/ is often devoiced to /s/.' },
        { id: 'es-s-clusters', label: 'Initial s-clusters (sp-, st-, sk-)', examplePair: 'stop / spin', makerPosition: 'first', phonemeCluster: 'initial-s', sounds: [], targetTokens: ['sp', 'st', 'sk', 'sm', 'sn', 'sl', 'sw', 'str', 'spr', 'spl', 'scr'], wordRegex: /^s[ptkmnlw]/i, confusionPairs: [['st', 'est'], ['sp', 'esp'], ['sk', 'esk']], note: 'Spanish words do not begin with s + consonant clusters, so students may add a leading vowel or simplify the blend.' },
        { id: 'es-final-clusters', label: 'Final consonant clusters (CVCC)', examplePair: 'fast / hand', makerPosition: 'last', phonemeCluster: 'final', sounds: [], targetTokens: ['st', 'nd', 'nt', 'mp', 'nk', 'sk', 'ft', 'lt', 'lk', 'ld', 'pt', 'kt'], wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i, confusionPairs: [], note: 'Spanish syllables rarely end in consonant clusters, so English CVCC endings like -st, -nd, or -mp (as in "fast" or "hand") are often simplified.' },
      ],
    },
    {
      code: 'ar',
      name: 'Arabic',
      nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629',
      dir: 'rtl',
      summary: 'Arabic does not contrast /p/ vs. /b/ or /v/ vs. /f/, has a smaller vowel inventory than English, and restricts consonant clusters at word boundaries.',
      sources: ['ASHA Phonemic Inventories: Arabic', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'ar-p-b', label: '/p/ and /b/ contrast', examplePair: 'pat / bat', makerPosition: 'any', sounds: ['p'], targetTokens: ['p'], wordRegex: /p/i, confusionPairs: [['p', 'b']], note: 'Standard Arabic has /b/ without voiceless /p/, so /p/ is frequently heard or spelled as /b/.' },
        { id: 'ar-v-f', label: '/v/ and /f/ contrast', examplePair: 'van / fan', makerPosition: 'any', sounds: ['v'], targetTokens: ['v'], wordRegex: /v/i, confusionPairs: [['v', 'f']], note: 'Arabic has /f/ without a native /v/ phoneme, so English /v/ is often mapped to /f/.' },
        { id: 'ar-i-e', label: 'Short /i/ vs. short /e/', examplePair: 'pin / pen', makerPosition: 'middle', sounds: ['i', 'e'], targetTokens: ['i', 'e'], wordRegex: /^[bcdfghjklmnpqrstvwxz]+[ie][bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['i', 'e'], ['e', 'i']], note: 'Arabic distinguishes three core vowel qualities (with length), making English short vowel pairs like /i/ and /e/ closely overlapping.' },
        { id: 'ar-ng', label: 'Final /ng/ sound', examplePair: 'ring / sing', makerPosition: 'last', analysisPosition: 'last', sounds: ['ng'], targetTokens: ['ng'], wordRegex: /ng\b/i, confusionPairs: [['ng', 'n'], ['ng', 'nk']], note: 'In Arabic, /ng/ occurs as a positional variant before velars rather than a standalone final phoneme.' },
        { id: 'ar-clusters', label: 'Consonant blends (CCVC / CVCC)', examplePair: 'fast / frog', makerPosition: 'any', phonemeCluster: 'either', sounds: [], targetTokens: [], wordRegex: /(?:^[bcdfghjklmnpqrstvwxz]{2,}[aeiou]|[aeiou][bcdfghjklmnpqrstvwxz]{2,}$)/i, confusionPairs: [], note: 'Arabic restricts multi-consonant clusters at the start or end of syllables, so students may insert a vowel or drop a consonant in English blends.' },
      ],
    },
    {
      code: 'so',
      name: 'Somali',
      nativeName: 'Soomaali',
      dir: 'ltr',
      summary: 'Somali does not have native /p/, /v/, /z/, /th/, or /dh/ phonemes, and /ch/ vs. /sh/ contrasts can also be unfamiliar in English.',
      sources: ['ASHA Phonemic Inventories: Somali', 'Saeed (1999), Somali Reference Grammar'],
      patterns: [
        { id: 'so-p-b', label: '/p/ and /b/ contrast', examplePair: 'pat / bat', targetTokens: ['p'], wordRegex: /p/i, confusionPairs: [['p', 'b']], note: 'Somali has /b/ without /p/, so English /p/ is commonly mapped to /b/.' },
        { id: 'so-v-f', label: '/v/ and /f/ contrast', examplePair: 'van / fan', targetTokens: ['v'], wordRegex: /v/i, confusionPairs: [['v', 'f'], ['v', 'b']], note: 'Somali has /f/ and /b/ without a /v/ phoneme.' },
        { id: 'so-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / this', targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['th', 's'], ['dh', 'd']], note: 'English interdental /th/ and /dh/ are not part of the Somali consonant inventory.' },
        { id: 'so-z-s', label: 'Voiced /z/ vs. /s/', examplePair: 'zip / sip', targetTokens: ['z'], wordRegex: /z/i, confusionPairs: [['z', 's']], note: 'Somali does not have a native /z/ phoneme, so English /z/ is often realized as /s/.' },
        { id: 'so-ch-sh', label: '/ch/ and /sh/ contrast', examplePair: 'chip / ship', targetTokens: ['ch'], wordRegex: /ch/i, confusionPairs: [['ch', 'sh'], ['sh', 'ch']], note: 'Somali has /sh/ (and /j/) without voiceless /ch/, so /ch/ may be mapped to /sh/ or /j/.' },
      ],
    },
    {
      code: 'vi',
      name: 'Vietnamese',
      nativeName: 'Ti\u1ebfng Vi\u1ec7t',
      dir: 'ltr',
      summary: 'Vietnamese syllables do not allow consonant clusters and restrict final consonants to nasals and unreleased stops (/p, t, k, m, n, ng/), making English final fricatives, final clusters, and /th/ key focus areas.',
      sources: ['ASHA Phonemic Inventories: Vietnamese', 'Swan & Smith (2001), Learner English', 'Tang (2007), Cross-Linguistic Analysis of Vietnamese and English'],
      patterns: [
        { id: 'vi-final-clusters', label: 'Final consonant clusters (CVCC)', examplePair: 'fast / lamp', makerPosition: 'last', phonemeCluster: 'final', sounds: [], targetTokens: [], wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i, confusionPairs: [], note: 'Vietnamese syllables end in at most one consonant, so English final clusters (like -st, -nd, -mp) are often simplified.' },
        { id: 'vi-final-fricatives', label: 'Final /s/, /z/, /sh/, /ch/, /f/, /v/', examplePair: 'bus / fish / buzz', makerPosition: 'last', analysisPosition: 'last', sounds: ['s', 'z', 'sh', 'ch', 'f', 'v'], targetTokens: ['s', 'z', 'sh', 'ch', 'f', 'v'], wordRegex: /(?:s|z|sh|ch|f|ve?)$/i, confusionPairs: [['s', ''], ['z', ''], ['sh', 's'], ['ch', 't']], note: 'Vietnamese does not permit fricatives or affricates at the end of a syllable, so final /s/, /z/, /sh/, /ch/, /f/, or /v/ may be omitted or stopped.' },
        { id: 'vi-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / this', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['dh', 'd'], ['dh', 'z']], note: 'English interdental /th/ and /dh/ do not occur in Vietnamese (Vietnamese "th" is an aspirated /t/).' },
        { id: 'vi-initial-blends', label: 'Initial consonant blends (CCVC)', examplePair: 'stop / frog', makerPosition: 'first', phonemeCluster: 'initial', sounds: [], targetTokens: [], wordRegex: /^[bcdfghjklmnpqrstvwxz]{2,}[aeiou]/i, confusionPairs: [], note: 'Vietnamese does not use word-initial consonant clusters, so English blends like bl-, tr-, or st- may need explicit segmentation practice.' },
        { id: 'vi-sh-ch-j', label: '/sh/, /ch/, and /j/ contrasts', examplePair: 'ship / chip / jam', makerPosition: 'any', sounds: ['j', 'ch', 'sh'], targetTokens: ['j', 'ch', 'sh'], wordRegex: /(?:^j|dge|ch|sh)/i, confusionPairs: [['j', 'ch'], ['j', 'z'], ['sh', 's']], note: 'English voiced /j/ and postalveolar /sh/ differ from Vietnamese dialectal realizations and benefit from targeted discrimination.' },
      ],
    },
    {
      code: 'ht',
      name: 'Haitian Creole',
      nativeName: 'Krey\u00f2l Ayisyen',
      dir: 'ltr',
      summary: 'Haitian Creole has no interdental /th/ or /dh/, uses a different vowel space without English lax /i/ or /a/ ("cat"), and simplifies final /r/ and certain final clusters.',
      sources: ['ASHA Phonemic Inventories: Haitian Creole', 'DeGraff (2007), Haitian Creole Phonology'],
      patterns: [
        { id: 'ht-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / this', targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['dh', 'd']], note: 'Haitian Creole does not have interdental /th/ or /dh/, so these sounds are frequently mapped to /t/ and /d/.' },
        { id: 'ht-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Haitian Creole has tense /i/ (like English "ee") without a separate lax short /i/.' },
        { id: 'ht-short-a', label: 'Short /a/ (as in cat)', examplePair: 'cat / cap', makerPosition: 'middle', sounds: ['a'], targetTokens: ['a'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*a(?![rwuiy]|ll?\b)[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['a', 'o'], ['a', 'e']], note: 'English low-front /a/ ("cat") sits between Haitian Creole /a/ and /e/, so minimal pairs like "cat/cot" or "bat/bet" can overlap.' },
        { id: 'ht-r-controlled', label: 'Final and r-controlled /r/ (ar, er, or)', examplePair: 'car / her / fork', makerPosition: 'any', sounds: ['ar', 'er', 'ir', 'ur', 'or', 'air', 'ear'], finalSounds: ['r'], targetTokens: ['ar', 'er', 'ir', 'ur', 'or', 'air', 'ear', 'r'], wordRegex: /[aeiou]r(?:[bcdfghjklmnpqrstvwxz]|$)/i, confusionPairs: [['r', 'w'], ['ar', 'a']], note: 'In Haitian Creole, /r/ does not typically appear at the end of a syllable, so English r-controlled vowels and final /r/ can be challenging.' },
        { id: 'ht-final-clusters', label: 'Final consonant clusters (CVCC)', examplePair: 'fast / hand', makerPosition: 'last', phonemeCluster: 'final', sounds: [], targetTokens: [], wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i, confusionPairs: [], note: 'Final consonant clusters are often simplified in Haitian Creole, so English CVCC endings may need explicit segmenting.' },
      ],
    },
    {
      code: 'pt',
      name: 'Portuguese (Brazil)',
      nativeName: 'Portugu\u00eas (Brasil)',
      dir: 'ltr',
      summary: 'Brazilian Portuguese has no interdental /th/ or /dh/, contrasts /r/ and /h/ differently, vocalizes final /l/ toward /w/, and adds a brief vowel after final stops.',
      sources: ['ASHA Phonemic Inventories: Portuguese', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'pt-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / this', targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['th', 's'], ['dh', 'd'], ['dh', 'z']], note: 'Portuguese does not have interdental /th/ or /dh/, so they are often mapped to /t/, /d/, /s/, or /z/.' },
        { id: 'pt-h-r', label: 'Initial /h/ vs. /r/', examplePair: 'hat / rat', analysisPosition: 'first', sounds: ['h', 'r'], targetTokens: ['h', 'r'], wordRegex: /^[hr]/i, confusionPairs: [['h', 'r'], ['r', 'h']], note: 'In Brazilian Portuguese, word-initial "r" is pronounced much like English /h/, while letter "h" is silent, which can create /h/ vs. /r/ confusion.' },
        { id: 'pt-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', targetTokens: ['i', 'ee'], wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Portuguese has tense /i/ without a separate lax short /i/, so pairs like "ship" and "sheep" frequently overlap.' },
        { id: 'pt-final-l', label: 'Final /l/ sound', examplePair: 'ball / bell / pal', analysisPosition: 'last', sounds: ['l'], targetTokens: ['l'], wordRegex: /ll?$/i, confusionPairs: [['l', 'w'], ['l', 'oo']], note: 'In Brazilian Portuguese, syllable-final /l/ is vocalized toward /w/, so English final /l/ is often heard as a vowel or /w/.' },
        { id: 'pt-final-stops', label: 'Final stops (/p, b, t, d, k, g/)', examplePair: 'cat / map / dog', analysisPosition: 'last', sounds: ['p', 'b', 't', 'd', 'k', 'g'], targetTokens: ['p', 'b', 't', 'd', 'k', 'g'], wordRegex: /[pbtdkg]$/i, confusionPairs: [], note: 'Brazilian Portuguese syllables rarely end in stop consonants, so students may hear or add a short /ee/ vowel after final stops.' },
      ],
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Fran\u00e7ais',
      dir: 'ltr',
      summary: 'French does not have interdental /th/ or /dh/, has silent initial "h", and lacks English lax short /i/ and native /ch/ vs. /sh/ spelling-sound mappings.',
      sources: ['ASHA Phonemic Inventories: French', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'fr-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / sin', targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']], note: 'French has no interdental /th/ or /dh/, so students often substitute /s/, /z/, /t/, or /d/.' },
        { id: 'fr-h', label: 'Initial /h/ sound', examplePair: 'hat / at', analysisPosition: 'first', sounds: ['h'], targetTokens: ['h'], wordRegex: /^h[aeiou]/i, confusionPairs: [['h', '']], note: 'Letter "h" is silent in French, so discriminating English word-initial /h/ often takes explicit practice.' },
        { id: 'fr-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', targetTokens: ['i', 'ee'], wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'French has tense /i/ without a separate lax short /i/, so minimal pairs like "ship/sheep" often overlap.' },
        { id: 'fr-ch-sh', label: '/ch/ and /sh/ contrast', examplePair: 'chip / ship', targetTokens: ['ch', 'sh'], wordRegex: /(?:ch|sh)/i, confusionPairs: [['ch', 'sh']], note: 'In French, "ch" spells /sh/ rather than /ch/, so English /ch/ vs. /sh/ is a frequent transfer point.' },
        { id: 'fr-r-controlled', label: 'English /r/ and r-controlled vowels', examplePair: 'red / car', targetTokens: ['r', 'ar', 'er', 'ir', 'ur', 'or'], wordRegex: /(?:^r|[aeiou]r)/i, confusionPairs: [['r', 'h']], note: 'French uvular /r/ differs sharply from English retroflex /r/ and r-controlled vowels.' },
      ],
    },
    {
      code: 'sw',
      name: 'Swahili',
      nativeName: 'Kiswahili',
      dir: 'ltr',
      summary: 'Swahili uses a five-vowel system without English tense/lax contrasts, has open CV syllables without final consonant clusters, and some regional varieties merge /r/ and /l/.',
      sources: ['ASHA Phonemic Inventories: Swahili', 'Swan & Smith (2001), Learner English (East African English)'],
      patterns: [
        { id: 'sw-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Swahili has five pure vowels without English tense/lax pairs like /ee/ vs. /i/.' },
        { id: 'sw-r-l', label: '/r/ and /l/ contrast', examplePair: 'rip / lip', makerPosition: 'first', sounds: ['r', 'l'], targetTokens: ['r', 'l'], wordRegex: /^[rl]/i, confusionPairs: [['r', 'l'], ['l', 'r']], note: 'Many East African Bantu languages spoken alongside Swahili do not contrast /r/ and /l/.' },
        { id: 'sw-short-a-u', label: 'Short /a/ vs. short /u/', examplePair: 'cat / cut', makerPosition: 'middle', sounds: ['a', 'u'], targetTokens: ['a', 'u'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*(?:a(?![rwuiy]|ll?\b)|u(?![rie]))[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['a', 'u'], ['u', 'a']], note: 'English short /a/ ("cat") and short /u/ ("cut") both sit near Swahili /a/, so they frequently overlap.' },
        { id: 'sw-final-clusters', label: 'Final consonant clusters (CVCC)', examplePair: 'fast / hand', makerPosition: 'last', phonemeCluster: 'final', sounds: [], targetTokens: [], wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i, confusionPairs: [], note: 'Swahili syllables are almost always open, so English closed syllables and final clusters often need explicit segmentation.' },
        { id: 'sw-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']], note: 'Many interior Swahili varieties realize /th/ and /dh/ as /s/, /z/, /t/, or /d/.' },
      ],
    },
    {
      code: 'zh',
      name: 'Mandarin',
      nativeName: '\u666e\u901a\u8bdd',
      dir: 'ltr',
      summary: 'Mandarin has no interdental /th/ or /dh/, no contrastive /v/, no consonant clusters, and allows only /n/ and /ng/ at the end of syllables.',
      sources: ['ASHA Phonemic Inventories: Mandarin', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'zh-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / sin', targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']], note: 'Mandarin does not have interdental /th/ or /dh/, so students often map them to /s/, /z/, /t/, or /d/.' },
        { id: 'zh-v-w', label: '/v/ vs. /w/ or /f/', examplePair: 'vet / wet', sounds: ['v'], targetTokens: ['v'], wordRegex: /v/i, confusionPairs: [['v', 'w'], ['v', 'f']], note: 'Mandarin has /f/ and /w/ without a contrastive /v/ phoneme, so English /v/ is often mapped to /w/ or /f/.' },
        { id: 'zh-r-l', label: '/r/ and /l/ contrast', examplePair: 'rip / lip', targetTokens: ['r', 'l'], wordRegex: /^[rl]/i, confusionPairs: [['r', 'l'], ['l', 'r']], note: 'English /r/ and /l/ differ in articulation from Mandarin liquids, and final /l/ does not occur in Mandarin syllables.' },
        { id: 'zh-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Mandarin has tense /i/ without a separate lax short /i/, so minimal pairs like "ship/sheep" frequently overlap.' },
        { id: 'zh-final-clusters', label: 'Final consonants and clusters (CVCC)', examplePair: 'fast / lamp', makerPosition: 'last', phonemeCluster: 'final', sounds: [], targetTokens: [], wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i, confusionPairs: [], note: 'Mandarin syllables end only in a vowel, /n/, or /ng/, so English final stops, fricatives, and consonant clusters need explicit practice.' },
      ],
    },
    {
      code: 'fa',
      name: 'Dari / Farsi',
      nativeName: '\u062f\u0631\u06cc / \u0641\u0627\u0631\u0633\u06cc',
      dir: 'rtl',
      summary: 'Dari and Farsi do not have interdental /th/ or /dh/, merge /w/ and /v/, lack English tense/lax vowel contrasts like /i/ vs. /ee/, and do not allow word-initial consonant clusters.',
      sources: ['ASHA Phonemic Inventories: Farsi / Dari', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'fa-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / sin', targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']], note: 'Dari and Farsi do not have interdental /th/ or /dh/, so they are often realized as /s/, /z/, /t/, or /d/.' },
        { id: 'fa-v-w', label: '/v/ and /w/ contrast', examplePair: 'vet / wet', targetTokens: ['v', 'w'], wordRegex: /^[vw]/i, confusionPairs: [['v', 'w'], ['w', 'v']], note: 'Dari and Farsi do not contrast /v/ and /w/ as two separate phonemes, so minimal pairs like "vet/wet" are especially useful.' },
        { id: 'fa-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Dari/Farsi has /ee/ without a separate lax short /i/, so "ship" and "sheep" frequently overlap.' },
        { id: 'fa-initial-blends', label: 'Initial consonant blends (CCVC)', examplePair: 'stop / spin', makerPosition: 'first', phonemeCluster: 'initial', sounds: [], targetTokens: [], wordRegex: /^[bcdfghjklmnpqrstvwxz]{2,}[aeiou]/i, confusionPairs: [], note: 'Dari and Farsi syllables do not start with consonant clusters, so students may insert a short vowel before or inside English initial blends.' },
        { id: 'fa-ng', label: 'Final /ng/ sound', examplePair: 'ring / ran', analysisPosition: 'last', sounds: ['ng'], targetTokens: ['ng'], wordRegex: /ng\b/i, confusionPairs: [['ng', 'n'], ['ng', 'ngg']], note: 'Final /ng/ is often followed by a released /g/ or mapped to /n/.' },
      ],
    },
    {
      code: 'ln',
      name: 'Lingala',
      nativeName: 'Ling\u00e1la',
      dir: 'ltr',
      summary: 'Lingala uses a seven-vowel system without English lax vowels (/i/ vs. /ee/, /a/ in "cat"), favors open CV syllables without final consonant clusters, lacks interdental /th/ and /dh/, and many speakers do not contrast /r/ and /l/.',
      sources: ['ASHA Phonemic Inventories: Central African Bantu Languages', 'Meeuwis (2010), A Grammatical Overview of Lingala', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'ln-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['th', 's'], ['dh', 'd'], ['dh', 'z']], note: 'Lingala does not have interdental /th/ or /dh/, so learners often map them to /t/, /d/, /s/, or /z/. Coaching cue: model tongue-tip placement gently between teeth with steady airflow.' },
        { id: 'ln-r-l', label: '/r/ and /l/ contrast', examplePair: 'rip / lip', makerPosition: 'first', sounds: ['r', 'l'], targetTokens: ['r', 'l'], wordRegex: /^[rl]/i, confusionPairs: [['r', 'l'], ['l', 'r']], note: 'Lingala uses /l/ natively while /r/ appears mainly in loanwords, so minimal pairs like "rip/lip" build clear listening and blending contrast.' },
        { id: 'ln-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Lingala has tense /i/ (like English "ee") without a separate lax short /i/, so pairs like "ship/sheep" often overlap.' },
        { id: 'ln-short-a-u', label: 'Short /a/ vs. short /u/', examplePair: 'cat / cut', makerPosition: 'middle', sounds: ['a', 'u'], targetTokens: ['a', 'u'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*(?:a(?![rwuiy]|ll?\b)|u(?![rie]))[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['a', 'u'], ['u', 'a'], ['a', 'e']], note: 'English short /a/ ("cat") and short /u/ ("cut") sit near Lingala /a/. Coaching cue: contrast a wide open mouth for /a/ with a relaxed mid vowel for /u/.' },
        { id: 'ln-final-clusters', label: 'Final consonants and clusters (CVCC)', examplePair: 'fast / hand', makerPosition: 'last', phonemeCluster: 'final', sounds: [], targetTokens: [], wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i, confusionPairs: [], note: 'Lingala syllables are predominantly open (ending in a vowel), so English closed syllables and final clusters benefit from explicit finger-tapping of ending sounds.' },
      ],
    },
    {
      code: 'rw',
      name: 'Kinyarwanda',
      nativeName: 'Ikinyarwanda',
      dir: 'ltr',
      summary: 'Kinyarwanda has a five-vowel system contrasting length rather than English lax quality, open CV syllables without final clusters, one liquid phoneme spanning /r/ and /l/, and no interdental /th/ or /dh/.',
      sources: ['ASHA Phonemic Inventories: East African Bantu Languages', 'Kimenyi (1980), A Relational Grammar of Kinyarwanda', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'rw-r-l', label: '/r/ and /l/ contrast', examplePair: 'rip / lip', makerPosition: 'first', sounds: ['r', 'l'], targetTokens: ['r', 'l'], wordRegex: /^[rl]/i, confusionPairs: [['r', 'l'], ['l', 'r']], note: 'Kinyarwanda treats /r/ and /l/ as variants of a single liquid phoneme, so explicit listening and sorting with pairs like "rip/lip" is especially helpful.' },
        { id: 'rw-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['th', 's'], ['dh', 'd'], ['dh', 'z']], note: 'Kinyarwanda does not have interdental /th/ or /dh/, so they are often realized as /t/, /d/, /s/, or /z/. Coaching cue: pair visual tongue-tip placement with continuous airflow.' },
        { id: 'rw-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Kinyarwanda contrasts short and long vowel duration rather than English tense /ee/ vs. lax /i/ quality, so pairs like "ship/sheep" often overlap.' },
        { id: 'rw-short-a-u', label: 'Short /a/ vs. short /u/', examplePair: 'cat / cut', makerPosition: 'middle', sounds: ['a', 'u'], targetTokens: ['a', 'u'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*(?:a(?![rwuiy]|ll?\b)|u(?![rie]))[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['a', 'u'], ['u', 'a']], note: 'English short /a/ ("cat") and short /u/ ("cut") both sit near Kinyarwanda /a/, making minimal-pair vowel sorts productive.' },
        { id: 'rw-final-clusters', label: 'Final consonants and clusters (CVCC)', examplePair: 'fast / hand', makerPosition: 'last', phonemeCluster: 'final', sounds: [], targetTokens: [], wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i, confusionPairs: [], note: 'Kinyarwanda syllables end in a vowel, so English closed syllables and final clusters like -st or -nd benefit from explicit sound-by-sound segmenting.' },
      ],
    },
    {
      code: 'rn',
      name: 'Kirundi',
      nativeName: 'Ikirundi',
      dir: 'ltr',
      summary: 'Kirundi uses a five-vowel system with length contrast, open CV syllables without final consonant clusters, one liquid phoneme spanning /r/ and /l/, and no interdental /th/ or /dh/.',
      sources: ['ASHA Phonemic Inventories: East African Bantu Languages', 'Ntahokaja (1994), Grammaire Structurale du Kirundi', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'rn-r-l', label: '/r/ and /l/ contrast', examplePair: 'rip / lip', makerPosition: 'first', sounds: ['r', 'l'], targetTokens: ['r', 'l'], wordRegex: /^[rl]/i, confusionPairs: [['r', 'l'], ['l', 'r']], note: 'Kirundi uses a single liquid phoneme across /r/ and /l/ contexts, so explicit practice with minimal pairs like "rip/lip" supports accurate decoding.' },
        { id: 'rn-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['th', 's'], ['dh', 'd'], ['dh', 'z']], note: 'Kirundi does not have interdental /th/ or /dh/, so learners often substitute /t/, /d/, /s/, or /z/. Coaching cue: demonstrate gentle tongue-between-teeth airflow.' },
        { id: 'rn-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Kirundi contrasts vowel length rather than English lax /i/ vs. tense /ee/, so pairs like "ship/sheep" often overlap.' },
        { id: 'rn-short-a-u', label: 'Short /a/ vs. short /u/', examplePair: 'cat / cut', makerPosition: 'middle', sounds: ['a', 'u'], targetTokens: ['a', 'u'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*(?:a(?![rwuiy]|ll?\b)|u(?![rie]))[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['a', 'u'], ['u', 'a']], note: 'English low-front /a/ ("cat") and central /u/ ("cut") both sit close to Kirundi /a/, making contrast word sorts helpful.' },
        { id: 'rn-final-clusters', label: 'Final consonants and clusters (CVCC)', examplePair: 'fast / hand', makerPosition: 'last', phonemeCluster: 'final', sounds: [], targetTokens: [], wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i, confusionPairs: [], note: 'Kirundi syllables are open (CV), so English final stops and clusters benefit from explicit Elkonin-box mapping of each ending consonant.' },
      ],
    },
    {
      code: 'ps',
      name: 'Pashto',
      nativeName: '\u067e\u069a\u062a\u0648',
      dir: 'rtl',
      summary: 'Pashto uses dental and retroflex stops without English interdental /th/ or /dh/, does not contrast /v/ and /w/, realizes /f/ as /p/ in many regional varieties, lacks English tense/lax /i/ vs. /ee/, and has no standalone final /ng/.',
      sources: ['ASHA Phonemic Inventories: Pashto', 'Tegey & Robson (1996), A Reference Grammar of Pashto', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'ps-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['th', 's'], ['dh', 'd'], ['dh', 'z']], note: 'Pashto uses dental stops rather than interdental fricatives, so English /th/ and /dh/ are often heard or produced as /t/, /d/, /s/, or /z/. Coaching cue: contrast continuous air for /th/ against the quick burst of /t/.' },
        { id: 'ps-v-w', label: '/v/ and /w/ contrast', examplePair: 'vet / wet', makerPosition: 'first', sounds: ['v', 'w'], targetTokens: ['v', 'w'], wordRegex: /^[vw]/i, confusionPairs: [['v', 'w'], ['w', 'v']], note: 'Pashto does not contrast labiodental /v/ with bilabial /w/. Coaching cue: show top teeth resting lightly on the lower lip for /v/ vs. rounded lips for /w/.' },
        { id: 'ps-f-p', label: '/f/ and /p/ contrast', examplePair: 'fan / pan', makerPosition: 'any', sounds: ['f', 'p'], targetTokens: ['f', 'p'], wordRegex: /(?:^f|f$|ph)/i, confusionPairs: [['f', 'p'], ['p', 'f']], note: 'In many Pashto dialects, /f/ appears primarily in loanwords and is frequently realized as /p/, making minimal pairs like "fan/pan" useful practice.' },
        { id: 'ps-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'English tense /ee/ vs. lax short /i/ frequently overlap for Pashto speakers, so listening contrasts with pairs like "ship/sheep" support accuracy.' },
        { id: 'ps-ng', label: 'Final /ng/ sound', examplePair: 'ring / ran', analysisPosition: 'last', sounds: ['ng'], targetTokens: ['ng'], wordRegex: /ng\b/i, confusionPairs: [['ng', 'n'], ['ng', 'ngg']], note: 'Pashto does not have a standalone word-final /ng/ phoneme, so final /ng/ is often released with /g/ or mapped to /n/.' },
      ],
    },
    {
      code: 'uk',
      name: 'Ukrainian',
      nativeName: '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430',
      dir: 'ltr',
      summary: 'Ukrainian has no interdental /th/ or /dh/, alternates /v/ toward /w/ rather than contrasting them, lacks English lax vowel pairs (/i/ vs. /ee/, /a/ in "bat" vs. /e/ in "bet"), and has no standalone final /ng/.',
      sources: ['ASHA Phonemic Inventories: Ukrainian', 'Pugh & Press (1999), Ukrainian: A Comprehensive Grammar', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'uk-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / sin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']], note: 'Ukrainian does not have interdental /th/ or /dh/, so learners often map them to /s/, /z/, /t/, or /d/. Coaching cue: pair visual tongue-tip placement with soft continuous air.' },
        { id: 'uk-v-w', label: '/v/ and /w/ contrast', examplePair: 'vet / wet', makerPosition: 'first', sounds: ['v', 'w'], targetTokens: ['v', 'w'], wordRegex: /^[vw]/i, confusionPairs: [['v', 'w'], ['w', 'v']], note: 'Ukrainian /v/ alternates toward /w/ depending on position rather than forming two separate phonemes, so explicit "vet/wet" minimal pairs are very helpful.' },
        { id: 'uk-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Ukrainian vowels do not map directly onto English tense /ee/ vs. lax /i/, so pairs like "ship/sheep" often overlap.' },
        { id: 'uk-short-a-e', label: 'Short /a/ vs. short /e/', examplePair: 'bat / bet', makerPosition: 'middle', sounds: ['a', 'e'], targetTokens: ['a', 'e'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*(?:a(?![rwuiy]|ll?\b)|e(?![raiy]))[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['a', 'e'], ['e', 'a']], note: 'English low-front /a/ ("bat") has no direct Ukrainian equivalent and frequently overlaps with /e/ ("bet"). Coaching cue: cue a wider jaw drop for /a/.' },
        { id: 'uk-ng', label: 'Final /ng/ sound', examplePair: 'ring / ran', analysisPosition: 'last', sounds: ['ng'], targetTokens: ['ng'], wordRegex: /ng\b/i, confusionPairs: [['ng', 'n'], ['ng', 'nk']], note: 'Ukrainian does not have a standalone word-final /ng/ phoneme, so learners may release a final /g/ or /k/ or map it to /n/.' },
      ],
    },
    {
      code: 'ru',
      name: 'Russian',
      nativeName: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439',
      dir: 'ltr',
      summary: 'Russian has no interdental /th/ or /dh/, no native /w/ phoneme (often mapped to /v/), no English tense/lax vowel contrasts (/i/ vs. /ee/, /a/ vs. /e/), devoices final stops and fricatives, and has no standalone final /ng/.',
      sources: ['ASHA Phonemic Inventories: Russian', 'Swan & Smith (2001), Learner English (Russian Speakers)'],
      patterns: [
        { id: 'ru-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / sin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']], note: 'Russian does not have interdental /th/ or /dh/, so learners frequently substitute /s/, /z/, /t/, or /d/.' },
        { id: 'ru-v-w', label: '/v/ and /w/ contrast', examplePair: 'vet / wet', makerPosition: 'first', sounds: ['v', 'w'], targetTokens: ['v', 'w'], wordRegex: /^[vw]/i, confusionPairs: [['v', 'w'], ['w', 'v']], note: 'Russian has /v/ without a separate /w/ phoneme, so English /w/ and /v/ frequently overlap. Coaching cue: pair rounded lips for /w/ against teeth-on-lip for /v/.' },
        { id: 'ru-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Russian does not contrast English lax short /i/ and tense long /ee/, so pairs like "ship/sheep" often overlap.' },
        { id: 'ru-short-a-e', label: 'Short /a/ vs. short /e/', examplePair: 'bat / bet', makerPosition: 'middle', sounds: ['a', 'e'], targetTokens: ['a', 'e'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*(?:a(?![rwuiy]|ll?\b)|e(?![raiy]))[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['a', 'e'], ['e', 'a']], note: 'English low-front /a/ ("bat") sits outside the Russian vowel space and often overlaps with /e/ ("bet").' },
        { id: 'ru-final-voicing', label: 'Final voiced stops and fricatives (/b, d, g, v, z/)', examplePair: 'bed / bet', analysisPosition: 'last', sounds: ['b', 'd', 'g', 'v', 'z'], targetTokens: ['b', 'd', 'g', 'v', 'z'], wordRegex: /[bdgvz]$/i, confusionPairs: [['d', 't'], ['b', 'p'], ['g', 'k'], ['v', 'f'], ['z', 's']], note: 'Russian devoices obstruents at the end of words, so pairs like "bed/bet" or "cab/cap" benefit from listening for the longer vowel before final voiced consonants.' },
        { id: 'ru-ng', label: 'Final /ng/ sound', examplePair: 'ring / ran', analysisPosition: 'last', sounds: ['ng'], targetTokens: ['ng'], wordRegex: /ng\b/i, confusionPairs: [['ng', 'n'], ['ng', 'nk']], note: 'Russian has no standalone final /ng/ phoneme, so learners may release a final /k/ or /g/ or substitute /n/.' },
      ],
    },
    {
      code: 'hi',
      name: 'Hindi',
      nativeName: '\u0939\u093f\u0928\u094d\u0926\u0940',
      dir: 'ltr',
      summary: 'Hindi uses dental and retroflex stops without English interdental /th/ or /dh/, uses one approximant across English /v/ and /w/, varies in /z/ vs. /j/ or /s/, and many regional speakers add a brief vowel before initial s-clusters.',
      sources: ['ASHA Phonemic Inventories: Hindi', 'Swan & Smith (2001), Learner English (Speakers of South Asian Languages)'],
      patterns: [
        { id: 'hi-v-w', label: '/v/ and /w/ contrast', examplePair: 'vet / wet', makerPosition: 'first', sounds: ['v', 'w'], targetTokens: ['v', 'w'], wordRegex: /^[vw]/i, confusionPairs: [['v', 'w'], ['w', 'v']], note: 'Hindi uses a single labiodental approximant across English /v/ and /w/ positions. Coaching cue: contrast teeth-on-lip buzz for /v/ against rounded lips for /w/.' },
        { id: 'hi-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['dh', 'd']], note: 'Hindi uses dental stops rather than interdental fricatives, so English /th/ and /dh/ are often heard or produced like dental /t/ and /d/.' },
        { id: 'hi-z-j', label: 'Voiced /z/ vs. /j/ or /s/', examplePair: 'zip / sip', makerPosition: 'any', sounds: ['z'], targetTokens: ['z'], wordRegex: /z/i, confusionPairs: [['z', 'j'], ['z', 's']], note: 'In many regional Hindi varieties, /z/ merges toward /j/ or /s/ in everyday speech, making voiced-buzz minimal pairs like "zip/sip" helpful practice.' },
        { id: 'hi-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Hindi contrasts vowel length, while English also shifts tongue quality between tense /ee/ and lax /i/, so pairs like "ship/sheep" benefit from auditory sorting.' },
        { id: 'hi-s-clusters', label: 'Initial s-clusters (sp-, st-, sk-)', examplePair: 'stop / spin', makerPosition: 'first', phonemeCluster: 'initial-s', sounds: [], targetTokens: ['sp', 'st', 'sk', 'sm', 'sn', 'sl', 'sw', 'str', 'spr', 'spl', 'scr'], wordRegex: /^s[ptkmnlw]/i, confusionPairs: [['st', 'ist'], ['sp', 'isp'], ['sk', 'isk']], note: 'Many North Indian varieties add a brief leading vowel before initial s + consonant blends, so continuous-blending practice from /s/ straight into the next sound is effective.' },
      ],
    },
    {
      code: 'bn',
      name: 'Bengali',
      nativeName: '\u09ac\u09be\u0982\u09b2\u09be',
      dir: 'ltr',
      summary: 'Bengali does not have native labiodental /v/ or /f/ (often mapped to /b/, /w/, or /p/), lacks interdental /th/ and /dh/, uses /sh/ as its primary sibilant (overlapping with /s/), and does not contrast English lax /i/ vs. /ee/.',
      sources: ['ASHA Phonemic Inventories: Bengali', 'Thompson (2012), Bengali: A Comprehensive Grammar', 'Swan & Smith (2001), Learner English (Speakers of South Asian Languages)'],
      patterns: [
        { id: 'bn-v-b', label: '/v/ and /b/ contrast', examplePair: 'vat / bat', makerPosition: 'any', sounds: ['v'], targetTokens: ['v'], wordRegex: /v/i, confusionPairs: [['v', 'b'], ['v', 'w']], note: 'Bengali has no native labiodental /v/ phoneme, so English /v/ is frequently realized as /b/ or /w/. Coaching cue: pair steady teeth-on-lip buzz for /v/ against the quick lip stop for /b/.' },
        { id: 'bn-f-p', label: '/f/ and /p/ contrast', examplePair: 'fan / pan', makerPosition: 'any', sounds: ['f', 'p'], targetTokens: ['f', 'p'], wordRegex: /(?:^f|f$|ph)/i, confusionPairs: [['f', 'p'], ['p', 'f']], note: 'Bengali often realizes /f/ as a bilabial aspirated stop closer to /p/, making minimal pairs like "fan/pan" productive practice.' },
        { id: 'bn-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['dh', 'd']], note: 'Bengali uses dental stops rather than interdental fricatives, so English /th/ and /dh/ are often mapped to /t/ and /d/.' },
        { id: 'bn-s-sh', label: '/s/ and /sh/ contrast', examplePair: 'sip / ship', makerPosition: 'any', sounds: ['s', 'sh'], targetTokens: ['s', 'sh'], wordRegex: /(?:sh|^s|s$)/i, confusionPairs: [['s', 'sh'], ['sh', 's']], note: 'Standard Bengali uses postalveolar /sh/ as its primary sibilant, so contrasting crisp /s/ against rounded /sh/ in pairs like "sip/ship" is especially useful.' },
        { id: 'bn-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Spoken Bengali does not contrast English tense /ee/ and lax /i/, so pairs like "ship/sheep" often overlap.' },
      ],
    },
    {
      code: 'ur',
      name: 'Urdu',
      nativeName: '\u0627\u0631\u062f\u0648',
      dir: 'rtl',
      summary: 'Urdu uses dental and retroflex stops without English interdental /th/ or /dh/, uses one approximant across /v/ and /w/, differs in English lax vowel qualities (/i/ vs. /ee/, /a/ vs. /e/), and often breaks up initial s-clusters.',
      sources: ['ASHA Phonemic Inventories: Urdu', 'Schmidt (1999), Urdu: An Essential Grammar', 'Swan & Smith (2001), Learner English (Speakers of South Asian Languages)'],
      patterns: [
        { id: 'ur-v-w', label: '/v/ and /w/ contrast', examplePair: 'vet / wet', makerPosition: 'first', sounds: ['v', 'w'], targetTokens: ['v', 'w'], wordRegex: /^[vw]/i, confusionPairs: [['v', 'w'], ['w', 'v']], note: 'Urdu uses one approximant across English /v/ and /w/, so minimal pairs like "vet/wet" help anchor the teeth-on-lip vs. rounded-lip distinction.' },
        { id: 'ur-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['dh', 'd']], note: 'Urdu uses dental stops rather than interdental fricatives, so English /th/ and /dh/ are often mapped to dental /t/ and /d/.' },
        { id: 'ur-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'English tense /ee/ vs. lax short /i/ quality contrasts often overlap in early decoding and benefit from listening-first minimal pairs.' },
        { id: 'ur-s-clusters', label: 'Initial s-clusters (sp-, st-, sk-)', examplePair: 'stop / spin', makerPosition: 'first', phonemeCluster: 'initial-s', sounds: [], targetTokens: ['sp', 'st', 'sk', 'sm', 'sn', 'sl', 'sw', 'str', 'spr', 'spl', 'scr'], wordRegex: /^s[ptkmnlw]/i, confusionPairs: [['st', 'ist'], ['sp', 'isp'], ['sk', 'isk']], note: 'Many Urdu speakers insert a brief vowel before or inside initial s + consonant blends, so continuous blending from /s/ straight into the consonant helps.' },
        { id: 'ur-short-a-e', label: 'Short /a/ vs. short /e/', examplePair: 'bat / bet', makerPosition: 'middle', sounds: ['a', 'e'], targetTokens: ['a', 'e'], wordRegex: /^[bcdfghjklmnpqrstvwxz]*(?:a(?![rwuiy]|ll?\b)|e(?![raiy]))[bcdfghjklmnpqrstvwxz]+$/i, confusionPairs: [['a', 'e'], ['e', 'a']], note: 'English low-front /a/ ("bat") and mid-front /e/ ("bet") can overlap across South Asian English varieties, making short-vowel sorts helpful.' },
      ],
    },
    {
      code: 'ne',
      name: 'Nepali',
      nativeName: '\u0928\u0947\u092a\u093e\u0932\u0940',
      dir: 'ltr',
      summary: 'Nepali uses dental and retroflex stops without interdental /th/ or /dh/, has no native /v/ or /z/ phonemes (often mapped to /b/, /w/, /j/, or /s/), merges spoken sibilants toward /s/, and does not contrast English lax /i/ vs. /ee/.',
      sources: ['ASHA Phonemic Inventories: Nepali', 'Acharya (1991), A Descriptive Grammar of Nepali', 'Swan & Smith (2001), Learner English (Speakers of South Asian Languages)'],
      patterns: [
        { id: 'ne-v-b', label: '/v/ and /b/ contrast', examplePair: 'vat / bat', makerPosition: 'any', sounds: ['v'], targetTokens: ['v'], wordRegex: /v/i, confusionPairs: [['v', 'b'], ['v', 'w']], note: 'Nepali has no native labiodental /v/ phoneme, so English /v/ is frequently mapped to /b/ or /w/. Coaching cue: show continuous airflow with top teeth lightly on the lower lip.' },
        { id: 'ne-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['dh', 'd']], note: 'Nepali uses dental stops rather than interdental fricatives, so English /th/ and /dh/ often map to /t/ and /d/.' },
        { id: 'ne-sh-s', label: '/sh/ and /s/ contrast', examplePair: 'ship / sip', makerPosition: 'any', sounds: ['sh', 's'], targetTokens: ['sh', 's'], wordRegex: /(?:sh|^s|s$)/i, confusionPairs: [['sh', 's'], ['s', 'sh']], note: 'Spoken Nepali merges written sibilants toward /s/, making minimal pairs like "ship/sip" especially effective for listening and spelling.' },
        { id: 'ne-z-j', label: 'Voiced /z/ vs. /j/ or /s/', examplePair: 'zip / sip', makerPosition: 'any', sounds: ['z'], targetTokens: ['z'], wordRegex: /z/i, confusionPairs: [['z', 'j'], ['z', 's']], note: 'Nepali does not have a native /z/ phoneme, so English /z/ is commonly realized as /j/ or /s/.' },
        { id: 'ne-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Spoken Nepali does not contrast English tense /ee/ and lax /i/, so pairs like "ship/sheep" frequently overlap.' },
      ],
    },
    {
      code: 'ko',
      name: 'Korean',
      nativeName: '\ud55c\uad6d\uc5b4',
      dir: 'ltr',
      summary: 'Korean has no /f/, /v/, /z/, /th/, or /dh/ phonemes, uses one liquid phoneme across /r/ and /l/, does not allow consonant clusters within a syllable, and neutralizes final stops.',
      sources: ['ASHA Phonemic Inventories: Korean', 'Swan & Smith (2001), Learner English (Korean Speakers)'],
      patterns: [
        { id: 'ko-f-p', label: '/f/ and /p/ contrast', examplePair: 'fan / pan', makerPosition: 'any', sounds: ['f', 'p'], targetTokens: ['f', 'p'], wordRegex: /(?:^f|f$|ph)/i, confusionPairs: [['f', 'p'], ['p', 'f']], note: 'Korean has no labiodental /f/, so English /f/ is frequently mapped to /p/. Coaching cue: contrast steady teeth-on-lip airflow for /f/ against the two-lip burst for /p/.' },
        { id: 'ko-v-b', label: '/v/ and /b/ contrast', examplePair: 'vat / bat', makerPosition: 'any', sounds: ['v'], targetTokens: ['v'], wordRegex: /v/i, confusionPairs: [['v', 'b'], ['b', 'v']], note: 'Korean has no labiodental /v/ phoneme, so English /v/ is commonly realized as /b/.' },
        { id: 'ko-r-l', label: '/r/ and /l/ contrast', examplePair: 'rip / lip', makerPosition: 'first', sounds: ['r', 'l'], targetTokens: ['r', 'l'], wordRegex: /^[rl]/i, confusionPairs: [['r', 'l'], ['l', 'r']], note: 'Korean uses one liquid phoneme (a flap between vowels and /l/ at syllable end), making minimal pairs like "rip/lip" high-value practice.' },
        { id: 'ko-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / sin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'd'], ['dh', 'z']], note: 'Korean has no interdental /th/ or /dh/, so learners often map them to /s/, /t/, or /d/.' },
        { id: 'ko-z-j', label: 'Voiced /z/ vs. /j/ or /s/', examplePair: 'zip / sip', makerPosition: 'any', sounds: ['z'], targetTokens: ['z'], wordRegex: /z/i, confusionPairs: [['z', 'j'], ['z', 's']], note: 'Korean has no native /z/ phoneme, so English /z/ is often realized as /j/ or /s/.' },
        { id: 'ko-clusters', label: 'Consonant blends (CCVC / CVCC)', examplePair: 'fast / stop', makerPosition: 'any', phonemeCluster: 'either', sounds: [], targetTokens: [], wordRegex: /(?:^[bcdfghjklmnpqrstvwxz]{2,}[aeiou]|[aeiou][bcdfghjklmnpqrstvwxz]{2,}$)/i, confusionPairs: [], note: 'Korean syllables allow at most one initial and one final consonant, so learners may add a short vowel or simplify English initial and final blends.' },
      ],
    },
    {
      code: 'tl',
      name: 'Tagalog',
      nativeName: 'Tagalog',
      dir: 'ltr',
      summary: 'Tagalog uses a five-vowel system without English lax vowels (/i/ vs. /ee/), lacks native /f/, /v/, /z/, /th/, and /dh/ in core vocabulary (often mapped to /p/, /b/, /s/, /t/, /d/), and restricts final consonant clusters.',
      sources: ['ASHA Phonemic Inventories: Tagalog / Filipino', 'Schachter & Otanes (1972), Tagalog Reference Grammar', 'Swan & Smith (2001), Learner English'],
      patterns: [
        { id: 'tl-f-p', label: '/f/ and /p/ contrast', examplePair: 'fan / pan', makerPosition: 'any', sounds: ['f', 'p'], targetTokens: ['f', 'p'], wordRegex: /(?:^f|f$|ph)/i, confusionPairs: [['f', 'p'], ['p', 'f']], note: 'Core Tagalog phonology uses /p/ without /f/, so pairs like "fan/pan" help anchor the continuous airflow of /f/ against the stop /p/.' },
        { id: 'tl-v-b', label: '/v/ and /b/ contrast', examplePair: 'vat / bat', makerPosition: 'any', sounds: ['v'], targetTokens: ['v'], wordRegex: /v/i, confusionPairs: [['v', 'b'], ['b', 'v']], note: 'Core Tagalog vocabulary does not contrast /v/ and /b/, so English /v/ is frequently realized as /b/.' },
        { id: 'tl-th-dh', label: 'Interdental /th/ and /dh/', examplePair: 'thin / tin', makerPosition: 'any', sounds: ['th', 'dh'], targetTokens: ['th', 'dh'], wordRegex: /th/i, confusionPairs: [['th', 't'], ['dh', 'd']], note: 'Tagalog has no interdental /th/ or /dh/, so learners often map them to /t/ and /d/.' },
        { id: 'tl-ee-i', label: 'Short /i/ vs. long /ee/', examplePair: 'ship / sheep', makerPosition: 'any', sounds: ['i', 'ee'], targetTokens: ['i', 'ee'], wordRegex: /\b(?:[bcdfghjklmnpqrstvwxz]*i(?!r)[bcdfghjklmnpqrstvwxz]+(?!e\b)|[a-z]*(?:ee|ea)[a-z]*)\b/i, confusionPairs: [['i', 'ee'], ['ee', 'i']], note: 'Tagalog has five pure vowels without English tense/lax pairs like /ee/ vs. /i/, so pairs like "ship/sheep" often overlap.' },
        { id: 'tl-z-s', label: 'Voiced /z/ vs. /s/', examplePair: 'zip / sip', makerPosition: 'any', sounds: ['z'], targetTokens: ['z'], wordRegex: /z/i, confusionPairs: [['z', 's']], note: 'Tagalog does not use /z/ as a native phoneme, so English /z/ is often devoiced to /s/.' },
        { id: 'tl-final-clusters', label: 'Final consonant clusters (CVCC)', examplePair: 'fast / hand', makerPosition: 'last', phonemeCluster: 'final', sounds: [], targetTokens: [], wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i, confusionPairs: [], note: 'Native Tagalog syllables end in at most one consonant, so English final clusters like -st or -nd benefit from explicit ending-sound segmentation.' },
      ],
    },
  ];

  var L1_CONSONANT_PHONEMES = {
    b: true, ch: true, d: true, dh: true, f: true, g: true, h: true, j: true,
    k: true, l: true, m: true, n: true, ng: true, p: true, r: true, s: true,
    sh: true, t: true, th: true, v: true, w: true, y: true, z: true, zh: true,
  };
  var L1_PHONEME_LABELS = {
    a: true, e: true, i: true, o: true, u: true, ay: true, ee: true, ie: true,
    oa: true, oo: true, oo_short: true, oy: true, ow: true, aw: true, ar: true,
    or: true, er: true, ir: true, ur: true, air: true, ear: true, schwa: true,
    b: true, ch: true, d: true, dh: true, f: true, g: true, h: true, j: true,
    k: true, l: true, m: true, n: true, ng: true, p: true, r: true, s: true,
    sh: true, t: true, th: true, v: true, w: true, y: true, z: true, zh: true,
  };
  var L1_SINGLE_SOUND_ACTS = { isolation: true, sound_sort: true, sound_check: true };
  var L1_CLUSTER_TARGETS = {
    sp: true, st: true, sk: true, sm: true, sn: true, sl: true, sw: true,
    str: true, spr: true, spl: true, scr: true,
    nd: true, nt: true, mp: true, nk: true, ft: true, lt: true, lk: true, ld: true, pt: true, kt: true,
  };
  var cachedL1Ext = null;
  var cachedL1Lookup = null;

  function l1Source() {
    if (root && root.AlloPacketL1Phonology && typeof root.AlloPacketL1Phonology.analyzeItems === 'function') {
      return root.AlloPacketL1Phonology;
    }
    if (cachedL1Ext) return cachedL1Ext;
    if (typeof require === 'function') {
      try {
        var mod = require('./packets_l1_phonology.js');
        if (mod && typeof mod.analyzeItems === 'function') {
          cachedL1Ext = mod;
          return cachedL1Ext;
        }
      } catch (_) {}
    }
    return null;
  }

  function resolveL1LookupPhonemes(opts) {
    if (opts && typeof opts.lookupPhonemes === 'function') return opts.lookupPhonemes;
    if (opts && opts.lookupPhonemes === null) return null;
    if (cachedL1Lookup) return cachedL1Lookup;
    try {
      if (root && typeof root.createWordSoundsPhonemeData === 'function') {
        var data = root.createWordSoundsPhonemeData();
        if (data && typeof data.lookup === 'function') {
          cachedL1Lookup = function (w) { return data.lookup(w); };
          return cachedL1Lookup;
        }
      }
      if (root && root.WordSoundsPhonemes && typeof root.WordSoundsPhonemes.lookup === 'function') {
        cachedL1Lookup = function (w) { return root.WordSoundsPhonemes.lookup(w); };
        return cachedL1Lookup;
      }
      if (typeof require === 'function') {
        var phMod = require('./word_sounds_phonemes_en.js');
        if (phMod && typeof phMod.lookup === 'function') {
          cachedL1Lookup = function (w) { return phMod.lookup(w); };
          return cachedL1Lookup;
        }
      }
    } catch (_) {}
    return null;
  }

  function hasL1PhonemeCluster(phonemes, kind) {
    if (!Array.isArray(phonemes) || phonemes.length < 2) return false;
    var isC = function (p) { return !!L1_CONSONANT_PHONEMES[p]; };
    if (kind === 'initial-s') return phonemes[0] === 's' && isC(phonemes[1]);
    if (kind === 'initial') return isC(phonemes[0]) && isC(phonemes[1]);
    if (kind === 'final') return isC(phonemes[phonemes.length - 1]) && isC(phonemes[phonemes.length - 2]);
    if (kind === 'either') return (isC(phonemes[0]) && isC(phonemes[1])) || (isC(phonemes[phonemes.length - 1]) && isC(phonemes[phonemes.length - 2]));
    return false;
  }

  function hasL1OrthographicCluster(word, kind) {
    var w = cleanL1Orthography(word);
    if (!w || w.length < 3) return false;
    var collapsed = w
      .replace(/tch|dge/g, 'C')
      .replace(/sh|ch|th|wh|ck|ng|qu/g, 'C')
      .replace(/([bcdfghjklmnpqrstvwxz])\1/g, '$1');
    if (kind === 'initial-s') return /^s[bcdfghjklmnpqrstvwxzC]/.test(collapsed);
    if (kind === 'initial') return /^[bcdfghjklmnpqrstvwxzC]{2,}[aeiouy]/.test(collapsed);
    if (kind === 'final') return /[aeiouy][bcdfghjklmnpqrstvwxzC]{2,}$/.test(collapsed);
    if (kind === 'either') return /^[bcdfghjklmnpqrstvwxzC]{2,}[aeiouy]/.test(collapsed) || /[aeiouy][bcdfghjklmnpqrstvwxzC]{2,}$/.test(collapsed);
    return false;
  }

  function listL1Languages() {
    var ext = l1Source();
    if (ext) {
      return ext.listLanguages().map(function (l) {
        return { code: l.code, name: l.name, nativeName: l.nativeName, dir: l.dir || l1DirOf(l.code) };
      });
    }
    return L1_BUILTIN_LANGUAGES.map(function (l) {
      return { code: l.code, name: l.name, nativeName: l.nativeName, dir: l.dir || l1DirOf(l.code) };
    });
  }

  function getL1Language(code) {
    var ext = l1Source();
    if (ext) return ext.getLanguage(code);
    var k = String(code || '').trim().toLowerCase();
    for (var i = 0; i < L1_BUILTIN_LANGUAGES.length; i++) {
      if (L1_BUILTIN_LANGUAGES[i].code === k) return L1_BUILTIN_LANGUAGES[i];
    }
    return null;
  }

  function collectWordSoundsItems(sessions) {
    var out = [];
    (Array.isArray(sessions) ? sessions : []).forEach(function (s) {
      if (!s || !Array.isArray(s.items)) return;
      s.items.forEach(function (it) {
        if (!it || it.practice) return;
        var act = String(it.activity || '').trim().toLowerCase();
        if (act && !WORD_SOUNDS_ACTIVITIES[act] && act !== 'sound_check' && act !== 'phonemic_awareness') return;
        out.push(it);
      });
    });
    return out;
  }

  function cleanL1Orthography(word) {
    var w = String(word || '').trim().toLowerCase().replace(/^\/|\/$/g, '');
    if (!w) return '';
    if (w === 'of') return 'ov';
    w = w.replace(/ph/g, 'f');
    w = w.replace(/^(?:kn|gn)/, 'n');
    w = w.replace(/^wr/, 'r');
    w = w.replace(/mb$/, 'm');
    w = w.replace(/gh$/, '');
    return w;
  }

  function analyzeL1Transfer(langCode, sessions, opts) {
    var items = collectWordSoundsItems(sessions);
    var lookup = resolveL1LookupPhonemes(opts);
    var ext = l1Source();
    if (ext) return ext.analyzeItems(langCode, items, lookup ? { lookupPhonemes: lookup } : (opts && opts.lookupPhonemes === null ? { lookupPhonemes: null } : undefined));
    var lang = getL1Language(langCode);
    if (!lang) return null;
    var cleanTok = function (s) { return String(s || '').trim().toLowerCase().replace(/^\/|\/$/g, ''); };
    var readPh = function (w) {
      if (typeof lookup !== 'function' || !w) return null;
      try {
        var f = lookup(w);
        if (Array.isArray(f) && f.length) return Array.isArray(f[0]) ? f[0] : f;
      } catch (_) {}
      return null;
    };
    var allScored = 0;
    var phonemeResolved = 0;
    var fallbackResolved = 0;
    var sharedTotal = 0, sharedFirstTry = 0, sharedMissed = 0;
    var transferTotal = 0, transferFirstTry = 0, transferResolvedOnRetry = 0, transferMissed = 0;
    var transferHelpSum = 0, transferHelpCount = 0;
    var checked = [];
    var matchedItems = [];
    var byPatternMap = Object.create(null);
    var directCount = 0;
    items.forEach(function (it) {
      allScored++;
      var rawWord = cleanTok(it.word);
      var word = cleanL1Orthography(rawWord);
      var target = cleanTok(it.target);
      var cleanTarget = target.length > 1 ? cleanL1Orthography(target) : target;
      var act = String(it.activity || '').trim().toLowerCase();
      var singleSound = !!(target && ((L1_PHONEME_LABELS[target] && (L1_SINGLE_SOUND_ACTS[act] || !rawWord || rawWord !== target)) || (L1_CLUSTER_TARGETS[target] && L1_SINGLE_SOUND_ACTS[act])));
      var phonemes = readPh(rawWord) || (!singleSound && target && target !== rawWord ? readPh(target) : null);
      if (singleSound || (phonemes && phonemes.length)) phonemeResolved++;
      else fallbackResolved++;
      var resps = Array.isArray(it.responses)
        ? it.responses.filter(function (v) { return v !== null && v !== undefined; }).map(cleanTok)
        : [];
      var hits = [];
      var itemDirect = false;
      lang.patterns.forEach(function (pat) {
        var matched = false;
        var directSub = false;
        var pos = pat.analysisPosition || 'any';
        if (singleSound) {
          var tokOk = !!(pat.targetTokens && pat.targetTokens.indexOf(target) >= 0)
            || !!(pat.sounds && pat.sounds.indexOf(target) >= 0)
            || !!(pat.finalSounds && pat.finalSounds.indexOf(target) >= 0);
          if (tokOk) {
            if (phonemes && phonemes.length) {
              if (pat.finalSounds && pat.finalSounds.indexOf(target) >= 0 && (!pat.sounds || pat.sounds.indexOf(target) < 0)) matched = phonemes[phonemes.length - 1] === target;
              else if (pos === 'first') matched = phonemes[0] === target;
              else if (pos === 'last') matched = phonemes[phonemes.length - 1] === target;
              else matched = true;
            } else {
              matched = true;
            }
          }
        } else if (phonemes && phonemes.length) {
          if (pat.phonemeCluster && hasL1PhonemeCluster(phonemes, pat.phonemeCluster)) matched = true;
          if (!matched && pat.sounds && pat.sounds.length) {
            for (var s = 0; s < pat.sounds.length; s++) {
              var p = pat.sounds[s];
              if (pos === 'first') { if (phonemes[0] === p) matched = true; }
              else if (pos === 'last') { if (phonemes[phonemes.length - 1] === p) matched = true; }
              else { if (phonemes.indexOf(p) >= 0) matched = true; }
            }
          }
          if (!matched && pat.finalSounds && pat.finalSounds.indexOf(phonemes[phonemes.length - 1]) >= 0) matched = true;
        } else if (pat.phonemeCluster) {
          if (hasL1OrthographicCluster(rawWord, pat.phonemeCluster) || (target && target.length > 2 && hasL1OrthographicCluster(target, pat.phonemeCluster))) matched = true;
        } else if (pat.wordRegex && ((word && pat.wordRegex.test(word)) || (cleanTarget && cleanTarget.length > 1 && pat.wordRegex.test(cleanTarget)))) {
          matched = true;
        }
        if (pat.confusionPairs && pat.confusionPairs.length && resps.length) {
          for (var c = 0; c < pat.confusionPairs.length; c++) {
            var exp = pat.confusionPairs[c][0], sub = pat.confusionPairs[c][1];
            for (var r = 0; r < resps.length; r++) {
              var resp = resps[r];
              if (resp === target) continue;
              if (target === exp && resp === sub) {
                matched = true;
                directSub = true;
              } else if (target && exp && typeof sub === 'string' && resp) {
                if (sub) {
                  var subOk = (target.indexOf(exp) >= 0 && resp === target.replace(exp, sub))
                    || (pos === 'last' && target.length >= exp.length && target.slice(-exp.length) === exp && resp === target.slice(0, -exp.length) + sub);
                  if (subOk) {
                    matched = true;
                    directSub = true;
                  }
                } else {
                  var omFirst = (pos !== 'last' && target.indexOf(exp) === 0 && target.length > exp.length) ? target.slice(exp.length) : '';
                  var omLast = (pos !== 'first' && target.length > exp.length && target.slice(-exp.length) === exp) ? target.slice(0, -exp.length) : '';
                  var omAny = (pos === 'any' && target.indexOf(exp) >= 0 && target.length > exp.length) ? target.replace(exp, '') : '';
                  if ((omFirst && resp === omFirst) || (omLast && resp === omLast) || (omAny && resp === omAny)) {
                    matched = true;
                    directSub = true;
                  }
                }
              }
            }
          }
        }
        if (matched && pat.phonemeCluster === 'final' && !singleSound && target.length >= 3 && resps.length) {
          for (var fc = 0; fc < resps.length; fc++) {
            if (resps[fc] === target.slice(0, -1)) { directSub = true; break; }
          }
        }
        if (!matched) return;
        hits.push({ id: pat.id, label: pat.label, directSub: directSub });
        if (directSub) itemDirect = true;
      });

      var isTransferItem = hits.length > 0;
      var isFirstTry = !!(it.correct && it.firstTry);
      var isRetryResolved = !!(it.correct && !it.firstTry);
      var isMissed = !it.correct;
      if (isTransferItem) {
        transferTotal++;
        if (isFirstTry) transferFirstTry++;
        else if (isRetryResolved) transferResolvedOnRetry++;
        else transferMissed++;
        if (it.helpLevel != null && isFinite(Number(it.helpLevel)) && Number(it.helpLevel) > 0) {
          transferHelpSum += Number(it.helpLevel);
          transferHelpCount++;
        }
      } else {
        sharedTotal++;
        if (isFirstTry) sharedFirstTry++;
        else if (isMissed) sharedMissed++;
      }

      if (isFirstTry) return;
      checked.push(it);
      if (isTransferItem) {
        if (itemDirect) directCount++;
        hits.forEach(function (h) {
          var pat = null;
          for (var p = 0; p < lang.patterns.length; p++) {
            if (lang.patterns[p].id === h.id) { pat = lang.patterns[p]; break; }
          }
          if (!pat) return;
          if (!byPatternMap[pat.id]) {
            byPatternMap[pat.id] = { id: pat.id, label: pat.label, examplePair: pat.examplePair, note: pat.note, count: 0, directCount: 0, words: [] };
          }
          byPatternMap[pat.id].count++;
          if (h.directSub) byPatternMap[pat.id].directCount++;
          var wLabel = String(it.word || it.target || '').trim();
          if (wLabel && byPatternMap[pat.id].words.indexOf(wLabel) < 0 && byPatternMap[pat.id].words.length < 8) {
            byPatternMap[pat.id].words.push(wLabel);
          }
        });
        matchedItems.push({ word: String(it.word || ''), target: String(it.target || ''), responses: Array.isArray(it.responses) ? it.responses.slice(0, 6) : [], activity: String(it.activity || ''), patterns: hits, directSubstitution: itemDirect });
      }
    });
    var byPattern = Object.keys(byPatternMap).map(function (k) { return byPatternMap[k]; }).sort(function (a, b) {
      return (b.directCount - a.directCount) || (b.count - a.count);
    });
    var classificationMode = phonemeResolved > 0 && fallbackResolved === 0
      ? 'phonemes'
      : (phonemeResolved > 0 && fallbackResolved > 0 ? 'mixed' : 'spelling_fallback');
    return {
      language: { code: lang.code, name: lang.name, nativeName: lang.nativeName, dir: lang.dir || l1DirOf(lang.code), summary: lang.summary },
      allScoredCount: allScored,
      classificationMode: classificationMode,
      phonemeResolvedCount: phonemeResolved,
      split: {
        sharedTotal: sharedTotal,
        sharedFirstTry: sharedFirstTry,
        sharedPct: sharedTotal > 0 ? Math.round((sharedFirstTry / sharedTotal) * 100) : null,
        sharedMissed: sharedMissed,
        transferTotal: transferTotal,
        transferFirstTry: transferFirstTry,
        transferPct: transferTotal > 0 ? Math.round((transferFirstTry / transferTotal) * 100) : null,
        transferResolvedOnRetry: transferResolvedOnRetry,
        transferMissed: transferMissed,
        transferAvgHelpLevel: transferHelpCount > 0 ? Math.round((transferHelpSum / transferHelpCount) * 10) / 10 : null,
      },
      totalChecked: checked.length,
      matchedCount: matchedItems.length,
      directSubstitutionCount: directCount,
      byPattern: byPattern,
      matchedItems: matchedItems,
      guardrail: L1_GUARDRAIL,
      sources: lang.sources.slice(),
    };
  }

  // 2026-12-08 (round 6): the one sound-bridge language the results name. A Word Sounds file made with a
  // home-language sound bridge says which language in its saved result; the reader carries it as session.soundBridge
  // (two or three lower-case letters). '' when the results name none, or name two different languages. It is a
  // setting of the file, not a fact about the student.
  function soundBridgeOfSessions(sessions) {
    var found = '';
    var mixed = false;
    (Array.isArray(sessions) ? sessions : []).forEach(function (s) {
      var code = s && typeof s.soundBridge === 'string' ? s.soundBridge.trim().toLowerCase() : '';
      if (!/^[a-z]{2,3}$/.test(code)) return;
      if (found && found !== code) mixed = true;
      found = found || code;
    });
    return mixed ? '' : found;
  }

  // opts.chosen: the language the teacher picked for these results earlier in this tab ('' is "None selected");
  // leave it out when the teacher has not picked. opts.onChoose(code) hears each pick. The caller keeps the pick in
  // memory only: this card never saves it.
  function renderL1TransferCard(doc, sessions, opts) {
    if (!doc) return null;
    var items = collectWordSoundsItems(sessions);
    var missedOrRetry = items.filter(function (it) { return !it.correct || !it.firstTry; });
    if (!missedOrRetry.length) return null;
    // 2026-12-07: made-up follow-up words ("shib") stay out of the contrast practice packet this card can make.
    var l1MadeUp = Object.create(null);
    items.forEach(function (it) { if (it.transferType === 'made-up' && it.word) l1MadeUp[String(it.word).trim().toLowerCase()] = true; });

    var fold = doc.createElement('details');
    fold.className = 'goal-fold no-print';
    fold.id = 'learner-l1-lens';
    var sum = doc.createElement('summary');
    sum.textContent = 'Home language sound lens (optional)';
    fold.appendChild(sum);

    var wrap = doc.createElement('div');
    wrap.className = 'l1-lens-body';
    var intro = doc.createElement('p');
    intro.className = 'hint';
    intro.textContent = 'Optional instructional lens for phonics and sound items (stays in this tab only, never saved or exported). Select a home language to compare shared-sound accuracy against English contrasts that are less common in that language.';
    wrap.appendChild(intro);

    var field = doc.createElement('div');
    field.className = 'field';
    var lbl = doc.createElement('label');
    var selId = 'learner-l1-select';
    lbl.setAttribute('for', selId);
    lbl.textContent = 'Home language';
    var sel = doc.createElement('select');
    sel.id = selId;
    sel.setAttribute('data-l1-lens-select', '1');
    var blank = doc.createElement('option');
    blank.value = '';
    blank.textContent = 'None selected';
    sel.appendChild(blank);
    var offered = Object.create(null);
    listL1Languages().forEach(function (lang) {
      var opt = doc.createElement('option');
      opt.value = lang.code;
      opt.setAttribute('data-l1-dir', lang.dir || l1DirOf(lang.code));
      opt.textContent = lang.name + ' (' + lang.nativeName + ')';
      sel.appendChild(opt);
      offered[String(lang.code)] = String(lang.name || '');
    });
    field.appendChild(lbl);
    field.appendChild(sel);
    wrap.appendChild(field);

    // 2026-12-08 (round 6): where the list starts. The teacher's own pick in this tab comes first, "None selected"
    // included. With no pick yet, results that name exactly one sound-bridge language, one this list offers, start
    // with that language, and a line under the list says why. Otherwise nothing is selected, as before.
    var teacherPicked = !!opts && typeof opts.chosen === 'string';
    var bridgeCode = teacherPicked ? '' : soundBridgeOfSessions(sessions);
    var why = null;
    if (teacherPicked) {
      if (opts.chosen && offered[opts.chosen] !== undefined) sel.value = opts.chosen;
    } else if (bridgeCode && offered[bridgeCode]) {
      sel.value = bridgeCode;
      why = doc.createElement('p');
      why.className = 'hint';
      why.id = 'learner-l1-why';
      why.setAttribute('data-l1-lens-why', '1');
      why.textContent = ((Array.isArray(sessions) ? sessions.length : 0) > 1
        ? 'Chosen because these results include a file made with the ' + offered[bridgeCode] + ' sound bridge.'
        : 'Chosen because this file was made with the ' + offered[bridgeCode] + ' sound bridge.') + ' You can change it.';
      sel.setAttribute('aria-describedby', why.id);
      wrap.appendChild(why);
    }

    var out = doc.createElement('div');
    out.setAttribute('data-l1-lens-output', '1');
    out.setAttribute('role', 'status');
    wrap.appendChild(out);

    var resolvedLookup = opts && typeof opts.lookupPhonemes === 'function' ? opts.lookupPhonemes : null;
    var phonemeLoadStarted = false;
    function triggerPhonemeLoad(redrawOnReady) {
      if (resolvedLookup || phonemeLoadStarted || !opts || typeof opts.ensurePhonemeLookup !== 'function') return;
      phonemeLoadStarted = true;
      try {
        Promise.resolve(opts.ensurePhonemeLookup()).then(function (fn) {
          if (typeof fn === 'function') {
            resolvedLookup = fn;
            if (redrawOnReady && sel.value) draw();
          }
        }).catch(function () {});
      } catch (_) {}
    }

    function draw() {
      while (out.firstChild) out.removeChild(out.firstChild);
      if (!sel.value) {
        out.removeAttribute('data-l1-lang');
        out.removeAttribute('data-l1-dir');
        return;
      }
      if (!resolvedLookup) triggerPhonemeLoad(true);
      var rep = analyzeL1Transfer(sel.value, sessions, resolvedLookup ? { lookupPhonemes: resolvedLookup } : undefined);
      if (!rep) return;

      var langDir = (rep.language && rep.language.dir) || l1DirOf(rep.language && rep.language.code);
      out.setAttribute('data-l1-lang', String((rep.language && rep.language.code) || ''));
      out.setAttribute('data-l1-dir', langDir);

      if (rep.language && rep.language.summary) {
        var langHead = doc.createElement('p');
        langHead.className = 'hint';
        langHead.setAttribute('data-l1-lang-summary', '1');
        var nameStrong = doc.createElement('strong');
        nameStrong.textContent = String(rep.language.name || '');
        langHead.appendChild(nameStrong);
        if (rep.language.nativeName) {
          langHead.appendChild(doc.createTextNode(' ('));
          var nativeSpan = doc.createElement('span');
          nativeSpan.setAttribute('lang', String(rep.language.code || ''));
          nativeSpan.setAttribute('dir', langDir);
          nativeSpan.textContent = String(rep.language.nativeName);
          langHead.appendChild(nativeSpan);
          langHead.appendChild(doc.createTextNode(')'));
        }
        langHead.appendChild(doc.createTextNode(': ' + String(rep.language.summary)));
        out.appendChild(langHead);
      }

      // 1. Shared-sound vs. L1-contrast accuracy + modifiability split.
      if (rep.split && (rep.split.sharedTotal > 0 || rep.split.transferTotal > 0)) {
        var sp = rep.split;
        var parts = [];
        if (sp.sharedTotal > 0) {
          parts.push('Shared sounds: ' + sp.sharedFirstTry + ' of ' + sp.sharedTotal + ' (' + sp.sharedPct + '%) first-try');
        }
        if (sp.transferTotal > 0) {
          var modBits = [];
          if (sp.transferResolvedOnRetry > 0) modBits.push(sp.transferResolvedOnRetry + ' resolved on retry');
          if (sp.transferAvgHelpLevel != null) modBits.push('avg help step ' + sp.transferAvgHelpLevel);
          var modStr = modBits.length ? ' (' + modBits.join(', ') + ')' : '';
          parts.push(rep.language.name + ' contrast sounds: ' + sp.transferFirstTry + ' of ' + sp.transferTotal + ' (' + sp.transferPct + '%) first-try' + modStr);
        }
        var splitP = doc.createElement('p');
        splitP.setAttribute('data-l1-split', '1');
        splitP.textContent = parts.join(' \u00b7 ') + '.';
        out.appendChild(splitP);
        var splitGuard = doc.createElement('p');
        splitGuard.className = 'hint';
        splitGuard.setAttribute('data-l1-guardrail-inline', '1');
        splitGuard.textContent = 'Transfer from the home language is expected and is not a sign of a disability.';
        out.appendChild(splitGuard);
      }

      var lead = doc.createElement('p');
      if (rep.matchedCount > 0) {
        var subNote = rep.directSubstitutionCount > 0
          ? ' (' + rep.directSubstitutionCount + ' with a direct predicted sound substitution)'
          : '';
        lead.textContent = rep.matchedCount + ' of ' + rep.totalChecked + ' missed or retried phonics and sound items involve English sound contrasts that are less common in ' + rep.language.name + subNote + '.';
      } else {
        lead.textContent = 'None of the ' + rep.totalChecked + ' missed or retried phonics and sound items matched the documented ' + rep.language.name + ' sound transfer patterns.';
      }
      out.appendChild(lead);

      if (rep.byPattern.length) {
        var ul = doc.createElement('ul');
        rep.byPattern.forEach(function (pat) {
          var li = doc.createElement('li');
          var wordsTxt = pat.words.length ? ' (items: ' + pat.words.join(', ') + ')' : '';
          var dirTxt = pat.directCount > 0 ? ' [direct substitution seen on ' + pat.directCount + ']' : '';
          li.textContent = pat.label + ' \u2014 ' + pat.count + (pat.count === 1 ? ' item' : ' items') + wordsTxt + dirTxt + '. ' + pat.note;
          ul.appendChild(li);
        });
        out.appendChild(ul);

        // 2. Closed-loop 1-click follow-up packet button for these contrast words.
        if (opts && typeof opts.onLaunchFollowup === 'function') {
          var focusWords = [];
          rep.byPattern.forEach(function (pat) {
            (pat.words || []).forEach(function (w) {
              if (/^[a-z]{2,16}$/i.test(w) && !l1MadeUp[w.toLowerCase()] && focusWords.indexOf(w.toLowerCase()) < 0 && focusWords.length < 16) {
                focusWords.push(w.toLowerCase());
              }
            });
          });
          if (focusWords.length) {
            var actRow = doc.createElement('p');
            actRow.className = 'row';
            var fBtn = doc.createElement('button');
            fBtn.type = 'button';
            fBtn.className = 'btn btn-small';
            fBtn.setAttribute('data-l1-followup', '1');
            fBtn.textContent = 'Make contrast practice packet (' + focusWords.length + (focusWords.length === 1 ? ' word' : ' words') + ')';
            fBtn.addEventListener('click', function () {
              var spec = {
                target: 'word_sounds',
                href: 'packets-make.html',
                name: rep.language.name + ' sound contrast practice',
                draft: {
                  kind: 'word_sounds',
                  title: rep.language.name + ' Sound Contrast Practice',
                  words: focusWords,
                  activities: ['isolation', 'sound_sort', 'blending'],
                },
              };
              opts.onLaunchFollowup(spec);
            });
            actRow.appendChild(fBtn);
            out.appendChild(actRow);
          }
        }
      }

      var guard = doc.createElement('p');
      guard.className = 'hint';
      guard.textContent = rep.guardrail + ' Sources: ' + rep.sources.join('; ') + '.';
      out.appendChild(guard);
    }

    fold.addEventListener('toggle', function () {
      if (!fold.open) return;
      // A language that was selected before the fold was opened (the file's, or the teacher's earlier pick) is drawn now.
      if (sel.value && !out.firstChild) draw();
      else triggerPhonemeLoad(true);
    });
    sel.addEventListener('change', function () {
      // The teacher's own pick: the line that explained the starting language goes, and the caller is told, so a
      // redraw keeps the pick ("None selected" too).
      if (why) {
        if (why.parentNode) why.parentNode.removeChild(why);
        sel.removeAttribute('aria-describedby');
        why = null;
      }
      if (opts && typeof opts.onChoose === 'function') { try { opts.onChoose(String(sel.value || '')); } catch (_) {} }
      draw();
    });
    fold.appendChild(wrap);
    return fold;
  }

  var api = {
    VERSION: VERSION,
    MTSS_EXPORT_KIND: MTSS_EXPORT_KIND,
    MTSS_EXPORT_VERSION: MTSS_EXPORT_VERSION,
    TOOL_LABELS: Object.assign({}, TOOL_LABELS),
    parseMathFact: parseMathFact,
    parseItemSupports: parseItemSupports,
    detectWordSoundsPattern: detectWordSoundsPattern,
    normalizeMazeForm: normalizeMazeForm,
    nextMazeParallelForm: nextMazeParallelForm,
    interleaveItems: interleaveItems,
    analyzeFollowup: analyzeFollowup,
    launchFollowupDraft: launchFollowupDraft,
    analyzeUdlSupports: analyzeUdlSupports,
    summarizeReadAlong: summarizeReadAlong,
    buildStudentProgressSummary: buildStudentProgressSummary,
    mtssTierOf: mtssTierOf,
    buildMtssTriageExport: buildMtssTriageExport,
    buildMtssCsv: buildMtssCsv,
    buildTierFollowupSpecs: buildTierFollowupSpecs,
    formatMtssHuddleText: formatMtssHuddleText,
    renderMtssHuddleCard: renderMtssHuddleCard,
    renderFollowupCard: renderFollowupCard,
    hubFilterLinkForSpec: hubFilterLinkForSpec,
    renderProgressSummaryCard: renderProgressSummaryCard,
    listL1Languages: listL1Languages,
    getL1Language: getL1Language,
    analyzeL1Transfer: analyzeL1Transfer,
    renderL1TransferCard: renderL1TransferCard,
  };

  root.AlloPacketFollowup = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
