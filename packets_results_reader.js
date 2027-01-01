// Reads the results files that practice files and checks save, and adds them up.
// One plain script for a browser page (window.AlloPacketResults) and for node (module.exports).
// It has no imports and calls nothing on the network: it is handed a file's TEXT and returns plain
// objects. It keeps nothing.
//
// It reads the two files a practice file or a check saves (packetCsv in
// word_sounds_take_home_loader.js): the CSV "alloflow-packet-result/1" and the take-home JSON
// (schemaVersion 1 to 3). The reading rules are the ones the dashboard's importer uses
// (student_analytics_module.js, TAKE-HOME RESULTS IMPORT). tests/packets_results_page.test.js runs
// both on the same files and compares what they return, so change the two together.
// Nothing from a file is ever run, and nothing here builds markup: callers show text as text.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-packet-results-reader/1';
  var FORMAT = 'alloflow-packet-result/1';
  var RESULT_KIND = 'alloflow-take-home-result';
  var BUNDLE_KIND = 'alloflow-packet-results-bundle';
  var BUNDLE_VERSION = 1;
  var MAX_BYTES = 2 * 1024 * 1024;   // one student file
  var MAX_MATH_WORK_BYTES = 8 * 1024 * 1024; // saved math-work/1 HTML snapshots (matches work_record.js)
  var MAX_TEACHER_BYTES = 16 * 1024 * 1024; // private class history, including the locked envelope
  var MAX_FILES = 500;               // one drop
  var MAX_ITEMS = 600;               // one result
  var MAX_SESSIONS = 5000;           // one page
  // 2026-11-23, the note "same_answer" on a check (Aaron's rule, a note only: the score is as counted). At least SAME_MIN
  // answers given, at least SAME_SHARE of them the same answer, and at least half of those not right (so a check whose right
  // answers are often the same, as with four ink colors, gets no note when the child was right).
  var SAME_MIN = 8, SAME_SHARE = 0.8;
  var MIN_GROUP = 5;                 // learners needed before a "middle of this group" is shown
  var MIN_GROUP_HALF = 10;           // learners needed before its "middle half" is shown too (from 5 it moves with one learner)
  var NO_NAME = 'No name typed';
  var COLUMNS = ['format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner', 'started_local', 'finished_local', 'duration_s',
    'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target', 'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'];
  // A check (mode "check"; files saved before 2026-11-12 say "probe") has two more cells in every item row, after "flag".
  var PROBE_COLUMNS = ['digits_correct', 'digits_possible'];
  // Optional named fields on the full and offline Guided Reading returns.
  // Keep the original required columns and the original order of extra cells.
  var READING_COLUMNS = ['route', 'content_version', 'scoring_rule', 'attempted_at', 'new_item', 'story_form', 'story_passed',
    'attempt_number', 'review_key', 'item_prompt', 'item_stimulus', 'step_coverage'];
  // 2026-12-07: teach_kind, taught_from and missed_sound are read when a file has columns of those names (found by name, in any place).
  // 2026-12-25: recall_ms carries per-item math fact latency in milliseconds.
  var HELP_COLUMNS = ['help_mode', 'help_level', 'steps_seen', 'modeled_first', 'sound_source', 'phase', 'part', 'taught_sound', 'picked_sound', 'teach_supports', 'transfer_type', 'items_after_teaching',
    'teach_kind', 'taught_from', 'missed_sound', 'recall_ms'];
  // Both file values are a check. Inside this reader (and in what it keeps on the device) a check is mode 'probe'.
  function isCheckMode(value) { return value === 'check' || value === 'probe'; }
  // 2026-11-13: four columns appended (append only: every earlier column keeps its place and its meaning).
  // accuracy_pct stays correct / items given (unreached items count); accuracy_of_attempted_pct is correct / items
  // attempted, the one to read for a timed check. active_s is the time on the items, when the file has it.
  var SUMMARY_COLUMNS = ['learner', 'date', 'measure', 'form', 'score', 'score_unit', 'accuracy_pct', 'first_try_pct', 'items_given', 'items_attempted',
    'duration_s', 'flags', 'session_id', 'packet_id', 'packet_version', 'integrity', 'source_file', 'title', 'measure_name', 'accuracy_of_attempted_pct', 'active_s'];
  // Activity -> skill strand, with the English names. A copy of SKILL_STRANDS and ACTIVITY_SKILLS in
  // word_sounds_core.js (and of _AC_WS_STRANDS / _AC_WS_ACTIVITIES in the dashboard), which this page
  // does not load. tests/packets_results_page.test.js fails when the copies differ.
  var STRANDS = [
    ['syllables_rhyme', 'Syllables and rhyme'],
    ['hearing_sounds', 'Hearing sounds'],
    ['letters_sounds', 'Letters and sounds'],
    ['spelling', 'Spelling'],
    ['reading_words', 'Reading words'],
    ['reading_sentences', 'Reading sentences'],
  ];
  var OTHER_STRAND = ['other', 'Other activities'];
  var ACTIVITIES = {
    rhyming: ['Rhyme Time', 'syllables_rhyme'],
    syllable_counting: ['Syllable Claps', 'syllables_rhyme'],
    syllable_blending: ['Syllable Blending', 'syllables_rhyme'],
    word_families: ['Word Families', 'syllables_rhyme'],
    isolation: ['Find Sounds', 'hearing_sounds'],
    sound_sort: ['Sound Sort', 'hearing_sounds'],
    blending: ['Blend Sounds', 'hearing_sounds'],
    segmentation: ['Break it Down', 'hearing_sounds'],
    counting: ['Sound Counting', 'hearing_sounds'],
    manipulation: ['Sound Swap', 'hearing_sounds'],
    mapping: ['Sound Mapping', 'letters_sounds'],
    letter_tracing: ['Letter Trace', 'letters_sounds'],
    missing_letter: ['Missing Letter', 'spelling'],
    orthography: ['Sight & Spell', 'spelling'],
    word_scramble: ['Word Scramble', 'spelling'],
    spelling_bee: ['Spelling Bee', 'spelling'],
    decoding: ['Read & Match', 'reading_words'],
    read_sentence: ['Finish the Sentence', 'reading_sentences'],
    sentence_match: ['Picture the Sentence', 'reading_sentences'],
    read_passage: ['Read the Story', 'reading_sentences'],
  };
  // Math fact PRACTICE (packet_math_practice_builder.js), a group of its own. Not a Word Sounds
  // strand, so it is not in the two copies above; never a check. A copy of _AC_MATH_FACT_STRANDS /
  // _AC_MATH_FACT_ACTIVITIES in the dashboard: tests/packets_results_page.test.js compares them.
  var MATH_STRANDS = [['math_facts', 'Math facts']];
  var MATH_ACTIVITIES = {
    math_ccc: ['Cover, copy, compare', 'math_facts'],
    math_rehearsal: ['Fact rehearsal', 'math_facts'],
  };
  // Vocabulary questions (packet_vocab_builder.js, 2026-11-12), a group of their own like the math facts. A copy of
  // _AC_VOCAB_STRANDS / _AC_VOCAB_ACTIVITIES in the dashboard: tests/packet_vocab_adapter.test.js compares them.
  // A vocabulary check is a check here (its score is the number right); VOCAB_MEASURES names it.
  var VOCAB_STRANDS = [['vocabulary', 'Vocabulary']];
  var VOCAB_ACTIVITIES = {
    vocab_meaning: ['Word to meaning', 'vocabulary'],
    vocab_word: ['Meaning to word', 'vocabulary'],
    vocab_blank: ['Fill the blank', 'vocabulary'],
    vocab_picture: ['Word to picture', 'vocabulary'],
    vocab_picture_word: ['Picture to word', 'vocabulary'],
  };
  var VOCAB_MEASURES = { vocab_items: 'Vocabulary check', sound_skills_check: 'Sound skills check', sound_check: 'Sound skills check', word_reading_cat: 'Adaptive word reading check' };
  var SYMBOL_MEASURES = { symbol_naming: 'Symbol naming check' };
  var SYMBOL_STRANDS = [['symbol_naming', 'Symbol naming']];
  var SYMBOL_ACTIVITIES = {
    symbol_runner: ['Symbol runner', 'symbol_naming'],
  };
  var READ_ALONG_STRANDS = [['read_along', 'Read along']];
  var READ_ALONG_ACTIVITIES = {
    read_along: ['Read along', 'read_along'],
  };
  var EXTENDED_STRANDS = [
    ['visual_math', 'Visual math'],
    ['stem_labs', 'STEM labs'],
    ['choice_writing', 'Choice, sort & writing'],
    ['life_skills', 'Life skills & transition'],
    ['aac_sel', 'AAC & focus toolkits'],
    ['literacy_fluency', 'Literacy fluency & Maze'],
    ['word_study_morphology', 'Word study & morphology'],
    ['comprehension_strategy', 'Guided comprehension'],
    ['grammar_syntax', 'Grammar & academic syntax'],
    ['hs_reading_placement', 'HS reading placement'],
    ['hs_math_placement', 'Grades 6\u201312 math placement'],
    ['math_secondary', 'Grades 6\u201312 interactive math'],
    ['guided_pathway', 'Guided Reading Pathway'],
    ['compiled_activities', 'Compiled activities'],
  ];
  var EXTENDED_ACTIVITIES = {
    plank_build: ['Build the bridge word', 'spelling'],
    pattern_match: ['Match a word pattern', 'reading_words'],
    star_spell: ['Starlight spelling', 'spelling'],
    vocab_build: ['Word parts', 'vocabulary'],
    vocab_context: ['Word meaning in context', 'vocabulary'],
    vocab_apply: ['Apply a word meaning', 'vocabulary'],
    math_bridge: ['Bridge to ten', 'math_facts'],
    math_family: ['Fact families', 'math_facts'],
    math_missing: ['Find the missing number', 'math_facts'],
    concept_sort: ['Concept Sort', 'choice_writing'],
    sequence_order: ['Sequencing & Timeline', 'choice_writing'],
    tiered_writing: ['Tiered Writing', 'choice_writing'],
    choice_board: ['UDL Choice Board', 'choice_writing'],
    maze_reading: ['Maze Reading', 'literacy_fluency'],
    manip_base_ten: ['Base-10 Blocks', 'visual_math'],
    manip_fraction_bars: ['Fraction Bars', 'visual_math'],
    manip_number_line: ['Number Line', 'visual_math'],
    manip_balance_scale: ['Balance Scale', 'visual_math'],
    manip_clock: ['Analog Clock & Elapsed Time', 'visual_math'],
    manip_area_model: ['Area Model & Partial Products', 'visual_math'],
    math_studio_worksheet: ['Math Intervention Studio Worksheet', 'visual_math'],
    math_visual_routine: ['Visual Math Lesson', 'visual_math'],
    math_visual_practice: ['Visual Math Practice', 'visual_math'],
    math_studio_check: ['Math Intervention Studio Check', 'visual_math'],
    math_pathway: ['Guided Math Pathway', 'visual_math'],
    guided_math_pathway: ['Guided Math Pathway', 'visual_math'],
    math_pathway_story: ['Math story problem', 'visual_math'],
    math_ten_frame: ['Complete a tray of ten', 'visual_math'],
    math_clock: ['Read and set a clock', 'visual_math'],
    math_length: ['Measure a length', 'visual_math'],
    math_groups: ['Count equal groups', 'visual_math'],
    math_sequence: ['Extend a number pattern', 'visual_math'],
    math_fraction: ['Name a fraction', 'visual_math'],
    math_equivalent: ['Build equivalent fractions', 'visual_math'],
    stem_circuit: ['Circuit Lab', 'stem_labs'],
    stem_data_explorer: ['Data Explorer Lab', 'stem_labs'],
    stem_geometry_grid: ['Geometry Grid Lab', 'stem_labs'],
    stem_forces_lever: ['Forces & Simple Machines Lab', 'stem_labs'],
    life_money: ['Making Change & Budgeting', 'life_skills'],
    life_transit: ['Transit & Schedules', 'life_skills'],
    life_kitchen: ['Kitchen & Home Routines', 'life_skills'],
    sound_check: ['Sound Skills Check', 'hearing_sounds'],
    sound_skills_check: ['Sound Skills Check', 'hearing_sounds'],
    word_reading_cat: ['Word Reading Check', 'hearing_sounds'],
    life_laundry: ['Laundry & Care Sorting', 'life_skills'],
    life_signs: ['Community & Emergency Signs', 'life_skills'],
    life_calendar: ['Calendar & Appointment Planning', 'life_skills'],
    aac_board: ['AAC Communication Board', 'aac_sel'],
    sel_first_then: ['First-Then & Checklist', 'aac_sel'],
    sel_task_chunks: ['Step-by-Step Task Breakdown', 'aac_sel'],
    sel_focus_timer: ['Visual Focus Timer', 'aac_sel'],
    sel_calm_toolkit: ['Calm-Down Strategy Cards', 'aac_sel'],
    sel_udl_reflect: ['UDL Reflection & Goal Check', 'aac_sel'],
    compiled_quiz: ['Quiz Activity', 'compiled_activities'],
    compiled_math: ['Math Problem Set', 'compiled_activities'],
    exit_ticket: ['Offline Exit Ticket', 'compiled_activities'],
    compiled_cloze: ['Fill-in-the-Blank Activity', 'compiled_activities'],
    branching_adventure: ['Branching Adventure', 'compiled_activities'],
    anchor_study: ['Anchor Study Guide', 'compiled_activities'],
    playlist_roadmap: ['Unit Roadmap', 'compiled_activities'],
    nwf: ['Nonsense Word Fluency (NWF)', 'literacy_fluency'],
    lnf: ['Letter Naming Fluency (LNF)', 'literacy_fluency'],
    ran: ['Rapid Automatized Naming (RAN)', 'literacy_fluency'],
    orf: ['Oral Reading Fluency (ORF)', 'literacy_fluency'],
    cbm_nwf: ['Nonsense Word Fluency (NWF)', 'literacy_fluency'],
    cbm_lnf: ['Letter Naming Fluency (LNF)', 'literacy_fluency'],
    cbm_ran: ['Rapid Automatized Naming (RAN)', 'literacy_fluency'],
    cbm_orf: ['Oral Reading Fluency (ORF)', 'literacy_fluency'],
    morph_model: ['Morphology Worked Model', 'word_study_morphology'],
    morph_peel: ['Morpheme Peel', 'word_study_morphology'],
    morph_meaning: ['Meaning from Parts', 'word_study_morphology'],
    morph_build: ['Build the Word', 'word_study_morphology'],
    morph_context: ['Context Sentence Transfer', 'word_study_morphology'],
    morph_syllable_sort: ['Syllable Split & Sort', 'word_study_morphology'],
    comp_model: ['Comprehension Strategy Model', 'comprehension_strategy'],
    comp_passage_item: ['Guided Comprehension', 'comprehension_strategy'],
    comp_evidence_click: ['Evidence Spotlight', 'comprehension_strategy'],
    comp_reflect: ['Strategy Reflection', 'comprehension_strategy'],
    comp_organizer: ['Graphic Organizer', 'comprehension_strategy'],
    gram_model: ['Grammar Rule Model', 'grammar_syntax'],
    gram_spot: ['Spot the Structure', 'grammar_syntax'],
    gram_clause_build: ['Build the Clause', 'grammar_syntax'],
    gram_choice: ['Choose the Edit', 'grammar_syntax'],
    gram_sort: ['Sort by Function', 'grammar_syntax'],
    gram_paragraph_edit: ['Paragraph Editing', 'grammar_syntax'],
    gram_clause_tag: ['Visual Clause Tagging', 'grammar_syntax'],
    hs_placement_item: ['Reading Placement Item', 'hs_reading_placement'],
    hs_placement_summary: ['Reading Track Summary', 'hs_reading_placement'],
    math_placement_item: ['Math Placement Item', 'hs_math_placement'],
    math_placement_summary: ['Math Track Summary', 'hs_math_placement'],
    math_sec_rational: ['Rational Numbers & Operations', 'math_secondary'],
    math_sec_algebra: ['Proportional Reasoning & Linear Algebra', 'math_secondary'],
    math_sec_geometry: ['Linear Relationships, Geometry & Data', 'math_secondary'],
    pathway_step: ['Guided Reading Pathway', 'guided_pathway'],
    pathway_needs_teacher: ['Needs 5-Min Teacher Lesson', 'guided_pathway'],
    pathway_oral_wcpm: ['Oral reading observation', 'guided_pathway'],
    pathway_warmup: ['Reading warm-up', 'guided_pathway'],
    pathway_placement: ['Quick Placement', 'guided_pathway'],
    pathway_cer_write: ['Quick Evidence Write', 'guided_pathway'],
    // Waves 2-3 (2026-12-26): Deep Academic Vocabulary & Science-of-Reading Phonics adapters
    vocab_example_sort: ['Example or not?', 'vocabulary'],
    vocab_context_clue: ['Context-clue detective', 'vocabulary'],
    vocab_word_parts: ['Word parts & meaning', 'vocabulary'],
    vocab_own_it: ['Own it (sentence writing)', 'vocabulary'],
    heart_words: ['Heart Words', 'reading_words'],
    word_chain: ['Word Chaining', 'reading_words'],
    decodable_transfer: ['Connected Decodable Text', 'reading_sentences'],
    contrast_warmup: ['Sound Contrast Warm-Up', 'hearing_sounds'],
    sound_box_dictation: ['Sound-Box Dictation', 'spelling'],
    cognate_match: ['Bilingual Cognate Detective', 'vocabulary'],
    typing_practice: ['Typing Practice', 'typing'],
  };
  var EXTENDED_MEASURES = {
    maze_correct_3m: 'CBM-Maze (3 min)',
    concept_sort: 'Concept Sort check',
    sequence_order: 'Sequencing check',
    manip_base_ten: 'Base-10 Blocks check',
    manip_fraction_bars: 'Fraction Bars check',
    manip_number_line: 'Number Line check',
    manip_balance_scale: 'Balance Scale check',
    manip_clock: 'Analog Clock & Elapsed Time check',
    manip_area_model: 'Area Model & Partial Products check',
    stem_circuit: 'Circuit Lab check',
    stem_data_explorer: 'Data Explorer check',
    stem_geometry_grid: 'Geometry Lab check',
    stem_forces_lever: 'Forces & Simple Machines check',
    life_money: 'Money & Budgeting check',
    life_transit: 'Transit Schedule check',
    life_kitchen: 'Kitchen Routines check',
    life_laundry: 'Laundry Sorting check',
    life_signs: 'Community Signs check',
    life_calendar: 'Calendar & Appointment Planning check',
    compiled_quiz: 'Quiz check',
    compiled_math: 'Math set check',
    compiled_cloze: 'Cloze check',
    audio_companion: 'Audio Companion check',
    nwf: 'Nonsense Word Fluency (NWF)',
    nwf_cls: 'Nonsense Word Fluency (NWF)',
    lnf: 'Letter Naming Fluency (LNF)',
    ran: 'Rapid Automatized Naming (RAN)',
    orf: 'Oral Reading Fluency (ORF)',
    cbm_nwf_cls: 'Nonsense Word Fluency (NWF)',
    cbm_lnf_lpm: 'Letter Naming Fluency (LNF)',
    cbm_ran_sec: 'Rapid Automatized Naming (RAN)',
    cbm_ran_ipm: 'Rapid Automatized Naming (RAN), stopped early',
    cbm_orf_wcpm: 'Oral Reading Fluency (ORF)',
    morphology_items: 'Morphology & Word Study check',
    comprehension_items: 'Guided Comprehension check',
    grammar_items: 'Grammar & Academic Syntax check',
    hs_reading_placement: 'HS Reading 3-Strand Placement Check',
    hs_math_placement: 'Grades 6\u201312 3-Strand Math Placement Check',
    math_secondary_items: 'Grades 6\u201312 Interactive Math check',
    math_visual_routine: 'Visual Math Lesson check',
    math_visual_practice: 'Visual Math Practice check',
    math_studio_check: 'Math Intervention Studio check',
    guided_pathway: 'Guided Reading Pathway',
    heart_words_items: 'Heart Words check',
    word_chain_items: 'Word Chaining check',
    sound_box_dictation_items: 'Sound-Box Dictation check',
    cognate_match_items: 'Bilingual Cognate check',
  };
  var EXTENDED_MEASURE_UNITS = {
    maze_correct_3m: 'items_correct',
    audio_companion: 'items_correct',
    word_reading_cat: 'tier_1_to_8',
    sound_skills_check: 'items_correct',
    sound_check: 'items_correct',
    nwf: 'cls_per_min',
    nwf_cls: 'cls_per_min',
    lnf: 'lpm',
    ran: 'seconds',
    orf: 'wcpm',
    cbm_nwf_cls: 'cls_per_min',
    cbm_lnf_lpm: 'lpm',
    cbm_ran_sec: 'seconds',
    cbm_ran_ipm: 'items_per_min',
    cbm_orf_wcpm: 'wcpm',
    morphology_items: 'items_correct',
    comprehension_items: 'items_correct',
    grammar_items: 'items_correct',
    hs_reading_placement: 'items_correct',
    hs_math_placement: 'items_correct',
    math_secondary_items: 'items_correct',
    math_studio_check: 'items_correct',
    compiled_math: 'items_correct',
    guided_pathway: 'milestone_1_to_16',
    heart_words_items: 'items_correct',
    word_chain_items: 'items_correct',
    sound_box_dictation_items: 'items_correct',
    cognate_match_items: 'items_correct',
  };
  var EXTENDED_UNITS = {
    wcpm: 'words correct per minute',
    cls_per_min: 'correct letter sounds per minute',
    lpm: 'letters per minute',
    seconds: 'seconds',
    items_per_min: 'items named correctly per minute',
    tier_1_to_8: 'decoding step (1–8)',
    milestone_1_to_10: 'milestone step (1–10)',
    milestone_1_to_16: 'milestone step (1–16)',
    levels_solid: 'sound items right',
  };
  var LITERACY_CBM_MEASURES = { nwf: true, nwf_cls: true, lnf: true, ran: true, orf: true, cbm_nwf_cls: true, cbm_lnf_lpm: true, cbm_ran_sec: true, cbm_ran_ipm: true, cbm_orf_wcpm: true };
  // Every group a practice result is counted in, in the order they are shown.
  var GROUPS = STRANDS.concat(MATH_STRANDS, VOCAB_STRANDS, SYMBOL_STRANDS, READ_ALONG_STRANDS, EXTENDED_STRANDS, [OTHER_STRAND]);
  // The check measures and their units, named as the check files name them (packet_check_builder.js
  // MEASURES, and check_unit_* in the take-home loader). The test compares these too.
  var MEASURES = { quantity_discrimination: 'Quantity Discrimination', missing_number: 'Missing Number', math_dcpm: 'Math Fluency' };
  var UNITS = { items_correct: 'items correct', digits_correct_per_minute: 'digits correct per minute' };
  // The unit each of those measures is scored in: used only when a file has lost its score line.
  var MEASURE_UNITS = { quantity_discrimination: 'items_correct', missing_number: 'items_correct', math_dcpm: 'digits_correct_per_minute' };
  var FIRST_TRY_UNIT = 'first-try percent';
  // Why a file was not counted, in plain words.
  var REASONS = {
    empty: 'This file is empty.',
    too_big: 'This file is larger than 2 MB. A results file is much smaller.',
    teacher_too_big: 'This teacher file exceeds 16 MiB. Keep the original and open a smaller class file.',
    web_page: 'This is a web page, not a results file. It may be the practice file itself. The results file is the one a student saves at the end.',
    pause_file: 'This is a private student pause file, not a finished return. No results were changed. To continue, the student should open the matching activity (or open this Continue file in the student launcher) and save a finished results file when done.',
    reading_partial: 'This is an unfinished Your turn reading sample, not a finished return. To finish, the student should reopen the matching Your turn HTML and choose Continue unfinished work. A teacher can review a shared partial sample in Returns on Teacher reading plans; it does not count as finished.',
    reading_return: 'This is a Your turn reading sample return. Import it in Returns on the matching Teacher reading plan (packets-reading-plan.html) instead of Add up results.',
    save_file: 'This is a save file from the AlloFlow app, not a results file from a practice file or a check.',
    not_results: 'This is not a results file from a practice file or a check.',
    newer: 'This results file was saved by a newer version than this page can read.',
    no_items: 'This results file has no answers in it.',
    nothing_done: 'Nothing was answered in this results file.',
    unreadable: 'This file could not be read.',
  };

  // ---------------------------------------------------------------------------
  // Small tools
  // ---------------------------------------------------------------------------
  function own(object, key) { return !!object && Object.prototype.hasOwnProperty.call(object, key); }
  // Only text and numbers are read from a file; anything else reads as empty.
  function scalar(value) {
    return typeof value === 'string' ? value : typeof value === 'number' && isFinite(value) ? String(value) : '';
  }
  // One line of plain text: control characters out, spaces collapsed, clipped.
  function text(value, max) {
    var source = scalar(value).slice(0, 4000);
    var out = '';
    for (var i = 0; i < source.length; i++) { var code = source.charCodeAt(i); out += code < 32 || code === 127 ? ' ' : source.charAt(i); }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 80);
  }
  // A lower-case id made of letters, digits and underscores; never a name every object has.
  function idOf(value, max) {
    var id = text(value, max || 40).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    return id && !(id in {}) ? id : '';
  }
  // 2026-12-07: a sound as the sound skills files name it (sh, oo_short, th): lower-case letters, digits and
  // underscores, at most 12, or ''. Used for the row fields added on this date and for links into the maker.
  function soundKey(value) {
    var k = text(value, 16).toLowerCase();
    return /^[a-z][a-z0-9_]{0,11}$/.test(k) && !(k in {}) ? k : '';
  }
  // 2026-12-08 (round 6): the language of the home-language sound bridge a Word Sounds file was made with, as the
  // file's saved result names it (packet.soundBridge): two or three lower-case letters, or ''. Anything else reads
  // as ''. It is a setting of the file, as the help mode is; it is not a fact about the student.
  function bridgeCode(value) {
    var k = typeof value === 'string' ? value.trim().toLowerCase() : '';
    return /^[a-z]{2,3}$/.test(k) ? k : '';
  }
  // The one sound-bridge language a list of results names (session.soundBridge), or '' when the results name none,
  // or name two different languages. A result that names no language does not count against the others.
  function soundBridgeOf(sessions) {
    var found = '';
    var mixed = false;
    (Array.isArray(sessions) ? sessions : []).forEach(function (s) {
      var code = s && typeof s === 'object' ? bridgeCode(s.soundBridge) : '';
      if (!code) return;
      if (found && found !== code) mixed = true;
      found = found || code;
    });
    return mixed ? '' : found;
  }
  // The activities whose misses can lead to a teaching moment.
  var TEACHABLE_ACTIVITIES = { isolation: true, blending: true, segmentation: true, manipulation: true };
  // A number, or null. Text that is not a number, true, false and objects are null.
  function number(value) {
    if (typeof value === 'string') { if (value.trim() === '') return null; value = Number(value); }
    return typeof value === 'number' && isFinite(value) ? value : null;
  }
  // A whole number from 0 to max, or null.
  function whole(value, max) {
    var n = number(value);
    return n === null ? null : Math.max(0, Math.min(max || 1000000, Math.round(n)));
  }
  // The leading apostrophe that guards = + - @ | (including after leading whitespace) or control chars comes off on read.
  function unguard(cell) {
    cell = cell == null ? '' : String(cell);
    return /^'(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(cell) ? cell.slice(1) : cell;
  }
  function yes(value) { return /^(1|true|yes|y)$/i.test(text(value, 8)); }
  // A cell as every results file writes it (the same rules as _acCsvCell in the dashboard): always
  // quoted, " doubled, and text a spreadsheet would run as a formula gets a leading apostrophe.
  function csvCell(value) {
    var cell = value == null ? '' : String(value);
    if (typeof value === 'string' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(cell)) cell = "'" + cell;
    return '"' + cell.replace(/"/g, '""') + '"';
  }

  // CSV text to rows of cells. Reads the BOM, CRLF or LF, quoted cells with commas, line breaks and
  // doubled quotes, a "sep=" first line, and a spreadsheet's re-save that used ; or tab or dropped
  // the quotes.
  function parseCsv(source) {
    source = source == null ? '' : String(source);
    if (source.charCodeAt(0) === 0xFEFF) source = source.slice(1);
    var delimiter = '';
    var hint = /^sep=(.)\r?\n/i.exec(source);
    if (hint) { delimiter = hint[1]; source = source.slice(hint[0].length); }
    if (!delimiter) {
      var counts = { ',': 0, ';': 0, '\t': 0 };
      var inside = false;
      for (var k = 0; k < source.length && k < 20000; k++) {
        var ch = source.charAt(k);
        if (ch === '"') inside = !inside;
        else if (!inside && (ch === '\n' || ch === '\r')) break;
        else if (!inside && own(counts, ch)) counts[ch]++;
      }
      delimiter = counts[';'] > counts[','] && counts[';'] >= counts['\t'] ? ';' : counts['\t'] > counts[','] ? '\t' : ',';
    }
    var rows = [];
    var row = [];
    var cell = '';
    var quoted = false;
    for (var i = 0; i < source.length; i++) {
      var c = source.charAt(i);
      if (quoted) {
        if (c !== '"') cell += c;
        else if (source.charAt(i + 1) === '"') { cell += '"'; i++; }
        else quoted = false;
      } else if (c === '"' && cell === '') quoted = true;
      else if (c === delimiter) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && source.charAt(i + 1) === '\n') i++;
        row.push(cell); cell = '';
        rows.push(row); row = [];
        if (rows.length >= 5000) return rows;
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (v) { return v !== ''; }); });
  }

  // The practice file's own short hash (hashText in the take-home loader), kept the same so its
  // values compare.
  function fnv1a(source) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < source.length; i++) { h ^= source.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  // SHA-256 of the UTF-8 bytes, made by the browser. '' where the browser cannot make it.
  async function sha256(source) {
    try {
      var cryptoApi = (typeof globalThis !== 'undefined' && globalThis.crypto) || (typeof window !== 'undefined' && window.crypto);
      var Encoder = (typeof TextEncoder !== 'undefined' && TextEncoder) || (typeof window !== 'undefined' && window.TextEncoder);
      if (!cryptoApi || !cryptoApi.subtle || !Encoder) return '';
      var digest = await cryptoApi.subtle.digest('SHA-256', new Encoder().encode(source));
      return Array.prototype.map.call(new Uint8Array(digest), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
    } catch (_) { return ''; }
  }
  // A stamp such as 2026-11-12T23:30:05-05:00 is the learner's wall clock, so it is read as written:
  // the reader's time zone cannot move the date. An older file's UTC stamp (ends in Z) is turned
  // into this device's local time.
  function stamp(value) {
    var source = text(value, 40);
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(source);
    if (!m) return 0;
    var utc = m[4] != null && /Z$/i.test(source);
    var d = utc ? new Date(source) : new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), m[4] != null ? Number(m[4]) : 12, Number(m[5]) || 0, Number(m[6]) || 0);
    if (isNaN(d.getTime())) return 0;
    if (!utc && (d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3]))) return 0;
    return d.getFullYear() >= 2000 && d.getFullYear() <= 2100 ? d.getTime() : 0;
  }
  // A spreadsheet that saved the file again may have rewritten its dates its own way: 11/16/2026 9:10 (US),
  // 16/11/2026 09:10 or 16.11.2026 09:10 (Europe). Such a date is read only when the order is not in doubt: a
  // number above 12, dots (day first), the finish date in the name the file was saved under, or the file's own
  // duration fitting one order only (or both orders giving the same days). Otherwise 0, and the file's
  // last-changed date stands in with its note. values: [finished, started, ...] as in raw.stamps.
  var SHEET_DATE = /^(\d{1,2})([\/.\-])(\d{1,2})\2(\d{4}|\d{2})(?:[ T,]+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([ap])\.?m\.?)?)?$/i;
  function sheetParts(value) {
    var m = SHEET_DATE.exec(text(value, 40));
    if (!m) return null;
    var hour = m[5] != null ? Number(m[5]) : 12;
    if (m[8]) { if (hour < 1 || hour > 12) return null; hour = hour % 12 + (m[8].toLowerCase() === 'p' ? 12 : 0); }
    return { a: Number(m[1]), b: Number(m[3]), dots: m[2] === '.', year: Number(m[4]) + (m[4].length === 2 ? 2000 : 0), hour: hour, minute: Number(m[6]) || 0, second: Number(m[7]) || 0 };
  }
  function sheetTime(p, dayFirst) {
    var month = dayFirst ? p.b : p.a, day = dayFirst ? p.a : p.b;
    if (p.hour > 23 || p.minute > 59 || p.second > 59) return 0;
    var d = new Date(p.year, month - 1, day, p.hour, p.minute, p.second);
    if (isNaN(d.getTime()) || d.getMonth() !== month - 1 || d.getDate() !== day) return 0;
    return p.year >= 2000 && p.year <= 2100 ? d.getTime() : 0;
  }
  function sheetStamp(values, fileName, durationS) {
    var parts = (values || []).map(sheetParts);
    var found = parts.filter(Boolean);
    if (!found.length) return 0;
    var fits = [false, true].filter(function (dayFirst) { return found.every(function (p) { return sheetTime(p, dayFirst) > 0 && !(p.dots && !dayFirst); }); });
    if (fits.length === 2 && !found.every(function (p) { return p.a === p.b; })) {
      // The finish date in the saved name (<title>__<learner>__2026-11-16.csv), when the finish date is in the file.
      var names = text(fileName, 120).match(/__\d{4}-\d{2}-\d{2}(?!\d)/g);
      var named = names && parts[0] ? names[names.length - 1].slice(2) : '';
      var byName = named ? fits.filter(function (dayFirst) { return localDate(sheetTime(parts[0], dayFirst)) === named; }) : [];
      // Start to finish as the file states it (whole seconds; a spreadsheet drops the seconds, a clock change moves an hour).
      var byDuration = parts[0] && parts[1] && durationS !== null && durationS !== undefined && durationS !== '' && isFinite(Number(durationS))
        ? fits.filter(function (dayFirst) { return Math.abs((sheetTime(parts[0], dayFirst) - sheetTime(parts[1], dayFirst)) / 1000 - Number(durationS)) <= 3720; }) : fits;
      fits = byName.length === 1 ? byName : byDuration.length === 1 ? byDuration : [];
    }
    if (fits.length < 1) return 0;
    for (var i = 0; i < parts.length; i++) if (parts[i]) return sheetTime(parts[i], fits[0]);
    return 0;
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function localDate(ms) {
    var d = new Date(ms);
    return !ms || isNaN(d.getTime()) ? '' : d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
  }
  // The file's activity ids are the take-home activity ids. The math practice ids show under
  // "Math facts"; any other id is kept and shows under "Other activities"; an unusable one becomes 'unknown'.
  function activityId(value) { return idOf(value, 40) || 'unknown'; }
  function activityName(id, title) {
    if (own(ACTIVITIES, id)) return ACTIVITIES[id][0];
    if (title) return title;
    if (own(MATH_ACTIVITIES, id)) return MATH_ACTIVITIES[id][0];
    if (own(VOCAB_ACTIVITIES, id)) return VOCAB_ACTIVITIES[id][0];
    if (own(SYMBOL_ACTIVITIES, id)) return SYMBOL_ACTIVITIES[id][0];
    if (own(READ_ALONG_ACTIVITIES, id)) return READ_ALONG_ACTIVITIES[id][0];
    if (own(EXTENDED_ACTIVITIES, id)) return EXTENDED_ACTIVITIES[id][0];
    if (!id || id === 'unknown') return 'Activity not recorded';
    var plain = String(id).replace(/_/g, ' ').trim();
    return plain.charAt(0).toUpperCase() + plain.slice(1);
  }
  function strandOf(id) { return own(ACTIVITIES, id) ? ACTIVITIES[id][1] : own(MATH_ACTIVITIES, id) ? MATH_ACTIVITIES[id][1] : own(VOCAB_ACTIVITIES, id) ? VOCAB_ACTIVITIES[id][1] : own(SYMBOL_ACTIVITIES, id) ? SYMBOL_ACTIVITIES[id][1] : own(READ_ALONG_ACTIVITIES, id) ? READ_ALONG_ACTIVITIES[id][1] : own(EXTENDED_ACTIVITIES, id) ? EXTENDED_ACTIVITIES[id][1] : OTHER_STRAND[0]; }
  // A file that folds a few new facts in among known ones (math_rehearsal; any file whose item ids end
  // in -new or -known) is counted again for the new ones: most of its items are known facts, so the
  // overall first-try count says little about how the new ones are going.
  var MAX_MISSED = 8;
  function roleOf(it) { var id = String(it.itemId || '').toLowerCase(); return /-new$/.test(id) ? 'new' : /-known$/.test(id) ? 'known' : ''; }
  function newKnown() { return { items: 0, firstTry: 0, missed: [], knownItems: 0, knownFirstTry: 0 }; }
  // 2026-11-17: a Symbol Runner item with something to ignore says in its id whether the two agree: "-match" or "-conflict"
  // (files made from that day; older files have neither).
  function agreeOf(it) { var m = /-(match|conflict)(?:-new|-known)?$/.exec(String(it.itemId || '').toLowerCase()); return m ? m[1] : ''; }
  function median(list) {
    if (!list.length) return null;
    var a = list.slice().sort(function (x, y) { return x - y; }), mid = a.length >> 1;
    return Math.round(a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2);
  }
  // The typical recall time a file states ({ items, medianMs }), or null.
  function cleanRecall(r) {
    if (!r || typeof r !== 'object') return null;
    var items = whole(r.items, 9999), ms = whole(r.medianMs, 86400000);
    return items && ms !== null ? { items: items, medianMs: ms } : null;
  }
  function addNewKnown(into, from) {
    into.items += from.items; into.firstTry += from.firstTry; into.knownItems += from.knownItems; into.knownFirstTry += from.knownFirstTry;
    from.missed.forEach(function (word) { if (into.missed.indexOf(word) < 0 && into.missed.length < MAX_MISSED) into.missed.push(word); });
    return into;
  }

  // ---------------------------------------------------------------------------
  // One answer, and the score block of a check
  // ---------------------------------------------------------------------------
  var OBSERVATION_COLUMNS = 'recorded_at writing_support oral_use oral_rule oral_form oral_confirmed oral_timing passage_words oral_phrasing oral_expression oral_retell words_read oral_errors self_corrections accuracy_pct untimed oral_seconds wcpm practice_wcpm earlier_wcpm'.split(' ');
  function observationCells(get) {
    var row = {};
    OBSERVATION_COLUMNS.forEach(function (k) { row[k === 'recorded_at' ? 'recordedAt' : k] = get(k); });
    return row;
  }

  // Do not infer reading speed from accuracy, a passage length, or an older
  // writer's bare rate. Preserve an earlier report for human review.
  function readObservation(item, row) {
    item.scored = false;
    if (typeof row.recordedAt === 'string' && Number.isFinite(Date.parse(row.recordedAt))) item.recordedAt = text(row.recordedAt, 40);
    if (item.activity === 'pathway_cer_write') {
      item.writing_support = /^(?:independent|read_aloud|help|dictated)$/.test(row.writing_support) ? row.writing_support : 'unspecified';
      if (row.prompt) item.prompt = text(row.prompt, 220);
      return;
    }
    function integer(n, min, max) {
      n = number(n);
      return Number.isInteger(n) && n >= min && n <= max ? n : null;
    }
    var use = text(row.oral_use, 20);
    var rate = integer(row.wcpm, 0, 600);
    var earlier = integer(row.earlier_wcpm != null && row.earlier_wcpm !== '' ? row.earlier_wcpm : row.earlierWcpm, 0, 600);
    var untimed = row.untimed === true || yes(row.untimed) || /(?:^|;)untimed:(?:true|1)(?:;|$)/.test(item.supports);
    var words = integer(row.words_read, 1, 2000);
    var errors = integer(row.oral_errors, 0, words == null ? 0 : words);
    var seconds = integer(row.oral_seconds, 1, 60);
    var accuracy = integer(row.accuracy_pct, 0, 100);
    var count = integer(row.passage_words, 1, 2000);
    var corrections = integer(row.self_corrections, 0, (words || 0) - (errors || 0));
    var timed = use === 'first' || use === 'reread';
    var reported = use === 'reread' ? integer(row.practice_wcpm, 0, 600) : rate;
    var verified = row.oral_rule === 'oral-reading/2' && (row.oral_confirmed === true || yes(row.oral_confirmed)) &&
      /^(?:first|reread|untimed|supported|listen)$/.test(use) && item.recordedAt && Date.parse(item.recordedAt) <= Date.now() &&
      (use === 'listen' || (words != null && errors != null && corrections != null && words <= count &&
        accuracy === Math.round(100 * (words - errors) / words))) &&
      (timed ? !untimed && /^(?:timer|watch)$/.test(row.oral_timing) && seconds != null &&
        reported === Math.round(60 * (words - errors) / seconds) : untimed && seconds == null && rate == null);
    item.oral_use = verified ? use : 'earlier';
    item.untimed = !verified || untimed;
    if (accuracy != null) item.accuracy_pct = accuracy;
    if (!verified) {
      if (rate != null || earlier != null) item.earlierWcpm = rate != null ? rate : earlier;
      return;
    }
    item.oral_rule = row.oral_rule;
    item.oral_confirmed = true;
    item.oral_timing = timed ? row.oral_timing : 'none';
    item.oral_form = text(row.oral_form, 60);
    item.passage_words = count;
    ['oral_phrasing', 'oral_expression', 'oral_retell'].forEach(function (k) { item[k] = idOf(row[k], 32); });
    if (use !== 'listen') {
      item.words_read = words;
      item.oral_errors = errors;
      item.self_corrections = corrections;
    }
    if (timed) item.oral_seconds = seconds;
    if (use === 'first') item.wcpm = reported;
    if (use === 'reread') item.practice_wcpm = reported;
  }

  function makeItem(raw) {
    var activity = activityId(raw.activity);
    // 2026-11-23: a read-along page's answers hold "read" or "played" and then the student's answers to its
    // "Check your understanding" questions, typed ones up to 240 characters: those are kept whole.
    // An exit ticket carries a full question, a choice or a written answer and an optional key.
    var ticket = activity === 'exit_ticket';
    var writing = activity === 'pathway_cer_write';
    var reflection = activity === 'comp_reflect';
    var observation = writing || activity === 'pathway_oral_wcpm';
    var pathway = activity === 'pathway_step' || activity === 'pathway_needs_teacher' || activity === 'pathway_placement' || activity === 'guided_math_pathway' || observation;
    var vocabChoice = activity === 'vocab_meaning' || activity === 'vocab_apply' || activity === 'vocab_context';
    var answerMax = activity === 'tiered_writing' ? 560
      : writing ? 400
      : (activity === 'read_along' || reflection || activity === 'choice_board') ? 260
      : ticket ? 240
      : (pathway || vocabChoice) ? 200
      : activity === 'vocab_own_it' ? 120 : 40;
    // Math worksheets, visual lessons, and Studio checks use the word column for a complete problem, including story questions.
    var mathPrompt = activity === 'math_studio_worksheet' || activity === 'math_visual_routine' || activity === 'math_visual_practice' || activity === 'math_studio_check' || activity === 'guided_math_pathway' || activity.indexOf('manip_') === 0;
    var longPrompt = activity === 'tiered_writing' || activity === 'choice_board' || activity === 'vocab_own_it' || activity === 'vocab_context_clue' || activity === 'vocab_example_sort' || activity === 'decodable_transfer';
    var promptMax = ticket ? 500 : (mathPrompt || longPrompt) ? 160 : (pathway ? 200 : 40);
    var responses = (Array.isArray(raw.responses) ? raw.responses : []).slice(0, 8).map(function (r) { return text(r, answerMax); }).filter(Boolean);
    if (writing || reflection) {
      var answer = Array.isArray(raw.responses) && raw.responses.length ? raw.responses[0] : raw.readingRecord && raw.readingRecord.response;
      responses = typeof answer === 'string' && answer.length ? [answer.slice(0, reflection ? 1400 : 400)] : [];
    }
    var tries = Math.max(0, Math.min(99, Math.floor(Number(raw.tries)) || 0));
    var flag = idOf(raw.flag, 40);
    // 2026-11-17: a check's item set aside at a pause ("paused", done in the JSON) or left when the time ran out ("time_up", which may
    // now keep what was typed) is not an answer: never attempted, never right, as the check's own score counts it.
    var setAside = flag === 'paused' || flag === 'time_up';
    // Earlier Quick Check files could count a written answer as correct.
    var correct = !observation && !reflection && !setAside && !(ticket && raw.scored === false) && raw.correct === true;
    var part = text(raw.part, 20).toLowerCase();
    if (part !== 'pretest' && part !== 'teaching' && part !== 'posttest' && part !== 'transfer') part = '';
    var item = { n: whole(raw.n, 9999) || 0, itemId: text(raw.itemId, 80), activity: activity, activityTitle: text(raw.activityTitle, 60),
      word: text(raw.word, promptMax), target: text(raw.target, (ticket || vocabChoice) ? 200 : (pathway || mathPrompt || longPrompt ? 120 : 40)), responses: responses, correct: correct, firstTry: correct && raw.firstTry === true, tries: tries,
      // Letter Trace, teaching moments and unscored items are practice: counted apart, never graded.
      practice: observation || reflection || raw.scored === false || activity === 'letter_tracing' || activity === 'pathway_placement' || part === 'teaching',
      attempted: !setAside && (raw.done === true || tries > 0 || responses.length > 0 || correct),
      timeMs: whole(raw.timeMs, 86400000) || 0, supports: text(raw.supports, 200), flag: flag,
      digitsCorrect: whole(raw.digitsCorrect), digitsPossible: whole(raw.digitsPossible) };
    if (observation) readObservation(item, raw.readingRecord || raw);
    if (writing && raw.prompt) item.prompt = text(raw.prompt, 220);
    if (/^pathway_(?:step|needs_teacher)$/.test(activity)) {
      if (/^(?:coverage-2|practice-2|legacy)$/.test(raw.rule)) item.rule = raw.rule;
      if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(raw.timestamp || '')) item.timestamp = text(raw.timestamp, 32);
      if (raw.newItem != null && raw.newItem !== '') item.newItem = raw.newItem === true || yes(raw.newItem);
      if (raw.sequence) item.sequence = whole(raw.sequence, 999999);
      if (raw.reviewKey) item.reviewKey = text(raw.reviewKey, 100);
      if (raw.storyForm) item.storyForm = text(raw.storyForm, 12);
      if (raw.storyPassed === true || yes(raw.storyPassed)) item.storyPassed = true;
      if (raw.prompt) item.prompt = text(raw.prompt, 200);
      if (raw.stimulus) item.stimulus = text(raw.stimulus, 240);
    }
    if (part) item.part = part;
    var helpMode = text(raw.helpMode, 20);
    var hasHelpLevel = raw.helpLevel !== '' && raw.helpLevel != null && isFinite(Number(raw.helpLevel));
    if (helpMode || hasHelpLevel) {
      item.helpMode = helpMode;
      item.helpLevel = hasHelpLevel ? Math.max(0, Math.min(5, Math.round(Number(raw.helpLevel)))) : null;
      item.stepsSeen = Array.isArray(raw.stepsSeen)
        ? raw.stepsSeen.map(function (s) { return text(s, 20); }).filter(Boolean).slice(0, 8)
        : text(raw.stepsSeen, 120).split('>').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 8);
      item.modeledFirst = raw.modeledFirst === true || yes(raw.modeledFirst);
    }
    var teachRaw = raw.teach && typeof raw.teach === 'object' ? raw.teach : null;
    var taughtSound = text(raw.taughtSound || (teachRaw && teachRaw.sound), 16).toLowerCase();
    var pickedSound = text(raw.pickedSound || (teachRaw && teachRaw.picked), 16).toLowerCase();
    var supportsUsed = Array.isArray(raw.supportsUsed)
      ? raw.supportsUsed.map(function (s) { return text(s, 32); }).filter(Boolean).slice(0, 12)
      : (teachRaw && Array.isArray(teachRaw.supports))
        ? teachRaw.supports.map(function (s) { return text(s, 32); }).filter(Boolean).slice(0, 12)
        : text(raw.teachSupports, 200).split('>').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 12);
    if (taughtSound) {
      item.taughtSound = taughtSound;
      if (pickedSound) item.pickedSound = pickedSound;
      if (supportsUsed.length) item.supportsUsed = supportsUsed;
      if (teachRaw || part === 'teaching' || supportsUsed.length) {
        item.teach = {
          sound: taughtSound,
          picked: pickedSound || null,
          at: teachRaw && Number.isInteger(teachRaw.at) ? teachRaw.at : null,
          supports: supportsUsed.slice(),
        };
      }
    }
    var transferType = text(raw.transferType, 20).toLowerCase();
    if (transferType === 'nonword') transferType = 'made-up';
    if (transferType === 'near' || transferType === 'farther' || transferType === 'made-up') item.transferType = transferType;
    var itemsAfterTeaching = whole(raw.itemsAfterTeaching, 200);
    if (itemsAfterTeaching != null && itemsAfterTeaching >= 1) item.itemsAfterTeaching = itemsAfterTeaching;
    // 2026-12-07: three more row fields from the student file. Each is kept only where it belongs and only when it
    // is one of the known values; a file without them (every file saved before this date) reads as before.
    // teachKind on a teaching row: full (the 3-step teaching moment), short (a one-step reminder), adult (no teaching
    // was given: the sound was already taught twice and missed again). taughtFrom on a follow-up row: the activity
    // where the miss that led to teaching happened. missedSound on a missed row: the sound the miss points to.
    var teachKind = text(raw.teachKind, 16).toLowerCase();
    if ((part === 'teaching' && (teachKind === 'full' || teachKind === 'short' || teachKind === 'adult')) || teachKind === 'needs_teacher') item.teachKind = teachKind;
    var taughtFrom = idOf(raw.taughtFrom, 40);
    if ((part === 'transfer' || part === 'posttest') && own(TEACHABLE_ACTIVITIES, taughtFrom)) item.taughtFrom = taughtFrom;
    var missedSound = soundKey(raw.missedSound);
    if (missedSound && !correct && part !== 'teaching' && part !== 'transfer' && part !== 'posttest') {
      item.missedSound = missedSound;
      if (!item.pickedSound && soundKey(pickedSound) && pickedSound !== missedSound) item.pickedSound = pickedSound;
    }
    var soundSource = text(raw.soundSource, 20);
    if (soundSource === 'teacher' || soundSource === 'dictionary') item.soundSource = soundSource;
    if (Array.isArray(raw.phonemes) && raw.phonemes.length) {
      item.phonemes = raw.phonemes.map(function (p) { return text(p, 12); }).filter(Boolean).slice(0, 24);
    }
    var phase = text(raw.phase, 60);
    if (phase) item.phase = phase;
    if (raw.recallMs !== '' && raw.recallMs != null && isFinite(Number(raw.recallMs)) && Number(raw.recallMs) >= 0) {
      item.recallMs = whole(raw.recallMs, 86400000);
    }
    var skillIdVal = text(raw.skillId, 64);
    if (skillIdVal) item.skillId = skillIdVal;
    var skillTitleVal = text(raw.skillTitle, 100);
    if (skillTitleVal) item.skillTitle = skillTitleVal;
    var matKindVal = idOf(raw.matKind, 40);
    if (matKindVal) item.matKind = matKindVal;
    if (raw.matUsed === true) item.matUsed = true;
    var partsFilledVal = whole(raw.partsFilled, 200);
    if (partsFilledVal != null && partsFilledVal > 0) item.partsFilled = partsFilledVal;
    var columnDiagVal = idOf(raw.columnDiag, 48);
    if (columnDiagVal) item.columnDiag = columnDiagVal;
    // readObservation already validated current records, including a timed
    // zero. Keep legacy display metadata without promoting an unverified
    // rate, reread or untimed observation to a first reading.
    if (activity === 'pathway_oral_wcpm' && item.oral_use === 'earlier') {
      var oralSup = Object.create(null);
      String(item.supports || '').split(';').forEach(function (part) {
        var ix = part.indexOf(':');
        if (ix <= 0) return;
        var k = String(part.slice(0, ix) || '').trim().toLowerCase();
        if (k && !(k in {})) oralSup[k] = String(part.slice(ix + 1)).trim();
      });
      var rawWcpm = (raw.wcpm !== '' && raw.wcpm != null) ? raw.wcpm : oralSup.wcpm;
      var wcpmVal = number(rawWcpm);
      if (item.earlierWcpm == null && Number.isInteger(wcpmVal) && wcpmVal >= 0 && wcpmVal <= 600) item.earlierWcpm = wcpmVal;
      var rawAcc = (raw.accuracy_pct !== '' && raw.accuracy_pct != null)
        ? raw.accuracy_pct
        : ((raw.accuracyPct !== '' && raw.accuracyPct != null) ? raw.accuracyPct : oralSup.oral_acc);
      var accVal = whole(rawAcc, 100);
      if (accVal !== null) item.accuracy_pct = accVal;
      var rawSc = (raw.self_corrections !== '' && raw.self_corrections != null)
        ? raw.self_corrections
        : ((raw.selfCorrections !== '' && raw.selfCorrections != null) ? raw.selfCorrections : oralSup.sc);
      var scVal = whole(rawSc, 2000);
      if (scVal !== null) item.self_corrections = scVal;
    }
    if (Array.isArray(raw.questionMeta) && raw.questionMeta.length) {
      var qmOut = [];
      raw.questionMeta.slice(0, 12).forEach(function (qm) {
        if (!qm || typeof qm !== 'object') return;
        var entry = { n: whole(qm.n, 20) || (qmOut.length + 1), id: text(qm.id, 40), page: whole(qm.page, 200) || 1,
          prompt: text(qm.prompt, 240), kind: text(qm.kind, 16) || 'open' };
        var sk = text(qm.skill, 40);
        if (sk) entry.skill = sk;
        var hm = text(qm.helpMode, 20);
        if (hm) entry.helpMode = hm;
        if (qm.helpLevel !== '' && qm.helpLevel != null && isFinite(Number(qm.helpLevel))) {
          entry.helpLevel = Math.max(0, Math.min(5, Math.round(Number(qm.helpLevel))));
        }
        var ss = Array.isArray(qm.stepsSeen)
          ? qm.stepsSeen.map(function (s) { return text(s, 20); }).filter(Boolean).slice(0, 8)
          : text(qm.stepsSeen, 120).split('>').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 8);
        if (ss.length) entry.stepsSeen = ss;
        var src = text(qm.source, 40);
        if (src) entry.source = src;
        qmOut.push(entry);
      });
      if (qmOut.length) item.questionMeta = qmOut;
    }
    return item;
  }
  // 2026-11-23: what the pages of a read-along hold, counted from the answers (tally puts it on the result as readAlong;
  // null when the result has no read-along page). A page's first answer is "read" (the student started something on the
  // page) or "played" (the file turned to the page and read it aloud by itself); the rest are the answers to its "Check
  // your understanding" questions: "2: the words typed", "1: Mia (right)", "1: Mia (right, try 2)", "1: Soup (not right)",
  // "1: Soup (not right, 3 tries)". Anything else is kept as plain text. Nothing here is a score.
  // { pages, read, played, timeMs, answers, byPage: [{ page, word, answers: [{ question, text, result, tries }] }] }
  // result: 'right', 'not_right', or '' (typed words, or a choice with no keyed answer). A typed answer that itself ends
  // in "(right)" cannot be told from a choice: the file does not say which kind of question it was.
  var READ_ALONG_ANSWER_MAX = 240;
  // The answer most often given on a check, when it is a sign of guessing (see SAME_MIN); otherwise null.
  // { answer, count, of, wrong }: the answer as first written, how many gave it, of how many answers, how many of those were not right.
  function sameAnswerOf(items) {
    var given = [], counts = Object.create(null), shown = Object.create(null), best = '', bestN = 0;
    (items || []).forEach(function (it) {
      if (!it || it.practice || !it.attempted || !it.responses || !it.responses.length) return;
      var raw = String(it.responses[it.responses.length - 1]).trim(), a = raw.toLowerCase();
      if (!a) return;
      given.push({ a: a, right: !!it.correct });
      counts[a] = (counts[a] || 0) + 1;
      if (!(a in shown)) shown[a] = raw;
      if (counts[a] > bestN) { bestN = counts[a]; best = a; }
    });
    if (given.length < SAME_MIN || bestN < Math.ceil(given.length * SAME_SHARE)) return null;
    var wrong = given.filter(function (g) { return g.a === best && !g.right; }).length;
    if (wrong * 2 < bestN) return null;
    return { answer: shown[best].slice(0, 40), count: bestN, of: given.length, wrong: wrong };
  }
  // CBM-Maze 3-consecutive-error discontinue caution (non-destructive: note only, never alters score).
  function mazeCeilingOf(items) {
    var streak = 0, scoredIdx = 0;
    for (var i = 0; i < (items || []).length; i++) {
      var it = items[i];
      if (!it || it.practice || !it.attempted) continue;
      scoredIdx++;
      if (!it.correct) {
        streak++;
        if (streak === 3) {
          return {
            ceilingItem: it.n > 0 ? it.n : scoredIdx,
            itemId: text(it.itemId, 80),
            word: text(it.word, 40),
          };
        }
      } else {
        streak = 0;
      }
    }
    return null;
  }
  function readAlongAnswer(entry) {
    var numbered = /^(\d{1,2}): ([\s\S]+)$/.exec(entry);
    var body = numbered ? numbered[2] : entry;
    var mark = numbered ? /^([\s\S]+) \((?:(right)(?:, try (\d{1,3}))?|(not right)(?:, (\d{1,3}) tries)?)\)$/.exec(body) : null;
    return { question: numbered ? Number(numbered[1]) : null, text: (mark ? mark[1] : body).slice(0, READ_ALONG_ANSWER_MAX),
      result: !mark ? '' : mark[2] ? 'right' : 'not_right', tries: !mark ? null : Number(mark[3] || mark[5]) || 1 };
  }
  function readAlongOf(items) {
    var pages = 0, read = 0, played = 0, timeMs = 0, answers = 0, byPage = [];
    var fluencyReads = null, prosodyChecks = null, trickyWords = [];
    (items || []).forEach(function (it) {
      if (!it || it.activity !== 'read_along') return;
      pages++;
      timeMs += it.timeMs || 0;
      var rest = it.responses;
      if (rest[0] === 'read') { read++; rest = rest.slice(1); } else if (rest[0] === 'played') { played++; rest = rest.slice(1); }
      var qAnswers = [];
      (rest || []).forEach(function (entry) {
        var s = String(entry == null ? '' : entry).trim();
        if (!s) return;
        if (/^fluency_reads:/i.test(s)) {
          var cm = /cold(?:Sec)?\s*[:=]\s*(\d+)/i.exec(s);
          var wm = /warm(?:Sec)?\s*[:=]\s*(\d+)/i.exec(s);
          if (cm || wm) fluencyReads = { coldSec: cm ? Number(cm[1]) : 0, warmSec: wm ? Number(wm[1]) : 0 };
          return;
        }
        if (/^prosody_check:/i.test(s)) {
          var tags = [];
          if (/expr/i.test(s)) tags.push('Expression');
          if (/phrase/i.test(s)) tags.push('Phrasing');
          if (/smooth/i.test(s)) tags.push('Smoothness');
          if (/pace/i.test(s)) tags.push('Pace');
          if (tags.length) prosodyChecks = tags;
          return;
        }
        if (/^tricky_words:/i.test(s)) {
          s.replace(/^tricky_words:\s*/i, '').split(/[,;\s]+/).forEach(function (tw) {
            var clean = tw.replace(/[^A-Za-z'-]/g, '').toLowerCase();
            if (clean && trickyWords.indexOf(clean) < 0 && trickyWords.length < 12) trickyWords.push(clean);
          });
          return;
        }
        qAnswers.push(s);
      });
      if (!qAnswers.length) return;
      byPage.push({ page: pages, word: it.word, answers: qAnswers.map(readAlongAnswer) });
      answers += qAnswers.length;
    });
    if (!pages) return null;
    var out = { pages: pages, read: read, played: played, timeMs: timeMs, answers: answers, byPage: byPage };
    if (fluencyReads) out.fluencyReads = fluencyReads;
    if (prosodyChecks) out.prosodyChecks = prosodyChecks;
    if (trickyWords.length) out.trickyWords = trickyWords;
    return out;
  }
  // The score as the file states it. It is not covered by the file's check value; the answers are,
  // and tally() counts them again and says when the two differ.
  function cleanTools(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (v) {
      var s = text(v, 40);
      if (/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(s) && out.indexOf(s) < 0 && out.length < 12) out.push(s);
    });
    return out;
  }
  function cleanScore(sc) {
    sc = sc && typeof sc === 'object' && !Array.isArray(sc) ? sc : {};
    var completion = text(sc.completion, 20);
    var compNorm = completion === 'stopped' ? 'ended_early' : completion;
    var score = number(sc.score != null ? sc.score : sc.value);
    var tools = cleanTools(sc.tools);
    var out = { measure: idOf(sc.measure, 40), score: score === null ? null : Math.max(0, Math.min(1000000, score)), unit: idOf(sc.scoreUnit != null ? sc.scoreUnit : sc.unit, 40),
      digitsCorrect: whole(sc.digitsCorrect), digitsPossible: whole(sc.digitsPossible), itemsCorrect: whole(sc.itemsCorrect != null ? sc.itemsCorrect : sc.correct) || 0, itemsAttempted: whole(sc.itemsAttempted != null ? sc.itemsAttempted : sc.attempted) || 0,
      timeLimitS: number(sc.timeLimitS), elapsedS: Math.max(0, number(sc.elapsedS) || 0), hiddenS: Math.max(0, number(sc.hiddenS) || 0),
      // time_up_away (2026-11-13): the time ran out while the page was hidden or closed. No score in any unit.
      completion: compNorm === 'time' || compNorm === 'ended_early' || compNorm === 'complete' || compNorm === 'time_up_away' ? compNorm : '',
      prorated: sc.prorated === true || yes(sc.prorated), scoringVersion: whole(sc.scoringVersion, 999), formVersion: text(sc.formVersion, 20),
      attempt: Math.max(1, whole(sc.attempt, 9999) || 1),
      flags: (Array.isArray(sc.flags) ? sc.flags : []).slice(0, 8).map(function (f) { return idOf(f, 40); }).filter(Boolean),
      // Untimed (an accommodation): the JSON says untimed: true, the CSV "timing=untimed".
      untimed: sc.untimed === true || yes(sc.untimed) || text(sc.timing, 20).toLowerCase() === 'untimed', usualTimeLimitS: number(sc.usualTimeLimitS) };
    var noScoreReason = idOf(sc.noScoreReason, 40);
    if (noScoreReason) out.noScoreReason = noScoreReason;
    if (tools.length) out.tools = tools;
    // 2026-11-17: a timed check that was paused says how long and how often (only then).
    var pauses = whole(sc.pauses, 9999);
    if (pauses) { out.pausedS = Math.max(0, Math.min(864000, number(sc.pausedS) || 0)); out.pauses = pauses; }
    // 2026-11-17: how often Hear the directions was pressed before the check began (only when it was).
    var heard = whole(sc.directionsHeard, 999);
    if (heard) out.directionsHeard = heard;
    var estTier = whole(sc.estimatedTier, 8);
    if (estTier) out.estimatedTier = estTier;
    var nextTier = whole(sc.teachNextTier, 8);
    if (nextTier) out.teachNextTier = nextTier;
    var nextLvl = whole(sc.teachNextLevel, 7);
    if (nextLvl) out.teachNextLevel = nextLvl;
    var th = number(sc.theta);
    if (th !== null && th >= -6 && th <= 6) out.theta = th;
    var se = number(sc.se);
    if (se !== null && se >= 0 && se <= 5) out.se = se;
    // 2026-11-29: the adaptive word reading check. Its likely range (one standard error either side, as tiers):
    // from the file when it says, else worked out here from the estimate, so an older file shows a range too.
    var lowTier = whole(sc.tierLow, 8), highTier = whole(sc.tierHigh, 8);
    if (estTier && lowTier && highTier && lowTier <= estTier && estTier <= highTier) { out.tierLow = lowTier; out.tierHigh = highTier; }
    else if (estTier && out.theta !== undefined && out.se !== undefined) {
      out.tierLow = Math.min(estTier, catTierNear(out.theta - out.se));
      out.tierHigh = Math.max(estTier, catTierNear(out.theta + out.se));
    }
    // How it was given (the student hears a word and picks its spelling, or reads words aloud to an adult), and
    // what happened with sound: these change how a tier should be read.
    if (sc.deliveryMode === 'student' || sc.deliveryMode === 'adult') out.deliveryMode = sc.deliveryMode;
    var soundFails = whole(sc.audioFailures, 999);
    if (soundFails) out.audioFailures = soundFails;
    if (sc.slowAudioUsed === true) out.slowAudioUsed = true;
    if (sc.stopReason === 'floor_reached') out.floorReached = true;
    return out;
  }
  // The tier whose difficulty is nearest an estimate. The eight values are packet_cat_builder.js TIERS[].b
  // (tests/packets_cat_honest_results_2026_11_29 keeps the two in step).
  var CAT_TIER_B = [-2.2, -1.5, -0.9, -0.3, 0.3, 0.9, 1.5, 2.2];
  function catTierNear(theta) {
    var best = 1, bestD = Infinity;
    for (var i = 0; i < CAT_TIER_B.length; i++) { var d = Math.abs(theta - CAT_TIER_B[i]); if (d < bestD) { bestD = d; best = i + 1; } }
    return best;
  }
  // "key=value" cells of a trailer row.
  function pairs(cells) {
    var out = Object.create(null);
    (cells || []).forEach(function (cell) {
      var source = text(unguard(cell), 200), at = source.indexOf('=');
      if (at < 1) return;
      var key = source.slice(0, at).toLowerCase().replace(/[^a-z0-9]+/g, '_');
      if (!(key in out)) out[key] = source.slice(at + 1);
    });
    return out;
  }
  function scoreFromPairs(kv) {
    return cleanScore({ measure: kv.measure, score: kv.score, scoreUnit: kv.score_unit, digitsCorrect: kv.digits_correct, digitsPossible: kv.digits_possible,
      itemsCorrect: kv.items_correct, itemsAttempted: kv.items_attempted, timeLimitS: kv.time_limit_s, elapsedS: kv.elapsed_s, hiddenS: kv.hidden_s,
      completion: kv.completion, prorated: kv.prorated, scoringVersion: kv.scoring_version, formVersion: kv.form_version, attempt: kv.attempt,
      flags: String(kv.flags || '').split(';'), tools: kv.tools_used ? String(kv.tools_used).split(';') : [], timing: kv.timing, usualTimeLimitS: kv.usual_time_limit_s,
      pausedS: kv.paused_s, pauses: kv.pauses, directionsHeard: kv.directions_heard,
      // 2026-11-29: the adaptive word reading check's score cells.
      estimatedTier: kv.estimated_tier, teachNextTier: kv.teach_next_tier, theta: kv.theta, se: kv.se, tierLow: kv.tier_low, tierHigh: kv.tier_high,
      deliveryMode: kv.delivery_mode, audioFailures: kv.audio_failures, slowAudioUsed: kv.slow_audio_used === '1' || kv.slow_audio_used === 'true',
      stopReason: kv.stop_reason,
      // The Sound Skills check's next level to teach.
      teachNextLevel: kv.teach_next_level });
  }

  // ---------------------------------------------------------------------------
  // The CSV: rows to raw results (one per session_id)
  // ---------------------------------------------------------------------------
  // Columns are found by their header names, in any order; columns this version does not know are
  // not read, and rows that start with # and are not known are skipped.
  function readCsv(source) {
    var rows = parseCsv(source);
    if (!rows.length) return { ok: false, reason: 'empty' };
    var index = {};
    var extra = [];
    var headerAt = -1;
    for (var r = 0; r < rows.length && r < 5 && headerAt < 0; r++) {
      var names = rows[r].map(function (c) { return text(unguard(c), 40).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); });
      if (names.indexOf('format') < 0 || names.indexOf('session_id') < 0 || (names.indexOf('item_id') < 0 && names.indexOf('activity') < 0)) continue;
      names.forEach(function (name, i) {
        if (COLUMNS.indexOf(name) >= 0 && !own(index, name)) { index[name] = i; return; }
        if (!name) return;
        extra.push(i);
        if ((PROBE_COLUMNS.indexOf(name) >= 0 || HELP_COLUMNS.indexOf(name) >= 0 || READING_COLUMNS.indexOf(name) >= 0 || OBSERVATION_COLUMNS.indexOf(name) >= 0) && !own(index, name)) index[name] = i;
      });
      headerAt = r;
    }
    if (headerAt < 0) {
      // Typing Practice CSV export (downloadSessionsCSV): headers date,drill_id,drill_name,wpm,...,accuracy_pct,...
      var tpCols = rows[0].map(function (c) { return text(unguard(c), 40).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); });
      if (tpCols.indexOf('drill_id') >= 0 && tpCols.indexOf('wpm') >= 0 && tpCols.indexOf('accuracy_pct') >= 0) {
        var tpIdx = {};
        tpCols.forEach(function (nm, i) { if (nm && !own(tpIdx, nm)) tpIdx[nm] = i; });
        var tpGet = function (row, nm) { return own(tpIdx, nm) && row[tpIdx[nm]] != null ? unguard(String(row[tpIdx[nm]])) : ''; };
        var tpSessions = [];
        rows.slice(1).forEach(function (row, idx) {
          if (!row || !row.length) return;
          var drillId = text(tpGet(row, 'drill_id'), 60);
          var dt = text(tpGet(row, 'date'), 40);
          if (!drillId && !dt) return;
          var wpmVal = Math.max(0, Math.round(Number(tpGet(row, 'wpm')) || 0));
          var accVal = Math.max(0, Math.min(100, Math.round(Number(tpGet(row, 'accuracy_pct')) || 0)));
          var durSec = Math.max(0, Math.round(Number(tpGet(row, 'duration_sec')) || 0));
          var errsVal = Math.max(0, Math.round(Number(tpGet(row, 'errors')) || 0));
          var charsVal = Math.max(0, Math.round(Number(tpGet(row, 'chars_typed')) || 0));
          var masteryVal = Math.max(0, Math.round(Number(tpGet(row, 'new_mastery_level')) || 0));
          var accList = text(tpGet(row, 'accommodations_used'), 240).split('|').map(function (x) { return x.trim(); }).filter(Boolean);
          var errMap = {};
          text(tpGet(row, 'error_chars'), 240).split('|').forEach(function (pair) {
            var seg = pair.split(':');
            if (seg.length === 2 && seg[0]) errMap[seg[0]] = Math.max(0, Math.round(Number(seg[1]) || 0));
          });
          var slowKeys = [];
          text(tpGet(row, 'slowest_keys'), 240).split('|').forEach(function (pair) {
            var seg = pair.split(':');
            if (seg.length === 2 && seg[0]) {
              var ms = Math.max(0, Math.round(Number(String(seg[1]).replace(/ms$/i, '')) || 0));
              if (ms > 0) slowKeys.push({ key: text(seg[0], 8), medianMs: ms });
            }
          });
          var comparable = ![tpGet(row, 'metric_comparable'), tpGet(row, 'measurement_comparable')].some(function (flag) { return /^(?:no|false|0)$/i.test(text(flag, 10)); });
          var learnerLbl = text(tpGet(row, 'learner') || tpGet(row, 'student') || tpGet(row, 'tag') || 'TypingLearner', 60);
          tpSessions.push({
            source: 'csv',
            domain: 'typing',
            activity: 'typing_practice',
            sid: 'tp_csv_' + (idx + 1) + '_' + dt.replace(/[^0-9a-z]/gi, '').slice(0, 18) + (drillId === 'typing-qr' ? '_' + fnv1a([learnerLbl, comparable, wpmVal, accVal, durSec, charsVal].join('|')) : ''),
            learner: learnerLbl,
            packetId: 'typing-practice-' + (drillId || 'drill'),
            packetVersion: '1',
            form: '',
            mode: comparable && (text(tpGet(row, 'is_probe'), 10).toLowerCase() === 'yes' || drillId === 'benchmark' || drillId === 'benchmark-probe') ? 'probe' : 'practice',
            title: text(tpGet(row, 'drill_name') || 'Typing Practice', 120),
            stamps: [dt, dt],
            startedLocal: dt,
            finishedLocal: dt,
            startedText: dt,
            durationS: durSec,
            activeMs: durSec * 1000,
            prefix: 'typing-practice|' + drillId + '|' + dt,
            items: [makeItem({
              n: 1,
              itemId: drillId || 'drill',
              activity: 'typing_practice',
              activityTitle: 'Typing Practice',
              word: text(tpGet(row, 'drill_name') || drillId, 80),
              target: comparable ? String(wpmVal) + ' WPM' : 'Practice only',
              responses: [String(accVal) + '%'],
              correct: comparable && accVal >= 90,
              firstTry: comparable && accVal >= 90,
              tries: 1,
              done: true,
              scored: comparable,
              timeMs: durSec * 1000,
              supports: {},
              flag: ''
            })],
            typingMetrics: {
              wpm: wpmVal,
              accuracyPct: accVal,
              errors: errsVal,
              charsTyped: charsVal,
              masteryLevel: masteryVal,
              metricComparable: comparable,
              accommodationsUsed: accList,
              topErrorChars: errMap,
              slowestKeys: slowKeys
            },
            lines: [],
            linesAll: [],
            integrity: null,
            score: null,
            attempt: null
          });
        });
        if (tpSessions.length) return { ok: true, sessions: tpSessions };
      }
      // No header row (deleted in a spreadsheet): the columns are in the saved order.
      if (!/^alloflow-packet-result\//.test(text(rows[0][0], 60)) || rows[0].length < COLUMNS.length) return { ok: false, reason: 'not_results' };
      COLUMNS.forEach(function (name, i) { index[name] = i; });
      if (rows[0].length >= COLUMNS.length + PROBE_COLUMNS.length) PROBE_COLUMNS.forEach(function (name, i) { index[name] = COLUMNS.length + i; extra.push(COLUMNS.length + i); });
    }
    var groups = {};
    var order = [];
    var integrity = null;
    var newer = false;
    var scores = [];
    var summaries = [];
    var questions = [];
    var quote = function (cell) { return '"' + cell.replace(/"/g, '""') + '"'; };
    // 2026-11-29: the adaptive checks (Word Reading Check, Sound Skills Check) end their CSV with two rows of their own:
    // "summary","title",<the check's title> and "summary","score",<the JSON file's score object>. They belong to the
    // result whose rows come just before them, and are read as the JSON file's title and score are.
    var adaptive = Object.create(null);
    var lastKey = '';
    rows.slice(headerAt + 1).forEach(function (row) {
      var first = text(unguard(row[0]), 60);
      if (first.toLowerCase() === 'summary' && row.length <= 4) {
        var what = text(unguard(row[1]), 20).toLowerCase();
        if (lastKey && (what === 'title' || what === 'score')) {
          var into = adaptive[lastKey] || (adaptive[lastKey] = {});
          if (what === 'title') into.title = text(unguard(row[2]), 80);
          else {
            var raw = String(row[2] == null ? '' : row[2]);
            var parsed = null;
            if (raw.length <= 8000) {
              try {
                parsed = JSON.parse(raw, function (k, v) {
                  return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
                });
              } catch (_) { parsed = null; }
            }
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) into.score = parsed;
          }
        }
        return;
      }
      if (first.charAt(0) === '#') {
        var tag = first.toLowerCase();
        if (tag === '#integrity') integrity = { method: text(row[1], 12).toLowerCase(), value: text(row[2], 80).toLowerCase() };
        else if (tag === '#score') scores.push({ sid: text(unguard(row[1]), 80), pairs: pairs(row.slice(2)) });
        else if (tag === '#summary') summaries.push({ sid: text(unguard(row[1]), 80), pairs: pairs(row.slice(2)) });
        else if (tag === '#question') questions.push({ sid: text(unguard(row[1]), 80), pairs: pairs(row.slice(2)) });
        return;
      }
      var rawCell = function (name) { return own(index, name) && row[index[name]] != null ? String(row[index[name]]) : ''; };
      var get = function (name) { return unguard(rawCell(name)); };
      var format = text(get('format'), 60);
      if (!/^alloflow-packet-result\//.test(format)) return;
      if (format !== FORMAT) { newer = true; return; }
      var key = 'k' + text(get('session_id'), 80);
      lastKey = key;
      if (!own(groups, key)) {
        if (order.length >= 40) return;
        groups[key] = { source: 'csv', sid: text(get('session_id'), 80), learner: text(get('learner'), 60), packetId: text(get('packet_id'), 80),
          packetVersion: text(get('packet_version'), 40), form: text(get('form'), 40), mode: isCheckMode(text(get('mode'), 12).toLowerCase()) ? 'probe' : 'practice', title: '',
          stamps: [get('finished_local'), get('started_local')], startedLocal: text(get('started_local'), 40), finishedLocal: text(get('finished_local'), 40),
          startedText: text(get('started_local'), 40), durationS: whole(get('duration_s'), 864000),
          prefix: [get('packet_id'), get('packet_version'), get('form'), get('session_id')].join('|').slice(0, 600), items: [], lines: [], linesAll: [], integrity: null, score: null, attempt: null };
        order.push(key);
      }
      var group = groups[key];
      if (group.items.length >= MAX_ITEMS) return;
      // The row as it was saved: every cell quoted, cell text untouched. "lines" is the rule the
      // practice file follows (the 24 columns, and for a check its two digit cells). "linesAll" also
      // takes every other named column in file order, so a later version that adds a column to the
      // saved rows still checks out.
      var saved = COLUMNS.map(rawCell);
      group.lines.push(saved.concat(group.mode === 'probe' ? PROBE_COLUMNS.map(rawCell) : []).map(quote).join(','));
      group.linesAll.push(saved.concat(extra.map(function (i) { return row[i] != null ? String(row[i]) : ''; })).map(quote).join(','));
      var scored = text(get('scored'), 8);
      var ticket = activityId(get('activity')) === 'exit_ticket';
      // Writers mark cells that double a literal leading apostrophe.
      // Verify the original row above, then decode once. Older exports stay readable.
      var writing = activityId(get('activity')) === 'pathway_cer_write';
      var reflection = activityId(get('activity')) === 'comp_reflect';
      var quotedTicket = ((ticket || reflection) && /(?:^|;)csv_quote_v1(?:;|$)/.test(get('supports'))) || (writing && !!get('writing_support'));
      var answerCell = function (name) {
        var cell = rawCell(name);
        return quotedTicket && cell.slice(0, 2) === "''" ? cell.slice(1) : unguard(cell);
      };
      var response = answerCell('responses');
      if (!group.items.length && /^pathway_(?:step|needs_teacher|oral_wcpm|cer_write)$/.test(activityId(get('activity'))) && get('route')) {
        var stepRows = [];
        var encoded = get('step_coverage');
        if (encoded && encoded.length < 16000) {
          try {
            stepRows = JSON.parse(encoded, function (k, v) {
              return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
            });
          } catch (_) { stepRows = []; }
        }
        var reported = pathwayEvidence({ route: get('route'), contentVersion: get('content_version'),
          rule: get('scoring_rule'), coverage: stepRows }, group.packetVersion);
        if (reported) {
          group.pathwayEvidence = reported;
          var stepInId = /(?:^|-)step-(1[0-6]|[1-9])$/.exec(group.packetId);
          if (stepInId) group.pathwayStep = Number(stepInId[1]);
        }
      }
      group.items.push(makeItem({ n: get('item_n'), itemId: get('item_id'), activity: get('activity'), activityTitle: get('activity_title'), word: answerCell('word'), target: answerCell('target'),
        responses: ticket || writing || reflection ? [response] : response.split(' | '), correct: yes(get('correct')), firstTry: yes(get('first_try')), tries: get('tries'), scored: scored === '' ? true : yes(scored),
        timeMs: get('time_ms'), supports: get('supports'), flag: get('flag'), digitsCorrect: get('digits_correct'), digitsPossible: get('digits_possible'), readingRecord: writing || activityId(get('activity')) === 'pathway_oral_wcpm' ? observationCells(get) : null,
        helpMode: get('help_mode'), helpLevel: get('help_level'), stepsSeen: get('steps_seen'), modeledFirst: get('modeled_first'), soundSource: get('sound_source'), phase: get('phase'),
        part: get('part'), taughtSound: get('taught_sound'), pickedSound: get('picked_sound'), teachSupports: get('teach_supports'), transferType: get('transfer_type'), itemsAfterTeaching: get('items_after_teaching'),
        rule: get('scoring_rule'), timestamp: get('attempted_at'), newItem: get('new_item'), storyForm: get('story_form'),
        storyPassed: get('story_passed'), sequence: get('attempt_number'), reviewKey: get('review_key'),
        prompt: get('item_prompt'), stimulus: get('item_stimulus'),
        teachKind: get('teach_kind'), taughtFrom: get('taught_from'), missedSound: get('missed_sound'), recallMs: get('recall_ms') }));
    });
    if (!order.length) return { ok: false, reason: newer ? 'newer' : 'no_items' };
    // The check line covers the file's one result.
    if (order.length === 1) groups[order[0]].integrity = integrity;
    order.forEach(function (key) {
      var group = groups[key];
      var mine = function (list) {
        var hit = list.filter(function (row) { return row.sid === group.sid; });
        return hit.length ? hit[hit.length - 1].pairs : order.length === 1 && list.length ? list[list.length - 1].pairs : null;
      };
      var stated = mine(scores), counted = mine(summaries);
      var checkRows = own(adaptive, key) ? adaptive[key] : null;
      // A file saved from 2026-11-11 carries its lesson or check title in the summary row ("title=Short vowels").
      // An older file has none, and the packet id is shown. The row is outside the check value.
      group.title = counted && typeof counted.title === 'string' ? text(counted.title, 80) : checkRows && checkRows.title ? checkRows.title : '';
      // From 2026-11-13 the row also says the time on the items ("active_s=252"); older files have none.
      group.activeS = counted && typeof counted.active_s === 'string' ? whole(counted.active_s, 864000) : null;
      // From 2026-11-17 a math fact practice file also says its typical recall time ("recall_items=8", "recall_median_ms=2100").
      group.recall = counted ? cleanRecall({ items: counted.recall_items, medianMs: counted.recall_median_ms }) : null;
      if (!group.recall) {
        var csvRecalls = [];
        group.items.forEach(function (it) {
          if (it && it.recallMs != null && it.firstTry && !it.practice && it.flag !== 'paused' && it.flag !== 'time_up') {
            csvRecalls.push(it.recallMs);
          }
        });
        if (csvRecalls.length) group.recall = { items: csvRecalls.length, medianMs: median(csvRecalls) };
      }
      // From 2026-11-23 a file written by Collect by sealed QR says so ("source=sealed_qr"), and how much was left out
      // of the code to fit ("qr_left_out=0" to 3: nothing; the times; the wording of some questions). Every question is
      // always in it, so the counts are whole; what is left out is detail. The row is outside the check value.
      group.qrShort = counted && counted.source === 'sealed_qr' ? whole(counted.qr_left_out, 9) || 0 : 0;
      if (counted && counted.source === 'sealed_qr') {
        group.collectedQr = true;
        if (String(counted.qr_writing_short) === '1') group.qrShort = 4;
      }
      if (questions.length) {
        var qRows = questions.filter(function (row) { return row.sid === group.sid || (order.length === 1); });
        var raPageItems = group.items.filter(function (it) { return it && it.activity === 'read_along'; });
        qRows.forEach(function (qr) {
          var kv = qr.pairs || {};
          var pg = whole(kv.page, 200) || 1;
          var targetIt = raPageItems[pg - 1] || raPageItems[0];
          if (!targetIt) return;
          if (!Array.isArray(targetIt.questionMeta)) targetIt.questionMeta = [];
          var qEntry = { n: whole(kv.q_n, 20) || (targetIt.questionMeta.length + 1), id: text(kv.id, 40), page: pg,
            prompt: text(kv.prompt, 240), kind: text(kv.kind, 16) || 'open' };
          if (kv.skill) qEntry.skill = text(kv.skill, 40);
          if (kv.help_mode) qEntry.helpMode = text(kv.help_mode, 20);
          if (kv.help_level !== '' && kv.help_level != null && isFinite(Number(kv.help_level))) qEntry.helpLevel = Math.max(0, Math.min(5, Math.round(Number(kv.help_level))));
          if (kv.steps_seen) qEntry.stepsSeen = text(kv.steps_seen, 120).split('>').map(function (s) { return s.trim(); }).filter(Boolean);
          if (kv.source) qEntry.source = text(kv.source, 40);
          targetIt.questionMeta.push(qEntry);
        });
      }
      var isStudioCheck = group.items.some(function (it) { return it && it.activity === 'math_studio_check'; });
      if (isStudioCheck) {
        var scSkill = counted && typeof counted.skill_id === 'string' ? text(counted.skill_id, 64) : '';
        if (!scSkill && /^math-studio-([A-Za-z0-9_-]{1,50})$/.test(group.packetId || '')) {
          scSkill = RegExp.$1;
        }
        if (!scSkill) {
          for (var sci = 0; sci < group.items.length; sci++) {
            var sm = /(?:^|;)\s*skill:([A-Za-z0-9_-]{1,50})(?:;|$)/i.exec(String((group.items[sci] && group.items[sci].supports) || ''));
            if (sm) { scSkill = sm[1]; break; }
          }
        }
        var scTier = counted && typeof counted.mastery_tier === 'string' ? text(counted.mastery_tier, 24).toLowerCase() : '';
        if (!scTier) {
          for (var sct = 0; sct < group.items.length; sct++) {
            var tm = /(?:^|;)\s*tier:([a-z]{1,24})(?:;|$)/i.exec(String((group.items[sct] && group.items[sct].supports) || ''));
            if (tm) { scTier = tm[1].toLowerCase(); break; }
          }
        }
        var scStrand = counted && typeof counted.strand === 'string' ? text(counted.strand, 48) : '';
        if (scSkill) group.skillId = scSkill;
        if (scTier) group.masteryTier = scTier;
        if (scStrand) group.studioStrand = scStrand;
      }
      var csvOral = [];
      group.items.forEach(function (it) {
        if (!it || it.activity !== 'pathway_oral_wcpm') return;
        if (it.oral_use !== 'first' && it.oral_use !== 'untimed') return;
        if (it.wcpm == null && it.accuracy_pct == null) return;
        var smOral = /step[_\s-]?(\d+)/i.exec(String(it.target || it.itemId || ''));
        csvOral.push({
          step: smOral ? Number(smOral[1]) : 1,
          passageTitle: it.word || 'Connected Passage',
          wcpm: it.wcpm != null ? it.wcpm : null,
          accuracyPct: it.accuracy_pct != null ? it.accuracy_pct : 0,
          selfCorrections: it.self_corrections != null ? it.self_corrections : 0,
          untimed: Boolean(it.untimed),
          recordedAt: it.recordedAt || group.finishedLocal || '',
        });
      });
      if (csvOral.length) group.oralChecks = cleanOralChecks(csvOral, 1);
      if (group.mode !== 'probe') return;
      group.score = stated ? scoreFromPairs(stated) : checkRows && checkRows.score ? cleanScore(checkRows.score) : null;
      if (!group.score && isStudioCheck) {
        var scAtt = 0, scCor = 0;
        group.items.forEach(function (it) {
          if (!it || it.practice || !it.attempted) return;
          scAtt += 1;
          if (it.correct) scCor += 1;
        });
        group.score = cleanScore({
          measure: 'math_studio_check',
          score: scCor,
          scoreUnit: 'items_correct',
          itemsCorrect: scCor,
          itemsAttempted: scAtt,
          completion: 'complete',
          untimed: true,
          flags: [],
        });
      }
      group.attempt = group.score ? group.score.attempt : counted && whole(counted.attempt, 9999) ? whole(counted.attempt, 9999) : null;
    });
    return { ok: true, sessions: order.map(function (key) { return groups[key]; }) };
  }

  // ---------------------------------------------------------------------------
  // The JSON: the take-home result, or a class mailbox copy of it, to one raw result
  // ---------------------------------------------------------------------------
  // The item rows as the practice file writes them (packetCsv in the take-home loader), rebuilt
  // from the JSON so its check value can be made again. Keep this the same as the loader.
  function writerLines(data, packet, titles, probe) {
    var plain = function (v) { return v == null ? '' : typeof v === 'string' ? v : typeof v === 'object' ? JSON.stringify(v) : String(v); };
    var count = function (v) { return v == null || v === '' || !isFinite(Number(v)) ? '' : Math.max(0, Math.round(Number(v))); };
    var learner = plain(data.learner != null ? data.learner : data.learnerName);
    var session = plain(data.sessionId);
    var seconds = Math.round((Number(data.durationMs) || 0) / 1000);
    var hasHelp = data.items.slice(0, MAX_ITEMS).some(function (it) { return it && (it.helpMode != null || it.helpLevel != null); }) || !!plain(packet.helpMode) || !!plain(packet.phase);
    var hasDynamicParts = data.items.slice(0, MAX_ITEMS).some(function (it) { return it && (it.part || it.teach || it.taughtSound || it.transferType); });
    // 2026-12-07: the same three cells the loader writes (teach_kind, taught_from, missed_sound), under the same rule.
    var hasTeachDetail = data.items.slice(0, MAX_ITEMS).some(function (it) { return it && (it.teachKind || it.taughtFrom || it.missedSound); });
    // 2026-12-25: optional recall_ms latency cell written by the loader after teach detail.
    var hasRecallMs = data.items.slice(0, MAX_ITEMS).some(function (it) { return it && it.recallMs != null && it.recallMs !== '' && isFinite(Number(it.recallMs)) && Number(it.recallMs) >= 0; });
    var reading = data.pathwayEvidence && data.pathwayEvidence.route === 'full' ? data.pathwayEvidence : null;
    var observations = reading && data.items.slice(0, MAX_ITEMS).some(function (it) { return it && (it.oral_use || it.writing_support); }) ? OBSERVATION_COLUMNS : [];
    return data.items.slice(0, MAX_ITEMS).map(function (it, i) {
      it = it && typeof it === 'object' ? it : {};
      var activity = plain(it.activity);
      var practice = !!it.practice || activity === 'letter_tracing' || it.part === 'teaching' ||
        activity === 'pathway_oral_wcpm' || activity === 'pathway_cer_write';
      var supports = it.supports && typeof it.supports === 'object' ? Object.keys(it.supports).map(function (k) { return k + ':' + plain(it.supports[k]); }).join(';') : '';
      var reflected = activity === 'comp_reflect' && it.practice === 'practice' && Array.isArray(it.responses) && /^'/.test(it.responses[0]);
      if (reflected) supports += (supports ? ';' : '') + 'csv_quote_v1';
      var teachObj = it.teach && typeof it.teach === 'object' ? it.teach : null;
      var taughtSound = plain(it.taughtSound || (teachObj && teachObj.sound));
      var pickedSound = plain(it.pickedSound || (teachObj && teachObj.picked));
      var teachSupports = Array.isArray(it.supportsUsed) ? it.supportsUsed.join('>') : (teachObj && Array.isArray(teachObj.supports) ? teachObj.supports.join('>') : '');
      return [FORMAT, session, plain(packet.id), plain(packet.version), plain(packet.form), plain(packet.mode), learner,
        plain(data.startedLocal), plain(data.finishedLocal), seconds, Number(it.n) || i + 1, plain(it.itemId), activity, plain(own(titles, activity) ? titles[activity] : ''),
        practice ? 0 : 1, plain(it.word), plain(it.target), (Array.isArray(it.responses) ? it.responses : []).map(function (v) {
          return reflected || (observations.length && activity === 'pathway_cer_write') ? plain(v).replace(/^'/, "''") : plain(v);
        }).join(' | '),
        it.correct ? 1 : 0, it.firstTry ? 1 : 0, Number(it.attempts) || 0, Math.max(0, Math.round(Number(it.ms) || 0)), supports, plain(it.flag)]
        .concat(probe ? [count(it.digitsCorrect), count(it.digitsPossible)] : [])
        .concat(hasHelp ? [plain(it.helpMode || packet.helpMode), it.helpLevel == null ? '' : count(it.helpLevel),
          Array.isArray(it.stepsSeen) ? it.stepsSeen.join('>') : '', it.modeledFirst ? 1 : 0, plain(it.soundSource), plain(it.phase || packet.phase || data.phase)] : [])
        .concat(hasDynamicParts ? [plain(it.part), taughtSound, pickedSound, teachSupports, plain(it.transferType), count(it.itemsAfterTeaching)] : [])
        .concat(hasTeachDetail ? [plain(it.teachKind), plain(it.taughtFrom), plain(it.missedSound)] : [])
        .concat(hasRecallMs ? [count(it.recallMs)] : [])
        .concat(reading ? [plain(reading.route), plain(reading.contentVersion), plain(it.rule || reading.rule), plain(it.timestamp),
          it.newItem == null ? '' : (it.newItem ? 1 : 0), plain(it.storyForm), it.storyPassed ? 1 : 0, count(it.sequence),
          plain(it.reviewKey), plain(it.prompt), plain(it.stimulus), i === 0 ? plain(reading.coverage) : ''] : [])
        .concat(observations.map(function (k) { return plain(k === 'recorded_at' ? it.recordedAt : it[k]); }))
        .map(csvCell).join(',');
    });
  }
  function hasNonEmptyMat(mat) {
    if (!mat) return false;
    if (typeof mat === 'string') return mat.trim().length > 0;
    if (Array.isArray(mat)) {
      return mat.some(function (entry) {
        if (entry == null) return false;
        if (typeof entry === 'string') return entry.trim().length > 0;
        if (typeof entry === 'number') return isFinite(entry);
        if (typeof entry === 'boolean') return entry;
        if (Array.isArray(entry)) return entry.length > 0;
        if (typeof entry === 'object') return Object.keys(entry).length > 0;
        return false;
      });
    }
    if (typeof mat === 'object') {
      return Object.keys(mat).some(function (k) {
        var v = mat[k];
        if (v == null || v === false || v === '' || v === 0) return false;
        if (Array.isArray(v)) return hasNonEmptyMat(v);
        if (typeof v === 'object') return hasNonEmptyMat(v);
        return true;
      });
    }
    return false;
  }
  function countFilledParts(parts) {
    if (!parts) return 0;
    if (Array.isArray(parts)) {
      var c = 0;
      parts.forEach(function (p) {
        if (p != null && String(p).trim() !== '') c += 1;
      });
      return c;
    }
    if (typeof parts === 'object') {
      var objC = 0;
      Object.keys(parts).forEach(function (k) {
        var v = parts[k];
        if (v != null && String(v).trim() !== '') objC += 1;
      });
      return objC;
    }
    return 0;
  }
  function readMathWork(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, reason: 'not_results' };
    var code = text(data.code, 40);
    var ver = Number(data.version);
    if (!code || !Number.isInteger(ver) || ver < 1 || ver > 6 || !Array.isArray(data.rows) || !data.rows.length) {
      return { ok: false, reason: 'not_results' };
    }
    var learner = text(data.name, 60);
    var dateText = text(data.date, 40);
    var support = text(data.support, 40) || 'worksheet';
    var skillId = text(data.skillId, 64);
    var skillTitle = text(data.skillTitle, 100);
    var topMatKind = idOf(data.matKind, 40);
    var rows = data.rows.slice(0, MAX_ITEMS);
    var digestParts = [code, ver, support, learner, dateText, skillId, topMatKind, rows.length];
    var items = rows.map(function (row, i) {
      row = row && typeof row === 'object' ? row : {};
      var ans = text(row.answer, 120);
      var steps = text(row.steps, 240);
      var askedHelp = row.help === true;
      var tools = Array.isArray(row.tools) ? row.tools.slice(0, 8).map(function (t) { return text(t, 24); }).filter(Boolean) : [];
      var matUsed = row.matUsed === true || hasNonEmptyMat(row.mat);
      var partsFilled = (typeof row.partsFilled === 'number' && isFinite(row.partsFilled) && row.partsFilled > 0)
        ? Math.min(200, Math.round(row.partsFilled))
        : countFilledParts(row.parts);
      var rowPrompt = text(row.prompt, 160);
      var rowMatKind = idOf(row.matKind, 40) || topMatKind;
      var rowColDiag = idOf(row.columnDiag, 48);
      var attempted = !!(ans || steps || askedHelp || tools.length || matUsed || partsFilled > 0);
      digestParts.push(ans.slice(0, 24) + ':' + (askedHelp ? '1' : '0') + ':' + (steps ? '1' : '0') + ':' + (matUsed ? '1' : '0') + ':' + partsFilled);
      var sup = [];
      if (askedHelp) sup.push('help:1');
      if (steps) sup.push('steps_shown:1');
      if (matUsed) sup.push('mat_used:1');
      if (partsFilled > 0) sup.push('parts_filled:' + partsFilled);
      if (rowMatKind) sup.push('mat_kind:' + rowMatKind);
      if (rowColDiag) sup.push('diag_' + rowColDiag.replace(/^diag_/, '') + ':1');
      if (tools.length) sup.push('tools:' + tools.join('+'));
      return makeItem({
        n: i + 1,
        itemId: code + '-' + (i + 1),
        activity: 'math_studio_worksheet',
        activityTitle: 'Math Intervention Studio Worksheet',
        word: rowPrompt || ('Problem ' + (i + 1)),
        target: '',
        responses: ans ? [ans] : [],
        correct: false,
        firstTry: false,
        tries: attempted ? 1 : 0,
        done: attempted,
        scored: false,
        supports: sup.join(';'),
        flag: askedHelp ? 'asked_help' : (!attempted ? 'skipped' : ''),
        skillId: skillId,
        skillTitle: skillTitle,
        matKind: rowMatKind,
        matUsed: matUsed,
        partsFilled: partsFilled,
        columnDiag: rowColDiag,
      });
    });
    var sid = 'mathwork-' + fnv1a(digestParts.join('|'));
    var sess = {
      source: 'json',
      sid: sid,
      learner: learner,
      examiner: '',
      grade: '',
      administration: '',
      packetId: 'math-studio-' + (skillId || code),
      packetVersion: 'v' + ver,
      form: support,
      mode: 'practice',
      title: skillTitle ? ('Math Intervention Studio: ' + skillTitle) : ('Math Intervention Studio (' + code + ')'),
      activeS: null,
      recall: null,
      stamps: [dateText],
      startedLocal: dateText,
      finishedLocal: dateText,
      startedText: dateText,
      durationS: null,
      prefix: '',
      items: items,
      lines: null,
      linesAll: null,
      integrity: null,
      score: null,
      attempt: null,
    };
    if (skillId) sess.skillId = skillId;
    if (skillTitle) sess.skillTitle = skillTitle;
    if (topMatKind) sess.matKind = topMatKind;
    return { ok: true, sessions: [sess] };
  }
  function cleanNeedsTeacherAlerts(list, fallbackStep, fallbackDomain) {
    if (!Array.isArray(list) || !list.length) return [];
    var defDomain = fallbackDomain === 'math' ? 'math' : 'reading';
    var out = [];
    list.slice(0, 40).forEach(function (entry) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry) || entry.resolved === true) return;
      var dom = entry.domain === 'math' ? 'math' : (entry.domain === 'reading' ? 'reading' : defDomain);
      var maxStep = dom === 'math' ? 20 : 16;
      var rawTag = text(entry.target || entry.missedSound || entry.missed_sound || entry.sound || '', 80);
      var sm = /step[_\s-]?(\d+)/i.exec(rawTag);
      var stepVal = whole(entry.step, maxStep) || (sm ? whole(sm[1], maxStep) : null) || whole(fallbackStep, maxStep) || 1;
      var strand = text(entry.strand, 60);
      var rawSkill = text(entry.skillCode || strand || rawTag.replace(/^step[_\s-]?\d+[:_]?/i, ''), 60);
      var milestoneName = text(entry.milestoneName, 100);
      var skillName = text(entry.skillName, 100) || milestoneName || rawSkill.replace(/[_-]+/g, ' ').trim();
      var wordList = [];
      var rawWords = Array.isArray(entry.missedWords) ? entry.missedWords : (Array.isArray(entry.words) ? entry.words : []);
      rawWords.slice(0, 8).forEach(function (w) {
        var cw = text(w, 60);
        if (cw && wordList.indexOf(cw) < 0) wordList.push(cw);
      });
      var singleWord = text(entry.word, 80);
      if (singleWord && wordList.indexOf(singleWord) < 0 && wordList.length < 8) wordList.unshift(singleWord);
      var missedResps = [];
      if (Array.isArray(entry.missedResponses)) {
        entry.missedResponses.slice(0, 6).forEach(function (r) {
          var cr = text(r, 80);
          if (cr && missedResps.indexOf(cr) < 0) missedResps.push(cr);
        });
      }
      var rawHref = text(entry.studioHref, 160);
      var studioHref = /^packets-[a-z0-9-]+\.html(?:#[^\s"'<>]*)?$/i.test(rawHref) ? rawHref : '';
      var cleaned = {
        id: text(entry.id, 80) || ((dom === 'math' ? 'math_s' : 'step') + stepVal + ':' + (rawSkill || 'skill')),
        step: stepVal,
        domain: dom,
        strand: strand,
        skillCode: rawSkill,
        skillName: skillName,
        milestoneName: milestoneName,
        word: singleWord || wordList[0] || '',
        words: wordList,
        itemId: text(entry.itemId, 80),
        prompt: text(entry.prompt, 160),
        firstResponse: text(entry.firstResponse, 80),
        expectedResponse: text(entry.expectedResponse, 80),
        missedResponses: missedResps,
        misconceptionCode: text(entry.misconceptionCode, 64),
        misconceptionLabel: text(entry.misconceptionLabel, 120),
        misconceptionNote: text(entry.misconceptionNote, 200),
        studioHref: studioHref,
        studioLabel: text(entry.studioLabel, 80),
        l1Note: text(entry.l1Note || entry.l1TransferNote || entry.l1_transfer, 180),
      };
      out.push(cleaned);
    });
    return out;
  }
  function isoDateOnly(val) {
    if (typeof val === 'number' && isFinite(val) && val > 0) {
      var d = new Date(val);
      return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
    }
    var s = text(val, 40);
    var m = /^(\d{4}-\d{2}-\d{2})/.exec(s);
    if (m) return m[1];
    if (s && isFinite(Date.parse(s))) {
      var dp = new Date(Date.parse(s));
      return isNaN(dp.getTime()) ? '' : dp.toISOString().slice(0, 10);
    }
    return '';
  }
  function cleanTeacherChecks(list, fallbackStep, fallbackDomain) {
    if (!Array.isArray(list) || !list.length) return [];
    var maxStep = fallbackDomain === 'math' ? 20 : 16;
    var out = [];
    list.slice(-40).forEach(function (entry) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return;
      var stepVal = whole(entry.step, maxStep) || whole(fallbackStep, maxStep) || 1;
      var dateVal = isoDateOnly(entry.date != null ? entry.date : (entry.taughtAt != null ? entry.taughtAt : entry.checkedAt));
      var skillName = text(entry.skillName || entry.milestoneName || entry.skill || entry.key, 100) || ('Step ' + stepVal);
      var observation = text(entry.observation || entry.followUp || '', 40);
      var note = text(entry.note || entry.notes || '', 240);
      var nextRecheckDate = isoDateOnly(entry.nextRecheckDate != null ? entry.nextRecheckDate : entry.dueAt);
      out.push({
        date: dateVal,
        step: stepVal,
        skillName: skillName,
        observation: observation,
        note: note,
        nextRecheckDate: nextRecheckDate,
      });
    });
    return out;
  }
  function cleanOralChecks(list, fallbackStep) {
    if (!Array.isArray(list) || !list.length) return [];
    var out = [];
    list.slice(-20).forEach(function (oc) {
      if (!oc || typeof oc !== 'object' || Array.isArray(oc)) return;
      var wcpmVal = whole(oc.wcpm, 1000);
      var accVal = whole(oc.accuracyPct != null ? oc.accuracyPct : oc.accuracy_pct, 100);
      if (wcpmVal === null && accVal === null) return;
      var stepVal = whole(oc.step, 16) || whole(fallbackStep, 16) || 1;
      out.push({
        step: stepVal,
        passageTitle: text(oc.passageTitle || oc.word || 'Connected Passage', 100),
        wcpm: oc.untimed === true || yes(oc.untimed) ? null : wcpmVal,
        accuracyPct: accVal !== null ? accVal : 0,
        selfCorrections: whole(oc.selfCorrections != null ? oc.selfCorrections : oc.self_corrections, 2000) || 0,
        untimed: oc.untimed === true || yes(oc.untimed),
        recordedAt: text(oc.recordedAt, 40),
      });
    });
    return out;
  }
  function cleanHomeLanguage(val) {
    var s = typeof val === 'string' ? val.trim().toLowerCase().replace(/_/g, '-') : '';
    return /^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/.test(s) ? s.slice(0, 12) : '';
  }
  function cleanWeeklyGoalMin(val) {
    var n = number(val);
    if (n === null || n <= 0) return null;
    return Math.max(15, Math.min(120, Math.round(n)));
  }
  function readPathwayBackpack(data) {
    var isMath = data.kind === 'alloflow-math-pathway-backpack';
    var maxStep = isMath ? 20 : 16;
    var step = Math.max(1, Math.min(maxStep, whole(data.currentStep, maxStep) || 1));
    var learner = text(data.learnerCode || data.learner || data.learnerName, 60);
    var updatedAt = text(data.updatedAt || data.finishedAt || data.finishedLocal || '', 40);
    var activeSec = whole(data.activeSeconds, 864000);
    if (activeSec === null && number(data.activeMinutes) !== null) {
      activeSec = whole(Number(data.activeMinutes) * 60, 864000);
    }
    var hist = Array.isArray(data.attemptHistory) ? data.attemptHistory.slice(-MAX_ITEMS) : [];
    var rawQueue = Array.isArray(data.needsTeacherQueue) ? data.needsTeacherQueue : (Array.isArray(data.needsTeacherAlerts) ? data.needsTeacherAlerts : []);
    var alerts = cleanNeedsTeacherAlerts(rawQueue, step, isMath ? 'math' : 'reading');
    var teacherChecks = cleanTeacherChecks(data.teacherChecks, step, isMath ? 'math' : 'reading');
    var items = hist.map(function (h, idx) {
      h = h && typeof h === 'object' ? h : {};
      var hStep = Math.max(1, Math.min(maxStep, whole(h.step, maxStep) || step));
      var attempted = h.attempted !== false && h.done !== false && typeof h.correct === 'boolean';
      var scoredAttempt = attempted && h.practice !== true && h.scored !== false;
      if (isMath) {
        var mStrand = text(h.strand, 60);
        var mAct = text(h.activity, 40) || 'guided_math_pathway';
        var mSup = Array.isArray(h.supports)
          ? h.supports.slice(0, 12).map(function (k) { return text(k, 32) + ':1'; }).join(';')
          : text(h.supports, 160);
        var mPhase = text(h.phase, 24).toLowerCase() || 'standard';
        var mTries = Math.max(1, whole(h.attempts != null ? h.attempts : h.attemptNo, 99) || 1);
        var mHelp = parseSupportsBag(mSup);
        var mFirst = h.firstTry !== false && h.correct === true && mPhase === 'standard' && mTries === 1
          && !mathAssisted(mHelp) && !mHelp.hint && !mHelp.hint_1 && !mHelp.hint_2 && !mHelp.hint_3 && !mHelp.plot_target;
        var mFlagged = !h.correct && alerts.some(function (a) {
          return (a.itemId && h.itemId && a.itemId === text(h.itemId, 80)) || (!a.itemId && a.step === hStep);
        });
        return makeItem({
          n: idx + 1,
          itemId: text(h.itemId || h.id || ('mpw-' + (idx + 1)), 80),
          activity: mAct,
          activityTitle: 'Guided Math Pathway',
          word: text(h.prompt || h.word || ('Step ' + hStep), 160),
          target: mStrand ? ('step_' + hStep + ':' + mStrand) : ('step_' + hStep),
          responses: attempted && h.response ? [text(h.response, 120)] : [],
          correct: attempted && h.correct === true,
          firstTry: scoredAttempt && mFirst,
          tries: attempted ? mTries : 0,
          done: attempted,
          scored: scoredAttempt,
          timeMs: whole(h.ms, 86400000) || 0,
          supports: mSup,
          helpMode: mPhase,
          helpLevel: mPhase === 'micro_lesson' ? 2 : (mPhase === 'guided' ? 1 : 0),
          teachKind: mFlagged ? 'needs_teacher' : text(h.teachKind, 16),
        });
      }
      var rSkill = text(h.skillCode || h.skill || h.strand || '', 60);
      var rTarget = text(h.target, 80) || (rSkill ? ('step_' + hStep + ':' + rSkill) : ('step_' + hStep));
      var rAlert = text(h.teachKind, 20).toLowerCase() === 'needs_teacher' || text(h.activity, 40).toLowerCase() === 'pathway_needs_teacher';
      var rMode = text(h.helpMode || h.phase, 24).toLowerCase() || 'standard';
      var rTries = Math.max(1, whole(h.attempts != null ? h.attempts : h.stepsSeen, 99) || 1);
      var rFirst = h.firstTry != null
        ? h.firstTry === true
        : Boolean(h.correct === true && (rMode === 'standard' || !rMode) && !(Number(h.helpLevel) > 0) && h.practice !== true);
      return makeItem({
        n: idx + 1,
        itemId: text(h.itemId || ('step_' + hStep + '_' + (rSkill || 'item') + '_' + (idx + 1)), 80),
        activity: rAlert ? 'pathway_needs_teacher' : (text(h.activity, 40) || 'pathway_step'),
        activityTitle: rAlert ? 'Needs 5-Min Teacher Lesson' : 'Guided Reading Pathway',
        word: text(h.targetWord || h.word || ('Step ' + hStep), 200),
        target: rTarget,
        responses: attempted && Array.isArray(h.responses) ? h.responses : [],
        correct: attempted && h.correct === true,
        firstTry: scoredAttempt && rFirst,
        tries: attempted ? rTries : 0,
        done: attempted,
        scored: scoredAttempt,
        timeMs: whole(h.ms, 86400000) || 0,
        supports: h.listenRequested ? 'listen_requested:1' : text(h.supports, 160),
        helpMode: rMode,
        helpLevel: h.helpLevel != null ? h.helpLevel : (rMode === 'micro_lesson' ? 2 : (rMode === 'guided' ? 1 : 0)),
        teachKind: rAlert ? 'needs_teacher' : text(h.teachKind, 16),
        missedSound: h.correct ? '' : rTarget,
      });
    });
    if (!items.length && alerts.length) {
      alerts.forEach(function (al, idx) {
        items.push(makeItem({
          n: idx + 1,
          itemId: al.itemId || ('alert-' + al.step + '-' + (idx + 1)),
          activity: isMath ? 'guided_math_pathway' : 'pathway_needs_teacher',
          activityTitle: isMath ? 'Guided Math Pathway' : 'Needs 5-Min Teacher Lesson',
          word: al.word || al.skillName || ('Step ' + al.step),
          target: 'step_' + al.step + ':' + (al.skillCode || al.strand || 'skill'),
          responses: [],
          correct: false,
          firstTry: false,
          tries: 2,
          done: true,
          scored: false,
          teachKind: 'needs_teacher',
        }));
      });
    }
    var sid = 'bp-' + (isMath ? 'math-' : 'read-') + fnv1a([learner, step, updatedAt, hist.length, alerts.length].join('|'));
    var rawSess = {
      source: 'json',
      sid: sid,
      learner: learner,
      examiner: '',
      grade: '',
      administration: '',
      packetId: (isMath ? 'guided-math-pathway-step-' : 'guided-reading-pathway-step-') + step,
      packetVersion: 'v1',
      form: '',
      mode: 'practice',
      title: isMath ? ('Guided Math Pathway (Step ' + step + ')') : ('Guided Reading Pathway — Step ' + step),
      activeS: activeSec,
      recall: null,
      pathwayStep: step,
      pathwayDomain: isMath ? 'math' : 'reading',
      stamps: [updatedAt],
      startedLocal: updatedAt,
      finishedLocal: updatedAt,
      startedText: updatedAt,
      durationS: activeSec,
      prefix: '',
      items: items,
      lines: null,
      linesAll: null,
      integrity: null,
      score: null,
      attempt: null,
    };
    if (alerts.length) rawSess.needsTeacherAlerts = alerts;
    if (teacherChecks.length) rawSess.teacherChecks = teacherChecks;
    var bpOral = !isMath ? cleanOralChecks(data.oralChecks, step) : [];
    if (bpOral.length) rawSess.oralChecks = bpOral;
    var bpLang = cleanHomeLanguage(data.homeLanguage);
    if (bpLang) rawSess.homeLanguage = bpLang;
    if (typeof data.untimedMode === 'boolean') rawSess.untimedMode = data.untimedMode;
    var bpGoal = cleanWeeklyGoalMin(data.weeklyGoalMin);
    if (bpGoal !== null) rawSess.weeklyGoalMin = bpGoal;
    return { ok: true, sessions: [rawSess] };
  }
  function readTypingPracticeJson(data) {
    var list = Array.isArray(data && data.sessions) ? data.sessions : [];
    if (!list.length) return { ok: false, reason: 'no_items' };
    var learnerLbl = text(data.learner || data.studentName || 'TypingLearner', 60) || 'TypingLearner';
    var masteryVal = Math.max(0, Math.round(Number(data.masteryLevel) || 0));
    var tierLbl = text(data.tierLabel || '', 48);
    var layoutId = text(data.keyboardLayout || 'qwerty-us', 32);
    var slowKeys = (Array.isArray(data.slowestKeys) ? data.slowestKeys : []).slice(0, 8).map(function (sk) {
      if (!sk || typeof sk !== 'object') return null;
      var k = text(sk.key, 8);
      // The display field keeps its legacy name. New files supply a per-key smoothed time.
      var ms = Math.max(0, Math.round(Number(sk.ewmaMs || sk.medianMs) || 0));
      return (k && ms > 0) ? { key: k, medianMs: ms, samples: Math.max(0, Math.round(Number(sk.samples) || 0)) } : null;
    }).filter(Boolean);
    var tpSessions = [];
    list.slice(0, MAX_ITEMS).forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var drillId = text(s.drillId || 'drill', 60);
      var drillName = text(s.drillName || drillId || 'Typing Practice', 120);
      var dt = text(s.date || data.exportedAt || '', 40);
      var wpmVal = Math.max(0, Math.round(Number(s.wpm) || 0));
      var accVal = Math.max(0, Math.min(100, Math.round(Number(s.accuracyPct != null ? s.accuracyPct : s.accuracy) || 0)));
      var durSec = Math.max(0, Math.round(Number(s.durationSec) || 0));
      var errsVal = Math.max(0, Math.round(Number(s.errors) || 0));
      var charsVal = Math.max(0, Math.round(Number(s.charsTyped != null ? s.charsTyped : s.charCount) || 0));
      var comparable = s.metricComparable !== false && s.measurementComparable !== false;
      var accList = (Array.isArray(s.accommodationsUsed) ? s.accommodationsUsed : []).slice(0, 12).map(function (x) { return text(x, 40); }).filter(Boolean);
      var errMap = {};
      if (s.errorChars && typeof s.errorChars === 'object' && !Array.isArray(s.errorChars)) {
        Object.keys(s.errorChars).slice(0, 20).forEach(function (k) {
          var v = Math.max(0, Math.round(Number(s.errorChars[k]) || 0));
          if (k && v > 0) errMap[text(k, 8)] = v;
        });
      }
      tpSessions.push({
        source: 'json',
        domain: 'typing',
        activity: 'typing_practice',
        sid: 'tp_json_' + learnerLbl.replace(/[^0-9a-z]/gi, '').slice(0, 14) + '_' + (idx + 1) + '_' + dt.replace(/[^0-9a-z]/gi, '').slice(0, 18),
        learner: learnerLbl,
        packetId: 'typing-practice-' + (drillId || 'drill'),
        packetVersion: '1',
        form: '',
        mode: comparable && (s.isProbe || s.probe || drillId === 'benchmark' || drillId === 'benchmark-probe') ? 'probe' : 'practice',
        title: drillName,
        stamps: [dt, dt],
        startedLocal: dt,
        finishedLocal: dt,
        startedText: dt,
        durationS: durSec,
        activeMs: durSec * 1000,
        prefix: 'typing-practice|' + drillId + '|' + dt,
        items: [makeItem({
          n: 1,
          itemId: drillId || 'drill',
          activity: 'typing_practice',
          activityTitle: 'Typing Practice',
          word: text(drillName || drillId, 80),
          target: comparable ? String(wpmVal) + ' WPM' : 'Practice only',
          responses: [String(accVal) + '%'],
          correct: comparable && accVal >= 90,
          firstTry: comparable && accVal >= 90,
          tries: 1,
          done: true,
          scored: comparable,
          timeMs: durSec * 1000,
          supports: {},
          flag: ''
        })],
        typingMetrics: {
          wpm: wpmVal,
          accuracyPct: accVal,
          errors: errsVal,
          charsTyped: charsVal,
          masteryLevel: masteryVal,
          tierLabel: tierLbl,
          keyboardLayout: layoutId,
          metricComparable: comparable,
          accommodationsUsed: accList,
          topErrorChars: errMap,
          slowestKeys: slowKeys
        },
        lines: [],
        linesAll: [],
        integrity: null,
        score: null,
        attempt: null
      });
    });
    if (!tpSessions.length) return { ok: false, reason: 'no_items' };
    return { ok: true, sessions: tpSessions };
  }
  function readTypingPracticeQrJson(data) {
    if (!data || typeof data !== 'object' || data.k !== 'tp-qr/1') return { ok: false, reason: 'not_results' };
    var learnerLbl = text(data.s || 'TypingLearner', 60) || 'TypingLearner';
    var comparable = !/^(?:no|false|0)$/i.test(String(data.mc)) && data.measurementComparable !== false;
    var latestWpm = comparable ? (whole(data.w, 10000) || 0) : 0;
    var bestWpm = comparable ? Math.max(latestWpm, whole(data.b, 10000) || 0) : 0;
    var accuracy = Math.max(0, Math.min(100, Math.round(Number(data.la != null ? data.la : data.a) || 0)));
    var tierLbl = text(data.t || 'Home Row', 48);
    var duration = whole(data.sec, 86400) || 0;
    var chars = whole(data.chars, 1000000) || 0;
    var errorCount = whole(data.errors, 1000000) || 0;
    var errorKeys = {};
    if (data.err && typeof data.err === 'object' && !Array.isArray(data.err)) {
      Object.keys(data.err).slice(0, 6).forEach(function (k) {
        var count = whole(data.err[k], 1000000);
        if (count && Array.from(k).length === 1) errorKeys[k] = count;
      });
    }
    // Older take-home files put mistake counts in sk. Never interpret them as timing data.
    var legacyAssignment = tierLbl === 'Take-Home Assignment' && data.sec == null;
    var slowKeys = (Array.isArray(data.sk) ? data.sk : []).slice(0, 6).map(function (entry) {
      var seg = String(entry || '').split(':');
      if (seg.length === 2 && seg[0]) {
        var ms = Math.max(0, Math.round(Number(seg[1]) || 0));
        if (legacyAssignment) {
          if (ms && Array.from(seg[0]).length === 1) errorKeys[seg[0]] = ms;
          return null;
        }
        if (ms > 0) return { key: text(seg[0], 8), medianMs: ms };
      }
      return null;
    }).filter(Boolean);
    var nowIso = text(data.d || '', 40);
    if (nowIso && !isFinite(Date.parse(nowIso))) nowIso = '';
    var qrAccList = Array.isArray(data.ac)
      ? data.ac.slice(0, 8).map(function (a) { return text(a, 48); }).filter(Boolean)
      : [];
    return {
      ok: true,
      sessions: [{
        source: 'json',
        domain: 'typing',
        activity: 'typing_practice',
        sid: 'tp_qr_' + fnv1a([learnerLbl, data.n, latestWpm, bestWpm, accuracy, tierLbl, nowIso, comparable].join('|')),
        learner: learnerLbl,
        packetId: 'typing-practice-qr',
        packetVersion: '1',
        form: '',
        mode: comparable && data.probe === true ? 'probe' : 'practice',
        title: 'Typing Practice (QR summary · ' + Math.max(1, Math.round(Number(data.n) || 1)) + (Number(data.n) > 1 ? ' sessions)' : ' session)'),
        stamps: [nowIso, nowIso],
        startedLocal: nowIso,
        finishedLocal: nowIso,
        startedText: nowIso,
        durationS: duration,
        activeMs: duration * 1000,
        prefix: 'typing-practice|qr|' + learnerLbl,
        items: [makeItem({
          n: 1,
          itemId: 'typing-qr',
          activity: 'typing_practice',
          activityTitle: 'Typing Practice',
          word: tierLbl || 'Typing Practice',
          target: comparable ? String(latestWpm) + ' WPM' : 'Practice only',
          responses: [String(accuracy) + '%'],
          correct: comparable && accuracy >= 90,
          firstTry: comparable && accuracy >= 90,
          tries: 1,
          done: true,
          scored: comparable,
          timeMs: duration * 1000,
          supports: {},
          flag: ''
        })],
        typingMetrics: {
          wpm: latestWpm,
          bestWpm: bestWpm,
          accuracyPct: accuracy,
          errors: errorCount,
          charsTyped: chars,
          masteryLevel: 0,
          tierLabel: tierLbl,
          metricComparable: comparable,
          accommodationsUsed: qrAccList,
          topErrorChars: errorKeys,
          slowestKeys: slowKeys
        },
        lines: [],
        linesAll: [],
        integrity: null,
        score: null,
        attempt: null
      }]
    };
  }
  function cleanStemCer(rawCer) {
    if (!rawCer || typeof rawCer !== 'object') return null;
    var c = text(rawCer.claim || '', 400);
    var e = text(rawCer.evidence || '', 500);
    var r = text(rawCer.reasoning || '', 500);
    if (!c && !e && !r) return null;
    return { claim: c, evidence: e, reasoning: r };
  }
  function buildStandaloneStemSession(learnerLbl, toolId, toolTitle, done, total, summaryTxt, isoDate, sidTag, extra) {
    var cleanDone = Math.max(0, Math.round(Number(done) || 0));
    var cleanTotal = Math.max(1, Math.round(Number(total) || 4));
    var pct = Math.max(0, Math.min(100, Math.round((cleanDone / cleanTotal) * 100)));
    var safeTitle = text(toolTitle || toolId || 'STEM Lab', 60);
    var safeSummary = text(summaryTxt || (cleanDone + '/' + cleanTotal + ' milestones'), 110);
    var stamp = text(isoDate || new Date().toISOString(), 40);
    var ex = extra && typeof extra === 'object' ? extra : {};
    var cleanCer = cleanStemCer(ex.cer);
    var cleanTask = text(ex.task || '', 200);
    var stemMetricsObj = {
      toolId: text(toolId || 'stem', 24),
      toolTitle: safeTitle,
      milestonesDone: cleanDone,
      milestonesTotal: cleanTotal,
      summary: safeSummary
    };
    if (cleanTask) stemMetricsObj.task = cleanTask;
    if (cleanCer) stemMetricsObj.cer = cleanCer;
    return {
      source: 'json',
      domain: 'stem',
      activity: 'stem_lab_standalone',
      measure: 'stem_lab_standalone',
      sid: 'stem_' + sidTag + '_' + fnv1a([learnerLbl, toolId, cleanDone, cleanTotal, stamp].join('|')),
      learner: learnerLbl,
      packetId: 'stem-' + text(toolId || 'lab', 24),
      packetVersion: '1',
      form: '',
      mode: 'practice',
      title: safeTitle + ' (' + cleanDone + '/' + cleanTotal + ' milestones)',
      stamps: [stamp, stamp],
      startedLocal: stamp,
      finishedLocal: stamp,
      startedText: stamp,
      durationS: 120,
      activeMs: 120000,
      prefix: 'stem-lab|' + text(toolId || 'lab', 24) + '|' + learnerLbl,
      value: cleanDone,
      unit: 'milestones',
      unitName: 'milestones',
      accuracy: pct,
      items: [makeItem({
        n: 1,
        itemId: 'stem-' + text(toolId || 'lab', 24),
        activity: 'stem_lab_standalone',
        activityTitle: safeTitle,
        word: safeTitle,
        target: cleanTotal + ' milestones',
        responses: [cleanDone + '/' + cleanTotal + ' · ' + safeSummary],
        correct: cleanDone > 0,
        firstTry: cleanDone >= cleanTotal,
        tries: 1,
        done: true,
        scored: true,
        timeMs: 120000,
        supports: {},
        flag: ''
      })],
      stemMetrics: stemMetricsObj,
      lines: [],
      linesAll: [],
      integrity: null,
      score: { itemsCorrect: cleanDone, itemsAttempted: cleanTotal, accuracy: pct },
      attempt: null
    };
  }
  function readStandaloneStemJson(data) {
    if (!data || typeof data !== 'object' || data.kind !== 'alloflow-packets-stem-session') return { ok: false, reason: 'not_results' };
    var learnerLbl = text(data.learner || 'Student', 60) || 'Student';
    var session = buildStandaloneStemSession(
      learnerLbl, data.toolId, data.toolTitle, data.milestonesDone, data.milestonesTotal, data.summary, data.exportedAt, 'json',
      { cer: data.cer, task: data.task }
    );
    return { ok: true, sessions: [session] };
  }
  function readStandaloneStemQrJson(data) {
    if (!data || typeof data !== 'object' || data.k !== 'st-qr/1') return { ok: false, reason: 'not_results' };
    var learnerLbl = text(data.s || 'Student', 60) || 'Student';
    var session = buildStandaloneStemSession(
      learnerLbl, data.t, data.l, data.m, data.tot, data.sum, data.d, 'qr'
    );
    return { ok: true, sessions: [session] };
  }
  function readStudentBackpack(data) {
    if (!data || typeof data !== 'object') return { ok: false, reason: 'not_results' };
    var isV2 = data.kind === 'alloflow-student-backpack/2';
    var isSnap = data.schema === 'alloflow-packets-progress-snapshot/1';
    if (!isV2 && !isSnap) return { ok: false, reason: 'not_results' };
    var fallbackLearner = text(data.learner || '', 60) || NO_NAME;
    var exportedIso = text(data.exportedAt || new Date().toISOString(), 40);
    var outSessions = [];
    var rawSessions = Array.isArray(data.sessions) ? data.sessions.slice(0, 250) : [];
    rawSessions.forEach(function (rs, idx) {
      if (!rs || typeof rs !== 'object') return;
      var learnerLbl = text(rs.learner || fallbackLearner, 60) || fallbackLearner;
      var stampIso = text((rs.typingMetrics && rs.finishedLocal) || rs.date || exportedIso, 40);
      var mathPathway = rs.measure === 'guided_math_pathway' || rs.activity === 'guided_math_pathway' || rs.pathwayDomain === 'math' ||
        (rs.pathwayStep && (rs.domain === 'math' || /^(?:guided-)?math-pathway(?:-|$)/i.test(rs.packetId || '')));
      var defaultActivity = mathPathway ? 'guided_math_pathway' : 'pathway_step';
      var rawItems = Array.isArray(rs.items) ? rs.items.slice(0, MAX_ITEMS) : [];
      var items = rawItems.map(function (it, iIdx) {
        return makeItem({
          n: iIdx + 1,
          itemId: text(it && it.itemId, 80) || ('bp-' + (idx + 1) + '-' + (iIdx + 1)),
          activity: (it && it.activity) || rs.activity || defaultActivity,
          activityTitle: text((it && it.activityTitle) || rs.title, 60),
          word: text(it && it.word, 160),
          target: text(it && it.target, 120),
          responses: Array.isArray(it && it.responses) ? it.responses : [],
          correct: !!(it && it.correct),
          firstTry: !!(it && it.firstTry),
          tries: it && it.attempted === false ? 0 : (whole(it && it.tries, 99) || 1),
          done: !(it && it.attempted === false),
          scored: !(it && (it.practice === true || it.scored === false)) && !(rs.typingMetrics && (rs.typingMetrics.metricComparable === false || rs.typingMetrics.measurementComparable === false)),
          timeMs: whole(it && it.timeMs, 86400000) || 0,
          supports: (it && it.supports) || '',
          flag: (it && it.flag) || '',
          helpLevel: it && it.helpLevel,
          teachKind: it && it.teachKind,
        });
      });
      // Preserve time on task for a summary-only practice visit. It carries no accuracy or first-try evidence.
      if (!items.length && !rs.typingMetrics && !rs.stemMetrics) {
        items.push(makeItem({
          n: 1,
          itemId: 'bp-summary-' + (idx + 1),
          activity: rs.activity || defaultActivity,
          activityTitle: text(rs.title || 'Student Backpack Session', 60),
          word: text(rs.title || rs.packetId || 'Practice session', 80),
          target: '',
          responses: [],
          correct: false,
          firstTry: false,
          tries: 0,
          done: !!whole(rs.activeS != null ? rs.activeS : rs.durationS, 86400),
          scored: false,
          timeMs: (whole(rs.activeS != null ? rs.activeS : rs.durationS, 86400) || 0) * 1000,
          supports: '',
          flag: '',
        }));
      }
      var isProbe = isCheckMode(rs.mode);
      var statedScore = null;
      if (isProbe && rs.score && typeof rs.score === 'object') {
        statedScore = {
          measure: idOf(rs.score.measure || rs.measure, 40),
          score: number(rs.score.score),
          unit: idOf(rs.score.unit, 40),
          itemsCorrect: whole(rs.score.itemsCorrect, 9999),
          itemsAttempted: whole(rs.score.itemsAttempted, 9999),
          elapsedS: whole(rs.score.elapsedS, 86400),
          timeLimitS: whole(rs.score.timeLimitS, 86400),
          completion: 'complete',
          flags: [],
        };
      }
      var durS = whole(rs.durationS != null ? rs.durationS : rs.activeS, 86400) || 0;
      var actS = rs.activeS != null ? (whole(rs.activeS, 86400) || 0) : durS;
      var sObj = {
        source: 'json',
        sid: text(rs.sessionId, 64) || ('sbp_' + fnv1a([learnerLbl, rs.packetId || rs.title, stampIso, idx].join('|'))),
        learner: learnerLbl,
        packetId: text(rs.packetId || 'student-backpack', 80),
        packetVersion: '2',
        form: text(rs.form || '', 24),
        mode: isProbe ? 'probe' : 'practice',
        title: text(rs.title || rs.packetId || 'Student Backpack', 80),
        stamps: [stampIso, stampIso],
        startedLocal: stampIso,
        finishedLocal: stampIso,
        startedText: stampIso,
        durationS: durS,
        activeS: actS,
        activeMs: actS * 1000,
        prefix: 'student-backpack|' + learnerLbl,
        items: items,
        lines: [],
        linesAll: [],
        integrity: null,
        score: statedScore,
        attempt: null,
      };
      if (rs.pathwayStep) sObj.pathwayStep = whole(rs.pathwayStep, mathPathway ? 20 : 16);
      if (mathPathway) {
        sObj.pathwayDomain = 'math';
        sObj.domain = 'math';
      } else if (rs.domain === 'typing' || rs.typingMetrics) {
        sObj.domain = 'typing';
        sObj.activity = 'typing_practice';
        if (rs.typingMetrics && typeof rs.typingMetrics === 'object') sObj.typingMetrics = rs.typingMetrics;
      } else if (rs.domain === 'stem' || rs.stemMetrics) {
        sObj.domain = 'stem';
        sObj.activity = 'stem_lab_standalone';
        if (rs.stemMetrics && typeof rs.stemMetrics === 'object') sObj.stemMetrics = rs.stemMetrics;
      }
      if (!sObj.domain && rs.domain === 'math') sObj.domain = 'math';
      if (Array.isArray(rs.needsTeacherAlerts) && rs.needsTeacherAlerts.length) sObj.needsTeacherAlerts = rs.needsTeacherAlerts;
      if (Array.isArray(rs.oralChecks) && rs.oralChecks.length) sObj.oralChecks = rs.oralChecks;
      if (data.weeklyGoalMin) sObj.weeklyGoalMin = cleanWeeklyGoalMin(data.weeklyGoalMin);
      outSessions.push(sObj);
    });

    var tpList = Array.isArray(data.typingSessions) ? data.typingSessions.slice(0, 80) : [];
    tpList.forEach(function (ts, tIdx) {
      if (!ts || typeof ts !== 'object') return;
      var comparable = ts.metricComparable !== false && ts.measurementComparable !== false;
        var wpmVal = Math.max(0, Math.round(Number(ts.wpm) || 0));
      var accVal = Math.max(0, Math.min(100, Math.round(Number(ts.accuracyPct != null ? ts.accuracyPct : ts.accuracy) || 0)));
      var durSec = Math.max(0, Math.round(Number(ts.durationSec || ts.durationS) || 0));
      var stampIso = text(ts.date || ts.at || exportedIso, 40);
      var tierLbl = text(ts.tierLabel || (data.typingSummary && data.typingSummary.tierLabel) || 'Typing Practice', 48);
      var accUsed = Array.isArray(ts.accommodationsUsed) ? ts.accommodationsUsed.slice(0, 12).map(function (a) { return text(a, 48); }).filter(Boolean) : [];
      var slowKeys = Array.isArray(ts.slowestKeys) ? ts.slowestKeys.slice(0, 6).map(function (sk) {
        if (!sk || !sk.key) return null;
        return { key: text(sk.key, 8), medianMs: Math.max(0, Math.round(Number(sk.medianMs || sk.ewmaMs) || 0)) };
      }).filter(Boolean) : [];
      outSessions.push({
        source: 'json',
        domain: 'typing',
        activity: 'typing_practice',
        sid: text(ts.sessionId, 64) || ('sbp_tp_' + fnv1a([fallbackLearner, stampIso, wpmVal, accVal, tIdx].join('|'))),
        learner: text(ts.learner || fallbackLearner, 60) || fallbackLearner,
        packetId: 'typing-practice-backpack',
        packetVersion: '2',
        form: '',
        mode: 'practice',
        title: comparable ? 'Typing Practice (' + wpmVal + ' WPM · ' + accVal + '%)' : 'Typing practice (practice only)',
        stamps: [stampIso, stampIso],
        startedLocal: stampIso,
        finishedLocal: stampIso,
        startedText: stampIso,
        durationS: durSec,
        activeS: durSec,
        activeMs: durSec * 1000,
        prefix: 'typing-practice|backpack|' + fallbackLearner,
        items: [makeItem({
          n: 1,
          itemId: 'tp-bp-' + (tIdx + 1),
          activity: 'typing_practice',
          activityTitle: 'Typing Practice',
          word: tierLbl,
          target: comparable ? String(wpmVal) + ' WPM' : 'Practice only',
          responses: [String(accVal) + '%'],
          correct: comparable && accVal >= 90,
          firstTry: comparable && accVal >= 90,
          tries: 1,
          done: true,
          scored: comparable,
          timeMs: durSec * 1000,
          supports: '',
          flag: '',
        })],
        typingMetrics: {
          wpm: wpmVal,
          accuracyPct: accVal,
          errors: whole(ts.errors, 9999) || 0,
          charsTyped: whole(ts.charsTyped, 99999) || (wpmVal * 5),
          masteryLevel: whole(ts.masteryLevel, 10) || 0,
          tierLabel: tierLbl,
          metricComparable: comparable,
          accommodationsUsed: accUsed,
          topErrorChars: {},
          slowestKeys: slowKeys,
        },
        lines: [],
        linesAll: [],
        integrity: null,
        score: null,
        attempt: null,
      });
    });

    var stemList = Array.isArray(data.stemLabs) ? data.stemLabs.slice(0, 20) : [];
    stemList.forEach(function (sl, sIdx) {
      if (!sl || typeof sl !== 'object') return;
      var doneN = Math.max(1, Math.round(Number(sl.milestonesDone || sl.keys) || 1));
      var totN = Math.max(doneN, Math.round(Number(sl.milestonesTotal) || 4));
      outSessions.push(buildStandaloneStemSession(
        fallbackLearner,
        sl.id || sl.toolId || ('stem-' + (sIdx + 1)),
        sl.label || sl.toolTitle || 'STEM Lab',
        doneN,
        totN,
        sl.summary || (doneN + '/' + totN + ' saved lab checkpoints'),
        exportedIso,
        'bp',
        { cer: sl.cer, task: sl.task }
      ));
    });

    if (!outSessions.length) return { ok: false, reason: 'no_items' };
    return { ok: true, sessions: outSessions };
  }

  function fallbackNormalizeBackpack(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    var schema = text(obj.kind, 80);
    if (schema !== 'alloflow-reading-pathway-backpack' && schema !== 'alloflow-math-pathway-backpack' && schema !== 'alloflow-story-trail-cottage-save') return null;
    var nowIso = text(obj.updatedAt || obj.exportedAt || obj.savedAt || new Date().toISOString(), 40);
    if (schema === 'alloflow-story-trail-cottage-save') {
      var cot = (obj.cottage && typeof obj.cottage === 'object') ? obj.cottage : obj;
      var stLearner = text(cot.learnerCode || obj.learnerCode || cot.learner || obj.learner || 'StoryTrailReader', 40) || 'StoryTrailReader';
      var day = Math.max(1, Math.min(365, Math.round(Number(cot.day) || 1)));
      var stSec = Math.max(0, Math.round(Number(cot.activeSeconds) || 0));
      var doneStories = Array.isArray(cot.completedStories) ? cot.completedStories : [];
      var stItems = doneStories.slice(0, 120).map(function (st, idx) {
        var lbl = (st && typeof st === 'object') ? text(st.title || st.id || ('Story ' + (idx + 1)), 80) : text(st, 80);
        return { n: idx + 1, itemId: 'st-story-' + (idx + 1), activity: 'read_passage', word: lbl || ('Story ' + (idx + 1)), target: lbl || ('Story ' + (idx + 1)), responses: [lbl || 'done'], attempts: 1, firstTry: true, correct: true, done: true, scored: true, practice: false, supports: {} };
      });
      return {
        schema: schema, domain: 'reading', learner: stLearner, step: day, totalSteps: 12,
        sessions: [{ kind: RESULT_KIND, schemaVersion: 3, domain: 'reading', player: 'alloflow-story-trail/1', sessionId: 'story-trail-bp-' + stLearner.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) + '-d' + day, packet: { id: 'story-trail-phonics-day-' + day, version: 'v1', mode: 'practice', engine: 'alloflow-packet/1', domain: 'reading' }, lessonId: 'story-trail-phonics', lessonTitle: "Wordwright's Cottage (Day " + day + ')', trailMeta: { step: day }, learner: stLearner, startedLocal: nowIso, finishedLocal: nowIso, durationMs: stSec * 1000, activeMs: stSec * 1000, items: stItems }],
        raw: obj,
      };
    }
    var isMath = schema === 'alloflow-math-pathway-backpack';
    var totalSteps = isMath ? 20 : 16;
    var learner = text(obj.learnerCode || obj.learner || (isMath ? 'MathExplorer1' : 'Reader1'), 40) || (isMath ? 'MathExplorer1' : 'Reader1');
    var step = Math.max(1, Math.min(totalSteps, Math.round(Number(obj.currentStep) || 1)));
    var activeSec = Math.max(0, Math.round(Number(obj.activeSeconds) || 0));
    var weeklyGoalMin = Math.max(15, Math.min(120, Math.round(Number(obj.weeklyGoalMin) || 45)));
    var hist = Array.isArray(obj.attemptHistory) ? obj.attemptHistory : [];
    var items = [];
    for (var i = 0; i < hist.length && items.length < 400; i++) {
      var h = hist[i];
      if (!h || typeof h !== 'object') continue;
      var hStep = Math.max(1, Math.min(totalSteps, Math.round(Number(h.step) || step)));
      var sups = {};
      if (Array.isArray(h.supports)) {
        for (var si = 0; si < h.supports.length && si < 12; si++) {
          var sk = text(h.supports[si], 32);
          if (/^[a-z][a-z0-9_]*$/i.test(sk)) sups[sk] = 1;
        }
      } else if (h.supports && typeof h.supports === 'object' && !Array.isArray(h.supports)) {
        Object.keys(h.supports).slice(0, 12).forEach(function (k) { if (/^[a-z][a-z0-9_]*$/i.test(k)) sups[k] = h.supports[k]; });
      }
      if (h.standard && /^[A-Z0-9._:-]+$/i.test(String(h.standard))) sups.std = String(h.standard);
      var tries = Math.max(1, Math.round(Number(h.attempts || h.attemptNo || 1)));
      var ok = !!h.correct;
      var ft = typeof h.firstTry === 'boolean' ? h.firstTry : (ok && tries <= 1 && !h.usedHint && h.phase !== 'guided' && h.phase !== 'micro_lesson');
      items.push({ n: items.length + 1, itemId: text(h.itemId || ((isMath ? 'mp-s' : 'pw-s') + hStep + '-' + (i + 1)), 80), activity: text(h.activity || (isMath ? 'guided_math_pathway' : 'pathway_step'), 48), word: text(h.expression || h.word || h.prompt || ('Step ' + hStep), 120), target: text(h.target || ('step_' + hStep + ':' + text(h.strand || 'skill', 40)), 80), step: hStep, responses: [text(h.firstResponse, 60), text(h.response, 60)].filter(Boolean), attempts: tries, firstTry: ft, correct: ok, done: true, scored: true, practice: false, supports: sups });
    }
    var queue = Array.isArray(obj.needsTeacherQueue) ? obj.needsTeacherQueue : [];
    for (var qi = 0; qi < queue.length && items.length < 440; qi++) {
      var al = queue[qi];
      if (!al || typeof al !== 'object' || al.resolved) continue;
      var aStep = Math.max(1, Math.min(totalSteps, Math.round(Number(al.step) || step)));
      var aCode = text(al.skillCode || al.strand || al.milestoneName || 'skill', 60).replace(/\s+/g, '_').toLowerCase();
      items.push({ n: items.length + 1, itemId: text(al.itemId || al.id || ('nt-s' + aStep + '-' + (qi + 1)), 80), activity: 'pathway_needs_teacher', teachKind: 'needs_teacher', word: text(al.word || al.milestoneName || ('Step ' + aStep), 80), target: 'step_' + aStep + ':' + aCode, missedSound: 'step_' + aStep + ':' + aCode, step: aStep, responses: [], attempts: 2, firstTry: false, correct: false, done: true, scored: false, practice: false, supports: {} });
    }
    var sid = (isMath ? 'math-bp-' : 'reading-bp-') + learner.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) + '-s' + step + '-' + (nowIso.slice(0, 10) || 'saved');
    return {
      schema: schema, domain: isMath ? 'math' : 'reading', learner: learner, step: step, totalSteps: totalSteps,
      sessions: [{ kind: RESULT_KIND, schemaVersion: 3, domain: isMath ? 'math' : 'reading', sessionId: sid, packet: { id: (isMath ? 'guided-math-pathway-step-' : 'guided-pathway-step-') + step, version: 'v1', mode: 'practice', engine: 'alloflow-packet/1', pathwayStep: step, weeklyGoalMin: weeklyGoalMin, domain: isMath ? 'math' : 'reading' }, lessonId: isMath ? 'guided-math-pathway' : 'guided-reading-pathway', lessonTitle: (isMath ? 'Guided Math Pathway' : 'Guided Reading Pathway') + ' (Step ' + step + ')', activity: isMath ? 'guided_math_pathway' : 'pathway_step', learner: learner, currentStep: step, weeklyGoalMin: weeklyGoalMin, startedLocal: nowIso, finishedLocal: nowIso, durationMs: activeSec * 1000, activeMs: activeSec * 1000, items: items }],
      raw: obj,
    };
  }
  function normalizeDroppedBackpack(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    var k = String(data.kind || '');
    if (k !== 'alloflow-reading-pathway-backpack' && k !== 'alloflow-math-pathway-backpack' && k !== 'alloflow-story-trail-cottage-save') return null;
    var helper = (root && root.AlloStudioHelpers && typeof root.AlloStudioHelpers.normalizeBackpack === 'function')
      ? root.AlloStudioHelpers
      : (root && root.AlloPacketStudioHelpers && typeof root.AlloPacketStudioHelpers.normalizeBackpack === 'function')
        ? root.AlloPacketStudioHelpers
        : null;
    return helper ? helper.normalizeBackpack(data) : fallbackNormalizeBackpack(data);
  }
  function readJson(data) {
    if (data && typeof data === 'object' && data.kind === 'alloflow-take-home-submission' && data.takeHomeResult && typeof data.takeHomeResult === 'object') data = data.takeHomeResult;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, reason: 'not_results' };
    if (data.format === 'math-work/1') return readMathWork(data);
    if (data.kind === 'alloflow-typing-practice-result') return readTypingPracticeJson(data);
    if (data.k === 'tp-qr/1') return readTypingPracticeQrJson(data);
    if (data.kind === 'alloflow-packets-stem-session') return readStandaloneStemJson(data);
    if (data.k === 'st-qr/1') return readStandaloneStemQrJson(data);
    if (data.kind === 'alloflow-student-backpack/2' || data.schema === 'alloflow-packets-progress-snapshot/1') {
      return readStudentBackpack(data);
    }
    if (data.kind === 'alloflow-reading-pathway-backpack' || data.kind === 'alloflow-pathway-backpack' || data.kind === 'alloflow-math-pathway-backpack') {
      return readPathwayBackpack(data);
    }
    if (data.kind !== RESULT_KIND) {
      var bpNorm = normalizeDroppedBackpack(data);
      if (bpNorm && Array.isArray(bpNorm.sessions) && bpNorm.sessions.length) {
        var bpSessions = [];
        for (var bi = 0; bi < bpNorm.sessions.length; bi++) {
          var sub = readJson(bpNorm.sessions[bi]);
          if (sub && sub.ok && Array.isArray(sub.sessions)) bpSessions = bpSessions.concat(sub.sessions);
        }
        if (bpSessions.length) return { ok: true, sessions: bpSessions };
      }
      var saveFile = ['wordSoundsState', 'studentNickname', 'studentProgressSummary', 'fluencyAssessments', 'gameCompletions', 'adventureState', 'responses', 'timeOnTask', 'profile']
        .some(function (key) { return own(data, key); });
      return { ok: false, reason: saveFile ? 'save_file' : 'not_results' };
    }
    var version = Number(data.schemaVersion);
    if (version !== 1 && version !== 2 && version !== 3) return { ok: false, reason: version > 3 ? 'newer' : 'not_results' };
    if (!Array.isArray(data.items)) return { ok: false, reason: 'no_items' };
    var packet = data.packet && typeof data.packet === 'object' ? data.packet : {};
    var titles = data.activityTitles && typeof data.activityTitles === 'object' ? data.activityTitles : {};
    var probe = isCheckMode(packet.mode);
    var learner = scalar(data.learner) || scalar(data.learnerName);
    var examiner = text(data.examiner, 60);
    var grade = text(data.grade != null ? data.grade : packet.grade, 12);
    var administration = idOf(data.administration != null ? data.administration : packet.administration, 24);
    var integrity = data.integrity && typeof data.integrity === 'object' ? { method: text(data.integrity.method, 12).toLowerCase(), value: text(data.integrity.value, 80).toLowerCase() } : null;
    var lines = null;
    if (integrity && integrity.value) { try { lines = writerLines(data, packet, titles, probe); } catch (_) { lines = null; } }
    var score = probe && data.score && typeof data.score === 'object' ? cleanScore(data.score) : null;
    var seconds = number(data.durationMs);
    var active = number(data.activeMs);
    // The recall times of the facts right at the first try from memory, counted from the answers (item.recallMs).
    var recalls = [];
    data.items.slice(0, MAX_ITEMS).forEach(function (it) {
      if (!it || typeof it !== 'object' || it.firstTry !== true || it.practice || it.scored === false) return;
      var flag = idOf(it.flag, 40);
      if (flag === 'paused' || flag === 'time_up') return;
      var ms = number(it.recallMs);
      if (ms !== null && ms >= 0) recalls.push(Math.min(86400000, Math.round(ms)));
    });
    // 2026-12-08 (round 6): packet.soundBridge, the language of the sound bridge the file was made with. Only the JSON
    // result holds it (the CSV and the QR code do not); it goes on to the session as session.soundBridge (finish).
    // A result that names none gets no such key, so an older result reads exactly as before.
    var bridge = bridgeCode(packet.soundBridge);
    var isMathPathwayJson = data.domain === 'math' || data.activity === 'guided_math_pathway' || packet.domain === 'math';
    var pwMax = isMathPathwayJson ? 20 : 16;
    var pwFallbackStep = whole(packet.pathwayStep != null ? packet.pathwayStep : data.currentStep, pwMax) || 1;
    var topAlerts = Array.isArray(data.needsTeacherAlerts) && data.needsTeacherAlerts.length
      ? cleanNeedsTeacherAlerts(data.needsTeacherAlerts, pwFallbackStep, isMathPathwayJson ? 'math' : 'reading')
      : [];
    var topChecks = Array.isArray(data.teacherChecks) && data.teacherChecks.length
      ? cleanTeacherChecks(data.teacherChecks, pwFallbackStep, isMathPathwayJson ? 'math' : 'reading')
      : [];
    var topOral = Array.isArray(data.oralChecks) && data.oralChecks.length
      ? cleanOralChecks(data.oralChecks, pwFallbackStep)
      : [];
    var topLang = cleanHomeLanguage(data.homeLanguage);
    var topGoal = cleanWeeklyGoalMin(data.weeklyGoalMin != null ? data.weeklyGoalMin : packet.weeklyGoalMin);
    var domainTag = idOf(data.domain || packet.domain, 16);
    var extraMeta = {};
    if (bridge) extraMeta.soundBridge = bridge;
    if (domainTag) extraMeta.domain = domainTag;
    if (isMathPathwayJson) extraMeta.pathwayDomain = 'math';
    if (topAlerts.length) extraMeta.needsTeacherAlerts = topAlerts;
    if (topChecks.length) extraMeta.teacherChecks = topChecks;
    if (topOral.length) extraMeta.oralChecks = topOral;
    if (topLang) extraMeta.homeLanguage = topLang;
    if (typeof data.untimedMode === 'boolean') extraMeta.untimedMode = data.untimedMode;
    if (topGoal !== null) extraMeta.weeklyGoalMin = topGoal;
    return { ok: true, sessions: [Object.assign(extraMeta, { source: 'json', sid: text(data.sessionId, 80), learner: text(learner, 60), examiner: examiner, grade: grade, administration: administration, packetId: text(packet.id, 80) || text(data.lessonId, 80),
      packetVersion: text(packet.version, 40) || text(data.revision, 40), form: text(packet.form, 40), mode: probe ? 'probe' : 'practice',
      title: text(data.lessonTitle, 80) || text(packet.title, 80), activeS: active === null ? null : whole(active / 1000, 864000),
      trailStep: data.trailMeta && data.trailMeta.step,
      trailUdl: cleanTrailUdl(data.trailMeta, data.udl || data.udlPrefs),
      trailCompanion: cleanTrailCompanion(data.trailMeta, data),
      pathwayStep: packet.pathwayStep != null ? packet.pathwayStep : (isMathPathwayJson ? data.currentStep : undefined),
      weeklyGoalMin: topGoal !== null ? topGoal : (whole(data.weeklyGoalMin != null ? data.weeklyGoalMin : packet.weeklyGoalMin, 120) || null),
      pathwayEvidence: data.pathwayEvidence,
      fromStoryTrail: data.player === 'alloflow-story-trail/1',
      recall: recalls.length ? { items: recalls.length, medianMs: median(recalls) } : null,
      stamps: [data.finishedLocal, data.finishedAt, data.startedLocal, data.startedAt], startedLocal: text(data.startedLocal, 40), finishedLocal: text(data.finishedLocal, 40),
      startedText: text(data.startedLocal, 40) || text(data.startedAt, 40), durationS: seconds === null ? null : whole(seconds / 1000, 864000),
      prefix: [packet.id, packet.version, packet.form, data.sessionId].map(scalar).join('|').slice(0, 600),
      items: data.items.slice(0, MAX_ITEMS).map(function (it, i) {
        it = it && typeof it === 'object' ? it : {};
        var activity = scalar(it.activity) || (version === 1 ? 'isolation' : '');
        var supports = it.supports && typeof it.supports === 'object' && !Array.isArray(it.supports) ? Object.keys(it.supports).slice(0, 12).map(function (k) { return k + ':' + scalar(it.supports[k]); }).join(';') : '';
        return makeItem({ n: it.n != null ? it.n : i + 1, itemId: it.itemId, activity: activity, activityTitle: own(titles, activity) ? titles[activity] : '', word: it.word, target: it.target,
          responses: it.responses, correct: it.correct === true, firstTry: it.firstTry === true, tries: it.attempts != null ? it.attempts : it.tries, done: it.done === true,
          scored: !(it.scored === false || it.practice), timeMs: it.ms, supports: supports, flag: it.flag, digitsCorrect: it.digitsCorrect, digitsPossible: it.digitsPossible, readingRecord: it,
          helpMode: it.helpMode || packet.helpMode, helpLevel: it.helpLevel, stepsSeen: it.stepsSeen, modeledFirst: it.modeledFirst,
          soundSource: it.soundSource, phonemes: it.phonemes, phase: it.phase || packet.phase || data.phase, questionMeta: it.questionMeta,
          part: it.part, teach: it.teach, taughtSound: it.taughtSound, pickedSound: it.pickedSound, supportsUsed: it.supportsUsed,
          transferType: it.transferType, itemsAfterTeaching: it.itemsAfterTeaching,
          rule: it.rule, timestamp: it.timestamp, newItem: it.newItem, sequence: it.sequence, reviewKey: it.reviewKey,
          prompt: it.prompt, stimulus: it.stimulus, storyForm: it.storyForm, storyPassed: it.storyPassed,
          teachKind: it.teachKind, taughtFrom: it.taughtFrom, missedSound: it.missedSound, recallMs: it.recallMs,
          wcpm: it.wcpm, accuracy_pct: it.accuracy_pct != null ? it.accuracy_pct : it.accuracyPct,
          self_corrections: it.self_corrections != null ? it.self_corrections : it.selfCorrections,
          untimed: it.untimed, recordedAt: it.recordedAt });
      }), lines: lines, linesAll: null, integrity: integrity, score: score, attempt: score ? score.attempt : null,
      qrShort: data.qrTruncated ? 4 : (whole(data.qrLeftOut, 9) || whole(data.qrShort, 9) || 0) })] };
  }

  // ---------------------------------------------------------------------------
  // A result, counted
  // ---------------------------------------------------------------------------
  // Everything that is counted from the answers: the summary, the rows by activity and by skill
  // strand, the wrong answers, the notes. It is made again whenever a result is opened, so the
  // numbers shown always come from the answers themselves.
  // 2026-12-07: an item the file added after a teaching moment, on top of the packet's own questions.
  function isAddedFollowUp(s, it) {
    return !!s && s.mode !== 'probe' && !!it && !it.practice && (it.part === 'transfer' || (it.part === 'posttest' && !!it.transferType));
  }
  // Original Story Trail questions, instruction and the extra end-of-trail
  // practice are three different observations. Older files mark a repeated
  // question only with the firmUp support. Keep the distinction on reimport.
  function storySubject(s) {
    var match = /^story-trail-(phonics|vocab|math)(?:-|$)/i.exec(String(s && s.packetId || ''));
    if (match) return match[1].toLowerCase();
    return s && /^(?:phonics|vocab|math)$/.test(s.trailSubject) ? s.trailSubject : '';
  }
  function storyStep(s, value) {
    var subject = storySubject(s);
    var n = Number(value);
    return subject && Number.isInteger(n) && n >= 1 && n <= (subject === 'math' ? 20 : 16) ? n : 0;
  }
  function cleanTrailCompanion(meta, rootObj) {
    var m = meta && typeof meta === 'object' ? meta : null;
    var r = rootObj && typeof rootObj === 'object' ? rootObj : null;
    var raw = (m && (m.companion || m.visitor)) || (r && (r.trailCompanion || r.companion || r.visitor)) || '';
    var companionName = String(raw).trim().toLowerCase();
    return /^(?:pip|fern|moss|ember|mina|bram|cora|tessa|oren|linden)$/.test(companionName) ? companionName : '';
  }
  function cleanTrailUdl(meta, udlObj) {
    var m = meta && typeof meta === 'object' ? meta : null;
    var u = (udlObj && typeof udlObj === 'object') ? udlObj
      : (m && m.udl && typeof m.udl === 'object' ? m.udl
        : (m && m.udlPrefs && typeof m.udlPrefs === 'object' ? m.udlPrefs : null));
    if (!m && !u) return null;
    var rate = (u && typeof u.audioRate === 'number') ? u.audioRate
      : (m && typeof m.audioRate === 'number' ? m.audioRate : 1);
    var out = {
      readAloud: !!((u && u.readAloud) || (m && m.readAloud)),
      slowAudio: !!((u && u.slowAudio) || (m && m.slowAudio) || rate < 1),
      cpaFade: !!((u && u.cpaFade) || (m && m.cpaFade)),
      focusGuide: !!((u && u.focusGuide) || (m && m.focusGuide)),
      vowelTint: !!((u && u.vowelTint) || (m && m.vowelTint)),
      switchScan: !!((u && u.switchScan) || (m && m.switchScan)),
      calm: !!((u && u.calm) || (m && m.calm)),
      duskMode: !!((u && u.duskMode) || (m && m.duskMode)),
      highContrast: !!((u && (u.highContrast || u.hc)) || (m && (m.highContrast || m.hc))),
    };
    return (out.readAloud || out.slowAudio || out.cpaFade || out.focusGuide || out.vowelTint || out.switchScan || out.calm || out.duskMode || out.highContrast) ? out : null;
  }
  function storyTrailReport(s) {
    var subject = storySubject(s);
    if (!subject || !Array.isArray(s.items)) return null;
    var report = { subject: subject, step: storyStep(s, s.trailStep), attempted: 0, firstTry: 0, independent: 0, correct: 0,
      withHelp: 0, reviewed: 0, reviewRight: 0, audio: 0, hints: 0, models: 0, target: '', next: '' };
    var priority = 0;
    s.items.forEach(function (it) {
      if (!it || it.attempted === false || it.done === false) return;
      var sup = parseSecSupports(it.supports);
      if (it.practice || it.scored === false || sup.firmup) {
        report.reviewed++;
        if (it.correct) report.reviewRight++;
        return;
      }
      var helped = !!(sup.hint || sup.model);
      report.attempted++;
      if (it.correct) report.correct++;
      if (helped) report.withHelp++;
      if (sup.hint) report.hints++;
      if (sup.model) report.models++;
      if (sup.audio) report.audio++;
      var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
      if (first) report.firstTry++;
      if (first && !helped) report.independent++;
      var rank = !first ? 3 : (helped ? 2 : 1);
      if (rank > priority) {
        priority = rank;
        report.target = text(it.word || it.target, 60);
      }
    });
    if (priority) {
      report.next = subject === 'math'
        ? (priority === 3 ? 'Build this problem with objects. Explain what changes.' : 'Change one number and solve again. Explain the change.')
        : subject === 'vocab'
          ? (priority === 3 ? 'Read the sentence together and underline a clue to the meaning.' : 'Use this word in a new sentence. Point to a clue that shows its meaning.')
          : (priority === 3 ? 'Say each sound together. Slide the sounds into the word.' : 'Read a different word with the same pattern, then read it in a sentence.');
    }
    return report;
  }
  function buildStoryTrailReteachDraft(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var maxItems = Math.max(1, Math.min(12, Math.floor(Number(o.maxItems) || 12)));
    var bySubj = Object.create(null);
    var orderSubj = [];
    list.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      if (o.subject && o.subject !== subj) return;
      var bucket = bySubj[subj];
      if (!bucket) {
        bucket = bySubj[subj] = { subject: subj, title: '', items: Object.create(null), order: [], missedCount: 0, supportedCount: 0 };
        orderSubj.push(subj);
      }
      if (!bucket.title && s.title) bucket.title = text(s.title, 52);
      s.items.forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var rawWord = text(it.word, 40);
        if (!rawWord) return;
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        if (first && !helped) return;
        var key = rawWord.toLowerCase();
        var rec = bucket.items[key];
        if (!rec) {
          rec = bucket.items[key] = { word: rawWord, rank: 0, count: 0 };
          bucket.order.push(rec);
        }
        var rank = !it.correct ? 3 : (!first ? 2 : 1);
        if (rank > rec.rank) rec.rank = rank;
        rec.count += 1;
        if (!first) bucket.missedCount += 1;
        else bucket.supportedCount += 1;
      });
    });
    var chosen = null;
    orderSubj.forEach(function (subj) {
      var b = bySubj[subj];
      if (!b || !b.order.length) return;
      if (!chosen || (b.missedCount + b.supportedCount) > (chosen.missedCount + chosen.supportedCount)) chosen = b;
    });
    if (!chosen || !chosen.order.length) return null;
    var ranked = chosen.order.slice().sort(function (a, b) {
      return (b.rank - a.rank) || (b.count - a.count);
    }).slice(0, maxItems);
    var words = ranked.map(function (r) { return r.word; });
    var fallbackTitle = chosen.subject === 'math' ? 'Math Facts' : (chosen.subject === 'vocab' ? 'Vocabulary' : 'Phonics Words');
    var baseTitle = (chosen.title && chosen.title.indexOf('Reteach:') === 0)
      ? chosen.title
      : ('Reteach: ' + (chosen.title || fallbackTitle));
    return {
      kind: 'story_trail',
      subject: chosen.subject,
      words: words,
      title: text(baseTitle, 64),
      seed: 'reteach-' + fnv1a(chosen.subject + '|' + words.join(',')).slice(0, 6),
      defaultUdl: {
        readAloud: true,
        slowAudio: true,
        audioRate: 0.8,
      },
      classicMechanics: true,
      source: 'results-reteach',
    };
  }
  function buildStoryTrailSkillGroups(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var maxItems = Math.max(1, Math.min(12, Math.floor(Number(o.maxItems) || 12)));
    var storySessions = [];
    var subjCounts = Object.create(null);
    list.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      if (o.subject && o.subject !== subj) return;
      storySessions.push({ session: s, subject: subj });
      subjCounts[subj] = (subjCounts[subj] || 0) + 1;
    });
    if (!storySessions.length) return null;
    var primarySubj = Object.keys(subjCounts).sort(function (a, b) {
      return (subjCounts[b] - subjCounts[a]) || (a < b ? -1 : 1);
    })[0] || 'phonics';

    var learnersMap = Object.create(null);
    var learnerOrder = [];
    var baseLessonTitle = '';
    storySessions.forEach(function (entry, idx) {
      var s = entry.session;
      if (!baseLessonTitle && s.title) baseLessonTitle = text(s.title, 38);
      var rawLearner = text(s.learner, 60);
      var lKey = rawLearner ? labelKey(rawLearner) : ('anon:' + idx);
      var lRec = learnersMap[lKey];
      if (!lRec) {
        lRec = learnersMap[lKey] = {
          key: lKey,
          code: rawLearner || NO_NAME,
          sessions: [],
          totalItems: 0,
          independentItems: 0,
          missedItems: 0,
          retriedItems: 0,
          helpedItems: 0,
          strandCounts: Object.create(null),
          itemStats: Object.create(null),
          itemOrder: [],
          subjCounts: Object.create(null),
        };
        learnerOrder.push(lRec);
      }
      lRec.sessions.push(s);
      lRec.subjCounts[entry.subject] = (lRec.subjCounts[entry.subject] || 0) + 1;
      (s.items || []).forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var rawWord = text(it.word, 40);
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        var independent = first && !helped;
        lRec.totalItems += 1;
        if (independent) lRec.independentItems += 1;
        if (!it.correct) lRec.missedItems += 1;
        else if (!first) lRec.retriedItems += 1;
        if (helped) lRec.helpedItems += 1;
        var actKey = text(it.activity, 40);
        var strandKey = actKey ? strandOf(actKey) : '';
        var strandRow = strandKey ? GROUPS.find(function (g) { return g && g[0] === strandKey; }) : null;
        var strandName = strandRow ? strandRow[1] : '';
        if (strandName) lRec.strandCounts[strandName] = (lRec.strandCounts[strandName] || 0) + (independent ? 1 : 3);
        if (rawWord) {
          var wKey = rawWord.toLowerCase();
          var wRec = lRec.itemStats[wKey];
          if (!wRec) {
            wRec = lRec.itemStats[wKey] = { word: rawWord, missed: 0, retried: 0, helped: 0, total: 0 };
            lRec.itemOrder.push(wRec);
          }
          wRec.total += 1;
          if (!it.correct) wRec.missed += 1;
          else if (!first) wRec.retried += 1;
          if (helped) wRec.helped += 1;
        }
      });
    });

    var buckets = {
      foundations: { id: 'foundations', learners: [], sessionCount: 0, strandCounts: Object.create(null), itemMap: Object.create(null), itemOrder: [], subjCounts: Object.create(null) },
      practice: { id: 'practice', learners: [], sessionCount: 0, strandCounts: Object.create(null), itemMap: Object.create(null), itemOrder: [], subjCounts: Object.create(null) },
      stretch: { id: 'stretch', learners: [], sessionCount: 0, strandCounts: Object.create(null), itemMap: Object.create(null), itemOrder: [], subjCounts: Object.create(null) },
    };

    learnerOrder.forEach(function (lRec) {
      if (!lRec.totalItems) return;
      var indPct = Math.round((lRec.independentItems / lRec.totalItems) * 100);
      var supPct = Math.round(((lRec.helpedItems + lRec.retriedItems) / lRec.totalItems) * 100);
      lRec.independentPct = indPct;
      lRec.supportRatePct = supPct;
      var bucketId = (lRec.missedItems > 0 || indPct < 75)
        ? 'foundations'
        : (indPct >= 95 ? 'stretch' : 'practice');
      var b = buckets[bucketId];
      b.learners.push(lRec);
      b.sessionCount += lRec.sessions.length;
      Object.keys(lRec.subjCounts).forEach(function (sk) {
        b.subjCounts[sk] = (b.subjCounts[sk] || 0) + lRec.subjCounts[sk];
      });
      Object.keys(lRec.strandCounts).forEach(function (st) {
        b.strandCounts[st] = (b.strandCounts[st] || 0) + lRec.strandCounts[st];
      });
      lRec.itemOrder.forEach(function (wRec) {
        var wk = wRec.word.toLowerCase();
        var agg = b.itemMap[wk];
        if (!agg) {
          agg = b.itemMap[wk] = { word: wRec.word, missed: 0, retried: 0, helped: 0, total: 0 };
          b.itemOrder.push(agg);
        }
        agg.missed += wRec.missed;
        agg.retried += wRec.retried;
        agg.helped += wRec.helped;
        agg.total += wRec.total;
      });
    });

    var groupOrder = ['foundations', 'practice', 'stretch'];
    var groups = [];
    groupOrder.forEach(function (gid) {
      var b = buckets[gid];
      if (!b.learners.length) return;
      var gSubj = Object.keys(b.subjCounts).sort(function (a, c) {
        return (b.subjCounts[c] - b.subjCounts[a]) || (a < c ? -1 : 1);
      })[0] || primarySubj;
      var topStrand = Object.keys(b.strandCounts).sort(function (a, c) {
        return (b.strandCounts[c] - b.strandCounts[a]) || (a < c ? -1 : 1);
      })[0] || '';
      var avgInd = Math.round(b.learners.reduce(function (sum, l) { return sum + l.independentPct; }, 0) / b.learners.length);
      var avgSup = Math.round(b.learners.reduce(function (sum, l) { return sum + l.supportRatePct; }, 0) / b.learners.length);

      var rankedItems;
      if (gid === 'foundations') {
        rankedItems = b.itemOrder.filter(function (it) { return it.missed > 0 || it.retried > 0 || it.helped > 0; });
        if (!rankedItems.length) rankedItems = b.itemOrder.slice();
        rankedItems.sort(function (a, c) {
          return (c.missed - a.missed) || ((c.retried + c.helped) - (a.retried + a.helped)) || (c.total - a.total);
        });
      } else if (gid === 'practice') {
        var needed = b.itemOrder.filter(function (it) { return it.retried > 0 || it.helped > 0 || it.missed > 0; });
        var rest = b.itemOrder.filter(function (it) { return !(it.retried > 0 || it.helped > 0 || it.missed > 0); });
        needed.sort(function (a, c) {
          return ((c.retried + c.helped) - (a.retried + a.helped)) || (c.total - a.total);
        });
        rankedItems = needed.concat(rest);
      } else {
        rankedItems = b.itemOrder.slice().sort(function (a, c) { return c.total - a.total; });
      }
      var words = rankedItems.slice(0, maxItems).map(function (it) { return it.word; });
      var fallbackSubjectTitle = gSubj === 'math' ? 'Math Facts' : (gSubj === 'vocab' ? 'Vocabulary' : 'Phonics');
      var cleanBase = baseLessonTitle || fallbackSubjectTitle;

      var label, focusSummary, draftTitle, draftExtra;
      if (gid === 'foundations') {
        label = gSubj === 'math' ? 'Fact Reteach & Foundations' : (gSubj === 'vocab' ? 'Vocabulary Foundations Reteach' : 'Sound & Decoding Reteach');
        focusSummary = 'Avg ' + avgInd + '% independent' + (topStrand ? (' · ' + topStrand) : '') + ' · 0.8× guided audio + classic choices on missed items';
        draftTitle = text('Foundations Reteach: ' + cleanBase, 64);
        draftExtra = {
          defaultUdl: { readAloud: true, slowAudio: true, audioRate: 0.8 },
          classicMechanics: true,
        };
      } else if (gid === 'practice') {
        label = 'Strategy & Meaning Practice';
        focusSummary = 'Avg ' + avgInd + '% independent' + (avgSup ? (' (' + avgSup + '% with hints/retries)') : '') + (topStrand ? (' · ' + topStrand) : '') + ' · balanced practice on supported items';
        draftTitle = text('Strategy Practice: ' + cleanBase, 64);
        draftExtra = {
          defaultUdl: { readAloud: true, slowAudio: false, audioRate: 1 },
          classicMechanics: false,
        };
      } else {
        label = 'Ready for Stretch';
        focusSummary = 'Avg ' + avgInd + '% independent' + (topStrand ? (' · ' + topStrand) : '') + ' · bridge → lighthouse deeper transfer trail';
        draftTitle = text('Stretch Transfer: ' + cleanBase, 64);
        draftExtra = {
          stop1: 'bridge',
          stop3: 'lighthouse',
          classicMechanics: false,
          defaultUdl: { readAloud: false, slowAudio: false, audioRate: 1 },
        };
      }

      var draft = Object.assign({
        kind: 'story_trail',
        subject: gSubj,
        words: words,
        title: draftTitle,
        seed: 'grp-' + gid.slice(0, 4) + '-' + fnv1a(gid + '|' + gSubj + '|' + words.join(',')).slice(0, 6),
        groupId: gid,
        source: 'results-skill-group',
      }, draftExtra);

      groups.push({
        id: gid,
        label: label,
        subject: gSubj,
        learnerCount: b.learners.length,
        sessionCount: b.sessionCount,
        learnerCodes: b.learners.map(function (l) { return l.code; }),
        avgIndependentPct: avgInd,
        supportRatePct: avgSup,
        topStrand: topStrand,
        focusSummary: focusSummary,
        items: words,
        draft: draft,
      });
    });

    if (!groups.length) return null;
    return {
      totalSessions: storySessions.length,
      totalLearners: learnerOrder.filter(function (l) { return l.totalItems > 0; }).length,
      subject: primarySubj,
      groups: groups,
    };
  }
  function buildStoryTrailMasteryMatrix(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var totalSessions = 0;
    var subjSet = Object.create(null);
    var subjects = [];
    var udlUsage = { readAloud: 0, slowAudio: 0, cpaFade: 0, focusGuide: 0, vowelTint: 0, switchScan: 0 };
    var itemMap = Object.create(null);
    var itemList = [];

    list.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      if (o.subject && o.subject !== subj) return;
      totalSessions += 1;
      if (!subjSet[subj]) {
        subjSet[subj] = true;
        subjects.push(subj);
      }
      var udl = cleanTrailUdl(s.trailUdl || s.trailMeta, s.udl || s.udlPrefs);
      if (udl) {
        if (udl.readAloud) udlUsage.readAloud += 1;
        if (udl.slowAudio) udlUsage.slowAudio += 1;
        if (udl.cpaFade) udlUsage.cpaFade += 1;
        if (udl.focusGuide) udlUsage.focusGuide += 1;
        if (udl.vowelTint) udlUsage.vowelTint += 1;
        if (udl.switchScan) udlUsage.switchScan += 1;
      }
      s.items.forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var rawWord = text(it.word, 60);
        if (!rawWord) return;
        var key = subj + '|' + rawWord.toLowerCase();
        var rec = itemMap[key];
        if (!rec) {
          rec = itemMap[key] = {
            item: rawWord,
            subject: subj,
            strandCounts: Object.create(null),
            attempts: 0,
            independentCount: 0,
            retryCount: 0,
            supportedCount: 0,
            missedCount: 0,
          };
          itemList.push(rec);
        }
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        var independent = first && !helped;
        rec.attempts += 1;
        if (independent) rec.independentCount += 1;
        if (!it.correct) rec.missedCount += 1;
        else if (!first) rec.retryCount += 1;
        if (helped) rec.supportedCount += 1;
        var actKey = text(it.activity, 40);
        var sKey = actKey ? strandOf(actKey) : '';
        var sRow = sKey ? GROUPS.find(function (g) { return g && g[0] === sKey; }) : null;
        var sLabel = sRow ? sRow[1] : (subj === 'math' ? 'Math facts' : (subj === 'vocab' ? 'Vocabulary' : 'Reading & sounds'));
        rec.strandCounts[sLabel] = (rec.strandCounts[sLabel] || 0) + 1;
      });
    });

    if (!totalSessions) return null;
    var rows = itemList.map(function (rec) {
      var topStrand = Object.keys(rec.strandCounts).sort(function (a, b) {
        return (rec.strandCounts[b] - rec.strandCounts[a]) || (a < b ? -1 : 1);
      })[0] || '';
      var pct = rec.attempts ? Math.round((rec.independentCount / rec.attempts) * 100) : 0;
      return {
        item: rec.item,
        subject: rec.subject,
        strand: topStrand,
        attempts: rec.attempts,
        independentCount: rec.independentCount,
        retryCount: rec.retryCount,
        supportedCount: rec.supportedCount,
        missedCount: rec.missedCount,
        independentPct: pct,
      };
    }).sort(function (a, b) {
      return (a.independentPct - b.independentPct)
        || (b.missedCount - a.missedCount)
        || (b.attempts - a.attempts)
        || a.item.localeCompare(b.item);
    });

    return {
      totalSessions: totalSessions,
      subjects: subjects,
      rows: rows,
      udlUsage: udlUsage,
    };
  }
  function exportStoryTrailMatrixCsv(matrixOrSessions) {
    var matrix = Array.isArray(matrixOrSessions)
      ? buildStoryTrailMasteryMatrix(matrixOrSessions)
      : matrixOrSessions;
    var headers = ['Item', 'Subject', 'Strand', 'Attempts', 'Independent', 'Retries', 'Supported', 'Missed', 'IndependentPct'];
    function safeMatrixCsvCell(value) {
      var str = value == null ? '' : String(value);
      if (typeof value === 'string' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@]|[\t\r])/.test(str)) {
        str = "'" + str;
      }
      if (/[",\r\n]/.test(str)) {
        return '"' + str.replace(/"/g, '""') + '"';
      }
      return str;
    }
    var lines = [headers.join(',')];
    var rows = matrix && Array.isArray(matrix.rows) ? matrix.rows : [];
    rows.forEach(function (r) {
      lines.push([
        safeMatrixCsvCell(String(r.item || '')),
        safeMatrixCsvCell(String(r.subject || '')),
        safeMatrixCsvCell(String(r.strand || '')),
        safeMatrixCsvCell(Number(r.attempts) || 0),
        safeMatrixCsvCell(Number(r.independentCount) || 0),
        safeMatrixCsvCell(Number(r.retryCount) || 0),
        safeMatrixCsvCell(Number(r.supportedCount) || 0),
        safeMatrixCsvCell(Number(r.missedCount) || 0),
        safeMatrixCsvCell(Number(r.independentPct) || 0),
      ].join(','));
    });
    return lines.join('\r\n');
  }
  function escStHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function storySessionTimestamp(s, fallbackIdx) {
    if (s && typeof s.start === 'number' && isFinite(s.start) && s.start > 0) {
      var lbl = (s.date && /^\d{4}-\d{2}-\d{2}/.test(String(s.date))) ? String(s.date).slice(0, 10) : localDate(s.start);
      return { ms: s.start, label: lbl, idx: fallbackIdx };
    }
    var candidates = [];
    if (s && s.finishedLocal) candidates.push(s.finishedLocal);
    if (s && s.finishedAt) candidates.push(s.finishedAt);
    if (s && s.savedAt) candidates.push(s.savedAt);
    if (s && s.date) candidates.push(s.date);
    if (s && Array.isArray(s.stamps)) {
      s.stamps.forEach(function (st) { if (st) candidates.push(st); });
    }
    if (s && s.startedLocal) candidates.push(s.startedLocal);
    if (s && s.startedText) candidates.push(s.startedText);
    for (var i = 0; i < candidates.length; i++) {
      var raw = String(candidates[i] || '').trim();
      if (!raw) continue;
      var parsed = Date.parse(raw);
      if (!isNaN(parsed)) return { ms: parsed, label: raw.slice(0, 10), idx: fallbackIdx };
    }
    return { ms: null, label: '', idx: fallbackIdx };
  }
  function buildStoryTrailTrendSummary(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var rawEntries = [];
    list.forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      if (o.subject && o.subject !== subj) return;
      var ts = storySessionTimestamp(s, idx);
      rawEntries.push({ session: s, subject: subj, ms: ts.ms, label: ts.label, idx: idx });
    });
    if (!rawEntries.length) return null;
    rawEntries.sort(function (a, b) {
      if (a.ms !== null && b.ms !== null && a.ms !== b.ms) return a.ms - b.ms;
      if (a.ms !== null && b.ms === null) return -1;
      if (a.ms === null && b.ms !== null) return 1;
      return a.idx - b.idx;
    });

    var subjSet = Object.create(null);
    var subjects = [];
    var points = [];
    var itemHistory = Object.create(null);
    var itemOrder = [];

    rawEntries.forEach(function (entry, seqIdx) {
      var s = entry.session;
      var subj = entry.subject;
      if (!subjSet[subj]) {
        subjSet[subj] = true;
        subjects.push(subj);
      }
      var attempts = 0, independent = 0, missed = 0, retried = 0, supported = 0;
      s.items.forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var rawWord = text(it.word, 60);
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        var isInd = first && !helped;
        attempts += 1;
        if (isInd) independent += 1;
        if (!it.correct) missed += 1;
        else if (!first) retried += 1;
        if (helped) supported += 1;
        if (rawWord) {
          var key = subj + '|' + rawWord.toLowerCase();
          var rec = itemHistory[key];
          if (!rec) {
            rec = itemHistory[key] = { item: rawWord, subject: subj, firstStruggleSeq: -1, earlierStruggles: 0, laterIndependent: 0 };
            itemOrder.push(rec);
          }
          if (!it.correct || !first) {
            if (rec.firstStruggleSeq < 0) rec.firstStruggleSeq = seqIdx;
            rec.earlierStruggles += 1;
          } else if (isInd && rec.firstStruggleSeq >= 0 && seqIdx > rec.firstStruggleSeq) {
            rec.laterIndependent += 1;
          }
        }
      });
      var pct = attempts ? Math.round((independent / attempts) * 100) : 0;
      points.push({
        index: seqIdx + 1,
        label: entry.label || ('Session ' + (seqIdx + 1)),
        subject: subj,
        attempts: attempts,
        independentCount: independent,
        retryCount: retried,
        supportedCount: supported,
        missedCount: missed,
        independentPct: pct,
      });
    });

    var grownItems = itemOrder.filter(function (rec) {
      return rec.firstStruggleSeq >= 0 && rec.laterIndependent > 0;
    }).map(function (rec) {
      return {
        item: rec.item,
        subject: rec.subject,
        earlierStruggles: rec.earlierStruggles,
        laterIndependent: rec.laterIndependent,
      };
    });

    var avgPct = Math.round(points.reduce(function (sum, p) { return sum + p.independentPct; }, 0) / points.length);
    var latestPct = points[points.length - 1].independentPct;
    var deltaPct = points.length >= 2 ? (latestPct - points[0].independentPct) : 0;

    return {
      totalSessions: points.length,
      subjects: subjects,
      points: points,
      averageIndependentPct: avgPct,
      latestIndependentPct: latestPct,
      deltaPct: deltaPct,
      grownItems: grownItems,
    };
  }
  function buildPrintableStoryTrailReportHtml(sessions, opts) {
    var trend = buildStoryTrailTrendSummary(sessions, opts);
    var matrix = buildStoryTrailMasteryMatrix(sessions, opts);
    var skillGroups = buildStoryTrailSkillGroups(sessions, opts);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";

    var points = trend && Array.isArray(trend.points) ? trend.points : [];
    var svgW = 360, svgH = 112, padL = 28, padR = 20, padT = 16, padB = 26;
    var plotW = svgW - padL - padR;
    var plotH = svgH - padT - padB;
    var coords = points.map(function (pt, idx) {
      var x = points.length === 1 ? (padL + plotW / 2) : (padL + (plotW * idx) / (points.length - 1));
      var clamped = Math.max(0, Math.min(100, Number(pt.independentPct) || 0));
      var y = padT + plotH - (plotH * clamped) / 100;
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, pct: clamped, label: pt.label };
    });
    var polyPts = coords.map(function (c) { return c.x + ',' + c.y; }).join(' ');
    var sparklineSvg = '<svg viewBox="0 0 ' + svgW + ' ' + svgH + '" width="' + svgW + '" height="' + svgH + '" role="img" focusable="false" aria-label="Story Trail independent accuracy trend across ' + points.length + (points.length === 1 ? ' session' : ' sessions') + '">'
      + '<rect x="0" y="0" width="' + svgW + '" height="' + svgH + '" rx="8" fill="#f7f4ec" stroke="#d9d1c0" stroke-width="1"/>'
      + '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (svgW - padR) + '" y2="' + (padT + plotH) + '" stroke="#b8ae99" stroke-width="1"/>'
      + '<line x1="' + padL + '" y1="' + padT + '" x2="' + (svgW - padR) + '" y2="' + padT + '" stroke="#e3dccb" stroke-width="1" stroke-dasharray="3 3"/>'
      + '<text x="6" y="' + (padT + 4) + '" font-size="9" font-family="system-ui, sans-serif" fill="#4f5c52">100%</text>'
      + '<text x="12" y="' + (padT + plotH + 3) + '" font-size="9" font-family="system-ui, sans-serif" fill="#4f5c52">0%</text>'
      + (coords.length >= 2 ? ('<polyline fill="none" stroke="#1f5c43" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + polyPts + '"/>') : '')
      + coords.map(function (c) {
        return '<circle cx="' + c.x + '" cy="' + c.y + '" r="4" fill="#1f5c43" stroke="#ffffff" stroke-width="1.5"/>'
          + '<text x="' + c.x + '" y="' + Math.max(12, c.y - 7) + '" text-anchor="middle" font-size="9" font-family="system-ui, sans-serif" fill="#1a2a22">' + c.pct + '%</text>'
          + '<text x="' + c.x + '" y="' + (svgH - 8) + '" text-anchor="middle" font-size="8" font-family="system-ui, sans-serif" fill="#4f5c52">' + escStHtml(c.label) + '</text>';
      }).join('')
      + '</svg>';

    var deltaStr = trend ? ((trend.deltaPct > 0 ? '+' : '') + trend.deltaPct + '%') : '0%';
    var subjText = trend && trend.subjects.length ? trend.subjects.join(', ') : 'Story Trail';
    var udlPairs = [];
    if (matrix && matrix.udlUsage) {
      var uMap = [
        ['readAloud', 'Read aloud'],
        ['slowAudio', '0.8× pace'],
        ['cpaFade', 'CPA fade'],
        ['focusGuide', 'Focus guide'],
        ['vowelTint', 'Vowel tint'],
        ['switchScan', 'Switch scan'],
      ];
      uMap.forEach(function (pair) {
        var n = Number(matrix.udlUsage[pair[0]]) || 0;
        if (n > 0) udlPairs.push(pair[1] + ': ' + n);
      });
    }

    var groupsHtml = '';
    if (skillGroups && Array.isArray(skillGroups.groups) && skillGroups.groups.length) {
      groupsHtml = '<section class="card"><h2>Small-Group Snapshot</h2><ul>'
        + skillGroups.groups.map(function (g) {
          return '<li><strong>' + escStHtml(g.label) + '</strong> (' + g.learnerCount + (g.learnerCount === 1 ? ' student' : ' students') + '): ' + escStHtml(g.focusSummary) + '</li>';
        }).join('')
        + '</ul></section>';
    }

    var growthHtml = '<section class="card"><h2>Growth Wins (Missed/Retried &rarr; Independent)</h2>';
    if (trend && trend.grownItems.length) {
      growthHtml += '<ul>' + trend.grownItems.slice(0, 12).map(function (g) {
        return '<li><strong>' + escStHtml(g.item) + '</strong> (' + escStHtml(g.subject) + ') &mdash; solved independently after earlier practice</li>';
      }).join('') + '</ul>';
    } else {
      growthHtml += '<p class="muted">Load multiple chronological sessions to highlight items moving from supported/missed to independent mastery.</p>';
    }
    growthHtml += '</section>';

    var topItems = matrix && Array.isArray(matrix.rows) ? matrix.rows.slice(0, 12) : [];
    var reteachHtml = '<section class="card"><h2>Top Reteach Priority Items</h2>';
    if (topItems.length) {
      reteachHtml += '<table><thead><tr><th>Item</th><th>Subject</th><th>Strand</th><th>Attempts</th><th>Independent</th><th>Missed</th><th>Indep. %</th></tr></thead><tbody>'
        + topItems.map(function (r) {
          return '<tr><td>' + escStHtml(r.item) + '</td><td>' + escStHtml(r.subject) + '</td><td>' + escStHtml(r.strand) + '</td><td>' + r.attempts + '</td><td>' + r.independentCount + '</td><td>' + r.missedCount + '</td><td>' + r.independentPct + '%</td></tr>';
        }).join('')
        + '</tbody></table>';
    } else {
      reteachHtml += '<p class="muted">No scored Story Trail items loaded.</p>';
    }
    reteachHtml += '</section>';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>Story Trail Progress Summary</title>\n'
      + '<style>'
      + 'body{margin:0;padding:18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#faf8f3;line-height:1.4;}'
      + '.page{max-width:780px;margin:0 auto;}'
      + 'h1{margin:0 0 4px;font-size:1.35rem;color:#164533;}'
      + 'h2{margin:0 0 8px;font-size:1rem;color:#1f5c43;}'
      + '.meta,.muted{color:#4f5c52;font-size:.88rem;margin:0 0 10px;}'
      + '.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0;}'
      + '.kpi{background:#fff;border:1px solid #d9d1c0;border-radius:8px;padding:8px 10px;}'
      + '.kpi strong{display:block;font-size:1.15rem;color:#164533;}'
      + '.kpi span{font-size:.78rem;color:#4f5c52;}'
      + '.card{background:#fff;border:1px solid #d9d1c0;border-radius:10px;padding:12px 14px;margin:10px 0;break-inside:avoid;}'
      + 'table{width:100%;border-collapse:collapse;font-size:.86rem;}'
      + 'th,td{text-align:left;padding:5px 7px;border-bottom:1px solid #e7e1d3;}'
      + 'th{background:#f4f0e6;color:#1a2a22;}'
      + 'ul{margin:4px 0 0;padding-inline-start:18px;font-size:.88rem;}'
      + 'li{margin:3px 0;}'
      + '.spark{overflow-x:auto;}'
      + '@media print{body{background:#fff;padding:0;}.card,.kpi{box-shadow:none;border-color:#999;}}'
      + '</style>\n</head>\n<body>\n<main class="page">\n'
      + '<h1>Story Trail Longitudinal Progress Summary</h1>\n'
      + '<p class="meta">Subjects: ' + escStHtml(subjText) + ' &middot; Aggregate RTI summary (zero student names or identifiers).' + (udlPairs.length ? (' UDL supports: ' + escStHtml(udlPairs.join(', ')) + '.') : '') + '</p>\n'
      + '<div class="kpis">'
      + '<div class="kpi"><strong>' + (trend ? trend.totalSessions : 0) + '</strong><span>Sessions</span></div>'
      + '<div class="kpi"><strong>' + (trend ? trend.averageIndependentPct : 0) + '%</strong><span>Avg independent</span></div>'
      + '<div class="kpi"><strong>' + (trend ? trend.latestIndependentPct : 0) + '%</strong><span>Latest session</span></div>'
      + '<div class="kpi"><strong>' + escStHtml(deltaStr) + '</strong><span>Trend change</span></div>'
      + '</div>\n'
      + '<section class="card"><h2>Independent Accuracy Trend</h2><div class="spark">' + sparklineSvg + '</div></section>\n'
      + groupsHtml + '\n' + growthHtml + '\n' + reteachHtml + '\n'
      + '</main>\n</body>\n</html>';
  }
  function buildPrintableRotationPlanHtml(sessions, opts) {
    var report = buildStoryTrailSkillGroups(sessions, opts);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var groups = report && Array.isArray(report.groups) ? report.groups : [];

    function udlRecFor(grp) {
      if (grp.id === 'foundations') return '0.8× pace · Kokoro voice (Read aloud) · Classic multiple-choice';
      if (grp.id === 'stretch') return '1.0× pace · Bridge → Lighthouse route · Transfer mechanics (Classic off)';
      return '1.0× pace · Kokoro voice (Read aloud) · Standard trail mechanics';
    }
    function scriptFor(grp) {
      var subj = grp.subject || 'phonics';
      if (grp.id === 'foundations') {
        if (subj === 'math') return '1. Model one missed fact visually (ten-frame, array, or open number line). 2. Solve 2 target facts together at 0.8× pace. 3. Check 1 fact independently and ask: "How did you know?"';
        if (subj === 'vocab') return '1. Say each focus word slowly and clap syllables. 2. Read the sentence aloud and point to the meaning clue. 3. Invite students to explain the word in their own words.';
        return '1. Tap each sound with sound boxes and review the mouth/airflow cue. 2. Blend 3 missed words together at 0.8× pace. 3. Swap one sound and check independent reading.';
      }
      if (grp.id === 'stretch') {
        if (subj === 'math') return '1. Launch Bridge → Lighthouse for deeper strategy transfer. 2. Ask students to explain two ways to solve a target fact. 3. Have partners invent one related sibling problem.';
        if (subj === 'vocab') return '1. Launch Bridge → Lighthouse scenario transfer. 2. Discuss why each distractor note does not match the word. 3. Retell a short story using two focus words.';
        return '1. Launch Bridge → Lighthouse with unseen transfer words. 2. Compare word-family neighbors aloud. 3. Read the Field Dispatch smoothly and retell with First · Changed · Because · Helped.';
      }
      if (subj === 'math') return '1. Preview the strategy clue before showing the visual model. 2. Practice 3 retry facts with partner talk. 3. Fade hints on the last 2 items to check independence.';
      if (subj === 'vocab') return '1. Connect word parts or cognates to each meaning. 2. Compare two example scenarios together. 3. Have each student build a quick spoken sentence with a focus word.';
      return '1. Spot the target spelling pattern before reading. 2. Warm up retry words without hints. 3. Check smooth reading in a short connected sentence.';
    }

    var cardsHtml = groups.length
      ? groups.map(function (grp, idx) {
        var itemsText = Array.isArray(grp.items) && grp.items.length ? grp.items.slice(0, 12).join(', ') : 'Current trail items';
        return '<section class="card" data-st-rotation-group="' + escStHtml(grp.id) + '">'
          + '<div class="card-head"><h2>Group ' + (idx + 1) + ': ' + escStHtml(grp.label) + '</h2>'
          + '<span class="pill">' + grp.learnerCount + (grp.learnerCount === 1 ? ' student' : ' students') + ' &middot; Avg ' + grp.avgIndependentPct + '% indep.</span></div>'
          + '<p class="meta"><strong>Focus:</strong> ' + escStHtml(grp.focusSummary) + '</p>'
          + '<p class="row"><strong>Target items (' + (grp.items ? grp.items.length : 0) + '):</strong> ' + escStHtml(itemsText) + '</p>'
          + '<p class="row"><strong>Recommended UDL &amp; Trail Settings:</strong> ' + escStHtml(udlRecFor(grp)) + '</p>'
          + '<p class="script"><strong>5-Minute Teacher-Table Coaching Script:</strong> ' + escStHtml(scriptFor(grp)) + '</p>'
          + '</section>';
      }).join('\n')
      : '<section class="card"><p class="meta">No Story Trail small groups loaded yet. Load Story Trail result files in Results Reader to build a rotation plan.</p></section>';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>Story Trail Small-Group Rotation Sheet</title>\n'
      + '<style>'
      + 'body{margin:0;padding:18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#faf8f3;line-height:1.42;}'
      + '.page{max-width:780px;margin:0 auto;}'
      + 'h1{margin:0 0 4px;font-size:1.35rem;color:#164533;}'
      + 'h2{margin:0;font-size:1.02rem;color:#1f5c43;}'
      + '.meta{color:#4f5c52;font-size:.88rem;margin:0 0 8px;}'
      + '.card{background:#fff;border:1px solid #d9d1c0;border-radius:10px;padding:12px 14px;margin:10px 0;break-inside:avoid;}'
      + '.card-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:6px;}'
      + '.pill{background:#eef5f0;border:1px solid #c4dccb;color:#164533;border-radius:999px;padding:2px 9px;font-size:.8rem;font-weight:600;}'
      + '.row{margin:5px 0;font-size:.9rem;}'
      + '.script{margin:8px 0 0;padding:8px 10px;background:#f7f4ec;border-inline-start:3px solid #1f5c43;border-radius:4px;font-size:.88rem;}'
      + '@media print{body{background:#fff;padding:0;}.card{border-color:#999;}.pill{background:#f5f5f5;border-color:#999;}}'
      + '</style>\n</head>\n<body>\n<main class="page">\n'
      + '<h1>Story Trail Small-Group Rotation Sheet</h1>\n'
      + '<p class="meta">' + (report ? (report.totalSessions + (report.totalSessions === 1 ? ' session' : ' sessions') + ' &middot; ' + report.totalLearners + (report.totalLearners === 1 ? ' student' : ' students') + ' &middot; Subject: ' + escStHtml(report.subject)) : 'Aggregate plan') + ' &middot; Zero student names or identifiers.</p>\n'
      + cardsHtml + '\n'
      + '</main>\n</body>\n</html>';
  }
  function buildPrintableCertificateHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var groupLabel = o.groupLabel ? text(o.groupLabel, 48) : '';

    var byLearner = Object.create(null);
    var order = [];
    list.forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      var rawLearner = text(s.learner, 60);
      var key = rawLearner ? labelKey(rawLearner) : ('anon:' + idx);
      var rec = byLearner[key];
      if (!rec) {
        rec = byLearner[key] = {
          trails: 0,
          subjects: Object.create(null),
          titles: [],
          attempts: 0,
          independent: 0,
          correct: 0,
          highlights: [],
          seenHighlight: Object.create(null),
        };
        order.push(rec);
      }
      rec.trails += 1;
      rec.subjects[subj] = (rec.subjects[subj] || 0) + 1;
      var cleanTitle = text(s.title, 56);
      if (cleanTitle && rec.titles.indexOf(cleanTitle) < 0 && rec.titles.length < 3) {
        rec.titles.push(cleanTitle);
      }
      s.items.forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        rec.attempts += 1;
        if (it.correct) rec.correct += 1;
        if (first && !helped) {
          rec.independent += 1;
          var w = text(it.word, 36);
          if (w && !rec.seenHighlight[w.toLowerCase()] && rec.highlights.length < 5) {
            rec.seenHighlight[w.toLowerCase()] = true;
            rec.highlights.push(w);
          }
        }
      });
    });

    var sealSvg = '<svg class="cert-seal" viewBox="0 0 80 92" width="76" height="88" role="img" focusable="false" aria-label="Wordwright Cottage achievement ribbon seal">'
      + '<polygon class="cert-ribbon" points="24,58 14,88 31,79 40,88 40,58"/>'
      + '<polygon class="cert-ribbon-alt" points="56,58 66,88 49,79 40,88 40,58"/>'
      + '<circle class="cert-ring-outer" cx="40" cy="36" r="28"/>'
      + '<circle class="cert-ring-inner" cx="40" cy="36" r="22"/>'
      + '<polygon class="cert-star" points="40,18 44.8,29.2 57,30.2 47.6,38.1 50.5,50 40,43.6 29.5,50 32.4,38.1 23,30.2 35.2,29.2"/>'
      + '</svg>';

    var cardsHtml = order.length
      ? order.map(function (rec, idx) {
        var topSubj = Object.keys(rec.subjects).sort(function (a, b) {
          return (rec.subjects[b] - rec.subjects[a]) || (a < b ? -1 : 1);
        })[0] || 'phonics';
        var subjName = topSubj === 'math' ? 'Math Trail' : (topSubj === 'vocab' ? 'Vocabulary Trail' : 'Phonics & Reading Trail');
        var indepPct = rec.attempts ? Math.round((rec.independent / rec.attempts) * 100) : 100;
        var accPct = rec.attempts ? Math.round((rec.correct / rec.attempts) * 100) : 100;
        var stars = indepPct >= 90 ? 3 : (indepPct >= 70 ? 2 : 1);
        var starRow = (stars === 3 ? '★★★' : (stars === 2 ? '★★☆' : '★☆☆')) + ' (' + stars + ' of 3 trail stars)';
        var focusLabel = rec.titles.length ? rec.titles.join(' · ') : subjName;
        var seatTag = groupLabel
          ? (groupLabel + ' · Seat #' + (idx + 1))
          : ('Explorer #' + (idx + 1) + ' · ' + subjName);
        var masteredLine = rec.highlights.length
          ? '<p class="cert-words"><strong>Mastered highlights:</strong> ' + escStHtml(rec.highlights.join(', ')) + '</p>'
          : '';
        return '<article class="cert-card" data-st-cert-card="' + (idx + 1) + '">'
          + '<div class="cert-top">'
          + '<div>'
          + '<p class="cert-kicker">Wordwright&rsquo;s Cottage &amp; Story Trail</p>'
          + '<h2>Certificate of Trail Achievement</h2>'
          + '<p class="cert-seat">' + escStHtml(seatTag) + '</p>'
          + '</div>'
          + sealSvg
          + '</div>'
          + '<p class="cert-award-line">Awarded to: <span class="cert-blank">____________________</span></p>'
          + '<p class="cert-body">For steady effort and growing independence on <strong>' + escStHtml(focusLabel) + '</strong>.</p>'
          + '<div class="cert-stats">'
          + '<div class="cert-stat"><strong>' + rec.trails + '</strong><span>' + (rec.trails === 1 ? 'Trail completed' : 'Trails completed') + '</span></div>'
          + '<div class="cert-stat"><strong>' + accPct + '%</strong><span>Items solved</span></div>'
          + '<div class="cert-stat"><strong>' + indepPct + '%</strong><span>Independent</span></div>'
          + '<div class="cert-stat"><strong>' + escStHtml(starRow) + '</strong><span>Effort highlight</span></div>'
          + '</div>'
          + masteredLine
          + '<div class="cert-sign-row">'
          + '<span>Teacher note: ________________________</span>'
          + '<span>Date: ____________</span>'
          + '</div>'
          + '</article>';
      }).join('\n')
      : '<article class="cert-card"><p class="cert-body">No Story Trail sessions loaded yet. Load Story Trail result files in Results Reader to print achievement certificates.</p></article>';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>Story Trail Achievement Certificates</title>\n'
      + '<style>'
      + 'body{margin:0;padding:18px;font-family:Georgia,"Times New Roman",serif;color:#1b2822;background:#f7f3e8;line-height:1.45;}'
      + '.sheet{max-width:780px;margin:0 auto;}'
      + '.cert-card{background:#fffdf8;border:3px double #1f5c43;border-radius:14px;padding:18px 22px;margin:14px 0;break-inside:avoid;page-break-inside:avoid;}'
      + '.cert-top{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;}'
      + '.cert-kicker{margin:0;font-family:system-ui,-apple-system,sans-serif;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:#1f5c43;font-weight:700;}'
      + 'h2{margin:4px 0;font-size:1.45rem;color:#164533;}'
      + '.cert-seat{margin:0;font-family:system-ui,-apple-system,sans-serif;font-size:.84rem;color:#4f5c52;}'
      + '.cert-award-line{margin:14px 0 8px;font-size:1.12rem;font-weight:600;color:#1a2a22;}'
      + '.cert-blank{letter-spacing:.04em;color:#4f5c52;}'
      + '.cert-body{margin:6px 0 12px;font-size:.98rem;color:#27382f;}'
      + '.cert-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0;font-family:system-ui,-apple-system,sans-serif;}'
      + '.cert-stat{background:#f3efe3;border:1px solid #d9d1c0;border-radius:8px;padding:7px 9px;text-align:center;}'
      + '.cert-stat strong{display:block;font-size:.96rem;color:#164533;}'
      + '.cert-stat span{font-size:.75rem;color:#4f5c52;}'
      + '.cert-words{margin:8px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:.86rem;color:#2c3e35;}'
      + '.cert-sign-row{display:flex;justify-content:space-between;gap:12px;margin-top:14px;padding-top:10px;border-top:1px dashed #c7bda7;font-family:system-ui,-apple-system,sans-serif;font-size:.84rem;color:#4f5c52;}'
      + '.cert-seal{flex:0 0 auto;}'
      + '.cert-ribbon{fill:#b85a32;}'
      + '.cert-ribbon-alt{fill:#8f4120;}'
      + '.cert-ring-outer{fill:#1f5c43;stroke:#d6a742;stroke-width:3;}'
      + '.cert-ring-inner{fill:#2a7556;stroke:#f7e2a8;stroke-width:1.5;}'
      + '.cert-star{fill:#f7d56b;}'
      + '@media print{body{background:#fff;padding:0;}.cert-card{border-color:#164533;margin:10px 0;}}'
      + '</style>\n</head>\n<body>\n<main class="sheet">\n'
      + cardsHtml + '\n'
      + '</main>\n</body>\n</html>';
  }
  function buildProgressNoteDrafts(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var byLearner = Object.create(null);
    var order = [];
    list.forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      if (o.subject && o.subject !== subj) return;
      var rawLearner = text(s.learner, 60);
      var key = rawLearner ? labelKey(rawLearner) : ('anon:' + idx);
      var rec = byLearner[key];
      if (!rec) {
        rec = byLearner[key] = {
          trails: 0,
          subjects: Object.create(null),
          titles: [],
          attempts: 0,
          independent: 0,
          solved: 0,
          supported: 0,
          retried: 0,
          missed: 0,
          udlFlags: Object.create(null),
          strengthMap: Object.create(null),
          strengths: [],
          nextMap: Object.create(null),
          nextList: [],
        };
        order.push(rec);
      }
      rec.trails += 1;
      rec.subjects[subj] = (rec.subjects[subj] || 0) + 1;
      var cleanTitle = text(s.title, 56);
      if (cleanTitle && rec.titles.indexOf(cleanTitle) < 0 && rec.titles.length < 2) {
        rec.titles.push(cleanTitle);
      }
      var udl = cleanTrailUdl(s.trailUdl || s.trailMeta, s.udl || s.udlPrefs);
      if (udl) {
        if (udl.readAloud) rec.udlFlags.readAloud = true;
        if (udl.slowAudio) rec.udlFlags.slowAudio = true;
        if (udl.cpaFade) rec.udlFlags.cpaFade = true;
        if (udl.focusGuide) rec.udlFlags.focusGuide = true;
        if (udl.vowelTint) rec.udlFlags.vowelTint = true;
        if (udl.switchScan) rec.udlFlags.switchScan = true;
      }
      s.items.forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var w = text(it.word, 40);
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        var isInd = first && !helped;
        rec.attempts += 1;
        if (it.correct) rec.solved += 1;
        if (isInd) rec.independent += 1;
        if (helped) rec.supported += 1;
        if (!it.correct) rec.missed += 1;
        else if (!first) rec.retried += 1;
        if (w) {
          var wk = w.toLowerCase();
          if (isInd) {
            if (!rec.strengthMap[wk]) {
              rec.strengthMap[wk] = true;
              rec.strengths.push(w);
            }
          } else {
            var rank = !it.correct ? 3 : (!first ? 2 : 1);
            var nRec = rec.nextMap[wk];
            if (!nRec) {
              nRec = rec.nextMap[wk] = { word: w, rank: rank, count: 0 };
              rec.nextList.push(nRec);
            }
            if (rank > nRec.rank) nRec.rank = rank;
            nRec.count += 1;
          }
        }
      });
    });

    var udlNames = [
      ['readAloud', 'read-aloud audio'],
      ['slowAudio', '0.8× slower pacing'],
      ['cpaFade', 'visual-to-abstract CPA math fade'],
      ['focusGuide', 'focus guide'],
      ['vowelTint', 'vowel and syllable tint'],
      ['switchScan', 'switch auto-scan'],
    ];

    return order.map(function (rec, idx) {
      var topSubj = Object.keys(rec.subjects).sort(function (a, b) {
        return (rec.subjects[b] - rec.subjects[a]) || (a < b ? -1 : 1);
      })[0] || 'phonics';
      var subjLabel = topSubj === 'math' ? 'Math' : (topSubj === 'vocab' ? 'Vocabulary' : 'Phonics & Reading');
      var indepPct = rec.attempts ? Math.round((rec.independent / rec.attempts) * 100) : 100;
      var solvedPct = rec.attempts ? Math.round((rec.solved / rec.attempts) * 100) : 100;
      var strengths = rec.strengths.slice(0, 4);
      var nextSteps = rec.nextList.slice().sort(function (a, b) {
        return (b.rank - a.rank) || (b.count - a.count);
      }).slice(0, 4).map(function (x) { return x.word; });

      var supportsUsed = [];
      udlNames.forEach(function (pair) {
        if (rec.udlFlags[pair[0]]) supportsUsed.push(pair[1]);
      });
      if (rec.supported > 0 && supportsUsed.indexOf('visual/audio hints') < 0) {
        supportsUsed.push('visual/audio hints');
      }

      var titlePart = rec.titles.length ? (' (' + rec.titles.join(', ') + ')') : '';
      var trailWord = rec.trails === 1 ? 'trail' : 'trails';
      var sentence1 = 'The student completed ' + rec.trails + ' ' + subjLabel + ' ' + trailWord + titlePart
        + ' with ' + indepPct + '% independent accuracy (' + solvedPct + '% solved overall)'
        + (strengths.length ? (', demonstrating steady strength on ' + strengths.join(', ') + '.') : '.');

      var sentence2;
      if (supportsUsed.length && nextSteps.length) {
        sentence2 = 'The student responded positively to visual/audio supports (' + supportsUsed.join(', ') + ') and is ready for next-step practice on ' + nextSteps.join(', ') + '.';
      } else if (supportsUsed.length) {
        sentence2 = 'The student responded positively to visual/audio supports (' + supportsUsed.join(', ') + ') and is ready for stretch transfer practice.';
      } else if (nextSteps.length) {
        sentence2 = 'The student engaged steadily with independent practice and is ready for targeted next-step practice on ' + nextSteps.join(', ') + '.';
      } else {
        sentence2 = 'The student demonstrated strong independent accuracy and is ready for stretch transfer practice on Bridge → Lighthouse.';
      }

      return {
        id: 'st-note-' + (idx + 1),
        label: 'Explorer #' + (idx + 1) + ' · ' + subjLabel,
        subject: topSubj,
        trailsCompleted: rec.trails,
        independentPct: indepPct,
        solvedPct: solvedPct,
        strengths: strengths,
        nextSteps: nextSteps,
        supportsUsed: supportsUsed,
        text: sentence1 + ' ' + sentence2,
      };
    });
  }
  function buildPrintableCaregiverNoteHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var isEs = String(o.lang || '').toLowerCase() === 'es';
    var drafts = buildProgressNoteDrafts(sessions, o);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";

    var homeSvg = '<svg class="cg-emblem" viewBox="0 0 64 56" width="56" height="48" role="img" focusable="false" aria-label="Wordwright Cottage home emblem">'
      + '<polygon class="cg-roof" points="32,6 6,28 58,28"/>'
      + '<rect class="cg-wall" x="14" y="28" width="36" height="22" rx="3"/>'
      + '<rect class="cg-door" x="27" y="34" width="10" height="16" rx="2"/>'
      + '<circle class="cg-win" cx="21" cy="36" r="3"/>'
      + '<circle class="cg-win" cx="43" cy="36" r="3"/>'
      + '</svg>';

    function kitchenTipFor(draft) {
      var subj = draft.subject || 'phonics';
      var focusList = (draft.nextSteps && draft.nextSteps.length ? draft.nextSteps : draft.strengths).slice(0, 4);
      var sampleStr = focusList.length ? focusList.join(', ') : '';
      if (subj === 'math') {
        var enMath = 'Pick 2 math facts' + (sampleStr ? (' (such as ' + sampleStr + ')') : '') + ' and talk through how to make a friendly 10 or picture equal groups using coins, pasta, or fingers. Ask: "How did you figure that out?"';
        if (!isEs) return enMath;
        return 'En español: Elijan 2 operaciones' + (sampleStr ? (' (como ' + sampleStr + ')') : '') + ' y hablen sobre cómo formar un 10 o hacer grupos iguales con frijoles o monedas. Pregunte: "¿Cómo lo pensaste?" / English: ' + enMath;
      }
      if (subj === 'vocab') {
        var enVoc = 'Choose 1 word' + (sampleStr ? (' (such as ' + sampleStr + ')') : '') + ' during dinner or a walk. Say what it means in your own words and take turns making a playful sentence with it.';
        if (!isEs) return enVoc;
        return 'En español: Elijan 1 palabra' + (sampleStr ? (' (como ' + sampleStr + ')') : '') + ' durante la cena o una caminata. Digan qué significa con sus propias palabras e inventen una oración divertida juntos. / English: ' + enVoc;
      }
      var enPh = 'Write or point to 2 words' + (sampleStr ? (' (such as ' + sampleStr + ')') : '') + '. Say each sound slowly together, slide the sounds into the word, and celebrate every effort!';
      if (!isEs) return enPh;
      return 'En español: Escriban o señalen 2 palabras' + (sampleStr ? (' (como ' + sampleStr + ')') : '') + '. Digan cada sonido despacio juntos, unan los sonidos para leer la palabra y celebren cada intento. / English: ' + enPh;
    }

    var cardsHtml = drafts.length
      ? drafts.map(function (d, idx) {
        var greeting = isEs
          ? 'Estimada familia de ____________________ / Dear Family of ____________________,'
          : 'Dear Family of ____________________,';
        var headerTitle = isEs
          ? 'Nota para el hogar · Story Trail Home-Link Note'
          : 'Story Trail Home-Link Note';
        var strengthLine = d.strengths.length
          ? ('Your child showed steady strength on ' + d.strengths.join(', ') + ' (' + d.trailsCompleted + (d.trailsCompleted === 1 ? ' trail' : ' trails') + ' completed, ' + d.solvedPct + '% solved).')
          : ('Your child worked steadily through ' + d.trailsCompleted + (d.trailsCompleted === 1 ? ' Story Trail walk' : ' Story Trail walks') + ' (' + d.solvedPct + '% solved).');
        var strengthEs = isEs
          ? ('Su estudiante mostró gran esfuerzo y progreso en ' + d.trailsCompleted + (d.trailsCompleted === 1 ? ' recorrido' : ' recorridos') + ' de Story Trail (' + d.solvedPct + '% completado). ')
          : '';
        var tipHeading = isEs
          ? 'Consejo de 3 minutos en casa / 3-Minute Kitchen-Table Practice Tip'
          : '3-Minute Kitchen-Table Practice Tip';
        var focusWords = (d.nextSteps.length ? d.nextSteps : d.strengths).slice(0, 4);
        var focusLine = focusWords.length
          ? '<p class="cg-focus"><strong>' + (isEs ? 'Palabras o metas para practicar / Focus items: ' : 'Focus items to practice together: ') + '</strong>' + escStHtml(focusWords.join(', ')) + '</p>'
          : '';
        return '<article class="cg-card" data-st-caregiver-card="' + (idx + 1) + '"' + (isEs ? ' data-st-caregiver-lang="es"' : ' data-st-caregiver-lang="en"') + '>'
          + '<div class="cg-head"><div><p class="cg-kicker">Wordwright&rsquo;s Cottage &amp; Story Trail</p><h2>' + escStHtml(headerTitle) + '</h2></div>' + homeSvg + '</div>'
          + '<p class="cg-greet">' + escStHtml(greeting) + '</p>'
          + '<p class="cg-body"><strong>' + (isEs ? 'Logros / Celebrations: ' : 'What we are celebrating: ') + '</strong>' + escStHtml(strengthEs + strengthLine) + '</p>'
          + '<div class="cg-tip"><h3>' + escStHtml(tipHeading) + '</h3><p>' + escStHtml(kitchenTipFor(d)) + '</p>' + focusLine + '</div>'
          + '<p class="cg-foot">' + (isEs ? 'Gracias por aprender juntos en casa · Thank you for reading and practicing together! &middot; Date: ____________' : 'Thank you for reading, talking, and celebrating effort at home! &middot; Date: ____________') + '</p>'
          + '</article>';
      }).join('\n')
      : '<article class="cg-card"><p class="cg-body">' + (isEs ? 'Todavía no hay sesiones cargadas. / ' : '') + 'No Story Trail sessions loaded yet. Load Story Trail result files in Results Reader to print caregiver notes.</p></article>';

    return '<!doctype html>\n<html lang="' + (isEs ? 'es' : 'en') + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>Story Trail Caregiver Home-Link Note</title>\n'
      + '<style>'
      + 'body{margin:0;padding:18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.46;}'
      + '.sheet{max-width:760px;margin:0 auto;}'
      + '.cg-card{background:#fffdf9;border:2px solid #2a6b4f;border-radius:12px;padding:16px 20px;margin:12px 0;break-inside:avoid;page-break-inside:avoid;}'
      + '.cg-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;}'
      + '.cg-kicker{margin:0;font-size:.76rem;letter-spacing:.06em;text-transform:uppercase;color:#1f5c43;font-weight:700;}'
      + 'h2{margin:3px 0 0;font-size:1.25rem;color:#164533;}'
      + 'h3{margin:0 0 6px;font-size:.96rem;color:#164533;}'
      + '.cg-greet{font-size:1.02rem;font-weight:600;margin:8px 0 10px;}'
      + '.cg-body{margin:6px 0 10px;font-size:.94rem;}'
      + '.cg-tip{background:#f3efe3;border-inline-start:4px solid #2a6b4f;border-radius:6px;padding:10px 12px;margin:10px 0;}'
      + '.cg-tip p{margin:4px 0;font-size:.9rem;}'
      + '.cg-focus{margin:6px 0 0;font-size:.88rem;color:#1a2a22;}'
      + '.cg-foot{margin:12px 0 0;padding-top:8px;border-top:1px dashed #c7bda7;font-size:.84rem;color:#4f5c52;}'
      + '.cg-emblem{flex:0 0 auto;}'
      + '.cg-roof{fill:#b85a32;}'
      + '.cg-wall{fill:#f3efe3;stroke:#1f5c43;stroke-width:2;}'
      + '.cg-door{fill:#1f5c43;}'
      + '.cg-win{fill:#f7d56b;stroke:#1f5c43;stroke-width:1.5;}'
      + '@media print{body{background:#fff;padding:0;}.cg-card{border-color:#164533;}}'
      + '</style>\n</head>\n<body>\n<main class="sheet">\n'
      + cardsHtml + '\n'
      + '</main>\n</body>\n</html>';
  }
  function buildPrintableUdlSupportsLogHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var programNote = o.programLabel ? text(o.programLabel, 64) : '';

    var supportSpecs = [
      { key: 'readAloud', label: 'Read-aloud / Kokoro voice' },
      { key: 'slowAudio', label: '0.8× Slower Pace' },
      { key: 'cpaFade', label: 'CPA Math Fade' },
      { key: 'focusGuide', label: 'Focus Reading Guide' },
      { key: 'vowelTint', label: 'Colorblind-Safe Vowel Tint' },
      { key: 'switchScan', label: 'Switch Auto-Scan' },
      { key: 'calmOrDusk', label: 'Warm Dusk / Calm Theme' },
      { key: 'highContrast', label: 'High Contrast' },
      { key: 'hintsOrModels', label: 'Show Me How / Hints' },
    ];
    var stats = Object.create(null);
    supportSpecs.forEach(function (sp) { stats[sp.key] = { sessions: 0, pctSum: 0 }; });

    var totalSessions = 0;
    var subjSet = Object.create(null);
    var subjects = [];
    var overallPctSum = 0;

    list.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      if (o.subject && o.subject !== subj) return;
      totalSessions += 1;
      if (!subjSet[subj]) {
        subjSet[subj] = true;
        subjects.push(subj);
      }
      var attempts = 0, independent = 0, usedHintOrModel = false;
      s.items.forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        if (helped) usedHintOrModel = true;
        attempts += 1;
        if (first && !helped) independent += 1;
      });
      var sessPct = attempts ? Math.round((independent / attempts) * 100) : 100;
      overallPctSum += sessPct;

      var udl = cleanTrailUdl(s.trailUdl || s.trailMeta, s.udl || s.udlPrefs) || {};
      var flags = {
        readAloud: !!udl.readAloud,
        slowAudio: !!udl.slowAudio,
        cpaFade: !!udl.cpaFade,
        focusGuide: !!udl.focusGuide,
        vowelTint: !!udl.vowelTint,
        switchScan: !!udl.switchScan,
        calmOrDusk: !!(udl.duskMode || udl.calm),
        highContrast: !!udl.highContrast,
        hintsOrModels: usedHintOrModel,
      };
      supportSpecs.forEach(function (sp) {
        if (flags[sp.key]) {
          stats[sp.key].sessions += 1;
          stats[sp.key].pctSum += sessPct;
        }
      });
    });

    var overallMean = totalSessions ? Math.round(overallPctSum / totalSessions) : 0;
    var bodyHtml = totalSessions
      ? ('<section class="card"><h2>UDL Accommodations &amp; Supports Usage</h2>'
        + '<table><thead><tr><th>Support / Accommodation</th><th>Sessions Used</th><th>% of Sessions</th><th>Mean Independent %</th></tr></thead><tbody>'
        + supportSpecs.map(function (sp) {
          var st = stats[sp.key];
          var usePct = Math.round((st.sessions / totalSessions) * 100);
          var meanPct = st.sessions ? (Math.round(st.pctSum / st.sessions) + '%') : '&mdash;';
          return '<tr data-st-udl-row="' + escStHtml(sp.key) + '"><td>' + escStHtml(sp.label) + '</td><td>' + st.sessions + ' / ' + totalSessions + '</td><td>' + usePct + '%</td><td>' + meanPct + '</td></tr>';
        }).join('')
        + '</tbody></table></section>')
      : '<section class="card"><p class="meta">No Story Trail sessions loaded yet. Load Story Trail result files in Results Reader to generate a UDL accommodations usage log.</p></section>';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>Story Trail UDL Accommodations &amp; Supports Log</title>\n'
      + '<style>'
      + 'body{margin:0;padding:18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#faf8f3;line-height:1.42;}'
      + '.page{max-width:780px;margin:0 auto;}'
      + 'h1{margin:0 0 4px;font-size:1.35rem;color:#164533;}'
      + 'h2{margin:0 0 8px;font-size:1rem;color:#1f5c43;}'
      + '.meta{color:#4f5c52;font-size:.88rem;margin:0 0 10px;}'
      + '.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0;}'
      + '.kpi{background:#fff;border:1px solid #d9d1c0;border-radius:8px;padding:8px 10px;}'
      + '.kpi strong{display:block;font-size:1.1rem;color:#164533;}'
      + '.kpi span{font-size:.78rem;color:#4f5c52;}'
      + '.card{background:#fff;border:1px solid #d9d1c0;border-radius:10px;padding:12px 14px;margin:10px 0;break-inside:avoid;}'
      + 'table{width:100%;border-collapse:collapse;font-size:.88rem;}'
      + 'th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #e7e1d3;}'
      + 'th{background:#f4f0e6;color:#1a2a22;}'
      + '.foot{margin:12px 0 0;font-size:.82rem;color:#4f5c52;}'
      + '@media print{body{background:#fff;padding:0;}.card,.kpi{border-color:#999;}}'
      + '</style>\n</head>\n<body>\n<main class="page" data-st-udl-log="1">\n'
      + '<h1>Story Trail UDL Accommodations &amp; Supports Fidelity Log</h1>\n'
      + '<p class="meta">' + (programNote ? (escStHtml(programNote) + ' &middot; ') : '') + 'Subjects: ' + escStHtml(subjects.length ? subjects.join(', ') : 'Story Trail') + ' &middot; Aggregate MTSS/IEP documentation (zero student names or identifiers).</p>\n'
      + '<div class="kpis">'
      + '<div class="kpi"><strong>' + totalSessions + '</strong><span>Story Trail sessions</span></div>'
      + '<div class="kpi"><strong>' + overallMean + '%</strong><span>Overall mean independent</span></div>'
      + '<div class="kpi"><strong>' + supportSpecs.filter(function (sp) { return stats[sp.key].sessions > 0; }).length + ' / ' + supportSpecs.length + '</strong><span>Active UDL supports</span></div>'
      + '</div>\n'
      + bodyHtml + '\n'
      + '<p class="foot">Offline MTSS/IEP UDL fidelity summary &middot; Zero student PII.</p>\n'
      + '</main>\n</body>\n</html>';
  }
  function buildPrintableClassOverviewHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var meetingLabel = o.meetingLabel ? text(o.meetingLabel, 64) : '';
    var seatPrefix = o.seatPrefix ? text(o.seatPrefix, 20) : 'Learner';

    var byLearner = Object.create(null);
    var order = [];
    list.forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      if (o.subject && o.subject !== subj) return;
      var rawLearner = text(s.learner, 60);
      var key = rawLearner ? labelKey(rawLearner) : ('anon:' + idx);
      var rec = byLearner[key];
      if (!rec) {
        rec = byLearner[key] = {
          sessions: [],
          subjects: Object.create(null),
          attempts: 0,
          independent: 0,
          missed: 0,
          udlSet: Object.create(null),
        };
        order.push(rec);
      }
      var ts = storySessionTimestamp(s, idx);
      var sAtt = 0, sInd = 0, sMiss = 0, sHint = false;
      s.items.forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        if (helped) sHint = true;
        sAtt += 1;
        if (first && !helped) sInd += 1;
        if (!it.correct) sMiss += 1;
      });
      var sPct = sAtt ? Math.round((sInd / sAtt) * 100) : 100;
      rec.sessions.push({ ms: ts.ms, idx: idx, pct: sPct });
      rec.subjects[subj] = (rec.subjects[subj] || 0) + 1;
      rec.attempts += sAtt;
      rec.independent += sInd;
      rec.missed += sMiss;
      var udl = cleanTrailUdl(s.trailUdl || s.trailMeta, s.udl || s.udlPrefs) || {};
      ['readAloud', 'slowAudio', 'cpaFade', 'focusGuide', 'vowelTint', 'switchScan', 'calm', 'duskMode', 'highContrast'].forEach(function (uk) {
        if (udl[uk]) rec.udlSet[uk] = true;
      });
      if (sHint) rec.udlSet.hints = true;
    });

    var tierCounts = { foundations: 0, practice: 0, stretch: 0 };
    var totalTrails = 0;
    var pctSum = 0;
    var udlSum = 0;

    var learnerRows = order.map(function (rec, idx) {
      rec.sessions.sort(function (a, b) {
        if (a.ms !== null && b.ms !== null && a.ms !== b.ms) return a.ms - b.ms;
        if (a.ms !== null && b.ms === null) return -1;
        if (a.ms === null && b.ms !== null) return 1;
        return a.idx - b.idx;
      });
      var topSubj = Object.keys(rec.subjects).sort(function (a, b) {
        return (rec.subjects[b] - rec.subjects[a]) || (a < b ? -1 : 1);
      })[0] || 'phonics';
      var subjLabel = topSubj === 'math' ? 'Math' : (topSubj === 'vocab' ? 'Vocabulary' : 'Phonics');
      var indepPct = rec.attempts ? Math.round((rec.independent / rec.attempts) * 100) : 100;
      var trendText = 'Baseline';
      if (rec.sessions.length >= 2) {
        var delta = rec.sessions[rec.sessions.length - 1].pct - rec.sessions[0].pct;
        if (delta > 3) trendText = 'Improving (+' + delta + '%)';
        else if (delta < -3) trendText = 'Needs check (' + delta + '%)';
        else trendText = 'Steady (' + (delta >= 0 ? '+' : '') + delta + '%)';
      }
      var udlCount = Object.keys(rec.udlSet).length;
      var tierKey = (rec.missed > 0 || indepPct < 75) ? 'foundations' : (indepPct >= 95 ? 'stretch' : 'practice');
      var tierLabel = tierKey === 'foundations' ? 'Foundations Reteach' : (tierKey === 'stretch' ? 'Stretch Transfer' : 'Strategy Practice');
      tierCounts[tierKey] += 1;
      totalTrails += rec.sessions.length;
      pctSum += indepPct;
      udlSum += udlCount;
      return {
        seat: seatPrefix + ' ' + (idx + 1),
        trails: rec.sessions.length,
        subject: subjLabel,
        indepPct: indepPct,
        trend: trendText,
        udlCount: udlCount,
        tierKey: tierKey,
        tierLabel: tierLabel,
      };
    });

    var classAvgPct = learnerRows.length ? Math.round(pctSum / learnerRows.length) : 0;
    var avgUdl = learnerRows.length ? (Math.round((udlSum / learnerRows.length) * 10) / 10) : 0;

    var tableHtml = learnerRows.length
      ? ('<section class="card"><h2>Whole-Class PLC Roster Snapshot (Anonymous Seats)</h2>'
        + '<table><thead><tr><th>Seat</th><th>Trails</th><th>Primary Subject</th><th>Independent %</th><th>RTI Trend</th><th>Active UDL Supports</th><th>Tier / Group</th></tr></thead><tbody>'
        + learnerRows.map(function (r, idx) {
          return '<tr data-st-class-row="' + (idx + 1) + '"><td>' + escStHtml(r.seat) + '</td><td>' + r.trails + '</td><td>' + escStHtml(r.subject) + '</td><td>' + r.indepPct + '%</td><td>' + escStHtml(r.trend) + '</td><td>' + r.udlCount + '</td><td>' + escStHtml(r.tierLabel) + '</td></tr>';
        }).join('')
        + '</tbody><tfoot><tr><th>Class Summary (' + learnerRows.length + ')</th><th>' + totalTrails + '</th><th>All loaded</th><th>' + classAvgPct + '% avg</th><th>&mdash;</th><th>' + avgUdl + ' avg</th><th>'
        + 'Foundations: ' + tierCounts.foundations + ' · Practice: ' + tierCounts.practice + ' · Stretch: ' + tierCounts.stretch
        + '</th></tr></tfoot></table></section>')
      : '<section class="card"><p class="meta">No Story Trail sessions loaded yet. Load Story Trail result files in Results Reader to print a whole-class PLC overview.</p></section>';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>Story Trail Whole-Class PLC Overview</title>\n'
      + '<style>'
      + 'body{margin:0;padding:18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#faf8f3;line-height:1.42;}'
      + '.page{max-width:820px;margin:0 auto;}'
      + 'h1{margin:0 0 4px;font-size:1.35rem;color:#164533;}'
      + 'h2{margin:0 0 8px;font-size:1rem;color:#1f5c43;}'
      + '.meta{color:#4f5c52;font-size:.88rem;margin:0 0 10px;}'
      + '.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0;}'
      + '.kpi{background:#fff;border:1px solid #d9d1c0;border-radius:8px;padding:8px 10px;}'
      + '.kpi strong{display:block;font-size:1.1rem;color:#164533;}'
      + '.kpi span{font-size:.78rem;color:#4f5c52;}'
      + '.card{background:#fff;border:1px solid #d9d1c0;border-radius:10px;padding:12px 14px;margin:10px 0;break-inside:avoid;}'
      + 'table{width:100%;border-collapse:collapse;font-size:.86rem;}'
      + 'th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #e7e1d3;}'
      + 'thead th{background:#f4f0e6;color:#1a2a22;}'
      + 'tfoot th{background:#eef5f0;color:#164533;border-top:2px solid #1f5c43;}'
      + '.foot{margin:12px 0 0;font-size:.82rem;color:#4f5c52;}'
      + '@media print{body{background:#fff;padding:0;}.card,.kpi{border-color:#999;}}'
      + '</style>\n</head>\n<body>\n<main class="page" data-st-class-overview="1">\n'
      + '<h1>Story Trail Whole-Class PLC Overview</h1>\n'
      + '<p class="meta">' + (meetingLabel ? (escStHtml(meetingLabel) + ' &middot; ') : '') + 'Grade-level / PLC data snapshot using anonymous seat numbers (zero student names or identifiers).</p>\n'
      + '<div class="kpis">'
      + '<div class="kpi"><strong>' + learnerRows.length + '</strong><span>Learners</span></div>'
      + '<div class="kpi"><strong>' + totalTrails + '</strong><span>Trails completed</span></div>'
      + '<div class="kpi"><strong>' + classAvgPct + '%</strong><span>Class mean independent</span></div>'
      + '<div class="kpi"><strong>' + tierCounts.foundations + ' / ' + tierCounts.practice + ' / ' + tierCounts.stretch + '</strong><span>Found. / Prac. / Stretch</span></div>'
      + '</div>\n'
      + tableHtml + '\n'
      + '<p class="foot">Offline PLC data overview &middot; Zero student PII.</p>\n'
      + '</main>\n</body>\n</html>';
  }
  function buildPrintableConferenceSheetHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var drafts = buildProgressNoteDrafts(sessions, o);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var extraPrompt = o.conferenceNote ? text(o.conferenceNote, 120) : '';

    var cardsHtml = drafts.length
      ? drafts.map(function (d, idx) {
        var stars = d.independentPct >= 90 ? '★★★ (3 of 3 stars)' : (d.independentPct >= 70 ? '★★☆ (2 of 3 stars)' : '★☆☆ (1 of 3 stars)');
        var proudList = d.strengths.length
          ? d.strengths.join(', ')
          : ('Finishing ' + d.trailsCompleted + (d.trailsCompleted === 1 ? ' trail' : ' trails') + ' with steady effort');
        var nextList = d.nextSteps.length
          ? d.nextSteps.join(', ')
          : 'Ready for a stretch transfer challenge (Bridge → Lighthouse)!';
        var helpersList = d.supportsUsed.length
          ? d.supportsUsed.join(', ')
          : 'Speaker read-aloud, sound boxes / visual helpers, and calm pace';
        var pageClass = idx < drafts.length - 1 ? 'conf-card conf-break' : 'conf-card';
        return '<article class="' + pageClass + '" data-st-conference-card="' + (idx + 1) + '">'
          + '<p class="conf-kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; 1-on-1 Student Conference Card</p>'
          + '<div class="conf-head"><h2>My Story Trail Check-In</h2><span class="conf-seat">' + escStHtml(d.label) + '</span></div>'
          + '<p class="conf-name">My Name: ________________ &nbsp;&nbsp; Date: ____________</p>'
          + (extraPrompt ? ('<p class="conf-note">' + escStHtml(extraPrompt) + '</p>') : '')
          + '<section class="conf-box"><h3>What I&rsquo;m proud of</h3>'
          + '<p><strong>Effort highlight:</strong> ' + escStHtml(stars) + ' &middot; ' + d.trailsCompleted + (d.trailsCompleted === 1 ? ' trail' : ' trails') + ' completed (' + d.solvedPct + '% solved)</p>'
          + '<p><strong>Mastered highlights:</strong> ' + escStHtml(proudList) + '</p></section>'
          + '<section class="conf-box"><h3>Words or facts to practice next</h3>'
          + '<p>' + escStHtml(nextList) + '</p></section>'
          + '<section class="conf-box"><h3>Helpers that work best for me</h3>'
          + '<p>' + escStHtml(helpersList) + '</p></section>'
          + '<section class="conf-box"><h3>My goal for next week</h3>'
          + '<ul class="conf-goals">'
          + '<li>&#9744; Try one tricky sound, word, or math fact</li>'
          + '<li>&#9744; Use a visual helper or speaker button when stuck</li>'
          + '<li>&#9744; Read with a steady, smooth voice</li>'
          + '<li>&#9744; Take a calm breath and keep going</li>'
          + '</ul>'
          + '<p class="conf-write">My own note or goal: ____________________________________________</p></section>'
          + '</article>';
      }).join('\n')
      : '<article class="conf-card"><p>No Story Trail sessions loaded yet. Load Story Trail result files in Results Reader to print 1-on-1 student conference cards.</p></article>';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>Story Trail 1-on-1 Student Conference Cards</title>\n'
      + '<style>'
      + 'body{margin:0;padding:18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.45;}'
      + '.sheet{max-width:740px;margin:0 auto;}'
      + '.conf-card{background:#fffdf9;border:2px solid #1f5c43;border-radius:14px;padding:18px 22px;margin:14px 0;break-inside:avoid;}'
      + '.conf-break{break-after:page;page-break-after:always;}'
      + '.conf-kicker{margin:0;font-size:.76rem;letter-spacing:.06em;text-transform:uppercase;color:#1f5c43;font-weight:700;}'
      + '.conf-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin:4px 0 8px;}'
      + 'h2{margin:0;font-size:1.35rem;color:#164533;}'
      + 'h3{margin:0 0 5px;font-size:.98rem;color:#1f5c43;}'
      + '.conf-seat{background:#eef5f0;border:1px solid #c4dccb;color:#164533;border-radius:999px;padding:2px 10px;font-size:.8rem;font-weight:600;}'
      + '.conf-name{font-size:1.05rem;font-weight:600;margin:8px 0 12px;}'
      + '.conf-note{font-size:.9rem;color:#4f5c52;margin:0 0 10px;}'
      + '.conf-box{background:#f7f4ec;border:1px solid #d9d1c0;border-radius:8px;padding:10px 14px;margin:9px 0;}'
      + '.conf-box p{margin:4px 0;font-size:.92rem;}'
      + '.conf-goals{list-style:none;padding:0;margin:6px 0 8px;font-size:.92rem;}'
      + '.conf-goals li{margin:5px 0;}'
      + '.conf-write{margin:8px 0 0;font-size:.9rem;color:#4f5c52;}'
      + '@media print{body{background:#fff;padding:0;}.conf-card{border-color:#164533;margin:0;}}'
      + '</style>\n</head>\n<body>\n<main class="sheet">\n'
      + cardsHtml + '\n'
      + '</main>\n</body>\n</html>';
  }
  function filterStoryTrailSessions(sessions, criteria) {
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var c = criteria && typeof criteria === 'object' ? criteria : {};
    var wantSubj = String(c.subject || 'all').trim().toLowerCase();
    if (!wantSubj) wantSubj = 'all';
    var wantComp = String(c.companion || 'all').trim().toLowerCase();
    if (!wantComp) wantComp = 'all';
    var daysNum = (c.days === 'all' || c.days === '' || c.days == null) ? 0 : Number(c.days);
    var hasDays = isFinite(daysNum) && daysNum > 0;
    var nowMs = (typeof c.nowMs === 'number' && isFinite(c.nowMs)) ? c.nowMs : Date.now();
    var cutoffMs = hasDays ? (nowMs - daysNum * 86400000) : 0;

    return list.filter(function (s, idx) {
      if (!s || typeof s !== 'object') return false;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return false;
      if (wantSubj !== 'all' && subj !== wantSubj) return false;
      if (wantComp !== 'all') {
        var comp = cleanTrailCompanion(s.trailMeta, s);
        if (comp !== wantComp) return false;
      }
      if (hasDays) {
        var ts = storySessionTimestamp(s, idx);
        if (ts.ms === null || ts.ms < cutoffMs) return false;
      }
      return true;
    });
  }
  function buildStoryTrailSummaryCsv(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var headers = ['Learner Seat', 'Date', 'Subject', 'Companion', 'Trail Title', 'Independent %', 'Solved %', 'Hints', 'Models', 'UDL Supports'];
    function safeCsvCell(value) {
      var str = value == null ? '' : String(value);
      if (typeof value === 'string' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@]|[\t\r])/.test(str)) {
        str = "'" + str;
      }
      if (/[",\r\n]/.test(str)) {
        return '"' + str.replace(/"/g, '""') + '"';
      }
      return str;
    }
    var seatPrefix = o.seatPrefix ? text(o.seatPrefix, 20) : 'Learner';
    var seatMap = Object.create(null);
    var seatCount = 0;
    var lines = [headers.join(',')];

    list.forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      if (o.subject && o.subject !== subj) return;

      var rawLearner = text(s.learner, 60);
      var lKey = rawLearner ? labelKey(rawLearner) : ('anon:' + idx);
      if (!seatMap[lKey]) {
        seatCount += 1;
        seatMap[lKey] = seatPrefix + ' ' + seatCount;
      }
      var ts = storySessionTimestamp(s, idx);
      var dateStr = ts.label || '';
      var comp = cleanTrailCompanion(s.trailMeta, s) || '';
      var titleStr = text(s.title, 80) || ('Story Trail ' + subj);

      var attempts = 0, independent = 0, solved = 0, hints = 0, models = 0;
      s.items.forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        attempts += 1;
        if (it.correct) solved += 1;
        if (first && !helped) independent += 1;
        if (sup.hint) hints += 1;
        if (sup.model) models += 1;
      });
      var indepPct = attempts ? Math.round((independent / attempts) * 100) : 100;
      var solvedPct = attempts ? Math.round((solved / attempts) * 100) : 100;

      var udl = cleanTrailUdl(s.trailUdl || s.trailMeta, s.udl || s.udlPrefs) || {};
      var udlList = [];
      if (udl.readAloud) udlList.push('Read aloud');
      if (udl.slowAudio) udlList.push('0.8x pace');
      if (udl.cpaFade) udlList.push('CPA fade');
      if (udl.focusGuide) udlList.push('Focus guide');
      if (udl.vowelTint) udlList.push('Vowel tint');
      if (udl.switchScan) udlList.push('Switch scan');
      if (udl.calm) udlList.push('Calm theme');
      if (udl.duskMode) udlList.push('Warm dusk');
      if (udl.highContrast) udlList.push('High contrast');

      lines.push([
        safeCsvCell(seatMap[lKey]),
        safeCsvCell(dateStr),
        safeCsvCell(subj),
        safeCsvCell(comp),
        safeCsvCell(titleStr),
        safeCsvCell(indepPct),
        safeCsvCell(solvedPct),
        safeCsvCell(hints),
        safeCsvCell(models),
        safeCsvCell(udlList.join('; ')),
      ].join(','));
    });
    return lines.join('\r\n');
  }
  function buildSkillGrowthComparison(sessions) {
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var byLearner = Object.create(null);
    var learnerOrder = [];

    list.forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var subj = storySubject(s);
      if (!subj || !Array.isArray(s.items)) return;
      var rawLearner = text(s.learner, 60);
      var lKey = rawLearner ? labelKey(rawLearner) : ('anon:' + idx);
      if (!byLearner[lKey]) {
        learnerOrder.push(lKey);
        byLearner[lKey] = {
          seatLabel: 'Learner ' + learnerOrder.length,
          entries: [],
        };
      }
      var ts = storySessionTimestamp(s, idx);
      var attempts = 0, independent = 0, hints = 0;
      s.items.forEach(function (it) {
        if (!it || it.attempted === false || it.done === false) return;
        var sup = parseSecSupports(it.supports);
        if (it.practice || it.scored === false || sup.firmup) return;
        var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
        var helped = !!(sup.hint || sup.model || sup.buildsupport);
        attempts += 1;
        if (first && !helped) independent += 1;
        if (sup.hint) hints += 1;
      });
      var indepPct = attempts ? Math.round((independent / attempts) * 100) : 100;
      byLearner[lKey].entries.push({
        ms: ts.ms != null ? ts.ms : null,
        dateLabel: ts.label || '',
        idx: idx,
        indepPct: indepPct,
        hints: hints,
      });
    });

    var rows = [];
    var sumFirst = 0, sumLatest = 0, sumDelta = 0;
    var improvedCount = 0, steadyCount = 0, needsCheckCount = 0;

    learnerOrder.forEach(function (lKey) {
      var rec = byLearner[lKey];
      if (!rec || rec.entries.length < 2) return;
      rec.entries.sort(function (a, b) {
        var am = a.ms != null ? a.ms : Number.MAX_SAFE_INTEGER;
        var bm = b.ms != null ? b.ms : Number.MAX_SAFE_INTEGER;
        return am - bm || a.idx - b.idx;
      });
      var first = rec.entries[0];
      var latest = rec.entries[rec.entries.length - 1];
      var deltaPct = latest.indepPct - first.indepPct;
      var hintDelta = latest.hints - first.hints;
      var status = 'steady';
      if (deltaPct >= 5 || (deltaPct >= 0 && hintDelta < 0)) {
        status = 'improved';
        improvedCount += 1;
      } else if (deltaPct <= -5) {
        status = 'needs_check';
        needsCheckCount += 1;
      } else {
        steadyCount += 1;
      }
      sumFirst += first.indepPct;
      sumLatest += latest.indepPct;
      sumDelta += deltaPct;
      rows.push({
        seatLabel: rec.seatLabel,
        sessionsCount: rec.entries.length,
        firstDate: first.dateLabel,
        latestDate: latest.dateLabel,
        firstPct: first.indepPct,
        latestPct: latest.indepPct,
        deltaPct: deltaPct,
        firstHints: first.hints,
        latestHints: latest.hints,
        hintDelta: hintDelta,
        status: status,
      });
    });

    if (!rows.length) {
      return {
        multiSessionLearners: 0,
        avgFirstPct: null,
        avgLatestPct: null,
        avgDeltaPct: 0,
        improvedCount: 0,
        steadyCount: 0,
        needsCheckCount: 0,
        rows: [],
      };
    }
    return {
      multiSessionLearners: rows.length,
      avgFirstPct: Math.round(sumFirst / rows.length),
      avgLatestPct: Math.round(sumLatest / rows.length),
      avgDeltaPct: Math.round(sumDelta / rows.length),
      improvedCount: improvedCount,
      steadyCount: steadyCount,
      needsCheckCount: needsCheckCount,
      rows: rows,
    };
  }
  function buildReteachMiniLessonHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var valid = list.filter(function (s) {
      return s && typeof s === 'object' && !!storySubject(s) && Array.isArray(s.items);
    });
    var subjCounts = { phonics: 0, vocab: 0, math: 0 };
    valid.forEach(function (s) {
      var sj = storySubject(s);
      if (sj && subjCounts[sj] != null) subjCounts[sj] += 1;
    });
    var dominantSubj = (o.subject === 'phonics' || o.subject === 'vocab' || o.subject === 'math') ? o.subject : '';
    var draft = valid.length ? buildStoryTrailReteachDraft(valid, { maxItems: Math.max(1, Math.min(8, Math.floor(Number(o.maxItems) || 6))), subject: dominantSubj || undefined }) : null;
    if (!dominantSubj) {
      if (draft && (draft.subject === 'phonics' || draft.subject === 'vocab' || draft.subject === 'math')) {
        dominantSubj = draft.subject;
      } else {
        dominantSubj = ['phonics', 'vocab', 'math'].sort(function (a, b) { return subjCounts[b] - subjCounts[a]; })[0] || 'phonics';
      }
    }

    var draftWords = draft && Array.isArray(draft.words) ? draft.words : (draft && Array.isArray(draft.items) ? draft.items : []);
    var focusItems = draftWords.slice(0, 6);
    var usedFallbackSample = false;
    if (!focusItems.length && valid.length) {
      var seen = Object.create(null);
      valid.forEach(function (s) {
        if (storySubject(s) !== dominantSubj) return;
        (s.items || []).forEach(function (it) {
          var w = it && text(it.word, 40);
          if (!w || seen[w.toLowerCase()] || focusItems.length >= 4) return;
          seen[w.toLowerCase()] = true;
          focusItems.push(w);
        });
      });
      usedFallbackSample = focusItems.length > 0;
    }

    var titleBase = o.title ? text(o.title, 72) : (valid[0] && text(valid[0].title, 72)) || 'Story Trail Cohort';
    var routine = dominantSubj === 'math'
      ? {
        badge: 'Math · CPA Visual-to-Abstract Bridge',
        iDo: 'Model the first fact using Concrete → Representational → Abstract steps (ten-frame, open number line, fraction strip, or area model) while thinking aloud.',
        weDo: 'Solve the guided facts side-by-side with visual models, then fade to equation recording as students explain their strategy.',
        youDo: 'Students independently solve 2–3 quick check facts and circle the strategy that helped them most.',
      }
      : dominantSubj === 'vocab'
        ? {
          badge: 'Vocabulary · Morphology & Context Clues',
          iDo: 'Break the anchor word into meaningful parts (prefix/root/suffix) or highlight context clues, then share a clear student-friendly meaning plus an example and non-example.',
          weDo: 'Co-build oral sentences and synonym/antonym links for the guided words using a quick frame ("An example of ___ is ___ because ___").',
          youDo: 'Students apply 2–3 target words independently in a short written or oral exit check.',
        }
        : {
          badge: 'Phonics · Sound-Boxes & Blending',
          iDo: 'Tap each phoneme in sound boxes, highlight the target spelling pattern, and slide left-to-right to blend the anchor word aloud.',
          weDo: 'Practice choral tap-and-blend and quick dry-erase spelling on the guided words with immediate "my turn, your turn" coaching.',
          youDo: 'Students independently decode and spell 2–3 target words while you observe accuracy and fade prompts.',
        };

    var bodyHtml = '';
    if (!valid.length) {
      bodyHtml = '<section class="card empty" data-st-reteach-empty="1">'
        + '<h2>Ready for Cohort Results</h2>'
        + '<p>No Story Trail result files are loaded yet. Load one or more student files in Results Reader to auto-populate a 10-minute I Do → We Do → You Do reteach plan from missed items.</p>'
        + '</section>';
    } else {
      var anchorWord = focusItems[0] || 'your focus item';
      var guidedList = focusItems.slice(0, 4);
      var checkList = focusItems.slice(0, 6);
      var chipsHtml = focusItems.length
        ? focusItems.map(function (w) { return '<span class="chip">' + escStHtml(w) + '</span>'; }).join(' ')
        : '<span class="chip">Review current trail target</span>';
      var focusNote = usedFallbackSample
        ? 'All loaded items were solved independently — using cohort sample items for a quick fluency warm-up.'
        : (draftWords.length
          ? ('Auto-selected from top missed/helped items across ' + valid.length + (valid.length === 1 ? ' session.' : ' sessions.'))
          : ('Focused on ' + valid.length + (valid.length === 1 ? ' loaded session.' : ' loaded sessions.')));

      bodyHtml = '<section class="focus-bar">'
        + '<p class="focus-label">Priority Focus Items (' + focusItems.length + ')</p>'
        + '<div class="chips">' + chipsHtml + '</div>'
        + '<p class="note">' + escStHtml(focusNote) + '</p>'
        + '</section>'
        + '<div class="phases">'
        + '<section class="card" data-st-reteach-phase="i-do">'
        + '<p class="tag">Step 1 &middot; I Do (2 min)</p>'
        + '<h2>Teacher Explicit Model</h2>'
        + '<p>' + escStHtml(routine.iDo) + '</p>'
        + '<p class="items-line"><strong>Anchor model item:</strong> ' + escStHtml(anchorWord) + '</p>'
        + '</section>'
        + '<section class="card" data-st-reteach-phase="we-do">'
        + '<p class="tag">Step 2 &middot; We Do (4 min)</p>'
        + '<h2>Guided Practice Together</h2>'
        + '<p>' + escStHtml(routine.weDo) + '</p>'
        + '<p class="items-line"><strong>Guided practice set:</strong> ' + escStHtml(guidedList.join(', ') || anchorWord) + '</p>'
        + '</section>'
        + '<section class="card" data-st-reteach-phase="you-do">'
        + '<p class="tag">Step 3 &middot; You Do (4 min)</p>'
        + '<h2>Quick Independent Exit Check</h2>'
        + '<p>' + escStHtml(routine.youDo) + '</p>'
        + '<p class="items-line"><strong>Check items:</strong> ' + escStHtml(checkList.join(', ') || anchorWord) + '</p>'
        + '<div class="notes-box">Teacher quick notes / next-step grouping (anonymous): _______________________________________</div>'
        + '</section>'
        + '</div>';
    }

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escStHtml(titleBase) + ' — 10-Minute Explicit Reteach Mini-Lesson</title>\n'
      + '<style>'
      + 'body{margin:0;padding:16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.45;}'
      + '.sheet{max-width:780px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:12px;padding:18px 22px;}'
      + '.kicker{margin:0;font-size:.75rem;text-transform:uppercase;letter-spacing:.07em;color:#1f5c43;font-weight:700;}'
      + 'h1{margin:4px 0 4px;font-size:1.3rem;color:#164533;}'
      + '.meta{margin:0 0 12px;font-size:.86rem;color:#4f5c52;}'
      + '.focus-bar{background:#f2f7f4;border:1px solid #c3d9ce;border-radius:10px;padding:10px 14px;margin:0 0 14px;}'
      + '.focus-label{margin:0 0 6px;font-size:.78rem;text-transform:uppercase;letter-spacing:.05em;font-weight:700;color:#1f5c43;}'
      + '.chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;}'
      + '.chip{display:inline-block;padding:3px 9px;border-radius:999px;background:#fff;border:1px solid #1f5c43;font-weight:700;font-size:.9rem;color:#164533;}'
      + '.note{margin:0;font-size:.82rem;color:#4f5c52;}'
      + '.phases{display:grid;gap:10px;}'
      + '.card{background:#fff;border:1px solid #cfc6b4;border-radius:10px;padding:12px 14px;break-inside:avoid;page-break-inside:avoid;}'
      + '.tag{margin:0 0 2px;font-size:.74rem;text-transform:uppercase;letter-spacing:.06em;font-weight:700;color:#1f5c43;}'
      + 'h2{margin:0 0 6px;font-size:1.02rem;color:#164533;}'
      + '.card p{margin:4px 0;font-size:.9rem;}'
      + '.items-line{padding-top:4px;border-top:1px dotted #d7cfc0;}'
      + '.notes-box{margin-top:8px;padding:8px 10px;border:1px dashed #9aa89f;border-radius:6px;font-size:.82rem;color:#4f5c52;}'
      + '.foot{margin:12px 0 0;font-size:.78rem;color:#4f5c52;}'
      + '@media print{body{background:#fff;padding:0;}.sheet{border-color:#164533;padding:12px 16px;}.card{border-color:#777;}}'
      + '</style>\n</head>\n<body>\n<main class="sheet" data-st-reteach-lesson="1" data-st-reteach-subject="' + escStHtml(dominantSubj) + '">\n'
      + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; Explicit Small-Group Card</p>\n'
      + '<h1>10-Minute Explicit Reteach Mini-Lesson: ' + escStHtml(titleBase) + '</h1>\n'
      + '<p class="meta">' + escStHtml(routine.badge) + ' &middot; I Do (2 min) &rarr; We Do (4 min) &rarr; You Do (4 min) &middot; Zero student names.</p>\n'
      + bodyHtml + '\n'
      + '<p class="foot">Offline 1-page reteach mini-lesson card &middot; Zero student PII.</p>\n'
      + '</main>\n</body>\n</html>';
  }
  function buildExecutiveBriefHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var valid = list.filter(function (s) {
      return s && typeof s === 'object' && !!storySubject(s) && Array.isArray(s.items);
    });
    var titleBase = o.title ? text(o.title, 72) : (valid[0] && text(valid[0].title, 72)) || 'Story Trail Cohort';

    var bodyHtml = '';
    if (!valid.length) {
      bodyHtml = '<section class="card empty" data-st-exec-empty="1">'
        + '<h2>No Story Trail Sessions Loaded</h2>'
        + '<p>Load one or more offline Story Trail student result files in Results Reader to generate a 1-page zero-PII MTSS / RTI Executive Data Brief.</p>'
        + '</section>';
    } else {
      var learnerSet = Object.create(null);
      var learnerCount = 0;
      var sumIndep = 0, sumSolved = 0;
      var udlLabels = [
        ['readAloud', 'Read aloud'],
        ['slowAudio', '0.8x pace'],
        ['cpaFade', 'CPA fade'],
        ['focusGuide', 'Focus guide'],
        ['vowelTint', 'Vowel tint'],
        ['switchScan', 'Switch scan'],
        ['calm', 'Calm theme'],
        ['duskMode', 'Warm dusk'],
        ['highContrast', 'High contrast'],
      ];
      var udlCounts = Object.create(null);

      valid.forEach(function (s, idx) {
        var rawL = text(s.learner, 60);
        var lKey = rawL ? labelKey(rawL) : ('anon:' + idx);
        if (!learnerSet[lKey]) {
          learnerSet[lKey] = true;
          learnerCount += 1;
        }
        var attempts = 0, indep = 0, solved = 0;
        (s.items || []).forEach(function (it) {
          if (!it || it.attempted === false || it.done === false) return;
          var sup = parseSecSupports(it.supports);
          if (it.practice || it.scored === false || sup.firmup) return;
          var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
          var helped = !!(sup.hint || sup.model || sup.buildsupport);
          attempts += 1;
          if (it.correct) solved += 1;
          if (first && !helped) indep += 1;
        });
        sumIndep += attempts ? Math.round((indep / attempts) * 100) : 100;
        sumSolved += attempts ? Math.round((solved / attempts) * 100) : 100;

        var udl = cleanTrailUdl(s.trailUdl || s.trailMeta, s.udl || s.udlPrefs) || {};
        udlLabels.forEach(function (pair) {
          if (udl[pair[0]]) udlCounts[pair[1]] = (udlCounts[pair[1]] || 0) + 1;
        });
      });

      var meanIndep = Math.round(sumIndep / valid.length);
      var meanSolved = Math.round(sumSolved / valid.length);

      var skillGroups = buildStoryTrailSkillGroups(valid);
      var tierMap = { foundations: null, practice: null, stretch: null };
      if (skillGroups && Array.isArray(skillGroups.groups)) {
        skillGroups.groups.forEach(function (g) {
          if (g && tierMap[g.id] !== undefined) tierMap[g.id] = g;
        });
      }
      var tierRows = [
        ['Foundations Reteach', tierMap.foundations],
        ['Strategy Practice', tierMap.practice],
        ['Stretch Transfer', tierMap.stretch],
      ].map(function (pair) {
        var g = pair[1];
        var cnt = g ? g.learnerCount : 0;
        var avgStr = g ? (g.avgIndependentPct + '% avg independent') : '0 learners';
        return '<div class="tier-box"><strong>' + escStHtml(pair[0]) + '</strong><span class="tier-num">' + cnt + (cnt === 1 ? ' learner' : ' learners') + '</span><span class="tier-sub">' + escStHtml(avgStr) + '</span></div>';
      }).join('');

      var growth = buildSkillGrowthComparison(valid);
      var growthHtml = growth && growth.multiSessionLearners > 0
        ? ('<p><strong>' + growth.multiSessionLearners + (growth.multiSessionLearners === 1 ? ' multi-session learner' : ' multi-session learners') + ':</strong> '
          + 'Mean independent ' + growth.avgFirstPct + '% &rarr; ' + growth.avgLatestPct + '% (' + (growth.avgDeltaPct > 0 ? '+' : '') + growth.avgDeltaPct + ' pts) &middot; '
          + growth.improvedCount + ' improved &middot; ' + growth.steadyCount + ' steady &middot; ' + growth.needsCheckCount + ' check-in.</p>')
        : '<p class="muted">Single-session snapshot loaded. Add 2+ chronological sessions per learner to compute longitudinal first-vs-latest growth delta.</p>';

      var reteach = buildStoryTrailReteachDraft(valid, { maxItems: 5 });
      var reteachItems = reteach && Array.isArray(reteach.words)
        ? reteach.words.slice(0, 5)
        : (reteach && Array.isArray(reteach.items) ? reteach.items.slice(0, 5) : []);
      var reteachHtml = reteachItems.length
        ? '<div class="chips">' + reteachItems.map(function (it) { return '<span class="chip">' + escStHtml(it) + '</span>'; }).join(' ') + '</div>'
        : '<p class="muted">No priority reteach misses flagged in loaded sessions.</p>';

      var udlRanked = Object.keys(udlCounts)
        .map(function (lbl) { return { label: lbl, count: udlCounts[lbl] }; })
        .sort(function (a, b) { return b.count - a.count || a.label.localeCompare(b.label); })
        .slice(0, 6);
      var udlHtml = udlRanked.length
        ? '<div class="chips">' + udlRanked.map(function (u) {
          return '<span class="chip chip-soft">' + escStHtml(u.label) + ' (' + u.count + ')</span>';
        }).join(' ') + '</div>'
        : '<p class="muted">Standard audio &amp; visual settings across loaded sessions.</p>';

      bodyHtml = '<section class="kpis" data-st-exec-kpis="1">'
        + '<div class="kpi"><span class="kpi-val">' + learnerCount + '</span><span class="kpi-lbl">Anonymous Learners</span></div>'
        + '<div class="kpi"><span class="kpi-val">' + valid.length + '</span><span class="kpi-lbl">Sessions Analyzed</span></div>'
        + '<div class="kpi"><span class="kpi-val">' + meanIndep + '%</span><span class="kpi-lbl">Mean Independent</span></div>'
        + '<div class="kpi"><span class="kpi-val">' + meanSolved + '%</span><span class="kpi-lbl">Mean Solved</span></div>'
        + '</section>'
        + '<section class="card" data-st-exec-tiers="1"><h2>MTSS / RTI Tier Distribution</h2><div class="tiers">' + tierRows + '</div></section>'
        + '<section class="card" data-st-exec-growth="1"><h2>First-vs-Latest Growth Delta</h2>' + growthHtml + '</section>'
        + '<div class="two-col">'
        + '<section class="card" data-st-exec-reteach="1"><h2>Top 5 Reteach Targets</h2>' + reteachHtml + '</section>'
        + '<section class="card" data-st-exec-udl="1"><h2>Top Utilized UDL Supports</h2>' + udlHtml + '</section>'
        + '</div>';
    }

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escStHtml(titleBase) + ' — MTSS / RTI Executive Data Brief</title>\n'
      + '<style>'
      + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.4;}'
      + '.sheet{max-width:820px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:12px;padding:16px 20px;}'
      + '.kicker{margin:0;font-size:.74rem;text-transform:uppercase;letter-spacing:.07em;color:#1f5c43;font-weight:700;}'
      + 'h1{margin:4px 0 4px;font-size:1.28rem;color:#164533;}'
      + '.meta{margin:0 0 12px;font-size:.84rem;color:#4f5c52;}'
      + '.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;}'
      + '.kpi{background:#f2f7f4;border:1px solid #c3d9ce;border-radius:8px;padding:8px 10px;text-align:center;}'
      + '.kpi-val{display:block;font-size:1.35rem;font-weight:700;color:#164533;}'
      + '.kpi-lbl{display:block;font-size:.74rem;color:#4f5c52;}'
      + '.card{background:#fff;border:1px solid #cfc6b4;border-radius:10px;padding:10px 14px;margin-bottom:10px;break-inside:avoid;page-break-inside:avoid;}'
      + '.card h2{margin:0 0 6px;font-size:.96rem;color:#164533;}'
      + '.card p{margin:3px 0;font-size:.88rem;}'
      + '.muted{color:#4f5c52;}'
      + '.tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}'
      + '.tier-box{background:#f7f4ec;border:1px solid #d5ccb9;border-radius:8px;padding:8px 10px;}'
      + '.tier-box strong{display:block;font-size:.84rem;color:#164533;}'
      + '.tier-num{display:block;font-size:1.05rem;font-weight:700;margin:2px 0;color:#1f5c43;}'
      + '.tier-sub{display:block;font-size:.76rem;color:#4f5c52;}'
      + '.two-col{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;}'
      + '.chips{display:flex;flex-wrap:wrap;gap:6px;}'
      + '.chip{display:inline-block;padding:3px 9px;border-radius:999px;background:#eef6f1;border:1px solid #1f5c43;font-weight:700;font-size:.84rem;color:#164533;}'
      + '.chip-soft{background:#f7f4ec;border-color:#9aa89f;font-weight:600;}'
      + '.foot{margin:8px 0 0;font-size:.76rem;color:#4f5c52;}'
      + '@media print{body{background:#fff;padding:0;}.sheet{border-color:#164533;padding:10px 14px;}.card{border-color:#777;}}'
      + '</style>\n</head>\n<body>\n<main class="sheet" data-st-exec-brief="1">\n'
      + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; Administrator &amp; PLC Summary</p>\n'
      + '<h1>MTSS / RTI Executive Data Brief: ' + escStHtml(titleBase) + '</h1>\n'
      + '<p class="meta">1-page offline classroom summary &middot; Informal practice data only &middot; Zero student names.</p>\n'
      + bodyHtml + '\n'
      + '<p class="foot">Offline 1-page MTSS / RTI Executive Data Brief &middot; Zero student PII.</p>\n'
      + '</main>\n</body>\n</html>';
  }
  function buildPrintableProgressTrackerHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var valid = list.filter(function (s) {
      return s && typeof s === 'object' && !!storySubject(s) && Array.isArray(s.items);
    });
    var titleBase = o.title ? text(o.title, 72) : (valid[0] && text(valid[0].title, 72)) || 'Story Trail Group';
    var maxSkills = Math.max(1, Math.min(6, Math.floor(Number(o.maxSkills) || 5)));

    var bodyHtml = '';
    if (!valid.length) {
      bodyHtml = '<section class="card empty" data-st-tracker-empty="1">'
        + '<h2>No Story Trail Sessions Loaded</h2>'
        + '<p>Load student Story Trail result files in Results Reader to print a 1-page zero-PII 4-Week Skill Mastery Checkoff Tracker.</p>'
        + '</section>';
    } else {
      var learnerOrder = [];
      var learnerMap = Object.create(null);
      var skillOrder = [];
      var skillMap = Object.create(null);

      valid.forEach(function (s, idx) {
        var rawL = text(s.learner, 60);
        var lKey = rawL ? labelKey(rawL) : ('anon:' + idx);
        if (!learnerMap[lKey]) {
          learnerOrder.push(lKey);
          learnerMap[lKey] = {
            seatLabel: 'Learner ' + learnerOrder.length,
            bySkill: Object.create(null),
          };
        }
        var lRec = learnerMap[lKey];
        (s.items || []).forEach(function (it) {
          if (!it || it.attempted === false || it.done === false) return;
          var sup = parseSecSupports(it.supports);
          if (it.practice || it.scored === false || sup.firmup) return;
          var rawW = text(it.word, 40);
          if (!rawW) return;
          var sKey = rawW.toLowerCase();
          if (!skillMap[sKey]) {
            skillMap[sKey] = { key: sKey, label: rawW, attempts: 0, misses: 0 };
            skillOrder.push(skillMap[sKey]);
          }
          var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
          var helped = !!(sup.hint || sup.model || sup.buildsupport);
          var indep = first && !helped;
          skillMap[sKey].attempts += 1;
          if (!indep) skillMap[sKey].misses += 1;

          var cell = lRec.bySkill[sKey];
          if (!cell) cell = lRec.bySkill[sKey] = { attempts: 0, indep: 0, solved: 0 };
          cell.attempts += 1;
          if (indep) cell.indep += 1;
          if (it.correct) cell.solved += 1;
        });
      });

      var topSkills = skillOrder.slice().sort(function (a, b) {
        return (b.misses - a.misses) || (b.attempts - a.attempts) || a.label.localeCompare(b.label);
      }).slice(0, maxSkills);

      var skillHeaders = topSkills.map(function (sk) {
        return '<th>' + escStHtml(sk.label) + '</th>';
      }).join('');

      var rowsHtml = learnerOrder.map(function (lKey, rIdx) {
        var lRec = learnerMap[lKey];
        var skillCells = topSkills.map(function (sk) {
          var c = lRec.bySkill[sk.key];
          if (!c || !c.attempts) {
            return '<td class="st-cell st-none" data-st-status="none">&mdash;</td>';
          }
          var pct = Math.round((c.indep / c.attempts) * 100);
          if (pct >= 80) {
            return '<td class="st-cell st-m" data-st-status="mastered">&#9733; Mastered</td>';
          }
          if (pct >= 50 || (c.solved > 0 && pct >= 34)) {
            return '<td class="st-cell st-p" data-st-status="practicing">&#9680; Practicing</td>';
          }
          return '<td class="st-cell st-r" data-st-status="reteach">&#9675; Reteach</td>';
        }).join('');
        var wkCells = [1, 2, 3, 4].map(function (w) {
          return '<td class="wk-cell" data-st-tracker-wk="' + w + '"><span class="chk-box" aria-hidden="true"></span></td>';
        }).join('');
        return '<tr data-st-tracker-row="' + (rIdx + 1) + '"><th scope="row">' + escStHtml(lRec.seatLabel) + '</th>' + skillCells + wkCells + '</tr>';
      }).join('\n');

      bodyHtml = '<p class="legend"><strong>Status Key:</strong> &#9733; Mastered (&ge;80% indep.) &middot; &#9680; Practicing (50&ndash;79% or with hints) &middot; &#9675; Reteach (&lt;50% indep.) &middot; Check Wk 1&ndash;Wk 4 boxes during clipboard monitoring.</p>\n'
        + '<table class="grid" data-st-tracker-grid="1">\n'
        + '<thead><tr><th>Learner Seat</th>' + skillHeaders + '<th>Wk 1</th><th>Wk 2</th><th>Wk 3</th><th>Wk 4</th></tr></thead>\n'
        + '<tbody>\n' + rowsHtml + '\n</tbody>\n</table>';
    }

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escStHtml(titleBase) + ' — 4-Week Skill Mastery Checkoff Tracker</title>\n'
      + '<style>'
      + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
      + '.sheet{max-width:860px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:12px;padding:16px 20px;}'
      + '.kicker{margin:0;font-size:.74rem;text-transform:uppercase;letter-spacing:.07em;color:#1f5c43;font-weight:700;}'
      + 'h1{margin:4px 0 4px;font-size:1.25rem;color:#164533;}'
      + '.meta{margin:0 0 10px;font-size:.84rem;color:#4f5c52;}'
      + '.legend{margin:0 0 10px;padding:8px 10px;background:#f2f7f4;border:1px solid #c3d9ce;border-radius:8px;font-size:.82rem;color:#23352c;}'
      + '.grid{width:100%;border-collapse:collapse;font-size:.84rem;background:#fff;}'
      + '.grid th,.grid td{border:1px solid #9aa89f;padding:7px 6px;text-align:center;}'
      + '.grid thead th{background:#eef6f1;color:#164533;font-weight:700;}'
      + '.grid tbody th{text-align:left;background:#faf8f2;color:#164533;white-space:nowrap;}'
      + '.st-m{background:#e8f5ee;color:#164533;font-weight:700;}'
      + '.st-p{background:#fef7e6;color:#7a4e08;font-weight:600;}'
      + '.st-r{background:#fdeee9;color:#8c2d19;font-weight:700;}'
      + '.st-none{color:#6c7b72;}'
      + '.chk-box{display:inline-block;width:16px;height:16px;border:2px solid #4f5c52;border-radius:3px;background:#fff;}'
      + '.card.empty{background:#fff;border:1px solid #cfc6b4;border-radius:10px;padding:12px 14px;}'
      + '.foot{margin:10px 0 0;font-size:.76rem;color:#4f5c52;}'
      + '@media print{body{background:#fff;padding:0;}.sheet{border-color:#164533;padding:10px 14px;}.grid th,.grid td{border-color:#444;}}'
      + '</style>\n</head>\n<body>\n<main class="sheet" data-st-progress-tracker="1">\n'
      + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; Clipboard Progress Monitoring</p>\n'
      + '<h1>Small-Group Skill Mastery &amp; 4-Week Checkoff Grid: ' + escStHtml(titleBase) + '</h1>\n'
      + '<p class="meta">1-page offline teacher clipboard tracker &middot; Zero student names.</p>\n'
      + bodyHtml + '\n'
      + '<p class="foot">Offline 4-week skill mastery checkoff tracker &middot; Zero student PII.</p>\n'
      + '</main>\n</body>\n</html>';
  }
  function buildCohortTrendSheetHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var valid = list.filter(function (s) {
      return s && typeof s === 'object' && !!storySubject(s) && Array.isArray(s.items);
    });
    var titleBase = o.title ? text(o.title, 72) : (valid[0] && text(valid[0].title, 72)) || 'Story Trail Cohort';

    var bodyHtml = '';
    if (!valid.length) {
      bodyHtml = '<section class="card empty" data-st-trend-empty="1">'
        + '<h2>No Story Trail Sessions Loaded</h2>'
        + '<p>Load student Story Trail result files in Results Reader to print a 1-page zero-PII Cohort RTI Sparkline Trend Wall.</p>'
        + '</section>';
    } else {
      var byLearner = Object.create(null);
      var learnerOrder = [];
      valid.forEach(function (s, idx) {
        var rawL = text(s.learner, 60);
        var lKey = rawL ? labelKey(rawL) : ('anon:' + idx);
        if (!byLearner[lKey]) {
          learnerOrder.push(lKey);
          byLearner[lKey] = {
            seatLabel: 'Learner ' + learnerOrder.length,
            entries: [],
          };
        }
        var ts = storySessionTimestamp(s, idx);
        var attempts = 0, indep = 0;
        (s.items || []).forEach(function (it) {
          if (!it || it.attempted === false || it.done === false) return;
          var sup = parseSecSupports(it.supports);
          if (it.practice || it.scored === false || sup.firmup) return;
          var first = it.correct && it.firstTry && !(Number(it.tries || it.attempts) > 1);
          var helped = !!(sup.hint || sup.model || sup.buildsupport);
          attempts += 1;
          if (first && !helped) indep += 1;
        });
        var pct = attempts ? Math.round((indep / attempts) * 100) : 100;
        byLearner[lKey].entries.push({
          ms: ts.ms != null ? ts.ms : null,
          dateLabel: ts.label || '',
          idx: idx,
          pct: pct,
        });
      });

      function sparklineSvg(entries, seatLabel) {
        var coords = [];
        var n = entries.length;
        for (var i = 0; i < n; i++) {
          var x = n === 1 ? 90 : Math.round(14 + (i / (n - 1)) * 152);
          var clamped = Math.max(0, Math.min(100, entries[i].pct));
          var y = Math.round(46 - (clamped / 100) * 38);
          coords.push({ x: x, y: y, pct: clamped });
        }
        var polyPts = n === 1
          ? ('44,' + coords[0].y + ' 136,' + coords[0].y)
          : coords.map(function (c) { return c.x + ',' + c.y; }).join(' ');
        var dotsHtml = coords.map(function (c) {
          return '<circle class="spark-dot" cx="' + c.x + '" cy="' + c.y + '" r="3.5" />';
        }).join('');
        var aria = seatLabel + ' independent accuracy trend: ' + coords.map(function (c) { return c.pct + '%'; }).join(' to ');
        return '<svg class="spark-svg" viewBox="0 0 180 54" width="180" height="54" role="img" focusable="false" aria-label="' + escStHtml(aria) + '">'
          + '<line class="spark-goal" x1="8" y1="16" x2="172" y2="16" />'
          + '<line class="spark-axis" x1="8" y1="46" x2="172" y2="46" />'
          + '<polyline class="spark-line" fill="none" points="' + polyPts + '" />'
          + dotsHtml
          + '</svg>';
      }

      var cardsHtml = learnerOrder.map(function (lKey, cIdx) {
        var rec = byLearner[lKey];
        rec.entries.sort(function (a, b) {
          var am = a.ms != null ? a.ms : Number.MAX_SAFE_INTEGER;
          var bm = b.ms != null ? b.ms : Number.MAX_SAFE_INTEGER;
          return am - bm || a.idx - b.idx;
        });
        var first = rec.entries[0];
        var latest = rec.entries[rec.entries.length - 1];
        var delta = latest.pct - first.pct;
        var deltaStr = rec.entries.length >= 2
          ? (first.pct + '% → ' + latest.pct + '% (' + (delta > 0 ? '+' : '') + delta + ' pts)')
          : ('Latest ' + latest.pct + '% (1 session)');
        var tierCls = latest.pct >= 85 ? 'tier-s' : (latest.pct >= 65 ? 'tier-p' : 'tier-f');
        var tierLbl = latest.pct >= 85 ? 'Stretch Transfer' : (latest.pct >= 65 ? 'Strategy Practice' : 'Foundations Reteach');
        return '<article class="trend-card" data-st-trend-card="' + (cIdx + 1) + '">'
          + '<div class="tc-head"><strong>' + escStHtml(rec.seatLabel) + '</strong><span class="tier-pill ' + tierCls + '">' + escStHtml(tierLbl) + '</span></div>'
          + '<div class="tc-spark">' + sparklineSvg(rec.entries, rec.seatLabel) + '</div>'
          + '<p class="tc-meta">' + rec.entries.length + (rec.entries.length === 1 ? ' session' : ' sessions') + ' &middot; ' + escStHtml(deltaStr) + '</p>'
          + '</article>';
      }).join('\n');

      bodyHtml = '<p class="legend">Dashed line = 80% independent mastery target &middot; Each card shows chronological independent accuracy across loaded sessions.</p>\n'
        + '<div class="trend-grid" data-st-trend-grid="1">\n' + cardsHtml + '\n</div>';
    }

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escStHtml(titleBase) + ' — Cohort RTI Sparkline Trend Wall</title>\n'
      + '<style>'
      + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
      + '.sheet{max-width:860px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:12px;padding:16px 20px;}'
      + '.kicker{margin:0;font-size:.74rem;text-transform:uppercase;letter-spacing:.07em;color:#1f5c43;font-weight:700;}'
      + 'h1{margin:4px 0 4px;font-size:1.25rem;color:#164533;}'
      + '.meta{margin:0 0 10px;font-size:.84rem;color:#4f5c52;}'
      + '.legend{margin:0 0 10px;padding:7px 10px;background:#f2f7f4;border:1px solid #c3d9ce;border-radius:8px;font-size:.82rem;color:#23352c;}'
      + '.trend-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;}'
      + '.trend-card{background:#fff;border:1px solid #cfc6b4;border-radius:10px;padding:10px 12px;break-inside:avoid;page-break-inside:avoid;}'
      + '.tc-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;}'
      + '.tc-head strong{font-size:.94rem;color:#164533;}'
      + '.tier-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.72rem;font-weight:700;border:1px solid #9aa89f;}'
      + '.tier-s{background:#e8f5ee;color:#164533;border-color:#1f5c43;}'
      + '.tier-p{background:#fef7e6;color:#7a4e08;border-color:#c99738;}'
      + '.tier-f{background:#fdeee9;color:#8c2d19;border-color:#c46a4e;}'
      + '.tc-spark{background:#faf8f2;border:1px solid #e2dac9;border-radius:8px;padding:4px 6px;display:flex;justify-content:center;}'
      + '.spark-svg{display:block;width:100%;max-width:220px;height:54px;}'
      + '.spark-goal{stroke:#7aa18e;stroke-width:1.2;stroke-dasharray:4 3;}'
      + '.spark-axis{stroke:#b8b09e;stroke-width:1.2;}'
      + '.spark-line{stroke:#1f5c43;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;}'
      + '.spark-dot{fill:#164533;stroke:#fff;stroke-width:1.2;}'
      + '.tc-meta{margin:6px 0 0;font-size:.8rem;color:#4f5c52;}'
      + '.card.empty{background:#fff;border:1px solid #cfc6b4;border-radius:10px;padding:12px 14px;}'
      + '.foot{margin:10px 0 0;font-size:.76rem;color:#4f5c52;}'
      + '@media print{body{background:#fff;padding:0;}.sheet{border-color:#164533;padding:10px 14px;}.trend-card{border-color:#555;}}'
      + '</style>\n</head>\n<body>\n<main class="sheet" data-st-trend-wall="1">\n'
      + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; RTI / MTSS Progress Wall</p>\n'
      + '<h1>Cohort RTI Sparkline Trend Wall: ' + escStHtml(titleBase) + '</h1>\n'
      + '<p class="meta">1-page offline visual progress wall &middot; Zero student names.</p>\n'
      + bodyHtml + '\n'
      + '<p class="foot">Offline cohort RTI sparkline trend wall &middot; Zero student PII.</p>\n'
      + '</main>\n</body>\n</html>';
  }
  function buildHomePracticeMenuHtml(sessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
    var valid = list.filter(function (s) {
      return s && typeof s === 'object' && !!storySubject(s) && Array.isArray(s.items);
    });
    var subjCounts = { phonics: 0, vocab: 0, math: 0 };
    valid.forEach(function (s) {
      var sj = storySubject(s);
      if (sj && subjCounts[sj] != null) subjCounts[sj] += 1;
    });
    var dominantSubj = (o.subject === 'phonics' || o.subject === 'vocab' || o.subject === 'math')
      ? o.subject
      : (['phonics', 'vocab', 'math'].sort(function (a, b) { return subjCounts[b] - subjCounts[a]; })[0] || 'phonics');
    var titleBase = o.title ? text(o.title, 72) : (valid[0] && text(valid[0].title, 72)) || 'Story Trail Home Practice';

    var bodyHtml = '';
    if (!valid.length) {
      bodyHtml = '<section class="card empty" data-st-home-menu-empty="1">'
        + '<h2>No Story Trail Sessions Loaded</h2>'
        + '<p>Load student Story Trail result files in Results Reader to print a zero-PII 3&times;3 Family Home-Practice Choice Board tailored to this week&rsquo;s focus items.</p>'
        + '</section>';
    } else {
      var draft = buildStoryTrailReteachDraft(valid, { maxItems: 6, subject: dominantSubj });
      var focusWords = draft && Array.isArray(draft.words) ? draft.words.slice(0, 6) : [];
      if (!focusWords.length) {
        var seen = Object.create(null);
        valid.forEach(function (s) {
          if (storySubject(s) !== dominantSubj) return;
          (s.items || []).forEach(function (it) {
            var w = it && text(it.word, 40);
            if (!w || seen[w.toLowerCase()] || focusWords.length >= 6) return;
            seen[w.toLowerCase()] = true;
            focusWords.push(w);
          });
        });
      }
      var w1 = focusWords[0] || (dominantSubj === 'math' ? 'a focus fact' : 'a focus word');
      var w2 = focusWords[1] || w1;
      var activities = dominantSubj === 'math'
        ? [
          ['1. Snack Ten-Frame', 'Use 10 crackers, coins, or buttons to build ' + w1 + ' and explain your thinking.'],
          ['2. Number-Line Hop', 'Draw a quick line on scrap paper and hop to solve ' + w2 + ' in 2 easy jumps.'],
          ['3. Fact-Family Flip', 'Pick 2 focus facts and say all the related addition/subtraction or multiply/divide facts aloud.'],
          ['4. Kitchen Story', 'Make up a cozy 1-sentence story problem for ' + w1 + ' while setting the table.'],
          ['5. Free Choice ★', 'Teach a family member your favorite math strategy from this week!'],
          ['6. Draw an Array', 'Sketch dots in equal rows or groups to prove the answer to a focus fact.'],
          ['7. Missing Number', 'Cover one number in a fact and ask a helper to guess the hidden part.'],
          ['8. Calm Beat-the-Beat', 'Read 4 focus facts aloud at a calm, steady pace — zero rush!'],
          ['9. Real-Life Math', 'Spot numbers on a clock, recipe, or sign and talk about how they add up.'],
        ]
        : dominantSubj === 'vocab'
          ? [
            ['1. Act It Out', 'Play 2-minute charades for "' + w1 + '" while a family member guesses the word.'],
            ['2. Quick Sketch', 'Draw a 1-minute doodle showing what "' + w2 + '" means and label your picture.'],
            ['3. Word Detective', 'Listen for any of this week’s focus words during a book, show, or walk.'],
            ['4. Synonym Toss', 'Toss a soft ball back and forth naming a word that means almost the same thing.'],
            ['5. Free Choice ★', 'Teach a family member the meaning of your favorite focus word!'],
            ['6. Word-Part Snap', 'Look for a prefix, root, or ending inside a focus word and explain how it helps.'],
            ['7. Dinner Sentence', 'Use "' + w1 + '" in a silly or true sentence at snack or dinner time.'],
            ['8. Opposite Match', 'Pick 2 focus words and think of an example AND a non-example for each.'],
            ['9. Mini Story', 'Tell a 3-sentence bedtime story using at least 2 words from the box above.'],
          ]
          : [
            ['1. Tap & Slide', 'Tap one finger for each sound in "' + w1 + '", then slide your finger to blend it.'],
            ['2. Rainbow Write', 'Write 3 focus words in 2 different colors, underlining the tricky spelling pattern.'],
            ['3. Clap the Beats', 'Clap and count the syllables in "' + w2 + '" and 3 more focus words.'],
            ['4. Rhyme Relay', 'Take turns naming 3 rhyming words (real or silly!) for a focus word.'],
            ['5. Free Choice ★', 'Teach a family member how to sound out your favorite word this week!'],
            ['6. Kitchen Word Hunt', 'Find 2 objects around home that start or end with the same sound as "' + w1 + '".'],
            ['7. Paper-Tile Build', 'Write letters on scrap squares and scramble/rebuild 3 focus words.'],
            ['8. Flashlight Read', 'Read the focus word bank aloud in a cozy spot with a lamp or flashlight.'],
            ['9. Story Sentence', 'Pick 2 focus words and say one fun sentence out loud together.'],
          ];

      var focusHtml = focusWords.length
        ? focusWords.map(function (w) { return '<span class="chip">' + escStHtml(w) + '</span>'; }).join(' ')
        : '<span class="chip">Review this week&rsquo;s trail list</span>';
      var cellsHtml = activities.map(function (act, idx) {
        return '<article class="choice-cell" data-st-choice-cell="' + (idx + 1) + '">'
          + '<div class="cc-top"><strong>' + escStHtml(act[0]) + '</strong><span class="chk-circle" aria-hidden="true"></span></div>'
          + '<p>' + escStHtml(act[1]) + '</p>'
          + '</article>';
      }).join('\n');

      bodyHtml = '<p class="explorer-line">Explorer: ____________________________________ &nbsp;&nbsp; Week of: ______________________</p>\n'
        + '<section class="focus-bar"><span class="focus-lbl">This Week&rsquo;s Focus Items:</span> <div class="chips">' + focusHtml + '</div></section>\n'
        + '<section class="choice-grid" data-st-choice-grid="1">\n' + cellsHtml + '\n</section>';
    }

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escStHtml(titleBase) + ' — Pick Any 3 Family Choice Board</title>\n'
      + '<style>'
      + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
      + '.sheet{max-width:860px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:12px;padding:16px 20px;}'
      + '.kicker{margin:0;font-size:.74rem;text-transform:uppercase;letter-spacing:.07em;color:#1f5c43;font-weight:700;}'
      + 'h1{margin:4px 0 4px;font-size:1.28rem;color:#164533;}'
      + '.meta{margin:0 0 10px;font-size:.84rem;color:#4f5c52;}'
      + '.explorer-line{margin:0 0 10px;font-size:.88rem;font-weight:600;color:#164533;}'
      + '.focus-bar{background:#f2f7f4;border:1px solid #c3d9ce;border-radius:8px;padding:8px 12px;margin-bottom:12px;}'
      + '.focus-lbl{display:block;font-size:.76rem;text-transform:uppercase;letter-spacing:.05em;font-weight:700;color:#1f5c43;margin-bottom:5px;}'
      + '.chips{display:flex;flex-wrap:wrap;gap:6px;}'
      + '.chip{display:inline-block;padding:2px 9px;border-radius:999px;background:#fff;border:1px solid #1f5c43;font-weight:700;font-size:.86rem;color:#164533;}'
      + '.choice-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;}'
      + '.choice-cell{background:#fff;border:2px solid #8ea096;border-radius:10px;padding:10px 11px;min-height:112px;break-inside:avoid;page-break-inside:avoid;}'
      + '.cc-top{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;}'
      + '.cc-top strong{font-size:.88rem;color:#164533;}'
      + '.chk-circle{display:inline-block;width:16px;height:16px;border-radius:50%;border:2px solid #1f5c43;flex:none;}'
      + '.choice-cell p{margin:0;font-size:.82rem;color:#27382f;}'
      + '.card.empty{background:#fff;border:1px solid #cfc6b4;border-radius:10px;padding:12px 14px;}'
      + '.foot{margin:10px 0 0;font-size:.76rem;color:#4f5c52;}'
      + '@media print{body{background:#fff;padding:0;}.sheet{border-color:#164533;padding:10px 14px;}.choice-cell{border-color:#444;}}'
      + '</style>\n</head>\n<body>\n<main class="sheet" data-st-home-menu="1" data-st-home-subject="' + escStHtml(dominantSubj) + '">\n'
      + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; Screen-Free Family Practice</p>\n'
      + '<h1>Pick Any 3 This Week! &mdash; ' + escStHtml(titleBase) + '</h1>\n'
      + '<p class="meta">9 gentle 5-minute activities &middot; Check the circle as you complete any 3 squares &middot; Zero student names pre-filled.</p>\n'
      + bodyHtml + '\n'
      + '<p class="foot">Offline 1-page family home-practice choice board &middot; Zero student PII.</p>\n'
      + '</main>\n</body>\n</html>';
  }
  function buildRecommendedNextSteps(sessions) {
    var list = Array.isArray(sessions) ? sessions : (sessions ? [sessions] : []);
    var valid = list.filter(function (s) {
      return s && typeof s === 'object' && !!storySubject(s) && Array.isArray(s.items);
    });
    if (!valid.length) return [];

    var draft = buildStoryTrailReteachDraft(valid, { maxItems: 4 });
    var topWords = draft && Array.isArray(draft.words) ? draft.words.slice(0, 3) : [];
    var groups = buildStoryTrailSkillGroups(valid);
    var foundGroup = groups && Array.isArray(groups.groups)
      ? groups.groups.find(function (g) { return g && g.id === 'foundations'; })
      : null;

    var steps = [];
    if (topWords.length) {
      var grpNote = foundGroup
        ? (' with Foundations group (' + foundGroup.learnerCount + (foundGroup.learnerCount === 1 ? ' learner' : ' learners') + ')')
        : '';
      steps.push({
        id: 'reteach',
        title: '1. Reteach top focus items (' + topWords.join(', ') + ')' + grpNote,
        detail: 'Print a 10-minute I Do → We Do → You Do explicit mini-lesson tailored to missed items.',
        actionLabel: 'Print Reteach Mini-Lesson',
        targetSelector: '[data-st-print-reteach-lesson="1"]',
      });
    } else {
      steps.push({
        id: 'rotation',
        title: '1. Run a quick small-group fluency rotation',
        detail: 'All loaded items were solved independently — print a 1-page small-group rotation sheet.',
        actionLabel: 'Print Group Rotation Sheet',
        targetSelector: '[data-st-print-rotation="1"]',
      });
    }

    steps.push({
      id: 'caregiver',
      title: '2. Share Caregiver Home-Link Notes',
      detail: 'Send home a 1-page zero-PII family update with 5-minute screen-free practice ideas.',
      actionLabel: 'Print Caregiver Note',
      targetSelector: '[data-st-print-caregiver="1"]',
    });

    steps.push({
      id: 'exec_brief',
      title: '3. Download 1-Page MTSS Executive Brief',
      detail: 'Capture cohort KPIs, tier distribution, growth delta, and UDL supports for your PLC binder.',
      actionLabel: 'Print Executive Brief',
      targetSelector: '[data-st-print-exec-brief="1"]',
    });

    return steps;
  }
  // Preserve prior responses, but keep known legacy scoring problems out
  // of automatic next steps. Sessions and saved teacher bundles use this path.
  function readingReview(s) {
    var version = text(s.packetVersion, 40);
    var corrected = /^(?:v?[23]|r[23]-[a-z0-9]+)$/i.test(version);
    var grammarUpdated = /^(?:v?3|r3-[a-z0-9]+)$/i.test(version);
    var oldGrammar = [], oldPointers = [], oldEdits = [];
    var oldEvidence = [], oldChoices = 0, oldMeanings = 0, starter = 0, earlier = 0;
    (s.items || []).forEach(function (it) {
      var id = text(it.itemId, 80);
      if (it.activity === 'hs_placement_item') {
        starter++;
        if (!/^pl-(?:ws|gr|cp)-[1-8]-v2[ab]$/i.test(id)) earlier++;
      }
      var choice = /^(?:s\d+-)?((?:pos|cmp|sva|tns|bbs|sub|prn|com|cmb|mod|par|pv|iq|pc|ah|cf|cc|cd|pa|ac|el|rt|ch|re)_\d{1,2})$/i.exec(id);
      if (it.activity === 'gram_choice' && choice && !grammarUpdated) {
        oldGrammar.push(choice[1]);
        if (/^(?:mod_13|pv_9)$/i.test(choice[1])) oldPointers.push(choice[1]);
        it.provisional = true;
        it.practice = true;
        return;
      }
      if (!grammarUpdated && it.activity === 'gram_spot' &&
          /^(?:s\d+-)?(?:pos_4|cmp_1|cmp_2|bbs_7|sub_5|sub_7|cmb_6|cmb_7|cmb_8|cmb_9|mod_1|mod_2|mod_3|mod_4|par_3|par_4|pv_4|ah_2|cf_1|cf_2|pa_1|pa_2|ac_1|ac_2|ac_10|el_1|rt_1|rt_2|rt_10|ch_2|re_2|re_10)$/i.test(id)) {
        oldEdits.push(id);
        it.provisional = true;
        it.practice = true;
        return;
      }
      if (corrected) return;
      var match = /^(?:s\d+-)?(nb_q2|ms_q2|of_q2|e23_kite_q2)$/i.exec(id);
      if (match && it.activity === 'comp_evidence_click') {
        oldEvidence.push(match[1]);
      } else if (it.activity === 'comp_passage_item' && /^(?:s\d+-)?[a-z0-9_]+_q\d+$/i.test(id)) {
        oldChoices++;
      } else if (it.activity === 'morph_meaning' && /^(?:s\d+-)?mp-(?:mean-\d+|transfer)-.+$/i.test(id)) {
        oldMeanings++;
      } else return;
      // Leave the reported correctness, response, date, and source file intact.
      // Practice rows are available for review but cannot count toward routing.
      it.provisional = true;
      it.practice = true;
    });
    var notices = [];
    if (earlier) notices.push('Earlier reading starter. Answer positions could reveal the key. Choose a start with a teacher and use a different form.');
    else if (starter) notices.push('Provisional reading start. Confirm each strand on new work with a teacher.');
    if (oldEvidence.length) notices.push('Earlier evidence key needs review (' + oldEvidence.join(', ') + '). Check a fresh passage before assigning work.');
    if (oldChoices) notices.push('Earlier choice set. Answer length could give a clue. Check on a new text.');
    if (oldMeanings) notices.push('Earlier word meanings. Definition length could give a clue. Ask the reader to explain a new word in context.');
    if (oldPointers.length) notices.push('Earlier grammar choice or hint named a letter that could move (' + oldPointers.join(', ') + '). Review the original wording.');
    if (oldGrammar.length) notices.push('Earlier grammar revisions. Answer length could give a clue. Ask the reader to edit a new sentence.');
    if (oldEdits.length) notices.push('Earlier sentence edits. A phrase or key may be incomplete. Read the entire sentence and check a new edit.');
    if (oldEvidence.length || oldChoices || oldMeanings || oldGrammar.length || oldEdits.length) notices.push('Affected answers are kept as practice. The original responses are unchanged.');
    if (notices.length) s.readingReview = { provisional: true, oldStarter: !!earlier,
      affectedEvidence: oldEvidence, earlierChoices: oldChoices, earlierMeanings: oldMeanings, earlierGrammar: oldGrammar.length, earlierEdits: oldEdits, notices: notices };
    return s;
  }

  function pathwayEvidence(raw, version) {
    var data = raw && typeof raw === 'object' ? raw : {};
    var match = /^v2-(full|offline)-(school|practice)$/.exec(version || '');
    var route = match ? match[1] : text(data.route, 12);
    var rule = match ? (match[2] === 'school' ? 'coverage-2' : 'practice-2') : text(data.rule, 18);
    if (!/^(full|offline)$/.test(route) || !/^(coverage|practice)-2$/.test(rule)) return null;
    var coverage = [];
    if (rule === 'coverage-2' && Array.isArray(data.coverage)) {
      data.coverage.slice(0, 16).forEach(function (row) {
        if (!row || !Number.isInteger(row.step) || row.step < 1 || row.step > 16 || row.rule !== rule ||
            coverage.some(function (c) { return c.step === row.step; })) return;
        var required = row.step <= 2 ? ['phonological', 'phonics', 'fluency', 'vocabulary'] :
          [row.step < 9 ? 'phonics' : 'structural', 'fluency', 'vocabulary', 'comprehension'];
        var counts = {};
        required.forEach(function (key) { counts[key] = whole(row.counts && row.counts[key], 9999) || 0; });
        coverage.push({ step: row.step, rule: rule, counts: counts, story: row.story === true, listened: row.listened === true,
          pendingLesson: row.pendingLesson === true, complete: row.complete === true && row.story === true &&
            row.pendingLesson === false && required.every(function (key) { return counts[key] >= 2; }) });
      });
    }
    return { route: route, rule: rule, contentVersion: text(data.contentVersion, 64), coverage: coverage };
  }

  function readingNotices(sessions) {
    var out = [];
    (sessions || []).forEach(function (s) {
      if (!s) return;
      var review = s.readingReview;
      var evidence = s.pathwayEvidence;
      var notices = review && Array.isArray(review.notices) ? review.notices.slice() : [];
      if (evidence) {
        var covered = evidence.coverage.filter(function (row) { return row.complete; }).map(function (row) { return row.step; });
        notices.push((evidence.route === 'offline' ? 'Downloaded reader' : 'Full reader') + ' · ' +
          (evidence.rule === 'coverage-2' ? 'School coverage' : 'Free practice') + ' · ' + evidence.rule +
          (covered.length ? ' · Steps with four strands and a Story Check ' + covered.join(', ') :
           (evidence.rule === 'coverage-2' ? ' · No completed step documented in this return' : '')) +
          (evidence.coverage.some(function (r) { return r.listened; }) ? ' · Listening requested' : ''));
      }
      if (notices.length) out.push({ date: s.date, id: s.packetId, version: s.packetVersion, note: notices.join(' ') });
    });
    return out;
  }

  function tally(s) {
    readingReview(s);
    var pathway = pathwayEvidence(s.pathwayEvidence, s.packetVersion);
    if (pathway) s.pathwayEvidence = pathway;
    else delete s.pathwayEvidence;
    if (storySubject(s)) {
      s.items.forEach(function (it) {
        var tools = parseSecSupports(it.supports);
        if (tools.firmup) it.practice = true;
        if (it.practice || it.tries > 1) it.firstTry = false;
      });
    }
    var acts = Object.create(null), order = [];
    var wrong = Object.create(null), wrongList = [];
    var done = 0, graded = 0, firstTry = 0, correct = 0, given = 0, digits = 0, digitsPossible = 0, hasDigits = false;
    var split = null;
    // 2026-12-07: the score is counted from the packet's own questions, as the student's finish screen counts it.
    // A follow-up item added after a teaching moment (a transfer row, or a posttest row that names its kind of word)
    // is counted apart, in summary.followUp. A later word of the packet's own list stays in the score.
    var follow = null;
    var noteWrong = function (it) {
      if (!it.word) return;
      (it.correct ? it.responses.slice(0, -1) : it.responses).slice(0, 4).forEach(function (picked) {
        if (picked === it.target) return;
        var key = it.word.toLowerCase() + '\t' + picked.slice(0, 24);
        if (wrong[key]) wrong[key].times++;
        else if (wrongList.length < 24) {
          wrongList.push(wrong[key] = { word: it.word.toLowerCase(), answer: picked.slice(0, 24), times: 1 });
          // 2026-12-07: a made-up follow-up word is noted, so a table of wrong answers can say it is not a real word.
          if (it.transferType === 'made-up') wrong[key].madeUp = true;
        }
      });
    };
    s.items.forEach(function (it) {
      // Earlier fact files could mark an answer as unaided after a strategy hint.
      if (it.firstTry && (it.activity === 'math_ccc' || it.activity === 'math_rehearsal') &&
          mathFactPrompt(parseSupportsBag(it.supports))) it.firstTry = false;
      if (isAddedFollowUp(s, it)) {
        follow = follow || { items: 0, attempted: 0, correct: 0, firstTry: 0 };
        follow.items++;
        if (!it.attempted) return;
        follow.attempted++;
        if (it.correct) follow.correct++;
        if (it.firstTry) follow.firstTry++;
        noteWrong(it);
        return;
      }
      if (!it.practice) given++;
      if (it.part === 'teaching' || !it.attempted) return;
      var a = acts[it.activity];
      if (!a) {
        if (order.length >= 24) return;
        a = acts[it.activity] = { activity: it.activity, name: activityName(it.activity, it.activityTitle), strand: strandOf(it.activity), items: 0, graded: 0, correct: 0, firstTry: 0 };
        order.push(a);
      }
      a.items++;
      // A sample before a scored check is practice. A written exit ticket is real
      // work awaiting teacher review, even when none of the answers are auto-graded.
      if (!it.practice || s.mode !== 'probe' || it.activity === 'exit_ticket') done++;
      if (it.practice) return;
      a.graded++; graded++;
      if (it.correct) { a.correct++; correct++; }
      if (it.firstTry) { a.firstTry++; firstTry++; }
      // An activity has newFacts only when its items say new or known.
      var role = roleOf(it);
      if (role) {
        var nk = a.newFacts || (a.newFacts = newKnown());
        if (role === 'known') { nk.knownItems++; if (it.firstTry) nk.knownFirstTry++; }
        else { nk.items++; if (it.firstTry) nk.firstTry++; else if (it.word && nk.missed.indexOf(it.word) < 0 && nk.missed.length < MAX_MISSED) nk.missed.push(it.word); }
      }
      var agree = agreeOf(it);
      if (agree) {
        var half = (split || (split = { match: { items: 0, firstTry: 0, ms: [] }, conflict: { items: 0, firstTry: 0, ms: [] } }))[agree];
        half.items++;
        if (it.firstTry) { half.firstTry++; if (it.timeMs > 0) half.ms.push(it.timeMs); }
      }
      if (it.digitsPossible !== null) { hasDigits = true; digits += it.digitsCorrect || 0; digitsPossible += it.digitsPossible; }
      noteWrong(it);
    });
    var percent = function (part, of) { return of ? Math.round(part / of * 100) : null; };
    s.summary = { itemsInFile: s.items.length, done: done, given: given, attempted: graded, correct: correct, firstTry: firstTry,
      accuracyPct: percent(correct, given), firstTryPct: percent(firstTry, graded) };
    if (follow) s.summary.followUp = follow;
    if (storySubject(s)) s.summary.storyTrail = storyTrailReport(s);
    s.byActivity = order;
    s.byStrand = GROUPS.map(function (row) {
      var sum = { strand: row[0], name: row[1], graded: 0, correct: 0, firstTry: 0, firstTryPct: null };
      order.forEach(function (a) {
        if (a.strand !== row[0]) return;
        sum.graded += a.graded; sum.correct += a.correct; sum.firstTry += a.firstTry;
        if (a.newFacts) addNewKnown(sum.newFacts || (sum.newFacts = newKnown()), a.newFacts);
      });
      sum.firstTryPct = percent(sum.firstTry, sum.graded);
      return sum;
    }).filter(function (sum) { return sum.graded > 0; });
    // 2026-11-17: the matching and the conflicting items of the whole result (first-try count, and the typical time of
    // those right at the first try), or null.
    s.conflict = split ? { matchItems: split.match.items, matchFirstTry: split.match.firstTry, matchMedianMs: median(split.match.ms),
      conflictItems: split.conflict.items, conflictFirstTry: split.conflict.firstTry, conflictMedianMs: median(split.conflict.ms) } : null;
    // The new and known facts of the whole result, or null.
    s.newFacts = null;
    order.forEach(function (a) { if (a.newFacts) s.newFacts = addNewKnown(s.newFacts || newKnown(), a.newFacts); });
    s.wrong = wrongList;
    // 2026-11-23: the pages of a read-along (read, only played, the time, the answers to its questions), or null.
    s.readAlong = readAlongOf(s.items);
    var probe = s.mode === 'probe';
    var st = probe ? s.stated : null;
    var firstScored = s.items.filter(function (it) { return !it.practice; })[0] || s.items[0] || null;
    var activity = firstScored ? firstScored.activity : '';
    // With no score line the measure is read from the activity; a score cannot be.
    s.measure = !probe ? 'practice' : (st && st.measure) || (activity === 'math_computation' ? 'math_dcpm' : activity) || 'check';
    s.measureName = !probe ? 'Practice' : own(MEASURES, s.measure) ? MEASURES[s.measure] : own(VOCAB_MEASURES, s.measure) ? VOCAB_MEASURES[s.measure] : own(SYMBOL_MEASURES, s.measure) ? SYMBOL_MEASURES[s.measure] : own(EXTENDED_MEASURES, s.measure) ? EXTENDED_MEASURES[s.measure] : (firstScored && firstScored.activityTitle) || activityName(s.measure, '');
    s.unit = st && st.unit ? st.unit : probe && own(MEASURE_UNITS, s.measure) ? MEASURE_UNITS[s.measure] : probe && own(EXTENDED_MEASURE_UNITS, s.measure) ? EXTENDED_MEASURE_UNITS[s.measure] : '';
    s.unitName = !probe ? FIRST_TRY_UNIT : own(UNITS, s.unit) ? UNITS[s.unit] : own(EXTENDED_UNITS, s.unit) ? EXTENDED_UNITS[s.unit] : s.unit.replace(/_/g, ' ');
    // Notes, as short codes. The page says each one in plain words.
    var flags = [];
    var pushFlag = function (flag) { if (flag && flags.indexOf(flag) < 0) flags.push(flag); };
    s.score = null;
    if (probe) {
      // The score of a check. The answers are covered by the file's check value and the score
      // line is not, so the counts are made again from the answers. The time used, how the check
      // ended and the flags come from the score line. A rate follows the file's own rule
      // (checkScore in the take-home loader): digits correct over the minutes used, and no score
      // when the check was stopped early, had no time limit or was finished in under 20 seconds.
      var limit = st && st.timeLimitS > 0 ? st.timeLimitS : null;
      var elapsed = st && st.elapsedS > 0 ? st.elapsedS : 0;
      var completion = st ? st.completion : '';
      if (!completion && st && st.score !== null && own(LITERACY_CBM_MEASURES, s.measure)) completion = 'complete';
      var isPaperExaminerSummary = !!(st && Array.isArray(st.flags) && st.flags.indexOf('paper_examiner') >= 0 && s.items.length === 1 && !hasDigits);
      var paperDigits = isPaperExaminerSummary
        ? (st.digitsCorrect !== null ? st.digitsCorrect : (s.items[0] && s.items[0].digitsCorrect !== null ? s.items[0].digitsCorrect : null))
        : null;
      var score = null, noScore = '', prorated = false;
      if (!st) noScore = 'no_score_line';
      else if (completion === 'ended_early') noScore = 'stopped_early';
      else if (completion === 'time_up_away') noScore = 'time_up_away';
      else if (completion !== 'complete' && completion !== 'time') noScore = 'score_unreadable';
      else if (s.unit === 'digits_correct_per_minute') {
        var early = limit !== null && completion === 'complete' && elapsed < limit;
        if (limit === null) noScore = 'no_time_limit';
        else if (early && elapsed < 20) noScore = 'too_fast';
        else if (!(elapsed > 0)) noScore = 'score_unreadable';
        else if (isPaperExaminerSummary) {
          score = paperDigits !== null ? Math.round(paperDigits / Math.max(1 / 60, elapsed / 60)) : st.score;
          prorated = early;
        }
        else { score = Math.round(digits / Math.max(1 / 60, elapsed / 60)); prorated = early; }
      } else if (s.unit === 'items_correct') {
        if (s.measure === 'maze_correct_3m' && st.prorated && limit !== null && completion === 'complete' && elapsed < limit) {
          if (elapsed < 20) {
            noScore = 'too_fast';
          } else {
            score = Math.round(correct * (limit / elapsed));
            prorated = true;
          }
        } else if (isPaperExaminerSummary && (st.score !== null || st.itemsCorrect > 0)) {
          score = st.score !== null ? st.score : st.itemsCorrect;
        } else if (own(LITERACY_CBM_MEASURES, s.measure) && !graded && st.score !== null) {
          score = st.score;
        } else {
          score = correct;
        }
      }
      // A unit this version does not know (including wcpm, cls_per_min, lpm, seconds): the number the file states, as it states it.
      else {
        score = st.score;
        if (score === null && st.noScoreReason) noScore = st.noScoreReason;
        else if (score === null && st.flags.indexOf('too_fast') >= 0) noScore = 'too_fast';
        prorated = !!(st.prorated && score !== null);
      }
      var recounted = !!st && st.score !== null && score !== null && st.score !== score;
      s.score = { measure: s.measure, score: score, stated: st ? st.score : null, unit: s.unit,
        digitsCorrect: hasDigits ? digits : (isPaperExaminerSummary ? paperDigits : null),
        digitsPossible: hasDigits ? digitsPossible : null,
        itemsCorrect: isPaperExaminerSummary && st.itemsCorrect != null ? st.itemsCorrect : correct,
        itemsAttempted: isPaperExaminerSummary && st.itemsAttempted != null ? st.itemsAttempted : graded,
        timeLimitS: limit, elapsedS: st ? st.elapsedS : null, hiddenS: st ? st.hiddenS : 0, completion: completion, prorated: prorated,
        noScore: noScore, recounted: recounted, scoringVersion: st ? st.scoringVersion : null, formVersion: st ? st.formVersion : '', attempt: st ? st.attempt : s.attempt || 1,
        flags: st ? st.flags.slice() : [] };
      if (isPaperExaminerSummary && st && st.itemsAttempted > 0) {
        var paperAtt = Math.round(Number(st.itemsAttempted) || 0);
        var paperCor = Math.min(paperAtt, Math.max(0, Math.round(Number(st.itemsCorrect) || 0)));
        s.summary.given = paperAtt;
        s.summary.attempted = paperAtt;
        s.summary.correct = paperCor;
        s.summary.firstTry = paperCor;
        s.summary.accuracyPct = percent(paperCor, paperAtt);
        s.summary.firstTryPct = s.summary.accuracyPct;
      }
      if (st && Array.isArray(st.tools) && st.tools.length) s.score.tools = st.tools.slice();
      if (st && st.pauses) { s.score.pausedS = st.pausedS; s.score.pauses = st.pauses; }
      if (st && st.directionsHeard) s.score.directionsHeard = st.directionsHeard;
      if (st && st.estimatedTier) s.score.estimatedTier = st.estimatedTier;
      if (st && st.teachNextTier) s.score.teachNextTier = st.teachNextTier;
      if (st && st.teachNextLevel) s.score.teachNextLevel = st.teachNextLevel;
      if (st && st.theta !== undefined) s.score.theta = st.theta;
      if (st && st.se !== undefined) s.score.se = st.se;
      if (st && st.tierLow && st.tierHigh) { s.score.tierLow = st.tierLow; s.score.tierHigh = st.tierHigh; }
      if (st && st.deliveryMode) s.score.deliveryMode = st.deliveryMode;
      if (st && st.audioFailures) { s.score.audioFailures = st.audioFailures; pushFlag('cat_sound_failed'); }
      if (st && st.slowAudioUsed) { s.score.slowAudioUsed = true; pushFlag('cat_slow_audio'); }
      if (st && st.floorReached) { s.score.floorReached = true; pushFlag('cat_floor'); }
      s.score.flags.forEach(pushFlag);
      // Untimed (an accommodation): a fixed form with no time limit, said by the file or not. It is never put with
      // timed results: it has its own series (seriesKey), so its own middle and goal.
      s.untimed = !!st && (st.untimed || (own(MEASURES, s.measure) && s.form !== 'custom' && !/^math-custom-/.test(s.packetId) && limit === null));
      if (s.untimed) { s.score.untimed = true; s.score.usualTimeLimitS = st.usualTimeLimitS; pushFlag('untimed'); if (noScore === 'no_time_limit') noScore = 'untimed_no_rate'; s.score.noScore = noScore; }
      if (noScore) pushFlag(noScore);
      if (prorated) pushFlag('finished_early');
      if (recounted) pushFlag('score_differs');
      // A copy collected by QR code that left out the words of some answers (qr_left_out 2 or 3) cannot be judged fairly:
      // no note. The student's own results file, when added, replaces it and is judged in full.
      s.sameAnswer = (s.qrShort >= 2 || isPaperExaminerSummary) ? null : sameAnswerOf(s.items);
      if (s.sameAnswer) pushFlag('same_answer');
      if (s.measure === 'maze_correct_3m') {
        s.mazeCeiling = s.qrShort >= 2 ? null : mazeCeilingOf(s.items);
        if (s.mazeCeiling) pushFlag('three_consecutive_errors');
      } else {
        s.mazeCeiling = null;
      }
      if (s.measure === 'maze_correct_3m' && score !== null) {
        var mazeWrong = Math.max(0, graded - correct);
        s.mazeNet = { correct: correct, incorrect: mazeWrong, net: Math.max(0, correct - mazeWrong) };
      } else {
        s.mazeNet = null;
      }
    } else {
      s.mazeNet = null;
      s.mazeCeiling = null;
    }
    s.value = probe ? s.score.score : s.summary.firstTryPct;
    s.attempt = probe ? s.score.attempt : null;
    if (s.integrity === 'changed') pushFlag('file_changed');
    if (s.integrity === 'absent') pushFlag('no_check_value');
    if (s.integrity === 'unchecked') pushFlag('not_checked');
    if (s.qrShort) pushFlag('qr_short');
    if (s.dateFromFile) pushFlag(s.date ? 'date_from_file' : 'no_date');
    s.flags = flags;
    return s;
  }
  // A raw result to the plain object callers use: the date of record and the edit check, then the counts.
  async function finish(raw, lastModified, fileName) {
    var start = 0;
    raw.stamps.forEach(function (value) { if (!start) start = stamp(value); });
    // Dates a spreadsheet rewrote (11/16/2026 9:10), when the order of day and month is not in doubt (2026-11-13).
    if (!start) start = sheetStamp(raw.stamps, fileName, raw.durationS);
    var dateFromFile = !start;
    // No date in the results: the file's own "last changed" time stands in, and the result says so.
    if (!start) { var changed = Number(lastModified); start = changed > 0 && isFinite(changed) ? changed : 0; }
    var check = 'absent';
    if (raw.integrity && raw.integrity.value) {
      check = 'unchecked';
      var bases = raw.lines ? [raw.prefix + '\n' + raw.lines.join('\n')] : [];
      if (raw.linesAll) { var all = raw.prefix + '\n' + raw.linesAll.join('\n'); if (all !== bases[0]) bases.push(all); }
      for (var i = 0; i < bases.length; i++) {
        var got = raw.integrity.method === 'fnv1a' ? fnv1a(bases[i]) : raw.integrity.method === 'sha256' ? await sha256(bases[i]) : '';
        if (!got) { check = 'unchecked'; break; }
        check = got === raw.integrity.value ? 'ok' : 'changed';
        if (check === 'ok') break;
      }
    }
    // An older file has no session id: the same learner, start time and number of answers is taken
    // to be the same piece of work.
    var sid = raw.sid || 'old-' + fnv1a(raw.learner + '|' + raw.startedText + '|' + raw.items.length);
    // An older CSV file does not hold the title. For a teacher's own problem set, the name the file was
    // saved under starts with it.
    var title = raw.title;
    var named = /^(.+?)__/.exec(text(fileName, 120));
    if (!title && named && raw.mode === 'probe' && (raw.form === 'custom' || /^math-custom-/.test(raw.packetId))) title = text(named[1].replace(/[-_]+/g, ' '), 80);
    var sessionObj = { sessionId: sid.slice(0, 64), learner: raw.learner, packetId: raw.packetId, packetVersion: raw.packetVersion, title: title || raw.packetId,
      mode: raw.mode, form: raw.form, startedLocal: raw.startedLocal, finishedLocal: raw.finishedLocal, start: start, date: localDate(start), dateFromFile: dateFromFile,
      durationS: raw.durationS, activeS: raw.activeS === undefined ? null : raw.activeS, recall: cleanRecall(raw.recall), items: raw.items, stated: raw.score, attempt: raw.attempt, integrity: check, source: raw.source,
      qrShort: whole(raw.qrShort, 9) || 0, sourceFile: text(fileName, 120) };
    if (raw.collectedQr) sessionObj.collectedQr = true;
    if (raw.examiner) sessionObj.examiner = text(raw.examiner, 60);
    if (raw.grade) sessionObj.grade = text(raw.grade, 12);
    if (raw.administration) sessionObj.administration = idOf(raw.administration, 24);
    if (raw.skillId) sessionObj.skillId = text(raw.skillId, 64);
    if (raw.skillTitle) sessionObj.skillTitle = text(raw.skillTitle, 100);
    if (raw.matKind) sessionObj.matKind = idOf(raw.matKind, 40);
    if (raw.masteryTier) sessionObj.masteryTier = idOf(raw.masteryTier, 24);
    if (raw.studioStrand) sessionObj.studioStrand = text(raw.studioStrand, 48);
    // Present only when the result names a sound-bridge language: an older result reads exactly as before.
    if (bridgeCode(raw.soundBridge)) sessionObj.soundBridge = bridgeCode(raw.soundBridge);
    // Full Mailbox substitutes its pack ID for the original lesson ID.
    if (raw.fromStoryTrail && !storySubject(sessionObj)) {
      sessionObj.trailSubject = sessionObj.items.some(function (it) { return /^math_/.test(it.activity); }) ? 'math'
        : sessionObj.items.some(function (it) { return /^vocab_/.test(it.activity); }) ? 'vocab' : 'phonics';
    }
    if (storyStep(sessionObj, raw.trailStep)) sessionObj.trailStep = storyStep(sessionObj, raw.trailStep);
    var finTrailUdl = cleanTrailUdl(raw.trailUdl || raw.trailMeta, raw.udl || raw.udlPrefs);
    if (finTrailUdl) sessionObj.trailUdl = finTrailUdl;
    var finTrailComp = cleanTrailCompanion(raw.trailMeta, raw);
    if (finTrailComp) sessionObj.trailCompanion = finTrailComp;
    if (raw.pathwayDomain === 'math' || raw.pathwayDomain === 'reading' || raw.pathwayDomain === 'typing') sessionObj.pathwayDomain = raw.pathwayDomain;
    if (raw.domain === 'typing' || raw.domain === 'math' || raw.domain === 'reading' || raw.domain === 'stem' || raw.domain === 'mixed') sessionObj.domain = raw.domain;
    var rawMaxPwStep = (raw.pathwayDomain === 'math' || sessionObj.domain === 'math' || /math-pathway/i.test(sessionObj.packetId || '')) ? 20 : 16;
    if (whole(raw.pathwayStep, rawMaxPwStep)) sessionObj.pathwayStep = whole(raw.pathwayStep, rawMaxPwStep);
    if (raw.activity) sessionObj.activity = idOf(raw.activity, 48);
    if (raw.activeMs != null && isFinite(Number(raw.activeMs))) sessionObj.activeMs = Math.max(0, Math.round(Number(raw.activeMs)));
    if (raw.typingMetrics && typeof raw.typingMetrics === 'object') sessionObj.typingMetrics = raw.typingMetrics;
    if (raw.stemMetrics && typeof raw.stemMetrics === 'object') sessionObj.stemMetrics = raw.stemMetrics;
    if (Array.isArray(raw.needsTeacherAlerts) && raw.needsTeacherAlerts.length) {
      var finAlerts = cleanNeedsTeacherAlerts(raw.needsTeacherAlerts, whole(raw.pathwayStep, rawMaxPwStep) || 1, rawMaxPwStep === 20 ? 'math' : 'reading');
      if (finAlerts.length) sessionObj.needsTeacherAlerts = finAlerts;
    }
    if (Array.isArray(raw.teacherChecks) && raw.teacherChecks.length) {
      var finChecks = cleanTeacherChecks(raw.teacherChecks, whole(raw.pathwayStep, rawMaxPwStep) || 1, rawMaxPwStep === 20 ? 'math' : 'reading');
      if (finChecks.length) sessionObj.teacherChecks = finChecks;
    }
    if (Array.isArray(raw.oralChecks) && raw.oralChecks.length) {
      var finOral = cleanOralChecks(raw.oralChecks, whole(raw.pathwayStep, rawMaxPwStep) || 1);
      if (finOral.length) sessionObj.oralChecks = finOral;
    }
    var finLang = cleanHomeLanguage(raw.homeLanguage);
    if (finLang) sessionObj.homeLanguage = finLang;
    if (typeof raw.untimedMode === 'boolean') sessionObj.untimedMode = raw.untimedMode;
    var finGoal = cleanWeeklyGoalMin(raw.weeklyGoalMin);
    if (finGoal !== null) sessionObj.weeklyGoalMin = finGoal;
    sessionObj.pathwayEvidence = raw.pathwayEvidence;
    return tally(sessionObj);
  }
  function refuse(reason, name) {
    reason = own(REASONS, reason) ? reason : 'not_results';
    return { ok: false, name: text(name, 120) || 'file', reason: reason, why: REASONS[reason], sessions: [], bundle: null };
  }
  // One file's text to { ok: true, sessions } or { ok: true, bundle } or { ok: false, reason, why }.
  // meta: { name, lastModified }. Files are recognized by what is in them, never by name. Never throws.
  function byteLength(text) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(text).length;
    var bytes = 0;
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      if (c < 128) bytes++;
      else if (c < 2048) bytes += 2;
      else if (c >= 0xd800 && c <= 0xdbff && text.charCodeAt(i + 1) >= 0xdc00 && text.charCodeAt(i + 1) <= 0xdfff) { bytes += 4; i++; }
      else bytes += 3;
    }
    return bytes;
  }
  async function read(source, meta) {
    var name = text(meta && meta.name, 120) || 'file';
    try {
      if (typeof source !== 'string') return refuse('unreadable', name);
      if (source.length > MAX_TEACHER_BYTES) return refuse('teacher_too_big', name);
      var size = source.length > MAX_BYTES / 3 ? byteLength(source) : source.length;
      if (size > MAX_TEACHER_BYTES) return refuse('teacher_too_big', name);
      var looksMathWork = size <= MAX_MATH_WORK_BYTES && (
        source.indexOf('<template id="math-work">') >= 0
        || (source.slice(0, 80).replace(/^\s+/, '').charAt(0) === '{' && source.slice(0, 600).indexOf('"math-work/1"') >= 0)
      );
      if (source.charCodeAt(0) === 0xFEFF) source = source.slice(1);
      var head = source.slice(0, 400).replace(/^\s+/, '').charAt(0);
      if (size > MAX_BYTES && head !== '{') return refuse('too_big', name);
      if (!head) return refuse('empty', name);
      if (head === '<') {
        if (source.indexOf('id="pw-place"') >= 0 && source.indexOf('id="pw-place">null<') < 0) return refuse('pause_file', name);
        var mwStart = '<template id="math-work">', mwEnd = '</template>';
        var mwAt = source.indexOf(mwStart);
        var mwUntil = mwAt >= 0 ? source.indexOf(mwEnd, mwAt + mwStart.length) : -1;
        if (mwAt < 0 || mwUntil <= mwAt + mwStart.length || mwAt !== source.lastIndexOf(mwStart)) return refuse('web_page', name);
        source = source.slice(mwAt + mwStart.length, mwUntil);
        head = source.slice(0, 400).replace(/^\s+/, '').charAt(0);
        if (head !== '{') return refuse('web_page', name);
      }
      var got;
      if (head === '{' || head === '[') {
        var data = null;
        try {
          data = JSON.parse(source, function (k, v) {
            return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
          });
        } catch (_) { data = null; }
        if (data && typeof data === 'object' && !Array.isArray(data) && (
          data.kind === 'alloflow-reading-pause/1' || data.kind === 'alloflow-reading-pause/2' ||
          data.kind === 'alloflow-guided-pause/2' || (data.kind === 'alloflow-reading-cycle/1' && data.partial === true)
        )) {
          return refuse('pause_file', name);
        }
        if (data && typeof data === 'object' && !Array.isArray(data) && data.kind === 'packets-reading-return/2') {
          return refuse(data.state === 'partial' ? 'reading_partial' : 'reading_return', name);
        }
        if (data && typeof data === 'object' && !Array.isArray(data) && data.kind === BUNDLE_KIND) {
          var bundle = readBundle(data);
          return bundle.ok ? { ok: true, name: name, reason: '', why: '', sessions: [], bundle: bundle } : refuse(bundle.reason, name);
        }
        if (size > MAX_BYTES && !looksMathWork) return refuse('too_big', name);
        if (data && data.kind === 'alloflow-kiosk-station-bundle') {
          // A station download contains original take-home returns. Feed each
          // through the usual reader, never through the saved dashboard loader.
          if ((data.domain !== 'reading' && data.domain !== 'math') || !Array.isArray(data.sessions) || data.sessions.length > 40) {
            return refuse('not_results', name);
          }
          got = { ok: true, sessions: [] };
          for (var index = 0; index < data.sessions.length; index++) {
            var raw = data.sessions[index];
            if (!raw || raw.kind !== RESULT_KIND || (raw.domain && raw.domain !== data.domain)) return refuse('not_results', name);
            var one = readJson(raw);
            if (!one.ok) return refuse(one.reason, name);
            got.sessions.push(one.sessions[0]);
          }
        } else if (data && data.kind === 'alloflow-kiosk-station-backpacks') {
          if ((data.domain && data.domain !== 'reading' && data.domain !== 'math') || !Array.isArray(data.backpacks) || !data.backpacks.length) {
            return refuse('not_results', name);
          }
          var bpList = data.backpacks.slice(0, 60);
          var validBpCount = 0;
          got = { ok: true, sessions: [] };
          for (var bIdx = 0; bIdx < bpList.length; bIdx++) {
            var bpEntry = bpList[bIdx];
            if (!bpEntry || typeof bpEntry !== 'object' || Array.isArray(bpEntry)) continue;
            var bpKind = bpEntry.kind;
            var isKnownBpKind = bpKind === 'alloflow-reading-pathway-backpack' || bpKind === 'alloflow-pathway-backpack' || bpKind === 'alloflow-math-pathway-backpack';
            if (bpKind && !isKnownBpKind) continue;
            var bpPayload = isKnownBpKind
              ? bpEntry
              : Object.assign({ kind: data.domain === 'math' ? 'alloflow-math-pathway-backpack' : 'alloflow-reading-pathway-backpack' }, bpEntry);
            if (data.domain === 'math' && bpPayload.kind !== 'alloflow-math-pathway-backpack') continue;
            if (data.domain === 'reading' && bpPayload.kind === 'alloflow-math-pathway-backpack') continue;
            validBpCount += 1;
            var bpOne = readPathwayBackpack(bpPayload);
            if (bpOne && bpOne.ok && Array.isArray(bpOne.sessions) && bpOne.sessions.length) {
              got.sessions.push(bpOne.sessions[0]);
            }
          }
          if (!validBpCount) return refuse('not_results', name);
        } else got = readJson(data);
      } else got = readCsv(source);
      if (!got.ok) return refuse(got.reason, name);
      var sessions = [];
      for (var i = 0; i < got.sessions.length; i++) {
        var session = await finish(got.sessions[i], meta && meta.lastModified, name);
        if (session.summary.done > 0 || (session.mode === 'probe' && own(LITERACY_CBM_MEASURES, session.measure) && session.value !== null)) sessions.push(session);
      }
      if (!sessions.length) return refuse('nothing_done', name);
      return { ok: true, name: name, reason: '', why: '', sessions: sessions, bundle: null };
    } catch (_) { return refuse('unreadable', name); }
  }

  // ---------------------------------------------------------------------------
  // "Save all of this as one file": the results as read, the merges and the goals
  // ---------------------------------------------------------------------------
  function cleanSession(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
    var items = (Array.isArray(s.items) ? s.items : []).slice(0, MAX_ITEMS).map(function (it) {
      it = it && typeof it === 'object' ? it : {};
      return makeItem({ n: it.n, itemId: it.itemId, activity: it.activity, activityTitle: it.activityTitle, word: it.word, target: it.target, responses: it.responses,
        correct: it.correct === true, firstTry: it.firstTry === true, tries: it.tries, done: it.attempted === true, scored: it.practice !== true && it.scored !== false, timeMs: it.timeMs,
        supports: it.supports, flag: it.flag, digitsCorrect: it.digitsCorrect, digitsPossible: it.digitsPossible, readingRecord: it,
        helpMode: it.helpMode, helpLevel: it.helpLevel, stepsSeen: it.stepsSeen, modeledFirst: it.modeledFirst,
        soundSource: it.soundSource, phonemes: it.phonemes, phase: it.phase, questionMeta: it.questionMeta,
        part: it.part, teach: it.teach, taughtSound: it.taughtSound, pickedSound: it.pickedSound, supportsUsed: it.supportsUsed,
        transferType: it.transferType, itemsAfterTeaching: it.itemsAfterTeaching,
        rule: it.rule, timestamp: it.timestamp, newItem: it.newItem, sequence: it.sequence, reviewKey: it.reviewKey,
        prompt: it.prompt, stimulus: it.stimulus, storyForm: it.storyForm, storyPassed: it.storyPassed,
        teachKind: it.teachKind, taughtFrom: it.taughtFrom, missedSound: it.missedSound,
        recallMs: it.recallMs, skillId: it.skillId, skillTitle: it.skillTitle, matKind: it.matKind,
        matUsed: it.matUsed, partsFilled: it.partsFilled, columnDiag: it.columnDiag,
        wcpm: it.wcpm, accuracy_pct: it.accuracy_pct != null ? it.accuracy_pct : it.accuracyPct,
        self_corrections: it.self_corrections != null ? it.self_corrections : it.selfCorrections,
        untimed: it.untimed, recordedAt: it.recordedAt });
    });
    var sid = text(s.sessionId, 64);
    var probe = isCheckMode(s.mode);
    var statedObj = probe && s.stated && typeof s.stated === 'object' ? cleanScore(s.stated) : null;
    var isLitCbm = !!(probe && statedObj && own(LITERACY_CBM_MEASURES, statedObj.measure) && statedObj.score !== null);
    if (!sid || (!items.length && !isLitCbm)) return null;
    var start = number(s.start);
    var date = /^\d{4}-\d{2}-\d{2}$/.test(scalar(s.date)) ? s.date : '';
    var packetId = text(s.packetId, 80);
    var integrity = ['ok', 'changed', 'absent', 'unchecked'].indexOf(s.integrity) >= 0 ? s.integrity : 'unchecked';
    var cleanBase = { sessionId: sid, learner: text(s.learner, 60), packetId: packetId, packetVersion: text(s.packetVersion, 40), title: text(s.title, 80) || packetId,
      mode: probe ? 'probe' : 'practice', form: text(s.form, 40), startedLocal: text(s.startedLocal, 40), finishedLocal: text(s.finishedLocal, 40),
      start: date && start !== null && start > 0 ? start : 0, date: date, dateFromFile: s.dateFromFile === true || !date, durationS: whole(s.durationS, 864000), activeS: whole(s.activeS, 864000), recall: cleanRecall(s.recall),
      items: items, stated: statedObj, attempt: whole(s.attempt, 9999), integrity: integrity,
      source: s.source === 'json' ? 'json' : 'csv', qrShort: whole(s.qrShort, 9) || 0, sourceFile: text(s.sourceFile, 120) };
    if (s.collectedQr === true) cleanBase.collectedQr = true;
    if (s.examiner) cleanBase.examiner = text(s.examiner, 60);
    if (s.grade) cleanBase.grade = text(s.grade, 12);
    if (s.administration) cleanBase.administration = idOf(s.administration, 24);
    if (s.skillId) cleanBase.skillId = text(s.skillId, 64);
    if (s.skillTitle) cleanBase.skillTitle = text(s.skillTitle, 100);
    if (s.matKind) cleanBase.matKind = idOf(s.matKind, 40);
    if (s.masteryTier) cleanBase.masteryTier = idOf(s.masteryTier, 24);
    if (s.studioStrand) cleanBase.studioStrand = text(s.studioStrand, 48);
    // 2026-12-08 (round 6): the file's sound-bridge language, when the result named one (checked again on the way in).
    if (bridgeCode(s.soundBridge)) cleanBase.soundBridge = bridgeCode(s.soundBridge);
    if (s.domain === 'reading' || s.domain === 'math' || s.domain === 'mixed' || s.domain === 'typing' || s.domain === 'stem') cleanBase.domain = s.domain;
    // A saved bundle reopens through cleanSession, unlike a raw Typing return.
    // Keep validated typing metrics without accepting arbitrary properties from the bundle.
    if (items.length && items.every(function (item) { return item.activity === 'typing_practice'; })) {
      cleanBase.domain = 'typing';
      cleanBase.activity = 'typing_practice';
      var tm = s.typingMetrics;
      if (tm && typeof tm === 'object' && !Array.isArray(tm) &&
          whole(tm.wpm, 10000) !== null && whole(tm.accuracyPct, 100) !== null) {
        var restoredTyping = readTypingPracticeJson({
          learner: cleanBase.learner, keyboardLayout: tm.keyboardLayout, masteryLevel: tm.masteryLevel,
          tierLabel: tm.tierLabel, slowestKeys: tm.slowestKeys,
          sessions: [{ wpm: tm.wpm, accuracyPct: tm.accuracyPct, errors: tm.errors,
            charsTyped: tm.charsTyped, metricComparable: tm.metricComparable !== false && tm.measurementComparable !== false,
            accommodationsUsed: tm.accommodationsUsed, errorChars: tm.topErrorChars }]
        });
        cleanBase.typingMetrics = restoredTyping.sessions[0].typingMetrics;
      }
    }
    if (s.trailSubject && storySubject(s)) cleanBase.trailSubject = storySubject(s);
    var step = storyStep(cleanBase, s.trailStep || (s.trailMeta && s.trailMeta.step));
    if (step) cleanBase.trailStep = step;
    var cleanUdl = cleanTrailUdl(s.trailUdl || s.trailMeta, s.udl || s.udlPrefs);
    if (cleanUdl) cleanBase.trailUdl = cleanUdl;
    var cleanComp = cleanTrailCompanion(s.trailMeta, s);
    if (cleanComp) cleanBase.trailCompanion = cleanComp;
    var cleanMaxPwStep = (s.pathwayDomain === 'math' || cleanBase.domain === 'math' || /math-pathway/i.test(cleanBase.packetId || '')) ? 20 : 16;
    if (whole(s.pathwayStep, cleanMaxPwStep)) cleanBase.pathwayStep = whole(s.pathwayStep, cleanMaxPwStep);
    if (s.pathwayDomain === 'math' || s.pathwayDomain === 'reading' || s.pathwayDomain === 'typing') cleanBase.pathwayDomain = s.pathwayDomain;
    if (Array.isArray(s.needsTeacherAlerts) && s.needsTeacherAlerts.length) {
      var cleanAlerts = cleanNeedsTeacherAlerts(s.needsTeacherAlerts, whole(s.pathwayStep, cleanMaxPwStep) || 1, cleanMaxPwStep === 20 ? 'math' : 'reading');
      if (cleanAlerts.length) cleanBase.needsTeacherAlerts = cleanAlerts;
    }
    if (Array.isArray(s.teacherChecks) && s.teacherChecks.length) {
      var cleanChecks = cleanTeacherChecks(s.teacherChecks, whole(s.pathwayStep, cleanMaxPwStep) || 1, cleanMaxPwStep === 20 ? 'math' : 'reading');
      if (cleanChecks.length) cleanBase.teacherChecks = cleanChecks;
    }
    if (Array.isArray(s.oralChecks) && s.oralChecks.length) {
      var cleanOral = cleanOralChecks(s.oralChecks, whole(s.pathwayStep, cleanMaxPwStep) || 1);
      if (cleanOral.length) cleanBase.oralChecks = cleanOral;
    }
    var cleanLang = cleanHomeLanguage(s.homeLanguage);
    if (cleanLang) cleanBase.homeLanguage = cleanLang;
    if (typeof s.untimedMode === 'boolean') cleanBase.untimedMode = s.untimedMode;
    var cleanGoal = cleanWeeklyGoalMin(s.weeklyGoalMin);
    if (cleanGoal !== null) cleanBase.weeklyGoalMin = cleanGoal;
    cleanBase.pathwayEvidence = s.pathwayEvidence;
    var out = tally(cleanBase);
    return (out.summary.done > 0 || (out.mode === 'probe' && own(LITERACY_CBM_MEASURES, out.measure) && out.value !== null)) ? out : null;
  }
  // state: { sessions, merges: [{ from, into }], apart: [[a, b]], goals: [{ learner, measure, value }], savedLocal }
  // 2026-11-23: readAlong repeats the answers the items already hold, so it is left out of the file; cleanSession
  // counts it again from the items when the file is read.
  function withoutReadAlong(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s) || !own(s, 'readAlong')) return s;
    var out = {};
    Object.keys(s).forEach(function (key) { if (key !== 'readAlong') out[key] = s[key]; });
    return out;
  }
  function cleanOpenMarks(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    var out = Object.create(null), count = 0;
    Object.keys(raw).forEach(function (k) {
      if (count >= 2000) return;
      var key = text(k, 120);
      var v = text(raw[k], 16).toLowerCase();
      if (key && (v === 'right' || v === 'partly' || v === 'not_yet')) { out[key] = v; count++; }
    });
    return out;
  }
  function cleanAdultRatings(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return Object.create(null);
    var out = Object.create(null), count = 0;
    var okResp = { quick: true, coached: true, hard: true };
    var okEffort = { low: true, moderate: true, high: true };
    var okUse = { right_away: true, with_reminder: true, not_yet: true };
    Object.keys(raw).forEach(function (k) {
      if (count >= 500) return;
      var key = labelKey(text(k, 80));
      var r = raw[k];
      if (!key || !r || typeof r !== 'object' || Array.isArray(r)) return;
      var row = {};
      var resp = text(r.responsiveness, 20).toLowerCase();
      var eff = text(r.effort, 20).toLowerCase();
      var used = text(r.carryover, 20).toLowerCase();
      if (own(okResp, resp)) row.responsiveness = resp;
      if (own(okEffort, eff)) row.effort = eff;
      if (own(okUse, used)) row.carryover = used;
      if (Object.keys(row).length) { out[key] = row; count++; }
    });
    return out;
  }
  function makeBundle(state) {
    state = state || {};
    var bundle = { kind: BUNDLE_KIND, version: BUNDLE_VERSION,
      note: 'Results as read by the Add up results page, with the learners counted as one and the goals typed there. It holds what the results files hold. Made on this device.',
      savedLocal: text(state.savedLocal, 40), sessions: (state.sessions || []).slice(0, MAX_SESSIONS).map(withoutReadAlong),
      merges: (state.merges || []).map(function (row) { return { from: text(row.from, 80), into: text(row.into, 80) }; }),
      apart: (state.apart || []).map(function (row) { return [text(row[0], 80), text(row[1], 80)]; }),
      goals: (state.goals || []).map(function (row) { return { learner: text(row.learner, 80), measure: scalar(row.measure).slice(0, 200), value: number(row.value) }; }),
      // 2026-11-17: the goal dates and the paper scores typed on the page. A page made before reads the file without them.
      goalDates: cleanGoalDates(state.goalDates, false), paper: cleanPaper(state.paper, false) };
    var marks = cleanOpenMarks(state.openMarks);
    if (Object.keys(marks).length) bundle.openMarks = marks;
    var ratings = cleanAdultRatings(state.adultRatings);
    if (Object.keys(ratings).length) bundle.adultRatings = ratings;
    var langGoals = cleanLanguageGoals(state.languageGoals, false);
    if (langGoals.length) bundle.languageGoals = langGoals;
    var langChecks = cleanLanguageChecks(state.languageChecks, false);
    if (langChecks.length) bundle.languageChecks = langChecks;
    return bundle;
  }
  function cleanLanguageGoals(list, keyed) {
    return (Array.isArray(list) ? list : []).slice(0, 400).map(function (row) {
      if (!row || typeof row !== 'object') return null;
      var learner = keyed ? labelKey(text(row.learner, 80)) : text(row.learner, 80);
      var goal = text(row.goal, 280);
      var id = text(row.id, 64).replace(/[^a-zA-Z0-9_-]/g, '');
      if (!learner || !goal || !id) return null;
      var out = { id: id, learner: learner, learnerLabel: text(row.learnerLabel, 80) || learner,
        domain: text(row.domain, 32) || 'Writing', keyUse: text(row.keyUse, 40) || 'General Academic', goal: goal };
      var cg = text(row.contentGoal, 220);
      if (cg) out.contentGoal = cg;
      var td = dayText(row.targetDate);
      if (td) out.targetDate = td;
      return out;
    }).filter(Boolean);
  }
  function cleanLanguageChecks(list, keyed) {
    return (Array.isArray(list) ? list : []).slice(0, 2000).map(function (row) {
      if (!row || typeof row !== 'object') return null;
      var id = text(row.id, 64).replace(/[^a-zA-Z0-9_-]/g, '');
      var goalId = text(row.goalId, 64).replace(/[^a-zA-Z0-9_-]/g, '');
      var learner = keyed ? labelKey(text(row.learner, 80)) : text(row.learner, 80);
      var date = dayText(row.date);
      var level = Number(row.level);
      if (!id || !goalId || !learner || !date || (level !== 1 && level !== 2 && level !== 3)) return null;
      var out = { id: id, goalId: goalId, learner: learner, date: date, level: level };
      var sc = text(row.scaffold, 120), nt = text(row.note, 220);
      if (sc) out.scaffold = sc;
      if (nt) out.note = nt;
      return out;
    }).filter(Boolean);
  }
  // 2026-11-17: a day as YYYY-MM-DD, a real one, or ''.
  function dayText(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(scalar(value));
    if (!m) return '';
    var d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]) && Number(m[1]) >= 2000 && Number(m[1]) <= 2100 ? m[0] : '';
  }
  // Goal dates: [{ learner, measure, date }]. keyed: the learner is read again as a label key (from a file).
  function cleanGoalDates(list, keyed) {
    return (Array.isArray(list) ? list : []).slice(0, MAX_SESSIONS).map(function (row) {
      if (!row || typeof row !== 'object') return null;
      var learner = keyed ? labelKey(text(row.learner, 80)) : text(row.learner, 80);
      return { learner: learner, measure: scalar(row.measure).slice(0, 200), date: dayText(row.date) };
    }).filter(function (row) { return row && row.measure && row.date; });
  }
  // Paper scores: [{ learner, measure, name, date, value, note, form? }]. Kept apart from the results files' scores everywhere.
  function cleanPaper(list, keyed) {
    return (Array.isArray(list) ? list : []).slice(0, MAX_SESSIONS).map(function (row) {
      if (!row || typeof row !== 'object') return null;
      var learner = keyed ? labelKey(text(row.learner, 80)) : text(row.learner, 80);
      var value = number(row.value);
      var out = { learner: learner, measure: scalar(row.measure).slice(0, 200), name: text(row.name, 80), date: dayText(row.date),
        value: value === null || value < 0 || value > 1000000 ? null : value, note: text(row.note, 200) };
      var formVal = text(row.form, 20).replace(/^form\s+/i, '').trim().toUpperCase();
      if (formVal) out.form = formVal;
      return out;
    }).filter(function (row) { return row && typeof row.learner === 'string' && row.measure && row.name && row.date && row.value !== null; });
  }
  // Every value is read again as untrusted text, and every count is made again from the answers.
  // Optional teacher checklist. It is read only from an explicit backup.
  // Ignore a malformed list as a whole so a truncated list cannot change the denominator.
  function cleanReturnChecklist(raw, seen) {
    if (!raw || !Array.isArray(raw.codes) || !raw.codes.length || raw.codes.length > 500) return null;
    if (raw.codes.some(function (code) {
      return typeof code !== 'string' || !code.trim() || code.length > 40 || /[\x00-\x1f\x7f]/.test(code);
    })) return null;
    var copies = Array.isArray(raw.repeats) ? raw.repeats.slice(0, MAX_SESSIONS).filter(function (id) {
      return typeof id === 'string' && id.length <= 64 && own(seen, id);
    }) : [];
    return {
      codes: raw.codes.slice(), repeats: copies,
      activity: typeof raw.activity === 'string' && raw.activity.length <= 1024 ? raw.activity : '',
      fromDate: typeof raw.fromDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.fromDate) ? raw.fromDate : ''
    };
  }
  function readBundle(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data) || data.kind !== BUNDLE_KIND) return { ok: false, reason: 'not_results' };
    if (Number(data.version) !== BUNDLE_VERSION) return { ok: false, reason: Number(data.version) > BUNDLE_VERSION ? 'newer' : 'not_results' };
    var list = function (value) { return Array.isArray(value) ? value.slice(0, MAX_SESSIONS) : []; };
    var seen = Object.create(null);
    var sessions = list(data.sessions).map(cleanSession).filter(function (s) {
      if (!s || seen[s.sessionId]) return false;
      seen[s.sessionId] = true;
      return true;
    });
    var key = function (value) { return labelKey(text(value, 80)); };
    var bundle = { ok: true, reason: '', savedLocal: text(data.savedLocal, 40), sessions: sessions,
      merges: list(data.merges).map(function (row) { return row && typeof row === 'object' ? { from: key(row.from), into: key(row.into) } : null; })
        .filter(function (row) { return row && row.from && row.into && row.from !== row.into; }),
      apart: list(data.apart).map(function (row) { return Array.isArray(row) ? [key(row[0]), key(row[1])] : null; }).filter(function (row) { return row && row[0] && row[1]; }),
      goals: list(data.goals).map(function (row) { return row && typeof row === 'object' ? { learner: key(row.learner), measure: scalar(row.measure).slice(0, 200), value: number(row.value) } : null; })
        .filter(function (row) { return row && row.measure && row.value !== null && row.value >= 0 && row.value <= 1000000; }),
      goalDates: cleanGoalDates(data.goalDates, true), paper: cleanPaper(data.paper, true), openMarks: cleanOpenMarks(data.openMarks), adultRatings: cleanAdultRatings(data.adultRatings),
      languageGoals: cleanLanguageGoals(data.languageGoals, true), languageChecks: cleanLanguageChecks(data.languageChecks, true) };
    var checklist = cleanReturnChecklist(data.returnChecklist, seen);
    if (checklist) bundle.returnChecklist = checklist;
    return bundle;
  }

  // ---------------------------------------------------------------------------
  // Learners
  // ---------------------------------------------------------------------------
  var NOT_NAME = /[^a-z0-9]+/g;
  try { NOT_NAME = new RegExp('[^\\p{L}\\p{N}]+', 'gu'); } catch (_) { /* an older browser: letters a to z and digits */ }
  // Letters and digits only, any case: "blue-heron 7" and "BlueHeron7" are the same label.
  function labelKey(label) {
    var source = label == null ? '' : String(label);
    try { source = source.normalize('NFKC'); } catch (_) { /* as typed */ }
    return source.toLowerCase().replace(NOT_NAME, '').slice(0, 80);
  }
  function nearlySame(a, b) {
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0;
    while (i < a.length && i < b.length && a.charAt(i) === b.charAt(i)) i++;
    // One letter added, left out or changed, or two neighbors swapped.
    return a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i + 1)
      || (a.charAt(i) === b.charAt(i + 1) && a.charAt(i + 1) === b.charAt(i) && a.slice(i + 2) === b.slice(i + 2));
  }
  // Two label keys that may be one learner written two ways. It only ever leads to a question:
  // nothing is merged on this. Labels whose numbers differ ("heron7", "heron8") are never offered.
  function looksAlike(a, b) {
    if (!a || !b || a === b) return false;
    var parts = function (key) { return { letters: key.replace(/[0-9]+/g, ''), digits: key.replace(/[^0-9]+/g, '').replace(/^0+(?=.)/, '') }; };
    var x = parts(a), y = parts(b);
    if (x.letters === y.letters) return x.digits === y.digits || (x.letters.length >= 3 && (x.digits === '') !== (y.digits === ''));
    if (x.digits !== y.digits) return false;
    return Math.min(x.letters.length, y.letters.length) >= 4 && nearlySame(x.letters, y.letters);
  }
  function pairKey(a, b) { return a < b ? a + '\n' + b : b + '\n' + a; }

  // The middle of a list of scores: the median and the range of the middle half, worked out the way
  // a spreadsheet's MEDIAN and QUARTILE functions do (the position between two scores is shared out).
  function middle(values) {
    var v = (values || []).filter(function (n) { return typeof n === 'number' && isFinite(n); }).sort(function (a, b) { return a - b; });
    var n = v.length;
    if (!n) return null;
    var at = function (p) { var h = (n - 1) * p, low = Math.floor(h), high = Math.ceil(h); return Math.round((v[low] + (v[high] - v[low]) * (h - low)) * 10) / 10; };
    return { n: n, median: at(0.5), q1: at(0.25), q3: at(0.75), min: v[0], max: v[n - 1] };
  }

  // A check's results over time belong together when the measure and the packet are the same
  // (forms A, B and C of one packet are one line). A group is compared on one form only.
  // 2026-12-09: RAN scores go together by what was named (pictures, letters or numbers), so one kind can be followed from grade to
  // grade. Letters and numbers keep the ids the Grade 1 and Grade 2 files have always had, so older scores and goals still match.
  // 'cbm-ran-gk' is the older Kindergarten sheet, which printed color words: it stays on its own.
  var RAN_SERIES_IDS = { letters: 'cbm-ran-g1', numbers: 'cbm-ran-g2', pictures: 'cbm-ran-pictures' };
  function ranSeriesId(packetId) {
    var m = /^cbm-ran-(pictures|letters|numbers)-g/i.exec(String(packetId || ''));
    return m ? RAN_SERIES_IDS[m[1].toLowerCase()] : packetId;
  }
  function seriesKey(s) {
    var pid = (s.measure === 'sound_skills_check' || s.measure === 'sound_check')
      ? String(s.packetId || '').replace(/^sound-skills-check-[a-z]$/i, 'sound-skills-check')
      : ranSeriesId(s.packetId);
    return 'check\t' + s.measure + '\t' + pid + (s.untimed ? '\tuntimed' : '');
  }
  function formKey(s) { return seriesKey(s) + '\t' + s.form; }
  function setName(packetId, title) {
    if (/^sound-skills-check(?:-[a-z])?$/i.test(packetId)) return 'Sound Skills Check';
    var ran = /^cbm-ran-(?:(pictures|letters|numbers)-g|g([12k])$)/i.exec(packetId);
    if (ran) return ran[1] ? ran[1].toLowerCase() : ({ '1': 'letters', '2': 'numbers', k: 'color words' })[ran[2].toLowerCase()];
    if (/-hilo-6-12$/i.test(packetId)) return 'grades 6-12, easier reading';
    var band = /-g([0-9]{1,2}-[0-9]{1,2})$/i.exec(packetId);
    if (band) return 'grades ' + band[1];
    var grade = /-g([0-9]{1,2}|k)$/i.exec(packetId);
    if (grade) return 'grade ' + grade[1].toUpperCase();
    if (title && title !== packetId) return title;
    return /^math-custom-/.test(packetId) ? 'own problem set' : packetId;
  }

  // Results to the group: one row for each learner, the measures present, and the middle of the
  // group for each check form that 5 or more learners have a score on.
  // options: { merges: { fromKey: intoKey }, apart: { pairKey: true } }
  function addUp(sessions, options) {
    var o = options || {};
    var merges = o.merges || {};
    var apart = o.apart || {};
    var into = function (key) {
      for (var hop = 0; hop < 12 && key && own(merges, key) && merges[key] !== key; hop++) key = merges[key];
      return key;
    };
    var byKey = Object.create(null), learners = [];
    (sessions || []).forEach(function (s) {
      var key = into(labelKey(s.learner));
      var learner = byKey[key];
      if (!learner) learners.push(learner = byKey[key] = { key: key, label: '', labels: [], sessions: [] });
      learner.sessions.push(s);
    });
    var strandsSeen = Object.create(null), checks = [], checkByKey = Object.create(null), formsSeen = [], formByKey = Object.create(null);
    var first = '', last = '';
    learners.forEach(function (learner) {
      learner.sessions.sort(function (a, b) { return a.start - b.start || (a.sessionId < b.sessionId ? -1 : a.sessionId > b.sessionId ? 1 : 0); });
      var counts = Object.create(null);
      learner.sessions.forEach(function (s) {
        if (!s.learner) return;
        if (!counts[s.learner]) { counts[s.learner] = 0; learner.labels.push(s.learner); }
        counts[s.learner]++;
      });
      learner.label = learner.labels.slice().sort(function (a, b) { return counts[b] - counts[a]; })[0] || NO_NAME;
      learner.count = learner.sessions.length;
      learner.lastDate = '';
      learner.strands = Object.create(null);
      learner.checks = Object.create(null);
      learner.forms = Object.create(null);
      learner.formMazeNets = Object.create(null);
      learner.notes = 0;
      learner.sessions.forEach(function (s) {
        if (s.date > learner.lastDate) learner.lastDate = s.date;
        if (s.date && (!first || s.date < first)) first = s.date;
        if (s.date > last) last = s.date;
        if (s.flags.some(function (flag) { return flag !== 'no_check_value' && flag !== 'finished_early'; })) learner.notes++;
        if (s.mode !== 'probe') {
          s.byStrand.forEach(function (row) {
            strandsSeen[row.strand] = true;
            learner.strands[row.strand] = { value: row.firstTryPct, firstTry: row.firstTry, graded: row.graded, date: s.date, sessionId: s.sessionId, newFacts: row.newFacts || null };
          });
          return;
        }
        var key = seriesKey(s), form = formKey(s);
        var series = checkByKey[key];
        if (!series) checks.push(series = checkByKey[key] = { key: key, measure: s.measure, name: s.measureName, unit: s.unit, unitName: s.unitName, packetId: s.packetId, title: '', forms: [], untimed: !!s.untimed });
        if (s.title && s.title !== s.packetId && !series.title) series.title = s.title;
        if (!series.unit && s.unit) { series.unit = s.unit; series.unitName = s.unitName; }
        if (series.forms.indexOf(s.form) < 0) series.forms.push(s.form);
        if (!formByKey[form]) formsSeen.push(formByKey[form] = { key: form, series: series, form: s.form });
        // One rule for "latest" (2026-11-13): the latest result WITH a score, in the table as in the middle of the
        // group (which takes it form by form). A later result with no score (a check stopped early) is kept as a note on
        // that cell, "after". A learner with no scored result yet shows the latest result, with no score.
        var cell = { value: s.value, form: s.form, date: s.date, sessionId: s.sessionId, attempt: s.attempt, flags: s.flags, noScore: s.score ? s.score.noScore : '',
          correct: s.summary.correct, attempted: s.summary.attempted, after: null };
        var had = learner.checks[key];
        if (s.value !== null || !had || had.value === null) learner.checks[key] = cell;
        else had.after = cell;
        if (s.value !== null) {
          learner.forms[form] = s.value;
          if (s.mazeNet) learner.formMazeNets[form] = s.mazeNet.net;
        }
      });
    });
    checks.forEach(function (series) {
      // A fixed form is named by its packet (the title in a file names one form); an own set by its title.
      series.set = setName(series.packetId, series.title);
      series.label = series.name + (series.set ? ' (' + series.set + ')' : '') + (series.untimed ? ', untimed' : '');
      series.forms.sort();
    });
    learners.sort(function (a, b) { return a.label.toLowerCase() < b.label.toLowerCase() ? -1 : a.label.toLowerCase() > b.label.toLowerCase() ? 1 : 0; });
    var middles = [];
    formsSeen.forEach(function (row) {
      var values = [], mazeNets = [];
      learners.forEach(function (learner) {
        if (row.key in learner.forms) values.push(learner.forms[row.key]);
        if (row.key in learner.formMazeNets) mazeNets.push(learner.formMazeNets[row.key]);
      });
      if (values.length < MIN_GROUP) return;
      var mid = middle(values);
      var entry = { key: row.key, seriesKey: row.series.key, label: row.series.label, form: row.form, unitName: row.series.unitName,
        n: mid.n, median: mid.median, q1: mid.n >= MIN_GROUP_HALF ? mid.q1 : null, q3: mid.n >= MIN_GROUP_HALF ? mid.q3 : null, min: mid.min, max: mid.max };
      if (row.series.measure === 'maze_correct_3m' && mazeNets.length >= MIN_GROUP) {
        var nm = middle(mazeNets);
        entry.mazeNet = { n: nm.n, median: nm.median, q1: nm.n >= MIN_GROUP_HALF ? nm.q1 : null, q3: nm.n >= MIN_GROUP_HALF ? nm.q3 : null, min: nm.min, max: nm.max };
      }
      middles.push(entry);
    });
    var suggestions = [];
    for (var i = 0; i < learners.length; i++) {
      for (var j = i + 1; j < learners.length && suggestions.length < 40; j++) {
        var a = learners[i], b = learners[j];
        if (looksAlike(a.key, b.key) && !own(apart, pairKey(a.key, b.key))) suggestions.push({ pair: pairKey(a.key, b.key), a: a, b: b });
      }
    }
    return { learners: learners, count: (sessions || []).length, firstDate: first, lastDate: last,
      strands: GROUPS.filter(function (row) { return strandsSeen[row[0]]; }),
      checks: checks, middles: middles, suggestions: suggestions,
      changed: (sessions || []).filter(function (s) { return s.integrity === 'changed'; }) };
  }
  // One learner's results over time: a list of points for each skill strand and each check.
  function learnerSeries(learner, model) {
    var out = [];
    var datesOf = function (points) {
      var seen = Object.create(null), n = 0;
      points.forEach(function (p) { if (p.value !== null && p.date && !seen[p.date]) { seen[p.date] = true; n++; } });
      return n;
    };
    model.strands.forEach(function (row) {
      var points = [];
      learner.sessions.forEach(function (s) {
        if (s.mode === 'probe') return;
        s.byStrand.forEach(function (sum) {
          if (sum.strand === row[0]) points.push({ sessionId: s.sessionId, date: s.date, value: sum.firstTryPct, detail: sum.firstTry + ' of ' + sum.graded + ' on the first try', form: '', attempt: null, flags: s.flags, session: s,
            newFacts: sum.newFacts || null });
        });
      });
      if (points.length) out.push({ key: 'strand\t' + row[0], kind: 'practice', name: row[1], unitName: FIRST_TRY_UNIT, percent: true, points: points, dates: datesOf(points), formKey: '' });
    });
    model.checks.forEach(function (series) {
      var points = learner.sessions.filter(function (s) { return s.mode === 'probe' && seriesKey(s) === series.key; }).map(function (s) {
        return { sessionId: s.sessionId, date: s.date, value: s.value, detail: s.summary.correct + ' of ' + s.summary.attempted + ' right', form: s.form, attempt: s.attempt, flags: s.flags, session: s };
      });
      if (points.length) out.push({ key: series.key, kind: 'check', measure: series.measure, unit: series.unit, name: series.label, unitName: series.unitName, percent: false, points: points, dates: datesOf(points),
        formKey: formKey(points[points.length - 1].session) });
    });
    return out;
  }
  // The most frequent wrong answers across a learner's practice results.
  function wrongAnswers(sessions, limit) {
    var map = Object.create(null), list = [];
    (sessions || []).forEach(function (s) {
      if (s.mode === 'probe') return;
      s.wrong.forEach(function (row) {
        var key = row.word + '\t' + row.answer;
        if (map[key]) map[key].times += row.times; else list.push(map[key] = { word: row.word, answer: row.answer, times: row.times });
        if (row.madeUp === true) map[key].madeUp = true;
      });
    });
    return list.sort(function (a, b) { return b.times - a.times || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0); }).slice(0, limit || 8);
  }
  // Items missed across a learner's checks (probe sessions), grouped by check and item.
  function checkMissedItems(sessions, limit) {
    var map = Object.create(null), list = [];
    (sessions || []).forEach(function (s) {
      if (s.mode !== 'probe') return;
      var checkName = String(s.measureName || s.title || 'Check');
      (s.items || []).forEach(function (it) {
        if (it.practice || !it.attempted || it.correct) return;
        var label = String(it.word || it.target || '').trim();
        if (!label) return;
        var ans = Array.isArray(it.responses) && it.responses.length ? String(it.responses[it.responses.length - 1] || '').trim().slice(0, 24) : '';
        var key = checkName + '\t' + label.toLowerCase();
        if (map[key]) {
          map[key].times++;
          if (ans && map[key].answers.indexOf(ans) < 0 && map[key].answers.length < 4) map[key].answers.push(ans);
        } else {
          list.push(map[key] = { check: checkName, item: label, answers: ans ? [ans] : [], times: 1 });
        }
      });
    });
    return list.sort(function (a, b) { return b.times - a.times || (a.item < b.item ? -1 : a.item > b.item ? 1 : 0); }).slice(0, limit || 20);
  }

  // ---------------------------------------------------------------------------
  // "Save a summary (CSV)": one row for each result
  // ---------------------------------------------------------------------------
  // rows: [{ learner, session }]. UTF-8 with BOM, CRLF, every cell quoted: the results files' own rules.
  function summaryCsv(rows) {
    var lines = [SUMMARY_COLUMNS].concat((rows || []).map(function (row) {
      var s = row.session, probe = s.mode === 'probe';
      var blank = function (value) { return value === null || value === undefined ? '' : value; };
      return [text(row.learner, 80), s.date, s.measure, s.form, probe ? blank(s.value) : '', probe ? s.unit : '', blank(s.summary.accuracyPct), blank(s.summary.firstTryPct),
        s.summary.given, s.summary.attempted, blank(s.durationS), s.flags.join(';'), s.sessionId, s.packetId, s.packetVersion, s.integrity, s.sourceFile,
        s.title, s.measureName, s.summary.attempted ? Math.round(s.summary.correct / s.summary.attempted * 100) : '', blank(s.activeS)];
    }));
    return String.fromCharCode(0xFEFF) + lines.map(function (cells) { return cells.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  // ---------------------------------------------------------------------------
  // Direct .zip reader (STORE + native DecompressionStream deflate-raw, zero external libs, DOM-free)
  // Enforces strict zip-bomb caps: <= MAX_FILES entries, <= MAX_BYTES per entry (checked declared AND streamed),
  // <= MAX_ZIP_TOTAL_OUT total bytes, rejecting nested .zip and non-CSV/JSON files.
  // ---------------------------------------------------------------------------
  var MAX_ZIP_BYTES = 50 * 1024 * 1024;
  var MAX_ZIP_TOTAL_OUT = MAX_BYTES * 40;
  function u16le(b, off) { return b[off] | (b[off + 1] << 8); }
  function u32le(b, off) { return (b[off] | (b[off + 1] << 8) | (b[off + 2] << 16) | (b[off + 3] << 24)) >>> 0; }
  function zipCleanName(raw) {
    var s = String(raw || '').replace(/\\/g, '/').replace(/[\u0000-\u001f\u007f]/g, '');
    var parts = s.split('/').filter(function (seg) { return seg && seg !== '.' && seg !== '..'; });
    if (!parts.length) return '';
    var clean = parts.join('/');
    if (clean.length <= 160) return clean;
    var base = parts[parts.length - 1];
    if (base.length <= 160) return base;
    var dot = base.lastIndexOf('.');
    if (dot > 0 && base.length - dot <= 16) {
      var ext = base.slice(dot);
      return base.slice(0, 160 - ext.length) + ext;
    }
    return base.slice(0, 160);
  }
  function zipSkipMeta(name) {
    if (!name || /\/$/.test(name)) return true;
    var parts = name.split('/');
    var base = parts[parts.length - 1];
    var low = base.toLowerCase();
    if (!base || low === '.ds_store' || low === 'thumbs.db' || low === 'desktop.ini' || base.indexOf('._') === 0) return true;
    for (var i = 0; i < parts.length; i++) if (parts[i] === '__MACOSX') return true;
    return false;
  }
  function inflateRawBounded(slice, maxBytes) {
    var DS = typeof DecompressionStream === 'function' ? DecompressionStream : (root && typeof root.DecompressionStream === 'function' ? root.DecompressionStream : null);
    if (!DS) return Promise.reject(new Error('no_deflate'));
    return new Promise(function (resolve, reject) {
      var ds;
      try { ds = new DS('deflate-raw'); } catch (err) { reject(err); return; }
      var writer = ds.writable.getWriter();
      var readerStream = ds.readable.getReader();
      var chunks = [], total = 0, settled = false;
      var fail = function (err) {
        if (settled) return;
        settled = true;
        try { Promise.resolve(readerStream.cancel()).catch(function () {}); } catch (_) {}
        try { Promise.resolve(writer.abort()).catch(function () {}); } catch (_) {}
        reject(err);
      };
      writer.write(slice).then(function () { return writer.close(); }).catch(function (err) { fail(err); });
      function pump() {
        readerStream.read().then(function (step) {
          if (settled) return;
          if (step.done) {
            settled = true;
            var out = new Uint8Array(total), pos = 0;
            for (var i = 0; i < chunks.length; i++) { out.set(chunks[i], pos); pos += chunks[i].length; }
            resolve(out);
            return;
          }
          var val = step.value instanceof Uint8Array ? step.value : new Uint8Array(step.value);
          total += val.byteLength;
          if (total > maxBytes) { fail(new Error('too_big')); return; }
          chunks.push(val);
          pump();
        }, fail);
      }
      pump();
    });
  }
  async function unpackZip(input, options) {
    var opts = options || {};
    var maxFiles = Math.max(1, Math.min(MAX_FILES, Number(opts.maxFiles) || MAX_FILES));
    var maxBytes = Math.max(1, Math.min(MAX_BYTES, Number(opts.maxBytes) || MAX_BYTES));
    var bytes = input instanceof Uint8Array
      ? input
      : (ArrayBuffer.isView(input) ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
        : (input && typeof input.byteLength === 'number' ? new Uint8Array(input) : null));
    if (!bytes || !bytes.byteLength) return { ok: false, why: REASONS.empty, entries: [], skipped: [], leftOut: 0 };
    if (bytes.byteLength > MAX_ZIP_BYTES) return { ok: false, why: 'This .zip file is larger than 50 MB. Unzip it on your device and drop the results files in smaller groups.', entries: [], skipped: [], leftOut: 0 };
    if (bytes.byteLength < 22) return { ok: false, why: 'This .zip file could not be read.', entries: [], skipped: [], leftOut: 0 };
    var eocd = -1, minOff = Math.max(0, bytes.byteLength - 65557);
    for (var pos = bytes.byteLength - 22; pos >= minOff; pos--) {
      if (bytes[pos] === 0x50 && bytes[pos + 1] === 0x4b && bytes[pos + 2] === 0x05 && bytes[pos + 3] === 0x06) { eocd = pos; break; }
    }
    if (eocd < 0) return { ok: false, why: 'This file is not a valid .zip folder.', entries: [], skipped: [], leftOut: 0 };
    var totalEntries = u16le(bytes, eocd + 10);
    var cdSize = u32le(bytes, eocd + 12);
    var cdOffset = u32le(bytes, eocd + 16);
    if (totalEntries === 0xFFFF || cdSize === 0xFFFFFFFF || cdOffset === 0xFFFFFFFF) {
      return { ok: false, why: 'This .zip format (ZIP64) is not supported here. Unzip it on your device and drop the results files.', entries: [], skipped: [], leftOut: 0 };
    }
    if (cdOffset + cdSize > bytes.byteLength) return { ok: false, why: 'This .zip file is damaged and could not be read.', entries: [], skipped: [], leftOut: 0 };
    var TD = typeof TextDecoder === 'function' ? TextDecoder : (root && typeof root.TextDecoder === 'function' ? root.TextDecoder : null);
    var decodeUtf8 = function (arr) {
      if (TD) return new TD('utf-8').decode(arr);
      var s = '';
      for (var k = 0; k < arr.length; k++) s += String.fromCharCode(arr[k]);
      return s;
    };
    var MAX_SKIPPED = 500, MAX_CD_ENTRIES = 2000;
    var entries = [], skipped = [], leftOut = 0, totalOut = 0, cursor = cdOffset, cdEnd = cdOffset + cdSize;
    var pushSkipped = function (name, why) {
      if (skipped.length < MAX_SKIPPED) skipped.push({ name: name, why: why });
      else leftOut++;
    };
    var entryLimit = Math.min(totalEntries, MAX_CD_ENTRIES);
    if (totalEntries > MAX_CD_ENTRIES) leftOut += totalEntries - MAX_CD_ENTRIES;
    for (var i = 0; i < entryLimit && cursor + 46 <= cdEnd; i++) {
      if (u32le(bytes, cursor) !== 0x02014b50) break;
      var flags = u16le(bytes, cursor + 8);
      var method = u16le(bytes, cursor + 10);
      var compSize = u32le(bytes, cursor + 20);
      var uncompSize = u32le(bytes, cursor + 24);
      var nameLen = u16le(bytes, cursor + 28);
      var extraLen = u16le(bytes, cursor + 30);
      var commentLen = u16le(bytes, cursor + 32);
      var localOff = u32le(bytes, cursor + 42);
      var nextCursor = cursor + 46 + nameLen + extraLen + commentLen;
      if (nextCursor > cdEnd) break;
      var rawName = decodeUtf8(bytes.subarray(cursor + 46, cursor + 46 + nameLen));
      cursor = nextCursor;
      if (/[\/\\]$/.test(String(rawName || '').replace(/[\u0000-\u001f\u007f]/g, ''))) continue;
      var clean = zipCleanName(rawName);
      if (zipSkipMeta(clean)) continue;
      if (/\.zip$/i.test(clean)) { pushSkipped(clean, 'Nested .zip folders are not opened. Unzip it on your device first.'); continue; }
      if (/\.html?$/i.test(clean)) { pushSkipped(clean, 'This is a web page (.html), not a results file.'); continue; }
      if (!/\.(csv|json)$/i.test(clean)) { pushSkipped(clean, 'Not a CSV or JSON results file.'); continue; }
      if (entries.length >= maxFiles) { leftOut++; continue; }
      if (flags & 1) { pushSkipped(clean, 'Password-protected files inside a .zip cannot be read.'); continue; }
      var remainingBudget = Math.max(0, MAX_ZIP_TOTAL_OUT - totalOut);
      var entryCap = Math.min(maxBytes, remainingBudget);
      if (uncompSize > entryCap || remainingBudget === 0) { pushSkipped(clean, REASONS.too_big); continue; }
      if (localOff + 30 > bytes.byteLength || u32le(bytes, localOff) !== 0x04034b50) { pushSkipped(clean, REASONS.unreadable); continue; }
      var lNameLen = u16le(bytes, localOff + 26);
      var lExtraLen = u16le(bytes, localOff + 28);
      var dataStart = localOff + 30 + lNameLen + lExtraLen;
      var dataEnd = dataStart + compSize;
      if (dataEnd > bytes.byteLength) { pushSkipped(clean, REASONS.unreadable); continue; }
      var payload = bytes.subarray(dataStart, dataEnd);
      var outBytes = null;
      if (method === 0) {
        if (payload.byteLength > entryCap) { pushSkipped(clean, REASONS.too_big); continue; }
        outBytes = payload;
      } else if (method === 8) {
        try { outBytes = await inflateRawBounded(payload, entryCap); }
        catch (err) {
          var code = err && err.message;
          if (code === 'too_big') pushSkipped(clean, REASONS.too_big);
          else if (code === 'no_deflate') pushSkipped(clean, 'This browser cannot open compressed .zip files. Unzip the folder first, then drop the files here.');
          else pushSkipped(clean, REASONS.unreadable);
          continue;
        }
      } else {
        pushSkipped(clean, 'This file uses an unsupported .zip compression method.');
        continue;
      }
      totalOut += outBytes.byteLength;
      if (totalOut > MAX_ZIP_TOTAL_OUT) { pushSkipped(clean, REASONS.too_big); break; }
      entries.push({ name: clean, text: decodeUtf8(outBytes), bytes: outBytes.byteLength });
    }
    if (!entries.length && !skipped.length) return { ok: false, why: 'This .zip folder has no CSV or JSON results files in it.', entries: [], skipped: [], leftOut: leftOut };
    return { ok: true, why: '', entries: entries, skipped: skipped, leftOut: leftOut };
  }

  // ---------------------------------------------------------------------------
  // Section 3: Help needed report & CSV for sound skills help-ladder sessions
  // ---------------------------------------------------------------------------
  var HELP_LEVEL_NAMES = {
    0: 'Right with no help',
    1: 'Needed listen again',
    2: 'Needed slower',
    3: 'Needed the first cue',
    4: 'Needed show me',
    5: 'Not yet',
  };
  var HELP_LEVEL_SHORT = {
    1: 'listen again',
    2: 'slower',
    3: 'the first cue',
    4: 'show me',
    5: 'more practice (not yet)',
  };
  function helpNeededReport(sessions) {
    var bySkill = Object.create(null), order = [], allRows = [];
    (sessions || []).forEach(function (s) {
      if (!s || !Array.isArray(s.items)) return;
      var date = s.date || dayText(s.finishedLocal || s.startedLocal || '');
      var sessionId = s.sessionId || s.sid || '';
      var byActSession = Object.create(null);
      s.items.forEach(function (it) {
        if (!it || it.practice || (it.helpMode == null && it.helpLevel == null)) return;
        // Skip unassisted Sandwich pretest/posttest rows where no help ladder ran.
        if (it.helpMode === 'dynamic' && (it.part === 'pretest' || it.part === 'posttest') && it.helpLevel === 5 && Array.isArray(it.stepsSeen) && it.stepsSeen.length === 0) return;
        var level = it.helpLevel != null ? Number(it.helpLevel) : (it.correct ? 0 : 5);
        if (!isFinite(level)) return;
        var act = it.activity || 'other';
        var name = activityName(act, it.activityTitle);
        var sk = bySkill[act];
        if (!sk) {
          sk = bySkill[act] = { activity: act, name: name, items: 0, rightNoHelp: 0, levelSum: 0, levelCounts: Object.create(null),
            words: [], uncheckedWords: [], uncheckedSeen: Object.create(null), series: [] };
          order.push(sk);
        }
        sk.items++;
        if (level === 0) sk.rightNoHelp++;
        sk.levelSum += level;
        sk.levelCounts[level] = (sk.levelCounts[level] || 0) + 1;
        if (it.soundSource === 'dictionary' && it.word && !sk.uncheckedSeen[it.word]) {
          sk.uncheckedSeen[it.word] = true;
          sk.uncheckedWords.push(it.word);
        }
        var row = {
          date: date, sessionId: sessionId, phase: it.phase || '', activity: act, skill: name,
          word: it.word || '', phonemes: Array.isArray(it.phonemes) ? it.phonemes.slice() : [],
          soundSource: it.soundSource || '', helpMode: it.helpMode || '', helpLevel: level,
          helpLabel: HELP_LEVEL_NAMES[level] || '', stepsSeen: Array.isArray(it.stepsSeen) ? it.stepsSeen.slice() : [],
          modeledFirst: !!it.modeledFirst, correct: !!it.correct, tries: Number(it.tries) || 0, timeMs: Number(it.timeMs) || 0,
          // 2026-12-07: a follow-up item says what kind of word it used, so a made-up word is not read as a real one.
          part: it.part || '', taughtSound: it.taughtSound || '', taughtFrom: it.taughtFrom || '',
          followupKind: it.part === 'transfer' || it.part === 'posttest' ? followupKindLabel(it.transferType || (it.part === 'transfer' ? 'near' : 'posttest')) : '',
        };
        sk.words.push(row);
        allRows.push(row);
        var bucket = byActSession[act];
        if (!bucket) bucket = byActSession[act] = { date: date, sessionId: sessionId, phase: it.phase || '', items: 0, rightNoHelp: 0, levelSum: 0 };
        bucket.items++;
        if (level === 0) bucket.rightNoHelp++;
        bucket.levelSum += level;
        if (!bucket.phase && it.phase) bucket.phase = it.phase;
      });
      Object.keys(byActSession).forEach(function (act) {
        var b = byActSession[act];
        bySkill[act].series.push({
          date: b.date, sessionId: b.sessionId, phase: b.phase, items: b.items, rightNoHelp: b.rightNoHelp,
          pctNoHelp: b.items ? Math.round(b.rightNoHelp / b.items * 100) : 0,
          avgHelpLevel: b.items ? Math.round(b.levelSum / b.items * 10) / 10 : 0,
        });
      });
    });
    var skills = order.map(function (sk) {
      var pctNoHelp = sk.items ? Math.round(sk.rightNoHelp / sk.items * 100) : 0;
      var avgHelpLevel = sk.items ? Math.round(sk.levelSum / sk.items * 10) / 10 : 0;
      var topLvl = 0, topN = 0;
      [1, 2, 3, 4, 5].forEach(function (lvl) {
        var n = sk.levelCounts[lvl] || 0;
        if (n > topN) { topN = n; topLvl = lvl; }
      });
      var rest = topLvl ? ' The rest mostly needed ' + HELP_LEVEL_SHORT[topLvl] + '.' : ' All right with no help.';
      sk.series.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      return {
        activity: sk.activity, name: sk.name, items: sk.items, rightNoHelp: sk.rightNoHelp,
        pctNoHelp: pctNoHelp, avgHelpLevel: avgHelpLevel, typicalHelp: topLvl ? HELP_LEVEL_SHORT[topLvl] : '',
        summaryLine: sk.name + ': ' + sk.rightNoHelp + ' of ' + sk.items + ' with no help.' + rest,
        uncheckedWords: sk.uncheckedWords, words: sk.words, series: sk.series,
      };
    });
    return { skills: skills, rows: allRows };
  }
  function helpNeededCsv(sessions, learnerLabel) {
    var report = helpNeededReport(sessions);
    // 2026-12-07: four columns appended (append only). item_kind is "packet item" or "follow-up item"; for a follow-up
    // item, taught_sound is the sound it checks, word_kind says what kind of word it used and missed_in the activity
    // where the miss that led to teaching happened.
    var header = ['student', 'date', 'phase', 'skill', 'word', 'sounds', 'sound_source', 'help_mode', 'help_level', 'help_label', 'steps_seen', 'modeled_first', 'correct', 'tries', 'time_ms',
      'item_kind', 'taught_sound', 'word_kind', 'missed_in'];
    var lines = [header.map(csvCell).join(',')];
    report.rows.forEach(function (r) {
      lines.push([
        text(learnerLabel, 60), r.date, r.phase, r.skill, r.word,
        r.phonemes.join(' '), r.soundSource, r.helpMode, r.helpLevel, r.helpLabel,
        r.stepsSeen.join('>'), r.modeledFirst ? 1 : 0, r.correct ? 1 : 0, r.tries, r.timeMs,
        r.followupKind ? 'follow-up item' : 'packet item', r.followupKind ? r.taughtSound : '', r.followupKind, r.followupKind && r.taughtFrom ? activityName(r.taughtFrom, '') : '',
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }
  // 2026-12-07: the teaching data as a file of its own, one row per taught sound per session, in date order: the
  // lines of the "Response to teaching" card. adultRating is the saved adult observation for this student
  // ({ responsiveness, effort, carryover }, any of them), or nothing; it is written once, in rows of its own at the end.
  var ADULT_RATING_LABELS = {
    responsiveness: ['How responsive was the student during teaching?', { quick: 'Quick to respond', coached: 'Responded with coaching', hard: 'Needed full modeling' }],
    effort: ['How much teaching effort did it take?', { low: 'Low effort', moderate: 'Moderate effort', high: 'High effort' }],
    carryover: ['Did the student use what was taught on later items?', { right_away: 'Used right away', with_reminder: 'Used with a reminder', not_yet: 'Not yet' }],
  };
  // [{ field, question, answer }] for the answers that were given, in the order the page asks them.
  function adultRatingLines(rating) {
    var out = [];
    if (!rating || typeof rating !== 'object') return out;
    ['responsiveness', 'effort', 'carryover'].forEach(function (field) {
      var value = text(rating[field], 20).toLowerCase();
      if (own(ADULT_RATING_LABELS[field][1], value)) out.push({ field: field, question: ADULT_RATING_LABELS[field][0], answer: ADULT_RATING_LABELS[field][1][value] });
    });
    return out;
  }
  function dynamicTeachingCsv(sessions, learnerLabel, adultRating) {
    var rep = dynamicResponsivenessReport(sessions);
    // taught_how (round 3) is the last column, so the columns before it keep their places.
    var header = ['student', 'date', 'help_used', 'sound', 'taught', 'times_taught', 'short_reminders', 'teach_with_adult', 'follow_up_right_alone', 'follow_up_items', 'result',
      'follow_up_words', 'missed_in', 'checked_with', 'picked_instead', 'line', 'taught_how'];
    var lines = [header.map(csvCell).join(',')];
    var name = text(learnerLabel, 60);
    if (rep) {
      rep.taughtRows.forEach(function (row) {
        row.sessions.forEach(function (e) {
          lines.push([
            name, e.date || DATE_NOT_SAVED, e.format && own(HELP_FORMAT_NAMES, e.format) ? HELP_FORMAT_NAMES[e.format] : '', row.sound, e.taught ? 1 : 0, e.fullTimes + e.shortTimes, e.shortTimes,
            e.needsAdult ? 1 : 0, e.right, e.total, e.outcome ? OUTCOME_LABELS[e.outcome] : 'Not taught',
            e.wordsText, e.fromActivities.map(function (id) { return activityName(id, ''); }).join('; '), e.checkedActivities.map(function (id) { return activityName(id, ''); }).join('; '),
            e.picked.map(function (p) { return p.sound + ' x' + p.times; }).join('; '), '/' + row.sound + '/: ' + e.lineText, e.taughtHow,
          ].map(csvCell).join(','));
        });
      });
      rep.missedNotTaught.forEach(function (m) {
        lines.push([name, '', '', m.sound, 0, 0, 0, 0, '', '', 'Missed, not taught', '', m.activities.map(function (id) { return activityName(id, ''); }).join('; '), '',
          m.picked.map(function (p) { return p.sound + ' x' + p.times; }).join('; '), 'Missed ' + (m.times === 1 ? 'once' : m.times + ' times') + ', not taught.', 'not taught'].map(csvCell).join(','));
      });
    }
    adultRatingLines(adultRating).forEach(function (r) {
      lines.push([name, '', '', '', '', '', '', '', '', '', 'Adult observation', '', '', '', '', r.question + ' ' + r.answer, ''].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // ---------------------------------------------------------------------------
  // Section 4.6: Read-Along comprehension report & CSV
  // ---------------------------------------------------------------------------
  var COMP_SKILL_NAMES = {
    main_idea: 'Main idea',
    key_detail: 'Key detail',
    sequence: 'Sequence',
    vocabulary_in_context: 'Vocabulary in context',
    inference: 'Inference',
    authors_purpose: "Author's purpose",
  };
  var COMP_HELP_NAMES = {
    0: 'Right with no help',
    1: 'Needed listen again',
    2: 'Needed look back',
    3: 'Needed fewer choices',
    4: 'Needed show me',
    5: 'Not yet',
  };
  var COMP_HELP_SHORT = {
    1: 'listen again',
    2: 'look back',
    3: 'fewer choices',
    4: 'show me',
    5: 'more practice (not yet)',
  };
  function openMarkKey(sessionId, page, qNum, qId) {
    return String(sessionId || '') + ':' + String(page || 1) + ':' + String(qId || ('q' + (qNum || 1)));
  }
  function readAlongComprehensionReport(sessions, openMarks) {
    var marks = openMarks && typeof openMarks === 'object' ? openMarks : {};
    var rows = [], bySkill = Object.create(null), skillOrder = [];
    (sessions || []).forEach(function (s) {
      if (!s || !s.readAlong || !Array.isArray(s.readAlong.byPage) || !s.readAlong.byPage.length) return;
      var date = s.date || dayText(s.finishedLocal || s.startedLocal || '');
      var sid = s.sessionId || s.sid || '';
      var raItems = (s.items || []).filter(function (it) { return it && it.activity === 'read_along'; });
      var bySkillSession = Object.create(null);
      s.readAlong.byPage.forEach(function (pg) {
        var pageNum = pg.page || 1;
        var pageItem = raItems[pageNum - 1] || null;
        var phase = (pageItem && pageItem.phase) || s.phase || '';
        var metaList = (pageItem && Array.isArray(pageItem.questionMeta)) ? pageItem.questionMeta : [];
        (pg.answers || []).forEach(function (ans, ai) {
          var qNum = ans.question || (ai + 1);
          var meta = metaList.filter(function (m) { return m.n === qNum; })[0] || metaList[ai] || null;
          var qId = (meta && meta.id) || ('q' + qNum);
          var kind = (meta && meta.kind) || (ans.result ? 'mc' : 'open');
          var skill = (meta && meta.skill) || '';
          var skillName = (skill && own(COMP_SKILL_NAMES, skill)) ? COMP_SKILL_NAMES[skill] : 'Comprehension';
          var prompt = (meta && meta.prompt) || ('Question ' + qNum + ' (Page ' + pageNum + ')');
          var mKey = openMarkKey(sid, pageNum, qNum, qId);
          var tMark = (kind === 'open' && own(marks, mKey)) ? marks[mKey] : '';
          var helpLevel = (meta && meta.helpLevel != null && isFinite(Number(meta.helpLevel)))
            ? Number(meta.helpLevel)
            : (kind === 'open'
              ? (tMark === 'right' ? 0 : (tMark === 'partly' ? 2 : (tMark === 'not_yet' ? 5 : null)))
              : (ans.result === 'right' ? ((ans.tries && ans.tries > 1) ? Math.min(4, ans.tries - 1) : 0) : (ans.result === 'not_right' ? 5 : null)));
          var row = {
            key: mKey, date: date, sessionId: sid, phase: phase, page: pageNum, question: qNum, id: qId,
            prompt: prompt, skill: skill || 'comprehension', skillName: skillName, kind: kind,
            answer: ans.text || '', result: ans.result || '', tries: ans.tries || null,
            helpMode: (meta && meta.helpMode) || '', helpLevel: helpLevel,
            helpLabel: helpLevel != null ? (COMP_HELP_NAMES[helpLevel] || '') : '',
            stepsSeen: (meta && Array.isArray(meta.stepsSeen)) ? meta.stepsSeen.slice() : [],
            source: (meta && meta.source) || '', teacherMark: tMark,
          };
          rows.push(row);
          if (helpLevel != null) {
            var skKey = row.skill;
            var sk = bySkill[skKey];
            if (!sk) {
              sk = bySkill[skKey] = { skill: skKey, name: skillName, items: 0, rightNoHelp: 0, levelSum: 0, levelCounts: Object.create(null), series: [] };
              skillOrder.push(sk);
            }
            sk.items++;
            if (helpLevel === 0) sk.rightNoHelp++;
            sk.levelSum += helpLevel;
            sk.levelCounts[helpLevel] = (sk.levelCounts[helpLevel] || 0) + 1;
            var sb = bySkillSession[skKey];
            if (!sb) sb = bySkillSession[skKey] = { date: date, sessionId: sid, phase: phase, items: 0, rightNoHelp: 0, levelSum: 0 };
            sb.items++;
            if (helpLevel === 0) sb.rightNoHelp++;
            sb.levelSum += helpLevel;
          }
        });
      });
      Object.keys(bySkillSession).forEach(function (skKey) {
        var b = bySkillSession[skKey];
        bySkill[skKey].series.push({
          date: b.date, sessionId: b.sessionId, phase: b.phase, items: b.items, rightNoHelp: b.rightNoHelp,
          pctNoHelp: b.items ? Math.round(b.rightNoHelp / b.items * 100) : 0,
          avgHelpLevel: b.items ? Math.round(b.levelSum / b.items * 10) / 10 : 0,
        });
      });
    });
    var skills = skillOrder.map(function (sk) {
      var pctNoHelp = sk.items ? Math.round(sk.rightNoHelp / sk.items * 100) : 0;
      var avgHelpLevel = sk.items ? Math.round(sk.levelSum / sk.items * 10) / 10 : 0;
      var topLvl = 0, topN = 0;
      [1, 2, 3, 4, 5].forEach(function (lvl) {
        var n = sk.levelCounts[lvl] || 0;
        if (n > topN) { topN = n; topLvl = lvl; }
      });
      var rest = topLvl ? (' Most needed ' + COMP_HELP_SHORT[topLvl] + '.') : ' All right with no help.';
      sk.series.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      return {
        skill: sk.skill, name: sk.name, items: sk.items, rightNoHelp: sk.rightNoHelp,
        pctNoHelp: pctNoHelp, avgHelpLevel: avgHelpLevel, typicalHelp: topLvl ? COMP_HELP_SHORT[topLvl] : '',
        summaryLine: sk.name + ': ' + sk.rightNoHelp + ' of ' + sk.items + ' with no help.' + rest,
        series: sk.series,
      };
    });
    return { questions: rows, skills: skills };
  }
  function readAlongComprehensionCsv(sessions, learnerLabel, openMarks) {
    var rep = readAlongComprehensionReport(sessions, openMarks);
    var header = ['student', 'date', 'phase', 'page', 'skill', 'type', 'prompt', 'answer', 'result', 'help_level', 'help_label', 'tries', 'teacher_mark'];
    var lines = [header.map(csvCell).join(',')];
    rep.questions.forEach(function (r) {
      lines.push([
        text(learnerLabel, 60), r.date, r.phase, r.page, r.skillName, r.kind, r.prompt, r.answer,
        r.result, r.helpLevel == null ? '' : r.helpLevel, r.helpLabel, r.tries == null ? '' : r.tries, r.teacherMark,
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }
  var COMP_DI_CUES = {
    main_idea: {
      label: 'Main idea',
      model: 'My turn: Name who or what the whole passage is mostly about, then say the big point in one short sentence.',
      lead: 'Together: Check whether each sentence supports that big point or is just one small detail.',
      test: 'Your turn: Tell the main idea in your own words before reading the choices.',
    },
    key_detail: {
      label: 'Key detail',
      model: 'My turn: Find key words in the question, then point straight to the sentence in the passage that proves the answer.',
      lead: 'Together: Read the proof sentence aloud and match it to the best choice.',
      test: 'Your turn: Point to the sentence that proves your answer first, then choose.',
    },
    sequence: {
      label: 'Sequence',
      model: 'My turn: Track First, Next, and Last events by scanning for time words (first, then, after, finally).',
      lead: 'Together: Put the first two events in order while checking the passage.',
      test: 'Your turn: Order the events and verify each step against the passage.',
    },
    vocabulary_in_context: {
      label: 'Vocabulary in context',
      model: 'My turn: Re-read the sentence before and after the target word, then try plugging in a plain synonym.',
      lead: 'Together: Test each choice inside the sentence to hear which one makes sense.',
      test: 'Your turn: Name the sentence clue that helped you pick the meaning.',
    },
    inference: {
      label: 'Inference',
      model: 'My turn: Combine one clue from the passage with what you already know: "The text says ___, so I can tell ___."',
      lead: 'Together: Point to the text clue first, then connect it to the conclusion.',
      test: 'Your turn: Give your answer and name the clue from the passage that supports it.',
    },
    authors_purpose: {
      label: 'Author\'s purpose',
      model: 'My turn: Ask whether the author is mostly teaching facts (inform), telling a story (entertain), or trying to convince (persuade).',
      lead: 'Together: Find two wording clues in the passage that show the author\'s goal.',
      test: 'Your turn: Name the author\'s purpose and point to one clue from the text.',
    },
    comprehension: {
      label: 'Comprehension',
      model: 'My turn: Pause after each paragraph to summarize what happened in one clear sentence.',
      lead: 'Together: Look back at the highlighted evidence sentence before choosing an answer.',
      test: 'Your turn: Point to the part of the passage that supports your answer.',
    },
  };
  function readAlongComprehensionGuide(compReport) {
    var rep = compReport && typeof compReport === 'object' ? compReport : null;
    if (!rep) {
      return { hasData: false, focusSkills: [], summaryLine: '', disclaimer: 'Based on classroom Read-Along comprehension items only; not a standardized reading score.' };
    }
    var skills = Array.isArray(rep.skills) ? rep.skills : [];
    var questions = Array.isArray(rep.questions) ? rep.questions : [];
    var seen = Object.create(null);
    var focus = [];
    skills.forEach(function (sk) {
      if (!sk || !sk.items) return;
      var needsHelp = sk.pctNoHelp < 80 || sk.avgHelpLevel >= 2;
      if (!needsHelp) return;
      var k = String(sk.skill || 'comprehension');
      seen[k] = true;
      var cue = own(COMP_DI_CUES, k) ? COMP_DI_CUES[k] : COMP_DI_CUES.comprehension;
      focus.push({
        skill: k,
        name: sk.name || cue.label,
        items: sk.items,
        rightNoHelp: sk.rightNoHelp,
        pctNoHelp: sk.pctNoHelp,
        avgHelpLevel: sk.avgHelpLevel,
        model: cue.model,
        lead: cue.lead,
        test: cue.test,
      });
    });
    questions.forEach(function (q) {
      if (!q || q.kind !== 'open') return;
      if (q.teacherMark !== 'not_yet' && q.teacherMark !== 'partly') return;
      var k = String(q.skill || 'comprehension');
      if (seen[k]) return;
      seen[k] = true;
      var cue = own(COMP_DI_CUES, k) ? COMP_DI_CUES[k] : COMP_DI_CUES.comprehension;
      focus.push({
        skill: k,
        name: q.skillName || cue.label,
        items: 1,
        rightNoHelp: 0,
        pctNoHelp: 0,
        avgHelpLevel: q.teacherMark === 'not_yet' ? 5 : 2,
        model: cue.model,
        lead: cue.lead,
        test: cue.test,
      });
    });
    focus.sort(function (a, b) {
      return (b.avgHelpLevel - a.avgHelpLevel) || (a.pctNoHelp - b.pctNoHelp) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    });
    var summaryLine = focus.length
      ? ('Prioritize Direct Instruction modeling on: ' + focus.slice(0, 3).map(function (f) { return f.name + ' (' + f.rightNoHelp + ' of ' + f.items + ' right with no help)'; }).join('; ') + '.')
      : '';
    return {
      hasData: focus.length > 0,
      focusSkills: focus,
      summaryLine: summaryLine,
      disclaimer: 'Based on classroom Read-Along comprehension items only; not a standardized reading score.',
    };
  }
  function groupHelpNeededReport(learners, openMarks) {
    var bySkill = Object.create(null), order = [];
    var addSkill = function (learnerLabel, skName, items, rightNoHelp, typicalHelp) {
      if (!items) return;
      var row = bySkill[skName];
      if (!row) {
        row = bySkill[skName] = { name: skName, students: 0, neededHelp: [], items: 0, rightNoHelp: 0, typicalCounts: Object.create(null) };
        order.push(row);
      }
      row.students++;
      row.items += items;
      row.rightNoHelp += rightNoHelp;
      if (rightNoHelp < items && row.neededHelp.indexOf(learnerLabel) < 0) row.neededHelp.push(learnerLabel);
      if (typicalHelp) row.typicalCounts[typicalHelp] = (row.typicalCounts[typicalHelp] || 0) + 1;
    };
    (learners || []).forEach(function (learner) {
      if (!learner || !Array.isArray(learner.sessions)) return;
      var label = text(learner.label || NO_NAME, 60) || NO_NAME;
      var hr = helpNeededReport(learner.sessions);
      (hr && hr.skills || []).forEach(function (sk) { addSkill(label, sk.name, sk.items, sk.rightNoHelp, sk.typicalHelp); });
      var cr = readAlongComprehensionReport(learner.sessions, openMarks);
      (cr && cr.skills || []).forEach(function (sk) {
        if (sk.skill && sk.skill !== 'comprehension') addSkill(label, sk.name + ' (Read-Along)', sk.items, sk.rightNoHelp, sk.typicalHelp);
      });
    });
    return order.map(function (r) {
      var topStep = '', topN = 0;
      Object.keys(r.typicalCounts).forEach(function (k) { if (r.typicalCounts[k] > topN) { topN = r.typicalCounts[k]; topStep = k; } });
      return {
        name: r.name,
        students: r.students,
        rightNoHelp: r.rightNoHelp,
        items: r.items,
        mostCommonStep: topStep || 'None',
        neededHelp: r.neededHelp.slice(),
      };
    });
  }
  var DYNAMIC_DISCLAIMER = 'This shows how the student responded to brief, scripted teaching. It is not a standardized dynamic assessment and has no published reference group yet. Use it with other evidence, never alone for eligibility.';
  var TEACH_SUPPORT_LABELS = {
    contrast_pair: 'contrast pair',
    throat_buzz: 'throat buzz',
    stretch_sound: 'stretch sound',
    short_vowel: 'short vowel cue',
    mouth_contrast: 'mouth contrast',
    box_highlight: 'sound spot',
    l1_bridge: 'home-language bridge',
    mouth_tip: 'mouth tip',
    key_word: 'key word',
    say_with_me: 'say it with me',
    your_turn: 'your turn',
    // 2026-12-07 (round 3): the teaching moment said the whole word (Blend Sounds: each sound, then the word; Break it Down: the word, then each sound).
    word_model: 'whole word modelled',
  };

  // 2026-12-07 (Packets direct-instruction review A1-A3, B3, B5, B9, D). One name per thing, as a teacher reads it.
  var HELP_MODE_NAMES = { dynamic: 'Dynamic check', practice: 'Guided practice', guided: 'Guided practice', custom: 'Choose myself' };
  var HELP_FORMAT_NAMES = { graduated: 'Help as they go', sandwich: 'Try, teach, try again' };
  // What kind of word a follow-up item used. "posttest" is an ordinary later item of the list that asked for the taught sound.
  var FOLLOWUP_KIND_LABELS = { near: 'a close word', farther: 'a different word', 'made-up': 'made-up word', posttest: 'a later list word' };
  var OUTCOME_LABELS = { held: 'Held', partly: 'Partly', not_yet: 'Not yet', no_followup: 'Taught, not checked' };
  var OUTCOME_LEGEND = 'Held: every follow-up item right alone. Partly: some. Not yet: none. Right alone means right on the first try with no help.';
  var MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // 2026-12-07 (round 4): the step-by-step helps by the names the student file shows, in the order the file gives
  // them (STEP_STUDENT_LABELS and FULL_STEPS in word_sounds_take_home_loader.js), and the two kinds of teaching.
  var HELP_STEP_NAMES = { again: 'Listen again', slower: 'Slower', cue: 'Here is the first sound', model: 'Watch and listen' };
  var HELP_STEP_ORDER = ['again', 'slower', 'cue', 'model'];
  var TEACH_KIND_NAMES = { full: 'Full teaching', short: 'Short reminder' };
  var HELP_BLOCK_TITLE = 'Which help came before a right answer';
  // Under this many showings of a help, its two counts are given with no comment.
  var HELP_COMMENT_MIN = 3;
  function timesText(n) { return n + (n === 1 ? ' time' : ' times'); }
  // A plain statement of the two counts of one help: never a percentage, never that the help "works".
  function helpComment(shown, nextRight) {
    if (shown < HELP_COMMENT_MIN) return '';
    if (nextRight === shown) return 'That is every time it was shown.';
    if (nextRight === 0) return 'That is none of the times it was shown.';
    if (nextRight * 2 > shown) return 'That is more than half of the times it was shown.';
    if (nextRight * 2 === shown) return 'That is half of the times it was shown.';
    return 'That is fewer than half of the times it was shown.';
  }
  function followupKindLabel(type) { return own(FOLLOWUP_KIND_LABELS, type) ? FOLLOWUP_KIND_LABELS[type] : FOLLOWUP_KIND_LABELS.posttest; }
  // "Dec 3" from 2026-12-03, as the results page writes a day; '' when the day is not known.
  function shortDay(day, withYear) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(scalar(day));
    var month = m ? Number(m[2]) : 0;
    return month >= 1 && month <= 12 ? MONTHS_SHORT[month - 1] + ' ' + Number(m[3]) + (withYear ? ', ' + m[1] : '') : '';
  }
  function plainList(list) { return list.length <= 1 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  function slashSounds(list) { return list.map(function (s) { return '/' + s + '/'; }).join(', '); }
  function teachCountText(full, short) {
    var n = full + short;
    if (!n) return 'no teaching moment';
    if (n === 1) return short ? 'taught once (a short reminder)' : 'taught once';
    if (n === 2 && short === 1) return 'taught 2 times (the second was a short reminder)';
    return 'taught ' + n + ' times' + (short ? ' (' + short + (short === 1 ? ' short reminder)' : ' short reminders)') : '');
  }
  // 2026-12-07 (round 3): how a sound was taught in one session, for the per-sound history.
  var DATE_NOT_SAVED = 'date not saved';
  function taughtHowText(full, short, adult) {
    var bits = [];
    if (full > 0) bits.push(full === 1 ? 'in full' : 'in full ' + full + ' times');
    if (short > 0) bits.push(short === 1 ? 'a short reminder' : short + ' short reminders');
    if (adult > 0) bits.push('then left for an adult');
    if (!bits.length) return 'not taught here (follow-up items only)';
    if (!full && !short) return 'left for an adult';
    return bits.join(', ');
  }
  function followupResultText(row) {
    return row.rightAlone ? 'right alone' : (row.correct ? ('needed ' + row.helps + (row.helps === 1 ? ' help' : ' helps')) : 'not yet');
  }
  // A link into the maker for one sound (the link contract of 2026-12-07):
  // packets-make.html#sound=<s>&help=dynamic&format=<graduated|sandwich>&confused=<s>&activity=<id>[,<id>]&script=1
  // entry: { sound, format, confused, activities }. Every part is checked here and encoded; a part that is not a known
  // value is left out, and '' comes back when the sound itself is not usable.
  function dynamicMakerLink(entry, options) {
    var e = entry && typeof entry === 'object' ? entry : {};
    var sound = soundKey(e.sound);
    if (!sound) return '';
    var bits = ['sound=' + encodeURIComponent(sound), 'help=dynamic'];
    var format = text(e.format, 12).toLowerCase();
    if (format === 'graduated' || format === 'sandwich') bits.push('format=' + encodeURIComponent(format));
    var confused = soundKey(e.confused);
    if (confused && confused !== sound) bits.push('confused=' + encodeURIComponent(confused));
    var acts = [];
    (Array.isArray(e.activities) ? e.activities : []).slice(0, 8).forEach(function (a) {
      var id = idOf(a, 40);
      if (own(TEACHABLE_ACTIVITIES, id) && acts.indexOf(id) < 0) acts.push(id);
    });
    if (acts.length) bits.push('activity=' + acts.map(encodeURIComponent).join(','));
    if (options && options.script) bits.push('script=1');
    // 2026-12-08 (round 6): l1=<code> turns on the maker's sound bridge for that language (the maker checks the code
    // against its own list). The caller passes it only when the student's results name exactly one bridge language.
    var l1 = options ? bridgeCode(options.l1) : '';
    if (l1) bits.push('l1=' + l1);
    return 'packets-make.html#' + bits.join('&');
  }

  // 2026-12-07: the verdict comes from follow-up items only, per taught sound.
  // A follow-up item is a row with part "transfer" or "posttest" for that sound. Its outcome in one session:
  //   held (every follow-up item right alone, at least one answered), partly (some), not_yet (none),
  //   no_followup (taught, no follow-up item answered); needsAdult when a teaching row says teachKind "adult".
  // Nothing here depends on where a row sits in the list: a session that has follow-up rows never counts a
  // "pretest" row as after teaching (older files saved the teaching row out of time order). With more than one
  // session, a sound's outcome is the one of its latest session with teaching, and "sessions" on its row holds
  // every session in date order. The helps in the first and last third of the items are still returned, as
  // information only: they follow where the hard items fell, so no verdict is made from them.
  //
  // 2026-12-07 (round 4), beside all of the above (no field was renamed or removed):
  // Before and after, for one taught sound in one session. "Before" reads only the packet's own questions (never a
  //   follow-up item, a teaching row or an unscored item) answered before the sound's first teaching moment in that
  //   session: the rows above its first teaching row. In Try, teach, try again every first-pass question was answered
  //   before any teaching, so all of them count wherever an older file saved the teaching row.
  //     Find Sounds asks for one sound: its questions for the sound are counted, and how many were right alone.
  //     Any other activity asks for a whole word, so a right answer is not about one sound: only a question that
  //     was not right alone and whose miss points to the sound (missedSound, or the teaching moment it led to) is
  //     counted, as a miss.
  //   "After" is the sound's follow-up items of the same session, as the verdict counts them. The two counts are
  //   given side by side and never joined. When nothing is known about the sound before teaching, no line is made.
  // Which help came before a right answer, for the student (every session added up): each step in stepsSeen is one
  //   showing; the very next try was right only for the last step shown on an item that ended right (a further
  //   step means the try after the earlier one was missed). The last step of an item that led to a teaching moment
  //   was that teaching moment, so it is counted under the kind of teaching and not as "Watch and listen". A
  //   follow-up item is counted under the latest teaching of its sound that came before it in the session.
  function dynamicResponsivenessReport(sessions) {
    var parts = { pretest: [], teaching: [], posttest: [], transfer: [] };
    var coreItems = [];
    var teachBySound = Object.create(null);
    var soundOrder = [];
    var hasDynamic = false;
    var afterTeachingRightAlone = 0, afterTeachingTotal = 0;
    // Try, teach, try again sessions are counted apart from the others: their two numbers are different item sets.
    var sandwichSessions = 0, sandwichTaught = 0, beforeRight = 0, beforeTotal = 0, afterRight = 0, afterTotal = 0;
    var otherFollowRight = 0, otherFollowTotal = 0, otherTaught = 0;
    var modeLabels = [], adultFlags = 0, sessionLogs = [];
    var missedBySound = Object.create(null), missedOrder = [];
    // 2026-12-07 (round 4): which help came before a right answer, every session added up.
    var stepCounts = Object.create(null), stepIds = [], helpSessions = 0;
    var teachKindCounts = {
      full: { given: 0, onItemShown: 0, onItemNextRight: 0, followRight: 0, followTotal: 0 },
      short: { given: 0, onItemShown: 0, onItemNextRight: 0, followRight: 0, followTotal: 0 },
    };

    var helpsCountOf = function (it) {
      if (Array.isArray(it.stepsSeen) && it.stepsSeen.length) return it.stepsSeen.length;
      if (it.helpLevel === 5 && Array.isArray(it.stepsSeen) && it.stepsSeen.length === 0 && (it.part === 'pretest' || it.part === 'posttest')) return 0;
      if (it.helpLevel != null && isFinite(Number(it.helpLevel))) {
        var lvl = Number(it.helpLevel);
        return lvl === 0 ? 0 : Math.min(4, lvl);
      }
      return it.firstTry ? 0 : (it.tries > 1 ? Math.min(4, it.tries - 1) : (it.correct ? 0 : 1));
    };
    var ensureSound = function (sound) {
      var k = text(sound, 16).toLowerCase();
      if (!k) return null;
      if (!teachBySound[k]) {
        teachBySound[k] = { sound: k, times: 0, fullTimes: 0, shortTimes: 0, adultFlags: 0, pickedBy: Object.create(null), supports: [], transfers: [] };
        soundOrder.push(k);
      }
      return teachBySound[k];
    };
    // One sound in one session: how it was taught there and its follow-up items there.
    var sessionRecOf = function (log, k) {
      if (!log.recs[k]) {
        log.recs[k] = { full: 0, short: 0, adult: 0, pickedBy: Object.create(null), follow: [], teachActs: [] };
        log.order.push(k);
      }
      return log.recs[k];
    };
    var recordTeach = function (log, sound, picked, supportsList, kind, activity) {
      var row = ensureSound(sound);
      if (!row) return;
      var rec = sessionRecOf(log, row.sound);
      if (kind === 'adult') { row.adultFlags++; rec.adult++; adultFlags++; }
      else {
        row.times++;
        if (kind === 'short') { row.shortTimes++; rec.short++; } else { row.fullTimes++; rec.full++; }
      }
      var p = text(picked, 16).toLowerCase();
      if (p) {
        row.pickedBy[p] = (row.pickedBy[p] || 0) + 1;
        rec.pickedBy[p] = (rec.pickedBy[p] || 0) + 1;
      }
      (Array.isArray(supportsList) ? supportsList : []).forEach(function (sup) {
        var cleanSup = text(sup, 32);
        if (cleanSup && row.supports.indexOf(cleanSup) < 0) row.supports.push(cleanSup);
      });
      var act = idOf(activity, 40);
      if (own(TEACHABLE_ACTIVITIES, act) && rec.teachActs.indexOf(act) < 0) rec.teachActs.push(act);
    };
    var pickedList = function (map) {
      return Object.keys(map).map(function (p) { return { sound: p, times: map[p] }; })
        .sort(function (a, b) { return (b.times - a.times) || (a.sound < b.sound ? -1 : 1); });
    };
    // The rows this report reads: sound skills items of a file that gives help. Never a Check, never a read-along page.
    var usable = function (it) {
      if (!it || typeof it !== 'object') return false;
      var isSoundHelp = !!(it.helpMode && it.helpMode !== 'check') || it.part === 'teaching' || it.part === 'transfer' || !!(it.teach && it.teach.sound);
      if (!isSoundHelp && it.helpLevel == null) return false;
      return it.activity !== 'read_along' && it.helpMode !== 'check';
    };
    // In date order, whatever order the sessions came in (the per-sound history below reads in this order).
    var ordered = (Array.isArray(sessions) ? sessions : []).map(function (s, i) {
      var ok = !!s && Array.isArray(s.items);
      // 2026-12-07 (round 3): a date is the one the result itself saved (from the student's device). A date taken
      // from the file on disk (dateFromFile) is when the file was copied or saved, so it is never used here.
      var day = ok && s.dateFromFile !== true ? (dayText(s.date) || dayText(s.finishedLocal || s.startedLocal || '')) : '';
      return { s: s, i: i, ok: ok, day: day, start: ok && day && Number(s.start) > 0 ? Number(s.start) : 0 };
    }).filter(function (e) { return e.ok; });
    // Dated sessions in date order; then the ones with no saved date, in the order they were loaded.
    ordered.sort(function (a, b) {
      if (!a.day !== !b.day) return a.day ? -1 : 1;
      return (a.day < b.day ? -1 : a.day > b.day ? 1 : 0) || (a.start - b.start) || (a.i - b.i);
    });

    // 2026-12-07 (round 3): a result collected by QR code may hold a follow-up item with no word (the words that did
    // not fit one code). The report says so in words, and where the words are.
    var qrWordsMissing = false;
    ordered.forEach(function (entry) {
      var s = entry.s;
      var rows = s.items.filter(usable);
      if (!rows.length) return;
      hasDynamic = true;
      var hasExplicitTeachRows = rows.some(function (it) { return it.part === 'teaching'; });
      var hasPosttestRows = rows.some(function (it) { return it.part === 'posttest'; });
      var hasTransferRows = rows.some(function (it) { return it.part === 'transfer'; });
      var hasFollowRows = hasPosttestRows || hasTransferRows;
      // Which format the session was. Try, teach, try again gives no help on an item, so no item has a help step or a
      // teaching moment of its own; Help as they go teaches on the item that was missed.
      var isDynamicMode = rows.some(function (it) { return it.helpMode === 'dynamic'; });
      var helpOnItems = rows.some(function (it) {
        return it.part !== 'teaching' && ((Array.isArray(it.stepsSeen) && it.stepsSeen.length > 0) || !!(it.teach && it.teach.sound));
      });
      var missWithNoHelp = rows.some(function (it) {
        return it.helpMode === 'dynamic' && it.part === 'pretest' && it.helpLevel === 5 && Array.isArray(it.stepsSeen) && it.stepsSeen.length === 0;
      });
      var isSandwich = isDynamicMode && !hasTransferRows && !helpOnItems && (hasPosttestRows || missWithNoHelp);
      var format = isSandwich ? 'sandwich' : (isDynamicMode && helpOnItems ? 'graduated' : '');
      rows.forEach(function (it) {
        var mode = text(it.helpMode, 20).toLowerCase();
        if (!own(HELP_MODE_NAMES, mode)) return;
        var label = HELP_MODE_NAMES[mode] + (mode === 'dynamic' && format ? ' (' + HELP_FORMAT_NAMES[format] + ')' : '');
        if (modeLabels.indexOf(label) < 0) modeLabels.push(label);
      });
      // The sounds taught anywhere in this session (read first, so a follow-up row is matched wherever the teaching row sits).
      var taughtHere = Object.create(null);
      rows.forEach(function (it) {
        var k0 = '';
        if (it.part === 'teaching') k0 = text(it.taughtSound || (it.teach && it.teach.sound) || it.target || '', 16).toLowerCase();
        else if (!hasExplicitTeachRows && it.teach && it.teach.sound) k0 = text(it.teach.sound, 16).toLowerCase();
        if (k0) taughtHere[k0] = true;
      });
      var log = { day: entry.day, sessionId: text(s.sessionId || s.sid, 64), format: format, recs: Object.create(null), order: [],
        asked: Object.create(null), missed: Object.create(null), missedOrder: [], before: Object.create(null) };
      // 2026-12-07 (round 4): where each sound was first taught in this session, as a place in the rows: only what
      // was answered above it is "before teaching". An "adult" row is a flag, not a teaching moment.
      var firstTaughtAt = Object.create(null);
      rows.forEach(function (it, at) {
        var k1 = '', cut = at;
        if (it.part === 'teaching') {
          if (it.teachKind !== 'adult') k1 = text(it.taughtSound || (it.teach && it.teach.sound) || it.target || '', 16).toLowerCase();
        } else if (!hasExplicitTeachRows && it.teach && it.teach.sound && !it.practice && it.attempted !== false) {
          // An older file with no teaching rows: the question was answered first, then the sound was taught.
          k1 = text(it.teach.sound, 16).toLowerCase();
          cut = at + 1;
        }
        if (k1 && firstTaughtAt[k1] == null) firstTaughtAt[k1] = cut;
      });
      // The kind of the teaching moment an item led to: its teaching row is saved right under it.
      var teachKindAfter = function (at, sound) {
        var want = text(sound, 16).toLowerCase();
        for (var j = at + 1; j < rows.length && rows[j].part === 'teaching'; j++) {
          var near = rows[j];
          if (near.teachKind === 'adult') continue;
          if (text(near.taughtSound || (near.teach && near.teach.sound) || near.target || '', 16).toLowerCase() === want) return near.teachKind === 'short' ? 'short' : 'full';
        }
        return 'full';
      };
      // The kind of the latest teaching of each sound so far in this session, as the rows are read.
      var lastKind = Object.create(null);
      var sessionHadHelp = false;
      var sawTeachingYet = false;
      var sessionTaught = Object.create(null);
      var followRight = 0, followTotal = 0, firstRight = 0, firstTotal = 0, taughtCount = 0;
      rows.forEach(function (it, rowAt) {
        if (it.part === 'teaching') {
          sawTeachingYet = true;
          var tSound = it.taughtSound || (it.teach && it.teach.sound) || it.target || '';
          var tKey = text(tSound, 16).toLowerCase();
          if (tKey) sessionTaught[tKey] = true;
          var pSound = it.pickedSound || (it.teach && it.teach.picked) || '';
          var supList = Array.isArray(it.supportsUsed) && it.supportsUsed.length ? it.supportsUsed : (it.teach && Array.isArray(it.teach.supports) ? it.teach.supports : []);
          var kind = it.teachKind === 'short' || it.teachKind === 'adult' ? it.teachKind : 'full';
          // An "adult" row is a flag, not a teaching moment: nothing was taught there.
          if (kind !== 'adult') {
            parts.teaching.push({ word: it.word || '', activity: it.activity || '', sound: tSound, picked: pSound, supports: supList.slice(), kind: kind });
            taughtCount++;
            if (tKey) {
              teachKindCounts[kind].given++;
              lastKind[tKey] = kind;
              sessionHadHelp = true;
            }
          }
          recordTeach(log, tSound, pSound, kind === 'adult' ? [] : supList, kind, it.activity);
          return;
        }
        // Not graded, or never answered (the student stopped before it): not evidence either way.
        if (it.practice || it.attempted === false) return;
        var helps = helpsCountOf(it);
        var rightAlone = it.correct === true && (it.helpLevel === 0 || (it.helpLevel == null && it.firstTry === true));
        var triggeredTeachHere = !!(it.teach && it.teach.sound);
        // The teaching this item itself led to comes after its answer: a follow-up item is counted under the
        // teaching that came before it.
        var ownTeachKey = '', kindBeforeOwn = '';
        if (!hasExplicitTeachRows && triggeredTeachHere) {
          sawTeachingYet = true;
          var fKey = text(it.teach.sound, 16).toLowerCase();
          if (fKey) sessionTaught[fKey] = true;
          var fallbackSup = Array.isArray(it.teach.supports) ? it.teach.supports : [];
          parts.teaching.push({ word: it.word || '', activity: it.activity || '', sound: it.teach.sound, picked: it.teach.picked || '', supports: fallbackSup.slice(), kind: 'full' });
          taughtCount++;
          recordTeach(log, it.teach.sound, it.teach.picked, fallbackSup, 'full', it.activity);
          if (fKey) {
            ownTeachKey = fKey;
            kindBeforeOwn = lastKind[fKey] || '';
            teachKindCounts.full.given++;
            lastKind[fKey] = 'full';
            sessionHadHelp = true;
          }
        }
        // Which help came before a right answer: each step shown on this item is one showing. Only the last step
        // shown can be followed by a right try: a further step means the try after the earlier one was missed.
        var seenSteps = Array.isArray(it.stepsSeen) ? it.stepsSeen : [];
        seenSteps.forEach(function (rawStep, si) {
          var stepId = idOf(rawStep, 20);
          if (!stepId) return;
          var nextRight = si === seenSteps.length - 1 && it.correct === true;
          sessionHadHelp = true;
          if (stepId === 'model' && triggeredTeachHere) {
            // In a file that teaches, this last step was the teaching moment, not "Watch and listen".
            var onItem = teachKindCounts[teachKindAfter(rowAt, it.teach.sound)];
            onItem.onItemShown++;
            if (nextRight) onItem.onItemNextRight++;
            return;
          }
          if (!stepCounts[stepId]) {
            stepCounts[stepId] = { shown: 0, nextRight: 0 };
            stepIds.push(stepId);
          }
          stepCounts[stepId].shown++;
          if (nextRight) stepCounts[stepId].nextRight++;
        });
        if (it.part === 'transfer' || it.part === 'posttest') {
          var isTransfer = it.part === 'transfer';
          // A follow-up row names its taught sound. Only an older Find Sounds row with none is read from its target:
          // the target of a Blend Sounds or Break it Down follow-up item is a word, not a sound.
          var wordTarget = it.activity === 'blending' || it.activity === 'segmentation';
          var fSound = text(it.taughtSound || (isTransfer && !wordTarget ? it.target : ''), 16).toLowerCase();
          if (!fSound && it.activity === 'isolation') {
            var ownTarget = text(it.target, 16).toLowerCase();
            if (ownTarget && taughtHere[ownTarget]) fSound = ownTarget;
          }
          var fType = it.transferType || (isTransfer ? 'near' : 'posttest');
          var fRow = {
            word: it.word || '',
            taughtSound: fSound,
            transferType: fType,
            kindLabel: followupKindLabel(fType),
            correct: !!it.correct,
            rightAlone: rightAlone,
            helps: helps,
            helpLevel: it.helpLevel,
            itemsAfterTeaching: it.itemsAfterTeaching != null ? it.itemsAfterTeaching : null,
            part: it.part,
            activity: idOf(it.activity, 40),
            taughtFrom: own(TEACHABLE_ACTIVITIES, it.taughtFrom) ? it.taughtFrom : '',
            date: log.day,
            sessionId: log.sessionId,
          };
          fRow.text = ((it.word || '') + ' ' + followupResultText(fRow)).trim();
          if (!it.word && Number(s.qrShort) >= 2) qrWordsMissing = true;
          if (isTransfer) parts.transfer.push(fRow);
          else parts.posttest.push(it);
          // A follow-up item that was missed so far that it led to teaching again still counts: it was not right alone.
          afterTeachingTotal++;
          followTotal++;
          if (rightAlone) { afterTeachingRightAlone++; followRight++; }
          var sEntry = fSound ? ensureSound(fSound) : null;
          if (sEntry) {
            sEntry.transfers.push(fRow);
            sessionRecOf(log, sEntry.sound).follow.push(fRow);
          }
          // Round 4: this follow-up item, under the kind of the latest teaching of its sound that came before it.
          var afterKind = fSound ? (fSound === ownTeachKey ? kindBeforeOwn : (lastKind[fSound] || '')) : '';
          if (afterKind && own(teachKindCounts, afterKind)) {
            teachKindCounts[afterKind].followTotal++;
            if (rightAlone) teachKindCounts[afterKind].followRight++;
          }
          if (!isTransfer) coreItems.push({ word: it.word || '', helps: helps, rightAlone: rightAlone, correct: !!it.correct, helpLevel: it.helpLevel });
          return;
        }
        parts.pretest.push(it);
        firstTotal++;
        if (rightAlone) firstRight++;
        // Only a file with no parts at all (saved before the parts were written) is read by row order: a later item
        // with the taught sound counts as after teaching. A row the file itself calls "pretest" never does.
        if (!it.part && !hasFollowRows && sawTeachingYet && !triggeredTeachHere) {
          var itemSnds = (it.activity === 'isolation' || it.activity === 'manipulation') && it.target
            ? [text(it.target, 16).toLowerCase()]
            : (Array.isArray(it.phonemes) && it.phonemes.length ? it.phonemes.map(function (p) { return text(p, 16).toLowerCase(); }) : [text(it.target, 16).toLowerCase()]);
          var matchesTaught = itemSnds.some(function (sk) { return !!(sk && sessionTaught[sk]); });
          if (matchesTaught) {
            afterTeachingTotal++;
            if (rightAlone) afterTeachingRightAlone++;
          }
        }
        // Find Sounds items by the sound they asked for: the per-sound history shows them for a session that did not teach the sound.
        var askedKey = it.activity === 'isolation' ? soundKey(it.target) : '';
        if (askedKey) {
          var asked = log.asked[askedKey] || (log.asked[askedKey] = { right: 0, total: 0 });
          asked.total++;
          if (rightAlone) asked.right++;
        }
        // A miss, by the sound it points to: named below when the sound was not taught.
        if (it.correct !== true) {
          var missKey = soundKey(it.missedSound) || askedKey;
          if (missKey) {
            var miss = log.missed[missKey];
            if (!miss) {
              miss = log.missed[missKey] = { times: 0, pickedBy: Object.create(null), activities: [] };
              log.missedOrder.push(missKey);
            }
            miss.times++;
            var missPicked = soundKey(it.pickedSound);
            if (missPicked && missPicked !== missKey) miss.pickedBy[missPicked] = (miss.pickedBy[missPicked] || 0) + 1;
            var missAct = idOf(it.activity, 40);
            if (own(TEACHABLE_ACTIVITIES, missAct) && miss.activities.indexOf(missAct) < 0) miss.activities.push(missAct);
          }
        }
        coreItems.push({ word: it.word || '', helps: helps, rightAlone: rightAlone, correct: !!it.correct, helpLevel: it.helpLevel, modeledFirst: !!it.modeledFirst });
      });
      if (sessionHadHelp) helpSessions++;
      // Round 4: what is known about each taught sound before its first teaching moment here (the rule is in the
      // note above the function). The words of those questions are kept, to say whether a follow-up word is new.
      Object.keys(firstTaughtAt).forEach(function (k) {
        var cut = firstTaughtAt[k];
        var b = { askedRight: 0, askedTotal: 0, missedBy: Object.create(null), missedActs: [], missedTotal: 0, words: Object.create(null) };
        rows.forEach(function (it, at) {
          if (it.part === 'teaching' || it.part === 'transfer' || it.part === 'posttest' || it.practice || it.attempted === false) return;
          if (!isSandwich && at >= cut) return;
          var word = text(it.word, 40).toLowerCase();
          if (word) b.words[word] = true;
          var alone = it.correct === true && (it.helpLevel === 0 || (it.helpLevel == null && it.firstTry === true));
          if (it.activity === 'isolation' && soundKey(it.target) === k) {
            b.askedTotal++;
            if (alone) b.askedRight++;
            return;
          }
          if (alone) return;
          var pointsTo = soundKey(it.missedSound) || soundKey((it.teach && it.teach.sound) || it.taughtSound);
          if (pointsTo !== k) return;
          var act = idOf(it.activity, 40) || 'unknown';
          if (!b.missedBy[act]) {
            b.missedBy[act] = 0;
            b.missedActs.push(act);
          }
          b.missedBy[act]++;
          b.missedTotal++;
        });
        log.before[k] = b;
      });
      if (isSandwich) {
        sandwichSessions++;
        sandwichTaught += taughtCount;
        beforeRight += firstRight; beforeTotal += firstTotal;
        afterRight += followRight; afterTotal += followTotal;
      } else {
        otherTaught += taughtCount;
        otherFollowRight += followRight; otherFollowTotal += followTotal;
      }
      log.order.forEach(function (k) {
        var rec = log.recs[k];
        rec.total = rec.follow.length;
        rec.right = rec.follow.filter(function (f) { return f.rightAlone; }).length;
        rec.outcome = !rec.total ? 'no_followup' : rec.right === rec.total ? 'held' : rec.right > 0 ? 'partly' : 'not_yet';
        rec.needsAdult = rec.adult > 0;
        // Where the miss that led to teaching happened: the follow-up rows say so (taughtFrom); an older file's
        // teaching rows carry the activity of the missed item.
        var from = [];
        rec.follow.forEach(function (f) { if (f.taughtFrom && from.indexOf(f.taughtFrom) < 0) from.push(f.taughtFrom); });
        rec.fromActs = from.length ? from : rec.teachActs.slice();
        rec.checkedActs = [];
        rec.follow.forEach(function (f) { if (own(TEACHABLE_ACTIVITIES, f.activity) && rec.checkedActs.indexOf(f.activity) < 0) rec.checkedActs.push(f.activity); });
      });
      log.missedOrder.forEach(function (k) {
        if (log.recs[k]) return;
        var from = log.missed[k];
        var into = missedBySound[k];
        if (!into) {
          into = missedBySound[k] = { sound: k, times: 0, pickedBy: Object.create(null), activities: [] };
          missedOrder.push(k);
        }
        into.times += from.times;
        Object.keys(from.pickedBy).forEach(function (p) { into.pickedBy[p] = (into.pickedBy[p] || 0) + from.pickedBy[p]; });
        from.activities.forEach(function (a) { if (into.activities.indexOf(a) < 0) into.activities.push(a); });
      });
      sessionLogs.push(log);
    });

    if (!hasDynamic) return null;

    var avgOf = function (arr) {
      if (!arr.length) return null;
      var sum = arr.reduce(function (acc, r) { return acc + r.helps; }, 0);
      return Math.round(sum / arr.length * 10) / 10;
    };
    var firstThirdAvg = null, lastThirdAvg = null;
    if (coreItems.length >= 3) {
      var third = Math.max(1, Math.floor(coreItems.length / 3));
      firstThirdAvg = avgOf(coreItems.slice(0, third));
      lastThirdAvg = avgOf(coreItems.slice(coreItems.length - third));
    } else if (coreItems.length === 2) {
      firstThirdAvg = coreItems[0].helps;
      lastThirdAvg = coreItems[1].helps;
    } else if (coreItems.length === 1) {
      firstThirdAvg = coreItems[0].helps;
      lastThirdAvg = coreItems[0].helps;
    }

    var actNames = function (ids) { return ids.map(function (id) { return activityName(id, ''); }); };
    var years = Object.create(null), yearCount = 0;
    sessionLogs.forEach(function (log) { var y = log.day.slice(0, 4); if (y && !years[y]) { years[y] = true; yearCount++; } });
    var dayLabel = function (day) { return shortDay(day, yearCount > 1); };
    // Round 4: before teaching, for one sound in one session, as counts and as a sentence ('' when nothing is known).
    var beforeOf = function (k, log) {
      var b = log.before[k];
      if (!b) return { askedRight: 0, askedTotal: 0, missed: [], missedTotal: 0 };
      return { askedRight: b.askedRight, askedTotal: b.askedTotal, missedTotal: b.missedTotal,
        missed: b.missedActs.map(function (act) { return { activity: act, name: act === 'unknown' ? '' : activityName(act, ''), times: b.missedBy[act] }; }) };
    };
    var beforeTextOf = function (k, before) {
      var bits = [];
      if (before.askedTotal) {
        bits.push(before.askedRight + ' of ' + before.askedTotal + ' ' + activityName('isolation', '') + (before.askedTotal === 1 ? ' question' : ' questions') + ' on /' + k + '/ right alone');
      }
      before.missed.forEach(function (m) {
        var what = m.times + (m.name ? ' ' + m.name : '') + (m.times === 1 ? ' question' : ' questions') + (m.name ? '' : ' in an activity that was not saved');
        bits.push(what + ' missed on /' + k + '/');
      });
      return bits.length ? 'Before teaching: ' + bits.join('; ') + '.' : '';
    };
    // One sound in one session, as the card and the exports say it.
    var entryOf = function (k, log) {
      var rec = log.recs[k];
      var date = log.day, when = dayLabel(date);
      if (!rec) {
        var asked = log.asked[k];
        if (!asked) return null;
        return { date: date, dateLabel: when, dateSaved: !!date, whenText: when || DATE_NOT_SAVED, sessionId: log.sessionId, format: log.format, taught: false, fullTimes: 0, shortTimes: 0, adultFlags: 0,
          taughtHow: 'not taught', resultLabel: 'Not taught', rightText: asked.right + ' of ' + asked.total + ' Find Sounds items for this sound',
          right: asked.right, total: asked.total, outcome: '', needsAdult: false, follow: [], picked: [], fromActivities: [], checkedActivities: [],
          taughtText: 'not taught', followupText: 'Find Sounds items for this sound right alone: ' + asked.right + ' of ' + asked.total + '.', wordsText: '', fromText: '', adultText: '',
          detailText: 'Not taught. Find Sounds items for this sound right alone: ' + asked.right + ' of ' + asked.total + '.',
          lineText: 'Not taught. Find Sounds items for this sound right alone: ' + asked.right + ' of ' + asked.total + '.',
          shortText: (when ? when + ', not taught: ' : 'not taught (' + DATE_NOT_SAVED + '): ') + asked.right + ' of ' + asked.total,
          before: null, beforeText: '', afterText: '', afterWordsNew: false, beforeAfterText: '' };
      }
      // Round 4: the two counts of this session, side by side. Only for a session that taught the sound, and only
      // when something is known about the sound before teaching.
      var taughtInSession = rec.full + rec.short > 0;
      var before = taughtInSession ? beforeOf(k, log) : null;
      var beforeText = before ? beforeTextOf(k, before) : '';
      var wordsBefore = log.before[k] ? log.before[k].words : null;
      // "New words" is said only when every follow-up item has its word and none of them was asked before teaching.
      var afterWordsNew = rec.total > 0 && rec.follow.every(function (f) {
        var fw = text(f.word, 40).toLowerCase();
        return !!fw && !(wordsBefore && wordsBefore[fw]);
      });
      var afterText = !taughtInSession ? '' : !rec.total ? 'After teaching: no follow-up item was answered.'
        : 'After teaching: ' + rec.right + ' of ' + rec.total + ' ' + (afterWordsNew ? (rec.total === 1 ? 'new word' : 'new words') : (rec.total === 1 ? 'follow-up item' : 'follow-up items')) + ' right alone.';
      var beforeAfterText = beforeText ? beforeText + ' ' + afterText : '';
      var taughtText = teachCountText(rec.full, rec.short);
      var followupText = rec.total ? 'Follow-up items right alone: ' + rec.right + ' of ' + rec.total + '.' : 'No follow-up item was answered.';
      // A word a QR code left out is said by its kind alone ("a close word right alone").
      var wordsText = rec.follow.map(function (f) { return (f.word ? f.word + ' (' + f.kindLabel + ')' : f.kindLabel) + ' ' + followupResultText(f); }).join('; ');
      var fromNames = actNames(rec.fromActs), checkedNames = actNames(rec.checkedActs);
      var notChecked = fromNames.filter(function (n) { return checkedNames.indexOf(n) < 0; });
      var fromText = fromNames.length && checkedNames.length && notChecked.length
        ? 'Missed in ' + plainList(fromNames) + ', checked with ' + plainList(checkedNames) + '. ' + plainList(notChecked) + (notChecked.length === 1 ? ' was' : ' were') + ' not checked again.'
        : '';
      var adultText = rec.needsAdult ? 'Teach this one with an adult.' : '';
      var taughtSentence = taughtText.charAt(0).toUpperCase() + taughtText.slice(1) + '.';
      // detailText is the line without the adult flag, for a page that shows the flag as a mark of its own.
      var detailText = [taughtSentence, followupText, wordsText ? wordsText + '.' : '', fromText].filter(Boolean).join(' ');
      var lineText = detailText + (adultText ? ' ' + adultText : '');
      var shortText = (rec.full + rec.short > 0 ? 'taught' : 'checked') + (when ? ' ' + when : ' (' + DATE_NOT_SAVED + ')') + ': ' + (rec.total ? rec.right + ' of ' + rec.total : 'no follow-up items');
      return { date: date, dateLabel: when, dateSaved: !!date, whenText: when || DATE_NOT_SAVED, taughtHow: taughtHowText(rec.full, rec.short, rec.adult),
        resultLabel: OUTCOME_LABELS[rec.outcome] + (rec.needsAdult ? '. Teach with an adult' : ''), rightText: rec.total ? rec.right + ' of ' + rec.total + ' follow-up items' : 'no follow-up item answered',
        sessionId: log.sessionId, format: log.format, taught: rec.full + rec.short > 0, fullTimes: rec.full, shortTimes: rec.short, adultFlags: rec.adult,
        right: rec.right, total: rec.total, outcome: rec.outcome, needsAdult: rec.needsAdult, follow: rec.follow, picked: pickedList(rec.pickedBy),
        fromActivities: rec.fromActs.slice(), checkedActivities: rec.checkedActs.slice(),
        taughtText: taughtText, followupText: followupText, wordsText: wordsText, fromText: fromText, adultText: adultText, detailText: detailText, lineText: lineText, shortText: shortText,
        before: before, beforeText: beforeText, afterText: afterText, afterWordsNew: afterWordsNew, beforeAfterText: beforeAfterText };
    };

    var taughtRows = soundOrder.map(function (k) {
      var row = teachBySound[k];
      var picked = pickedList(row.pickedBy);
      var speed = null;
      row.transfers.forEach(function (tr, idx) {
        if (!tr.rightAlone) return;
        var d = tr.itemsAfterTeaching != null ? tr.itemsAfterTeaching : (idx + 1);
        if (speed === null || d < speed) speed = d;
      });
      var pieces = ['taught /' + row.sound + '/'].concat(row.transfers.map(function (tr) { return tr.text; }));
      var history = [];
      sessionLogs.forEach(function (log) { var e = entryOf(k, log); if (e) history.push(e); });
      // The latest session that taught the sound or checked it with follow-up items decides its outcome.
      // A session with no saved date is listed last, but when it happened is not known: it gives the outcome only
      // when no dated session taught the sound, and it is never counted as "since then".
      var latestAt = -1;
      history.forEach(function (e, i) { if (e.outcome && e.dateSaved) latestAt = i; });
      if (latestAt < 0) history.forEach(function (e, i) { if (e.outcome) latestAt = i; });
      var latest = latestAt >= 0 ? history[latestAt] : null;
      var sinceRight = 0, sinceTotal = 0, sinceDate = '';
      history.forEach(function (e, i) { if (i > latestAt && !e.outcome && e.dateSaved && latest && latest.dateSaved) { sinceRight += e.right; sinceTotal += e.total; sinceDate = e.dateLabel; } });
      var taughtSessions = history.filter(function (e) { return !!e.outcome; }).length;
      return {
        sound: row.sound,
        times: row.times,
        picked: picked,
        supportsUsed: row.supports.map(function (s) { return own(TEACH_SUPPORT_LABELS, s) ? TEACH_SUPPORT_LABELS[s] : s; }),
        supportKeys: row.supports.slice(),
        transfers: row.transfers,
        transferSpeed: speed,
        rowText: pieces.join(' \u2192 '),
        fullTimes: row.fullTimes,
        shortTimes: row.shortTimes,
        adultFlags: row.adultFlags,
        outcome: latest ? latest.outcome : 'no_followup',
        outcomeLabel: OUTCOME_LABELS[latest ? latest.outcome : 'no_followup'],
        needsAdult: latest ? latest.needsAdult : false,
        followupRight: latest ? latest.right : 0,
        followupTotal: latest ? latest.total : 0,
        format: latest ? latest.format : '',
        fromActivities: latest ? latest.fromActivities.slice() : [],
        checkedActivities: latest ? latest.checkedActivities.slice() : [],
        latestPicked: latest ? latest.picked : [],
        lineText: latest ? '/' + row.sound + '/: ' + latest.lineText : '/' + row.sound + '/',
        sessions: history,
        taughtSessions: taughtSessions,
        sinceRight: sinceRight,
        sinceTotal: sinceTotal,
        sinceText: sinceTotal ? 'Since then' + (sinceDate ? ' (' + sinceDate + ')' : '') + ', with no teaching: ' + sinceRight + ' of ' + sinceTotal + ' Find Sounds items for this sound right alone.' : '',
        historyText: '/' + row.sound + '/: ' + history.map(function (e) { return e.shortText; }).join('; '),
        // Round 4: the two counts of the session that gives the verdict (each session's own are in "sessions").
        before: latest ? latest.before : null,
        beforeText: latest ? latest.beforeText : '',
        afterText: latest ? latest.afterText : '',
        beforeAfterText: latest ? latest.beforeAfterText : '',
      };
    });

    // A sound to work on is one whose follow-up items were not all right alone, or one the file flagged for an adult.
    var workRank = function (r) { return r.outcome === 'not_yet' ? 0 : r.outcome === 'partly' ? 1 : 2; };
    var soundsToWorkOn = taughtRows.filter(function (r) { return r.outcome === 'not_yet' || r.outcome === 'partly' || r.needsAdult; })
      .sort(function (a, b) { return (workRank(a) - workRank(b)) || (b.times - a.times) || (a.sound < b.sound ? -1 : 1); })
      .map(function (r) {
        var confused = '';
        (r.latestPicked.length ? r.latestPicked : r.picked).forEach(function (p) { if (!confused && soundKey(p.sound) && p.sound !== r.sound) confused = p.sound; });
        return { sound: r.sound, times: r.times, picked: r.picked, outcome: r.outcome, outcomeLabel: r.outcomeLabel, needsAdult: r.needsAdult,
          followupRight: r.followupRight, followupTotal: r.followupTotal, format: r.format, confused: confused, activities: r.fromActivities.slice(),
          sinceText: r.sinceText,
          text: '/' + r.sound + '/: ' + (r.followupTotal ? r.followupRight + ' of ' + r.followupTotal + ' follow-up items right alone' : 'no follow-up item answered')
            + (r.needsAdult ? '. Teach this one with an adult' : '') + '.' };
      });

    var missedNotTaught = missedOrder.filter(function (k) { return !teachBySound[k]; }).map(function (k) {
      var m = missedBySound[k];
      return { sound: m.sound, times: m.times, picked: pickedList(m.pickedBy), activities: m.activities.slice() };
    });
    var alsoMissedLine = missedNotTaught.length
      ? (taughtRows.length ? 'Also missed, not taught this time: ' : 'Missed, not taught: ') + slashSounds(missedNotTaught.map(function (m) { return m.sound; })) + '.'
      : '';

    // The headline: the taught sounds by outcome, named. Never a verdict on learning, never a score.
    var outcomeGroups = { held: [], partly: [], not_yet: [], no_followup: [], needsAdult: [] };
    taughtRows.forEach(function (r) {
      outcomeGroups[r.outcome].push(r.sound);
      if (r.needsAdult) outcomeGroups.needsAdult.push(r.sound);
    });
    var description = '';
    if (taughtRows.length) {
      var headline = [];
      ['held', 'partly', 'not_yet', 'no_followup'].forEach(function (key) {
        if (outcomeGroups[key].length) headline.push(OUTCOME_LABELS[key] + ': ' + slashSounds(outcomeGroups[key]) + '.');
      });
      if (outcomeGroups.needsAdult.length) headline.push('Teach with an adult: ' + slashSounds(outcomeGroups.needsAdult) + '.');
      description = headline.join(' ');
    } else {
      var aloneCount = coreItems.filter(function (c) { return c.rightAlone; }).length;
      if (!coreItems.length) description = 'No teaching moment in these results.';
      else if (aloneCount === coreItems.length) description = 'No teaching was needed: ' + (coreItems.length === 1 ? 'the 1 item was right alone.' : 'all ' + coreItems.length + ' items were right alone.');
      else description = 'No teaching moment. ' + aloneCount + ' of ' + coreItems.length + ' items right alone.';
    }

    var pretestRight = parts.pretest.filter(function (p) { return p && p.correct === true && (p.helpLevel === 0 || (p.helpLevel == null && p.firstTry === true)); }).length;
    var posttestRight = parts.posttest.filter(function (p) { return p && p.correct === true && (p.helpLevel === 0 || (p.helpLevel == null && p.firstTry === true)); }).length;

    // The counts under the headline. In Try, teach, try again the two numbers are different sets of items, and each is
    // said for what it is: they are never put side by side as one score that moved.
    var summaryParts = [];
    if (sandwichSessions > 0) {
      var swLead = sandwichSessions > 1 ? 'Try, teach, try again, ' + sandwichSessions + ' sessions added up. ' : '';
      var swAfter = afterTotal > 0
        ? 'After teaching, on new words for the taught sounds: ' + afterRight + ' of ' + afterTotal + ' right alone. These are different words, so the two counts are not one score.'
        : (sandwichTaught > 0 ? 'No follow-up item was answered after teaching.' : 'No teaching moment followed.');
      summaryParts.push(swLead + 'Before teaching: ' + beforeRight + ' of ' + beforeTotal + ' right alone. ' + swAfter);
    }
    if (otherFollowTotal > 0) {
      summaryParts.push((sandwichSessions > 0 ? 'Other sessions: follow-up' : 'Follow-up') + ' items right alone: ' + otherFollowRight + ' of ' + otherFollowTotal + '.');
    } else if (otherTaught > 0) {
      summaryParts.push((sandwichSessions > 0 ? 'Other sessions: no' : 'No') + ' follow-up item was answered after teaching.');
    }
    // Information only (see the note above the function): shown apart from the headline, with no verdict.
    var anyHelps = coreItems.some(function (c) { return c.helps > 0; });
    var helpsLine = anyHelps && firstThirdAvg != null && lastThirdAvg != null && coreItems.length >= 2
      ? 'For information only: ' + firstThirdAvg + ' help steps per item in the first third of the items, ' + lastThirdAvg + ' in the last third. This follows where the hard items fell, so it does not show learning.'
      : '';
    // 2026-12-12: Guided practice with fading (fadeAfter): show modeled-first items alongside faded independent items.
    var modeledCore = coreItems.filter(function (c) { return c.modeledFirst === true; });
    var indepCore = coreItems.filter(function (c) { return c.modeledFirst !== true; });
    var fadingBreakdown = (modeledCore.length > 0 && indepCore.length > 0) ? {
      modeledRight: modeledCore.filter(function (c) { return c.correct; }).length,
      modeledTotal: modeledCore.length,
      independentRightAlone: indepCore.filter(function (c) { return c.rightAlone; }).length,
      independentTotal: indepCore.length,
    } : null;
    var fadingLine = fadingBreakdown
      ? ('Guided fading: ' + fadingBreakdown.modeledRight + ' of ' + fadingBreakdown.modeledTotal + ' right after modeling first \u00b7 '
        + fadingBreakdown.independentRightAlone + ' of ' + fadingBreakdown.independentTotal + ' right alone after modeling faded.')
      : '';

    // Round 4: what the two counts of a taught sound are, said once under the list.
    var anyBeforeAfter = false, anyWholeWordMiss = false;
    taughtRows.forEach(function (r) {
      r.sessions.forEach(function (e) {
        if (!e.beforeAfterText) return;
        anyBeforeAfter = true;
        if (e.before && e.before.missedTotal > 0) anyWholeWordMiss = true;
      });
    });
    var beforeAfterNote = anyBeforeAfter
      ? 'Before teaching counts the packet\'s own questions answered before the sound was first taught in that session. ' + activityName('isolation', '')
        + ' questions ask for one sound, so the count is how many were right alone.'
        + (anyWholeWordMiss ? ' A question that asks for a whole word (such as ' + activityName('blending', '') + ' or ' + activityName('segmentation', '')
          + ') is counted only when it was missed and the miss pointed to the sound: a right answer there is not about one sound.' : '')
        + ' After teaching counts the follow-up items. They are different questions and a different number of them, so the two counts are not one score.'
      : '';

    // Round 4: which help came before a right answer. Counts and plain statements only.
    var helpSteps = HELP_STEP_ORDER.filter(function (id) { return !!stepCounts[id]; })
      .concat(stepIds.filter(function (id) { return HELP_STEP_ORDER.indexOf(id) < 0; }))
      .map(function (id) {
        var c = stepCounts[id];
        var label = own(HELP_STEP_NAMES, id) ? HELP_STEP_NAMES[id] : 'Help step "' + id.replace(/_/g, ' ') + '"';
        var comment = helpComment(c.shown, c.nextRight);
        return { id: id, label: label, shown: c.shown, nextRight: c.nextRight, comment: comment,
          text: label + ': shown ' + timesText(c.shown) + ', the next try was right ' + timesText(c.nextRight) + '.' + (comment ? ' ' + comment : '') };
      });
    var teachingKinds = ['full', 'short'].filter(function (kind) { return teachKindCounts[kind].given > 0 || teachKindCounts[kind].onItemShown > 0; }).map(function (kind) {
      var c = teachKindCounts[kind];
      // A teaching moment whose own row is missing from the file is still known from the item it was given on.
      var given = Math.max(c.given, c.onItemShown);
      return { kind: kind, label: TEACH_KIND_NAMES[kind], given: given, onItemShown: c.onItemShown, onItemNextRight: c.onItemNextRight, followRight: c.followRight, followTotal: c.followTotal,
        text: TEACH_KIND_NAMES[kind] + ': given ' + timesText(given) + '.'
          + (c.onItemShown ? ' The next try on the same question was right ' + c.onItemNextRight + ' of ' + timesText(c.onItemShown) + '.' : '')
          + (c.followTotal ? ' Follow-up items after it: ' + c.followRight + ' of ' + c.followTotal + ' right alone.' : ' No follow-up item was answered after it.') };
    });
    var helpBlock = null, helpBlockLines = [];
    if (helpSteps.length || teachingKinds.length) {
      var helpLead = helpSessions > 1 ? 'The ' + helpSessions + ' sessions with help are added up.' : '';
      var helpNote = 'These counts say what happened. They do not show that a help caused a right answer.'
        + (helpSteps.length ? ' The helps come in a fixed order, and a later help is shown only after the earlier ones were not enough. A try that was missed again, or never made, is not counted as right.' : '')
        + (teachingKinds.some(function (t) { return t.onItemShown > 0; }) ? ' When the last help on a question was a teaching moment, it is listed under the kind of teaching, not under ' + HELP_STEP_NAMES.model + '.' : '')
        + (teachingKinds.length ? ' A follow-up item is counted under the latest teaching of its sound that came before it.' : '');
      helpBlock = { title: HELP_BLOCK_TITLE, lead: helpLead, steps: helpSteps.map(function (h) { return h.text; }),
        teachingLead: teachingKinds.length ? 'Each kind of teaching:' : '', teaching: teachingKinds.map(function (t) { return t.text; }), note: helpNote };
      helpBlockLines = [HELP_BLOCK_TITLE + '.' + (helpLead ? ' ' + helpLead : '')].concat(helpBlock.steps, helpBlock.teaching, [helpNote]);
    }

    return {
      disclaimer: DYNAMIC_DISCLAIMER,
      description: description,
      summaryLine: summaryParts.join(' '),
      firstThirdHelps: firstThirdAvg,
      lastThirdHelps: lastThirdAvg,
      pretestRight: pretestRight,
      pretestTotal: parts.pretest.length,
      posttestRight: posttestRight,
      posttestTotal: parts.posttest.length,
      afterTeachingRightAlone: afterTeachingRightAlone,
      afterTeachingTotal: afterTeachingTotal,
      parts: {
        pretest: parts.pretest.length,
        teaching: parts.teaching.length,
        posttest: parts.posttest.length,
        transfer: parts.transfer.length,
      },
      teachingRecords: parts.teaching,
      transferRecords: parts.transfer,
      taughtRows: taughtRows,
      soundsToWorkOn: soundsToWorkOn,
      // 2026-12-07, beside the fields above (none of those was renamed).
      outcomeGroups: outcomeGroups,
      outcomeLegend: OUTCOME_LEGEND,
      helpsLine: helpsLine,
      fadingBreakdown: fadingBreakdown,
      fadingLine: fadingLine,
      helpModes: modeLabels.slice(),
      modeLine: modeLabels.length ? 'Help used: ' + modeLabels.join(', ') + '.' : '',
      missedNotTaught: missedNotTaught,
      alsoMissedLine: alsoMissedLine,
      adultFlags: adultFlags,
      sessionCount: sessionLogs.length,
      latestNote: taughtRows.some(function (r) { return r.taughtSessions > 1; }) ? 'A sound taught in more than one session is listed by its latest session. Each session is shown below in date order.' : '',
      // 2026-12-07 (round 3): shown with the per-sound history (a sound with more than one session).
      historyNote: taughtRows.some(function (r) { return r.sessions.length > 1; })
        ? 'Dates come from the clock of the student\'s device.' + (sessionLogs.some(function (log) { return !log.day; })
          ? ' A result with no saved date is listed last as "' + DATE_NOT_SAVED + '": when it was done is not known, so it is not counted as the latest session when a dated one taught the sound.' : '')
        : '',
      undatedSessions: sessionLogs.filter(function (log) { return !log.day; }).length,
      wordsNote: qrWordsMissing ? 'Some follow-up words are not shown: this result was collected by QR code, and the words of some items did not fit in the code. Every item is counted. Add the student\'s saved results file to see the words.' : '',
      followupRight: afterRight + otherFollowRight,
      followupTotal: afterTotal + otherFollowTotal,
      testTeachRetest: { sessions: sandwichSessions, beforeRight: beforeRight, beforeTotal: beforeTotal, afterRight: afterRight, afterTotal: afterTotal },
      // 2026-12-07 (round 4), beside the fields above. Each taught row and each of its sessions also has before,
      // beforeText, afterText and beforeAfterText.
      beforeAfterNote: beforeAfterNote,
      helpSteps: helpSteps,
      teachingKinds: teachingKinds,
      helpBlock: helpBlock,
      helpBlockLines: helpBlockLines,
    };
  }

  function groupHelpNeededCsv(learners, openMarks) {
    var rows = groupHelpNeededReport(learners, openMarks);
    var header = ['skill', 'students', 'right_no_help', 'items', 'most_common_step', 'students_needing_help'];
    var lines = [header.map(csvCell).join(',')];
    rows.forEach(function (r) {
      lines.push([
        r.name, r.students, r.rightNoHelp, r.items, r.mostCommonStep,
        r.neededHelp.join('; '),
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // ---------------------------------------------------------------------------
  // 2026-12-12: Closed-loop math teaching response & check error classification
  // ---------------------------------------------------------------------------
  var MATH_DIAG_LABELS = {
    diag_regroup_trade: 'Forgot to trade/regroup base-ten blocks',
    diag_digit_swap: 'Swapped tens and ones digits',
    diag_zero_placeholder: 'Skipped a zero placeholder in place value',
    diag_whole_num_bias: 'Compared denominators as whole numbers',
    diag_added_denoms: 'Added denominators together when combining fractions',
    diag_additive_equiv: 'Added the same number to numerator and denominator',
    diag_wrong_direction: 'Hopped the right distance in the wrong direction',
    diag_tick_count: 'Off by 1 jump (counted marks instead of spaces)',
    diag_forgot_divide: 'Stopped before dividing by the coefficient on the balance scale',
    diag_inverse_sign: 'Used the same operation instead of the inverse on the balance scale',
    diag_clock_ampm: 'Clock hands matched, but AM/PM did not roll over',
    diag_clock_numeral_min: 'Read big clock numerals as single minutes instead of 5-minute steps',
    diag_clock_drift: 'Read the next hour early near :45-:55',
    diag_clock_hand_swap: 'Swapped the short hour hand and long minute hand',
    diag_tens_zero: 'Dropped the zero on the tens partial product',
    diag_add_not_mul: 'Added the factors instead of multiplying',
    diag_wrong_operation: 'Used a different operation',
    diag_group_count: 'Counted the groups or group size incorrectly',
    diag_zero_rule: 'Check what zero does in this operation',
    diag_area_perimeter_swap: 'Swapped area (inside tiles) and perimeter (outer edges)',
    diag_change_countup: 'Used count-up change guide while making change',
    diag_circuit_loop: 'Missed closed-loop or Ohm\u2019s Law circuit cue',
    diag_data_measure: 'Needed mean / median / range or chart-scale cue',
    diag_forces_torque: 'Needed lever torque (force \u00d7 distance) or ramp IMA cue',
    diag_transit_schedule: 'Needed route-row / AM-PM transit schedule cue',
    diag_kitchen_safety: 'Needed kitchen order / safety-step cue',
    diag_laundry_symbol: 'Needed garment care-tag or load-sorting cue',
    diag_safety_sign: 'Needed safety sign icon / action cue',
    diag_calendar_grid: 'Needed week-row (+7 days) calendar grid cue',
    diag_regroup_mark_used: 'Used column regrouping helper cue',
    diag_column_answer_mismatch: 'Column digit entry did not match final answer',
    diag_incomplete_column_row: 'Left column place-value step incomplete',
    diag_smaller_from_larger: 'Subtracted smaller digit from larger instead of regrouping',
    diag_bigger_denom: 'Treated larger denominator as larger fraction piece',
    diag_one_side_only: 'Changed only one side of the balance equation',
    diag_keyword_guess: 'Picked operation from a single word instead of story schema',
    diag_group_count: 'Off by one equal group in multiplication',
    diag_wrong_operation: 'Applied the wrong operation for the sign shown',
    diag_order_ops_ltr: 'Evaluated order of operations left-to-right instead of grouping/MD-AS priority',
    diag_wrong_inverse: 'Applied the same operation instead of the inverse operation',
    diag_distribute_second_term: 'Forgot to distribute the factor to the second term',
    diag_inequality_flip_sign: 'Forgot to flip the inequality sign when multiplying or dividing by a negative',
    diag_slope_inverted_run_rise: 'Inverted slope as run/rise instead of rise/run (\u0394y/\u0394x)',
    diag_area_perimeter_swap: 'Swapped area and perimeter formulas',
    diag_median_unsorted: 'Found median without sorting the data values first',
    diag_sign_error: 'Sign error on negative integers (check direction across zero)',
    diag_frac_add_den: 'Added fraction denominators together instead of using a common denominator',
    diag_decimal_place: 'Misaligned decimal point or tenths/hundredths place value',
    diag_eq_inverse: 'Applied the same operation instead of the inverse operation in an equation',
    diag_regroup_carry: 'Missed carrying/trading 10 ones into the tens column',
    diag_regroup_borrow: 'Missed borrowing/trading 1 ten into 10 ones while subtracting',
    diag_ratio_scale: 'Added instead of scaling multiplicatively in a ratio or proportion',
    diag_remainder_drop: 'Dropped or misinterpreted the remainder in equal-groups division',
    diag_area_partial: 'Missed or mis-scaled a partial-product box in the area model',
    diag_studio_path_0: 'Needed guided strategy-model step on Studio check item',
    diag_studio_path_1: 'Needed alternative concrete representation on Studio check item',
    diag_missed_box: 'Missed a partial-product or partial-quotient box in the area model',
    diag_guessed_quotient: 'Guessed a quotient without checking factor-times-quotient multiplication',
    diag_like_terms: 'Did not combine matching variable like terms',
    diag_reversed_symbol: 'Reversed the comparison symbol (< vs. >)',
    diag_lost_jump_part: 'Lost part of a decomposed jump on the open number line',
    diag_unbalanced_move: 'Applied an operation to only one side of the balance equation',
    diag_hour_100_min: 'Treated 1 hour as 100 minutes instead of 60 minutes during elapsed time',
    diag_duration_vs_clock: 'Confused elapsed duration with the clock-face time',
    diag_keyword_trap: 'Picked an operation from a surface keyword instead of the word-problem schema',
    diag_wrong_quantity: 'Solved for a different quantity than the question asked',
    diag_fraction_live_reteach: 'Needed guided fraction comparison modeling',
    diag_place_value_live_reteach: 'Needed guided Base-10 regrouping model',
    diag_area_model_live_reteach: 'Needed guided area-model partial products',
    diag_time_live_reteach: 'Needed guided clock or elapsed-time model',
    diag_balance_live_reteach: 'Needed guided balance-scale inverse operation',
    diag_number_line_live_reteach: 'Needed guided open number-line jumps',
    diag_coord_live_reteach: 'Needed guided coordinate plane and linear slope model',
    diag_ratio_live_reteach: 'Needed guided ratio table or double number-line model',
    diag_geom_live_reteach: 'Needed guided geometry area, angle, or volume model',
    diag_data_live_reteach: 'Needed guided data plot, median/mean, or probability model',
    diag_pct_base: 'Applied percent to the wrong reference base or whole',
  };

  var MATH_DIAG_ALIASES = {
    diag_slope_run_over_rise: 'diag_slope_inverted_run_rise',
    diag_slope_invert: 'diag_slope_inverted_run_rise',
    diag_added_denoms: 'diag_frac_add_den',
    diag_inverse_sign: 'diag_eq_inverse',
    diag_neg_sign: 'diag_sign_error',
    diag_order_ops: 'diag_order_ops_ltr',
    diag_geom_area_perim: 'diag_area_perimeter_swap',
    diag_keyword_guess: 'diag_keyword_trap',
    diag_ratio_add: 'diag_ratio_scale',
  };

  function resolveMathDiagCode(code) {
    var c = String(code || '').trim().toLowerCase();
    if (!c) return '';
    var mi = typeof root !== 'undefined' && root && root.AlloPacketMathInstruction;
    if (mi && mi.DIAG_ALIASES && own(mi.DIAG_ALIASES, c)) return mi.DIAG_ALIASES[c];
    if (own(MATH_DIAG_ALIASES, c)) return MATH_DIAG_ALIASES[c];
    return c;
  }

  function resolveMathDiagLabel(code) {
    var raw = String(code || '').trim().toLowerCase();
    var c = resolveMathDiagCode(raw);
    var mi = typeof root !== 'undefined' && root && root.AlloPacketMathInstruction;
    if (mi && typeof mi.resolveDiagCoaching === 'function') {
      var coach = mi.resolveDiagCoaching(raw) || mi.resolveDiagCoaching(c);
      if (coach && coach.label) return coach.label;
    }
    if (own(MATH_DIAG_LABELS, raw)) return MATH_DIAG_LABELS[raw];
    if (own(MATH_DIAG_LABELS, c)) return MATH_DIAG_LABELS[c];
    return raw.replace(/^diag_/, '').replace(/_/g, ' ');
  }

  function mathDiagStudioHref(code, activity) {
    var c = resolveMathDiagCode(code);
    var act = String(activity || '').toLowerCase();
    if (c === 'diag_sign_error' || c === 'diag_wrong_direction' || c === 'diag_tick_count' || c === 'diag_lost_jump_part' || c === 'diag_number_line_live_reteach') {
      return 'packets-number-line-teach.html#from=results';
    }
    if (c === 'diag_frac_add_den' || c === 'diag_added_denoms' || c === 'diag_whole_num_bias' || c === 'diag_additive_equiv' || c === 'diag_bigger_denom' || c === 'diag_reversed_symbol' || c === 'diag_fraction_live_reteach') {
      return 'packets-fraction-teach.html#from=results';
    }
    if (c === 'diag_decimal_place' || c === 'diag_regroup_carry' || c === 'diag_regroup_borrow' || c === 'diag_regroup_trade' || c === 'diag_digit_swap' || c === 'diag_zero_placeholder' || c === 'diag_smaller_from_larger' || c === 'diag_place_value_live_reteach') {
      return 'packets-place-value-teach.html#from=results';
    }
    if (c === 'diag_eq_inverse' || c === 'diag_inverse_sign' || c === 'diag_forgot_divide' || c === 'diag_one_side_only' || c === 'diag_unbalanced_move' || c === 'diag_wrong_inverse' || c === 'diag_distribute_second_term' || c === 'diag_inequality_flip_sign' || c === 'diag_balance_live_reteach') {
      return 'packets-balance-teach.html#from=results';
    }
    if (c === 'diag_area_partial' || c === 'diag_tens_zero' || c === 'diag_remainder_drop' || c === 'diag_missed_box' || c === 'diag_guessed_quotient' || c === 'diag_like_terms' || c === 'diag_area_model_live_reteach') {
      return 'packets-area-model-teach.html#from=results';
    }
    if (c === 'diag_clock_ampm' || c === 'diag_clock_numeral_min' || c === 'diag_clock_drift' || c === 'diag_clock_hand_swap' || c === 'diag_hour_100_min' || c === 'diag_duration_vs_clock' || c === 'diag_time_live_reteach') {
      return 'packets-time-teach.html#from=results';
    }
    if (c === 'diag_keyword_trap' || c === 'diag_wrong_quantity') {
      return 'packets-word-problem-teach.html#from=results';
    }
    if (c === 'diag_ratio_scale' || c === 'diag_pct_base' || c === 'diag_ratio_live_reteach') {
      return 'packets-ratio-teach.html#from=results';
    }
    if (c === 'diag_slope_inverted_run_rise' || c === 'diag_coord_live_reteach') {
      return 'packets-coord-teach.html#from=results';
    }
    if (c === 'diag_area_perimeter_swap' || c === 'diag_geom_live_reteach') {
      if (/^stem_/i.test(act)) return 'packets-stem-lab.html#activity=' + encodeURIComponent(act) + '&script=1';
      return 'packets-geom-teach.html#from=results';
    }
    if (c === 'diag_order_ops_ltr') {
      return 'packets-math-secondary.html#strand=rational_ops';
    }
    if (c === 'diag_median_unsorted' || c === 'diag_data_measure' || c === 'diag_data_live_reteach') {
      if (/^stem_/i.test(act)) return 'packets-stem-lab.html#activity=' + encodeURIComponent(act) + '&script=1';
      return 'packets-data-teach.html#from=results';
    }
    if (c === 'diag_studio_path_0' || c === 'diag_studio_path_1') {
      return 'packets-math-studio.html#from=results';
    }
    if (act === 'coord_teach' || act === 'math_coord_teach') return 'packets-coord-teach.html#from=results';
    if (act === 'ratio_teach' || act === 'math_ratio_teach') return 'packets-ratio-teach.html#from=results';
    if (act === 'geom_teach' || act === 'math_geom_teach') return 'packets-geom-teach.html#from=results';
    if (act === 'data_teach' || act === 'math_data_teach') return 'packets-data-teach.html#from=results';
    if (/^stem_/i.test(act)) return 'packets-stem-lab.html#activity=' + encodeURIComponent(act) + '&script=1';
    if (/^life_/i.test(act)) return 'packets-life-skills.html#activity=' + encodeURIComponent(act) + '&script=1';
    if (act === 'math_sec_rational') return 'packets-math-secondary.html#strand=rational_ops';
    if (act === 'math_sec_algebra') return 'packets-math-secondary.html#strand=proportions_algebra';
    if (act === 'math_sec_geometry') return 'packets-math-secondary.html#strand=geometry_data';
    if (act === 'math_studio_check' || act === 'math_studio_worksheet') return 'packets-math-studio.html#from=results';
    return 'packets-manipulatives.html#activity=' + encodeURIComponent(act || 'manip_base_ten') + '&script=1';
  }

  function parseSupportsBag(raw) {
    var bag = Object.create(null);
    if (!raw) return bag;
    if (typeof raw === 'string') {
      raw.split(/[;,]+/).forEach(function (tok) {
        var m = /^([a-z0-9_]+)(?:\s*[:=]\s*(\d+))?$/i.exec(tok.trim());
        if (!m) return;
        var k = m[1].toLowerCase();
        var n = m[2] != null ? Number(m[2]) : 1;
        if (isFinite(n) && n > 0) bag[k] = (bag[k] || 0) + n;
      });
    } else if (Array.isArray(raw)) {
      raw.forEach(function (tok) {
        var k = String(tok || '').trim().toLowerCase();
        if (k) bag[k] = (bag[k] || 0) + 1;
      });
    } else if (typeof raw === 'object') {
      Object.keys(raw).forEach(function (key) {
        var n = Number(raw[key]);
        if (raw[key] && isFinite(n) && n > 0) {
          var k = String(key).trim().toLowerCase();
          if (k) bag[k] = (bag[k] || 0) + n;
        }
      });
    }
    return bag;
  }

  // These are mutually exclusive outcomes for a single problem, never extra
  // points for a retry. A same-session retry cannot establish retention.
  var MATH_EVIDENCE = {
    pending: ['Not yet', 'Model the missed step, then try a similar problem together.'],
    prompted: ['Prompted', 'Cover the cue and ask again after other problems.'],
    corrected: ['Corrected', 'Check again without help at the next lesson.'],
    independent: ['Independent', 'Change the numbers or the context and ask why the method works.'],
    retained: ['Retained', 'Mix this skill into a later review.'],
    transferred: ['Transferred', 'Ask the learner to explain how the new problem is related.']
  };

  function mathFactPrompt(bag) {
    return !!(bag.math_hint || bag.strategy_hint || bag.math_prompted || bag.workedexample);
  }

  function mathAssisted(bag) {
    return mathFactPrompt(bag) || !!bag.copied;
  }

  // Cues during rehearsal can follow an unaided miss. Keep this separate
  // from the scored attempt, and never take report wording from a CSV token.
  function mathStepHelp(bag, slot) {
    var notes = [];
    ['A', 'B'].forEach(function (letter, index) {
      var key = 'math_step_' + letter.toLowerCase() + '_';
      var shown = bag[key + 'model'] ? 'a worked model' : bag[key + 'cue'] ? 'a cue' : '';
      var step = slot === 13 || slot === 14 ? 'Problem ' + (slot === 13 ? 'C' : 'D') + ' · Step ' + (index + 1) : 'Step ' + letter;
      if (shown) notes.push({ index: index, note: step + ' showed ' + shown + '.' });
    });
    return notes;
  }

  // A model may have been checked during an unscored correction. These
  // observations inform the next lesson without changing scored evidence.
  function mathModelNote(bag) {
    if (bag.math_build_match) return (bag.math_build_cue ? 'A model check gave a cue. ' : '') +
      'A model matched the problem. Ask the learner to write the equation with the model covered.';
    if (bag.math_build_cue) return 'A model check gave a cue. Choose Work in steps, then Build a model. Ask what each part represents.';
    return '';
  }

  function resolveStudioTopicMeta(matKind, skillId, toolsList, flags) {
    var mk = String(matKind || '').toLowerCase();
    var sk = String(skillId || '').toLowerCase();
    var tools = Array.isArray(toolsList) ? toolsList : [];
    var fl = flags && typeof flags === 'object' ? flags : {};
    var hasTool = function (re) { return tools.some(function (t) { return re.test(String(t || '')); }); };
    if (mk === 'fraction_bars' || /fraction|frac|strip/.test(sk) || hasTool(/fraction|strip/i)) {
      return { topic: 'fractions', label: 'Fractions', href: 'packets-fraction-teach.html#from=results', liveBase: 'packets-fraction-teach.html' };
    }
    if (fl.placeValue || mk === 'place_value' || mk === 'digit_columns' || /place.?value|base.?ten|regroup|digit.?column|decimal|carry|borrow/.test(sk) || hasTool(/base.?ten|place.?value|regroup|digit.?column/i)) {
      return { topic: 'place_value', label: 'Place Value & Regrouping', href: 'packets-place-value-teach.html#from=results', liveBase: 'packets-place-value-teach.html' };
    }
    if (fl.areaModel || mk === 'area_model' || /area.?model|area.?two|partial.?product|multi.?digit.?mult|remainder|divis/.test(sk) || hasTool(/area.?model|partial.?product/i)) {
      return { topic: 'area_model', label: 'Area Model Multiplication', href: 'packets-area-model-teach.html#from=results', liveBase: 'packets-area-model-teach.html' };
    }
    if (fl.time || mk === 'clock' || /clock|elapsed|time/.test(sk) || hasTool(/clock|elapsed|time/i)) {
      return { topic: 'time', label: 'Time & Clocks', href: 'packets-time-teach.html#from=results', liveBase: 'packets-time-teach.html' };
    }
    if (fl.balance || mk === 'balance_scale' || /balance|scale|equation|lineareq|eq|algebra/.test(sk) || hasTool(/balance|scale|equation|algebra/i)) {
      return { topic: 'equations', label: 'Balance-Scale Equations', href: 'packets-balance-teach.html#from=results', liveBase: 'packets-balance-teach.html' };
    }
    if (/ratio|rate|percent|proport/.test(sk)) {
      return { topic: 'secondary_math', label: 'Ratios & Proportions (6\u201312)', href: 'packets-math-secondary.html#strand=proportions_algebra', liveBase: 'packets-math-secondary.html' };
    }
    if (fl.numberLine || mk === 'number_line' || /number.?line|jump|integer|signed|negat/.test(sk) || hasTool(/number.?line|jump|integer|decimal/i)) {
      return { topic: 'number_line', label: 'Open Number Line', href: 'packets-number-line-teach.html#from=results', liveBase: 'packets-number-line-teach.html' };
    }
    if (fl.wordProblem || mk === 'word_problem' || /word.?prob|bar.?model|schema|tape|story/.test(sk) || hasTool(/bar|tape|schema|story|word/i)) {
      return { topic: 'word_problems', label: 'Word-Problem Schemas', href: 'packets-word-problem-teach.html#from=results', liveBase: 'packets-word-problem-teach.html' };
    }
    if (mk === 'ten_frame' || mk === 'equal_groups' || /ten.?frame|equal.?group|fact/.test(sk) || hasTool(/ten.?frame|array|counter|dot|equal.?group/i)) {
      return { topic: 'math_facts', label: 'Math Facts & Equal Groups', href: 'packets-math-teach.html#from=results', liveBase: 'packets-math-teach.html' };
    }
    return { topic: 'general', label: 'Math Intervention Studio', href: 'packets-math-studio.html#from=results', liveBase: 'packets-math-studio.html' };
  }

  function chunkStudentBatches(students, baseHref, extraParams, batchSize) {
    var list = Array.isArray(students) ? students.filter(Boolean) : [];
    var size = batchSize && batchSize > 0 ? batchSize : 6;
    var extra = String(extraParams || '').replace(/^[#&]+/, '');
    if (!list.length) {
      return [{ batchIndex: 1, label: 'Group', students: [], href: baseHref + (extra ? ('#' + extra) : '') }];
    }
    var batches = [];
    for (var i = 0; i < list.length; i += size) {
      var chunk = list.slice(i, i + size);
      var idx = batches.length + 1;
      var parts = [];
      if (extra) parts.push(extra);
      parts.push('learners=' + encodeURIComponent(chunk.join(',')));
      var sep = baseHref.indexOf('#') >= 0 ? '&' : '#';
      batches.push({
        batchIndex: idx,
        label: list.length > size ? ('Group ' + idx + ' (' + (i + 1) + '\u2013' + (i + chunk.length) + ')') : 'Group',
        students: chunk,
        href: baseHref + sep + parts.join('&'),
      });
    }
    return batches;
  }

  function mathTeachingReport(sessions) {
    var factMap = Object.create(null);
    var factList = [];
    var checks = [];
    var latestLessons = Object.create(null);
    var diagMap = Object.create(null);
    var manipMap = Object.create(null);
    var stemDiagCounts = Object.create(null);
    var lifeDiagCounts = Object.create(null);
    var studioTotal = 0;
    var studioHelpCount = 0;
    var studioStepsCount = 0;
    var studioToolsMap = Object.create(null);
    var studioSkillsMap = Object.create(null);
    var latencyBands = { automatic: 0, strategic: 0, hesitant: 0, total: 0 };
    var slowFactMap = Object.create(null);
    var visualPracticeMap = Object.create(null);
    var fractionLiveTotal = 0;
    var fractionLiveMissed = [];
    var placeValueLiveTotal = 0;
    var placeValueLiveMissed = [];
    var areaModelLiveTotal = 0;
    var areaModelLiveMissed = [];
    var timeLiveTotal = 0;
    var timeLiveMissed = [];
    var balanceLiveTotal = 0;
    var balanceLiveMissed = [];
    var numberLineLiveTotal = 0;
    var numberLineLiveMissed = [];
    var wordProblemTotal = 0;
    var wordProblemMissedCount = 0;
    var wordProblemSchemaCounts = Object.create(null);
    var wordProblemMissedItems = [];
    var factMissDates = Object.create(null);
    var diagMissDates = Object.create(null);
    var recordLatency = function (factLabel, msVal, act) {
      if (!isFinite(msVal) || msVal <= 0) return;
      latencyBands.total += 1;
      if (msVal < 2000) {
        latencyBands.automatic += 1;
      } else if (msVal <= 4000) {
        latencyBands.strategic += 1;
      } else {
        latencyBands.hesitant += 1;
        var lbl = String(factLabel || '').replace(/\s+/g, ' ').trim();
        if (!lbl) return;
        var fk = lbl.toLowerCase();
        if (!slowFactMap[fk]) {
          slowFactMap[fk] = { fact: lbl, maxRecallMs: msVal, sumRecallMs: msVal, count: 1, activity: act || '' };
        } else {
          slowFactMap[fk].count += 1;
          slowFactMap[fk].sumRecallMs += msVal;
          if (msVal > slowFactMap[fk].maxRecallMs) slowFactMap[fk].maxRecallMs = msVal;
        }
      }
    };
    var recordMissDate = function (map, key, label, day, meta) {
      if (!day || !key) return;
      if (!map[key]) map[key] = { label: label, dates: Object.create(null), activity: (meta && meta.activity) || '', kind: (meta && meta.kind) || 'fact' };
      map[key].dates[day] = true;
    };
    var extActName = function (act) {
      var entry = own(EXTENDED_ACTIVITIES, act) ? EXTENDED_ACTIVITIES[act] : null;
      return Array.isArray(entry) ? entry[0] : (entry || act);
    };
    var ensureFact = function (factLabel) {
      var k = factLabel.toLowerCase();
      if (!factMap[k]) {
        factMap[k] = {
          fact: factLabel,
          taughtCount: 0,
          adultFlag: false,
          afterTotal: 0,
          afterFirstTry: 0,
          afterRightWithHelp: 0,
          afterMissed: 0,
          workedExamples: 0,
          copied: 0,
        };
        factList.push(factMap[k]);
      }
      return factMap[k];
    };
    var ensureManip = function (act) {
      if (!manipMap[act]) {
        manipMap[act] = {
          activity: act,
          name: extActName(act),
          scaffolds: 0,
          reinforceTotal: 0,
          reinforceRight: 0,
          stretchTotal: 0,
          stretchRight: 0,
          misconceptions: 0,
        };
      }
      return manipMap[act];
    };

    (sessions || []).forEach(function (s) {
      if (!s) return;
      var dayMatch = /^(\d{4}-\d{2}-\d{2})/.exec(String(s.date || s.start || s.startedLocal || ''));
      var sessDay = dayMatch ? dayMatch[1] : '';
      var isProbeSess = s.mode === 'probe';
      var formLow = String(s.form || '').toLowerCase();
      var hasRoutineItem = Array.isArray(s.items) && s.items.some(function (x) { return x && String(x.activity || '') === 'math_visual_routine'; });
      var lessonId = (formLow === 'math-routine' || hasRoutineItem) && /^math-([a-z][a-z0-9-]{0,57})$/.exec(s.packetId || '');
      // A mixed review can revisit several lessons, including two or
      // three problems from the same lesson. Keep one group per skill.
      var mixed = lessonId && /^mix-([abc])-(?:0[1-9]|1[0-9]|20)(?:-(?:0[1-9]|1[0-9]|20)){0,2}$/.exec(lessonId[1]);
      var sessionLessons = Object.create(null);
      var original = Object.create(null);
      var isFracTeachSess = formLow === 'fraction-teach' || formLow === 'fr-practice';
      var isPlaceValueTeachSess = formLow === 'place-value-studio' || formLow === 'pv-practice';
      var isAreaModelTeachSess = formLow === 'area-model-studio' || formLow === 'am-practice';
      var isTimeTeachSess = formLow === 'time-studio' || formLow === 'tm-practice';
      var isBalanceTeachSess = formLow === 'balance-studio' || formLow === 'bs-practice';
      var isNumberLineTeachSess = formLow === 'number-line-studio' || formLow === 'nl-practice';
      var isWordProbTeachSess = formLow === 'wordprob-teach' || formLow === 'wp-practice';
      (s.items || []).forEach(function (it) {
        if (!it) return;
        var act = String(it.activity || '');
        var bag = parseSupportsBag(it.supports);
        function addCue(k) {
          if (k.indexOf('diag_') !== 0) return;
          var dk = act + '\t' + k;
          if (!diagMap[dk]) {
            diagMap[dk] = {
              code: k,
              label: resolveMathDiagLabel(k),
              count: 0, activity: act, activityName: extActName(act)
            };
          }
          diagMap[dk].count += bag[k];
          if (sessDay) recordMissDate(diagMissDates, dk, diagMap[dk].label, sessDay, { kind: 'misconception', activity: act });
        }
        if (isProbeSess) {
          if (act === 'math_computation' && !it.practice && it.attempted) {
            Object.keys(bag).forEach(addCue);
            var chkFact = String(it.word || '').replace(/\s+/g, ' ').trim();
            if (!it.correct && sessDay && chkFact) {
              recordMissDate(factMissDates, chkFact.toLowerCase(), chkFact, sessDay, { kind: 'fact', activity: 'math_computation' });
            }
            if (it.correct && isFinite(it.recallMs) && it.recallMs > 0) {
              recordLatency(chkFact, it.recallMs, act);
            }
          } else if (act === 'math_studio_check' && !it.practice && it.attempted) {
            Object.keys(bag).forEach(addCue);
            studioTotal += 1;
            var scSupStr = String(it.supports || '');
            var scSkillMatch = /(?:^|;)\s*skill:([A-Za-z0-9_-]{1,50})(?:;|$)/i.exec(scSupStr);
            var scTierMatch = /(?:^|;)\s*tier:([a-z]{1,24})(?:;|$)/i.exec(scSupStr);
            var scSkillId = String(it.skillId || s.skillId || (scSkillMatch ? scSkillMatch[1] : '')).trim();
            var scTierVal = String(s.masteryTier || (scTierMatch ? scTierMatch[1] : '')).trim().toLowerCase();
            var scSkillTitle = String(it.skillTitle || it.activityTitle || s.title || '').trim();
            var scHelped = !it.correct || it.flag === 'prompted' || /(?:^|;)\s*prompted(?:;|$)/i.test(scSupStr);
            if (scHelped) studioHelpCount += 1;
            var scMeta = resolveStudioTopicMeta('', scSkillId, [], {});
            var scKey = scSkillId || scMeta.topic || 'general';
            if (!studioSkillsMap[scKey]) {
              studioSkillsMap[scKey] = {
                key: scKey,
                skillId: scSkillId,
                skillTitle: scSkillTitle || scMeta.label,
                matKind: '',
                topic: scMeta.topic,
                targetHref: scMeta.href,
                liveBase: scMeta.liveBase,
                masteryTier: scTierVal,
                total: 0,
                helpCount: 0,
                stepsCount: 0,
                matUsedCount: 0,
                toolsMap: Object.create(null),
                prompts: [],
              };
            }
            var scRow = studioSkillsMap[scKey];
            scRow.total += 1;
            if (scHelped) scRow.helpCount += 1;
            if (scTierVal && !scRow.masteryTier) scRow.masteryTier = scTierVal;
            var scPrompt = String(it.word || '').replace(/\s+/g, ' ').trim();
            if (scPrompt && scRow.prompts.indexOf(scPrompt) < 0 && scRow.prompts.length < 8) {
              scRow.prompts.push(scPrompt);
            }
            if (scHelped && sessDay && scPrompt) {
              recordMissDate(factMissDates, ('studio:' + scKey + ':' + scPrompt).toLowerCase(), scPrompt, sessDay, { kind: 'studio_check', activity: act });
            }
          }
          return;
        }
        var factActivity = act === 'math_ccc' || act === 'math_rehearsal';
        if ((factActivity || act === 'math_computation') && !it.practice && it.attempted !== false && it.done !== false &&
            it.correct && !mathAssisted(bag) && isFinite(it.recallMs) && it.recallMs > 0) {
          recordLatency(String(it.word || it.target || '').trim(), it.recallMs, act);
        }
        var outcome = Object.keys(MATH_EVIDENCE).find(function (k) { return bag['math_' + k]; });
        if ((factActivity || outcome) && it.attempted !== false && it.done !== false) {
          var id = String(it.itemId || '');
          var repeat = factActivity && /-again$/.test(id);
          var prior = repeat && original[id.slice(0, -6)];
          if (!it.correct) outcome = 'pending';
          else if (!outcome) {
            outcome = it.firstTry && !mathAssisted(bag) && !repeat ? 'independent'
              : (mathFactPrompt(bag) || (it.firstTry && bag.copied) ? 'prompted' : 'corrected');
          }
          if (prior) {
            prior.outcome = outcome;
            prior.helped = prior.helped || mathAssisted(bag);
          } else if (!it.practice || bag.afterteaching || repeat) {
            var entry = { outcome: outcome, helped: mathAssisted(bag), label: String(it.word || it.target || it.activityTitle || '').trim() };
            checks.push(entry);
            if (id) original[id] = entry;
            var isRoutineAct = act === 'math_visual_routine' || (act === 'math_studio_worksheet' && !!lessonId);
            var problemId = lessonId && isRoutineAct && (mixed ?
              /^([a-z][a-z0-9-]{0,57})-(1[5-9]|2[0-3])$/.exec(id) : /^(.+)-([3-9]|10|13|14)$/.exec(id));
            if (problemId && (mixed ? it.n >= 1 && it.n <= 3 && Number(problemId[2]) === 14 + 3 * 'abc'.indexOf(mixed[1]) + it.n :
                problemId[1] === lessonId[1])) {
              // Use the latest attempt for the link, keeping earlier attempts in the evidence table.
              var lessonCheck = sessionLessons[problemId[1]];
              if (!lessonCheck) {
                lessonCheck = { id: problemId[1], title: String(it.activityTitle || 'Visual math lesson').slice(0, 100),
                  started: Date.parse(s.startedLocal || s.start || s.date) || 0, needsReview: false, problems: [] };
                if (mixed) lessonCheck.mixId = 'math-' + mixed[0];
                sessionLessons[lessonCheck.id] = lessonCheck;
                var prevLesson = latestLessons[lessonCheck.id];
                if (!prevLesson || lessonCheck.started >= prevLesson.started) latestLessons[lessonCheck.id] = lessonCheck;
              }
              if (outcome === 'pending' || outcome === 'prompted' || outcome === 'corrected') {
                lessonCheck.needsReview = true;
                var slot = Number(problemId[2]);
                var given = it.helpMode === 'practice' && Array.isArray(it.responses) ? it.responses : [];
                var firstAnswer = String(given[0] || '');
                var latestAnswer = given.length > 1 ? String(given[given.length - 1]) : '';
                var responseNote = /^[\d.,% /\-\u2212]{1,18}$/.test(firstAnswer) ? 'First response ' + firstAnswer : '';
                if (responseNote && /^[\d.,% /\-\u2212]{1,18}$/.test(latestAnswer)) responseNote += ' \u00b7 Last response ' + latestAnswer;
                // This form allows one return. A corrected return was unaided,
                // so any scored help in these two tries was on the first one.
                if (outcome === 'corrected' && bag.math_corrected && bag.math_hint && it.tries === 2 && it.flag === 'return') {
                  responseNote += (responseNote ? ' \u00b7 ' : '') + 'Help on the first try. Correct without help on the retry.';
                }
                lessonCheck.problems.push({ slot: slot, number: mixed ? 'Mix ' + mixed[1].toUpperCase() + ' \u00b7 Problem ' + it.n :
                  slot > 12 ? 'Compare ' + (slot === 13 ? 'C' : 'D') :
                  slot > 7 ? 'Practice ' + (slot - 7) : slot > 4 ? 'Review ' + (slot - 4) : 'Problem ' + slot,
                  prompt: entry.label, outcome: MATH_EVIDENCE[outcome][0], response: responseNote,
                  modelNote: it.helpMode === 'practice' ? mathModelNote(bag) : '',
                  stepHelp: it.helpMode === 'practice' ? mathStepHelp(bag, slot) : [] });
              }
            }
          }
        }
        if (factActivity) {
          Object.keys(bag).forEach(addCue);
          var label = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
          if (!label) return;
          if (sessDay && ((!it.correct && it.attempted !== false && it.done !== false) || bag.adultmathfact > 0)) {
            recordMissDate(factMissDates, label.toLowerCase(), label, sessDay, { kind: 'fact', activity: act });
          }
          // Unmodeled retrieval and transfer checks contribute evidence, but are not teaching demonstrations.
          // Older studio files lack the retrieval flag and still use the original markers.
          var isTeachStudio = !bag.math_retrieval && (bag.teacher_modeled > 0 || bag.firm_up > 0 || String(it.helpMode || '').toLowerCase() === 'teach_studio');
          var hasTeach = (bag.taughtfact || 0) > 0 || (bag.adultmathfact || 0) > 0 || (bag.afterteaching || 0) > 0 || isTeachStudio;
          if (!hasTeach) return;
          var row = ensureFact(label);
          if (bag.taughtfact > 0) row.taughtCount += bag.taughtfact;
          if (bag.adultmathfact > 0) row.adultFlag = true;
          if (bag.workedexample > 0) row.workedExamples += bag.workedexample;
          if (bag.copied > 0) row.copied += bag.copied;
          if (isTeachStudio) {
            row.taughtCount += 1;
            if (it.attempted !== false && it.done !== false) {
              row.afterTotal += 1;
              if (it.correct && it.firstTry && !mathAssisted(bag)) row.afterFirstTry += 1;
              else if (it.correct) row.afterRightWithHelp += 1;
              else {
                row.afterMissed += 1;
                row.adultFlag = true;
              }
            }
          } else if (bag.afterteaching > 0 && it.attempted !== false && it.done !== false) {
            row.afterTotal += 1;
            if (it.correct && it.firstTry && !mathAssisted(bag)) row.afterFirstTry += 1;
            else if (it.correct) row.afterRightWithHelp += 1;
            else row.afterMissed += 1;
          }
          return;
        }
        if (/^(?:manip|stem|life)_/i.test(act)) {
          var isManip = /^manip_/i.test(act);
          var isStem = /^stem_/i.test(act);
          var isLife = /^life_/i.test(act);
          var mRow = null;
          if (act === 'manip_fraction_bars' && (isFracTeachSess || (bag.fraction_bars || 0) > 0)) {
            fractionLiveTotal += 1;
            if (!it.correct || !it.firstTry) {
              var fLbl = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
              if (fLbl && fractionLiveMissed.indexOf(fLbl) < 0 && fractionLiveMissed.length < 12) fractionLiveMissed.push(fLbl);
              mRow = ensureManip(act);
              mRow.misconceptions += 1;
              var fdk = act + '\tdiag_fraction_live_reteach';
              if (!diagMap[fdk]) {
                diagMap[fdk] = {
                  code: 'diag_fraction_live_reteach',
                  label: 'Needed guided fraction comparison modeling',
                  count: 0,
                  activity: act,
                  activityName: extActName(act),
                };
              }
              diagMap[fdk].count += 1;
              if (sessDay) recordMissDate(diagMissDates, fdk, diagMap[fdk].label, sessDay, { kind: 'misconception', activity: act });
            }
          }
          if (act === 'manip_base_ten' && (isPlaceValueTeachSess || (bag.base10_regroup_studio || 0) > 0)) {
            placeValueLiveTotal += 1;
            if (!it.correct || !it.firstTry) {
              var pvLbl = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
              if (pvLbl && placeValueLiveMissed.indexOf(pvLbl) < 0 && placeValueLiveMissed.length < 12) placeValueLiveMissed.push(pvLbl);
              mRow = ensureManip(act);
              mRow.misconceptions += 1;
              var pvdk = act + '\tdiag_place_value_live_reteach';
              if (!diagMap[pvdk]) {
                diagMap[pvdk] = {
                  code: 'diag_place_value_live_reteach',
                  label: 'Needed guided Base-10 regrouping model',
                  count: 0,
                  activity: act,
                  activityName: extActName(act),
                };
              }
              diagMap[pvdk].count += 1;
              if (sessDay) recordMissDate(diagMissDates, pvdk, diagMap[pvdk].label, sessDay, { kind: 'misconception', activity: act });
            }
          }
          if (act === 'manip_area_model' && (isAreaModelTeachSess || (bag.area_model_studio || 0) > 0)) {
            areaModelLiveTotal += 1;
            if (!it.correct || !it.firstTry) {
              var amLbl = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
              if (amLbl && areaModelLiveMissed.indexOf(amLbl) < 0 && areaModelLiveMissed.length < 12) areaModelLiveMissed.push(amLbl);
              mRow = ensureManip(act);
              mRow.misconceptions += 1;
              var amdk = act + '\tdiag_area_model_live_reteach';
              if (!diagMap[amdk]) {
                diagMap[amdk] = {
                  code: 'diag_area_model_live_reteach',
                  label: 'Needed guided area-model partial products',
                  count: 0,
                  activity: act,
                  activityName: extActName(act),
                };
              }
              diagMap[amdk].count += 1;
              if (sessDay) recordMissDate(diagMissDates, amdk, diagMap[amdk].label, sessDay, { kind: 'misconception', activity: act });
            }
          }
          if (act === 'manip_clock' && (isTimeTeachSess || (bag.clock_elapsed_studio || 0) > 0)) {
            timeLiveTotal += 1;
            if (!it.correct || !it.firstTry) {
              var tmLbl = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
              if (tmLbl && timeLiveMissed.indexOf(tmLbl) < 0 && timeLiveMissed.length < 12) timeLiveMissed.push(tmLbl);
              mRow = ensureManip(act);
              mRow.misconceptions += 1;
              var tmdk = act + '\tdiag_time_live_reteach';
              if (!diagMap[tmdk]) {
                diagMap[tmdk] = {
                  code: 'diag_time_live_reteach',
                  label: 'Needed guided clock or elapsed-time model',
                  count: 0,
                  activity: act,
                  activityName: extActName(act),
                };
              }
              diagMap[tmdk].count += 1;
              if (sessDay) recordMissDate(diagMissDates, tmdk, diagMap[tmdk].label, sessDay, { kind: 'misconception', activity: act });
            }
          }
          if (act === 'manip_balance_scale' && (isBalanceTeachSess || (bag.balance_scale_studio || 0) > 0)) {
            balanceLiveTotal += 1;
            if (!it.correct || !it.firstTry) {
              var bsLbl = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
              if (bsLbl && balanceLiveMissed.indexOf(bsLbl) < 0 && balanceLiveMissed.length < 12) balanceLiveMissed.push(bsLbl);
              mRow = ensureManip(act);
              mRow.misconceptions += 1;
              var bsdk = act + '\tdiag_balance_live_reteach';
              if (!diagMap[bsdk]) {
                diagMap[bsdk] = {
                  code: 'diag_balance_live_reteach',
                  label: 'Needed guided balance-scale inverse operation',
                  count: 0,
                  activity: act,
                  activityName: extActName(act),
                };
              }
              diagMap[bsdk].count += 1;
              if (sessDay) recordMissDate(diagMissDates, bsdk, diagMap[bsdk].label, sessDay, { kind: 'misconception', activity: act });
            }
          }
          if (act === 'manip_number_line' && (isNumberLineTeachSess || (bag.number_line_studio || 0) > 0)) {
            numberLineLiveTotal += 1;
            if (!it.correct || !it.firstTry) {
              var nlLbl = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
              if (nlLbl && numberLineLiveMissed.indexOf(nlLbl) < 0 && numberLineLiveMissed.length < 12) numberLineLiveMissed.push(nlLbl);
              mRow = ensureManip(act);
              mRow.misconceptions += 1;
              var nldk = act + '\tdiag_number_line_live_reteach';
              if (!diagMap[nldk]) {
                diagMap[nldk] = {
                  code: 'diag_number_line_live_reteach',
                  label: 'Needed guided open number-line jumps',
                  count: 0,
                  activity: act,
                  activityName: extActName(act),
                };
              }
              diagMap[nldk].count += 1;
              if (sessDay) recordMissDate(diagMissDates, nldk, diagMap[nldk].label, sessDay, { kind: 'misconception', activity: act });
            }
          }
          if (isManip) {
            if (bag.adaptivescaffold > 0 || it.adaptiveReason === 'scaffold') {
              mRow = ensureManip(act);
              mRow.scaffolds += Math.max(1, bag.adaptivescaffold || 0);
            }
            if (bag.adaptivereinforce > 0 || it.adaptiveReason === 'reinforce') {
              mRow = ensureManip(act);
              mRow.reinforceTotal += 1;
              if (it.correct) mRow.reinforceRight += 1;
            }
            if (bag.stretch > 0 || it.adaptiveReason === 'stretch') {
              mRow = ensureManip(act);
              mRow.stretchTotal += 1;
              if (it.correct) mRow.stretchRight += 1;
            }
          }
          Object.keys(bag).forEach(function (k) {
            if (k.indexOf('diag_') !== 0) return;
            var n = bag[k];
            if (isManip) {
              mRow = ensureManip(act);
              mRow.misconceptions += n;
            } else if (isStem) {
              stemDiagCounts[act] = (stemDiagCounts[act] || 0) + n;
            } else if (isLife) {
              lifeDiagCounts[act] = (lifeDiagCounts[act] || 0) + n;
            }
            addCue(k);
          });
          return;
        }
        if (act === 'math_visual_routine') {
          Object.keys(bag).forEach(addCue);
          return;
        }
        if (act === 'math_sec_rational' || act === 'math_sec_algebra' || act === 'math_sec_geometry') {
          Object.keys(bag).forEach(addCue);
          return;
        }
        if (act === 'math_visual_practice') {
          Object.keys(bag).forEach(addCue);
          var vpForm = formLow || 'visual-practice';
          var vpMeta = isFracTeachSess ? { topic: 'fractions', title: 'Fraction Visual Practice', href: 'packets-fraction-teach.html#from=results', liveArr: fractionLiveMissed, kind: 'fr' }
            : isPlaceValueTeachSess ? { topic: 'place_value', title: 'Place-Value Visual Practice', href: 'packets-place-value-teach.html#from=results', liveArr: placeValueLiveMissed, kind: 'pv' }
            : isAreaModelTeachSess ? { topic: 'area_model', title: 'Area-Model Visual Practice', href: 'packets-area-model-teach.html#from=results', liveArr: areaModelLiveMissed, kind: 'am' }
            : isTimeTeachSess ? { topic: 'time', title: 'Clock & Time Visual Practice', href: 'packets-time-teach.html#from=results', liveArr: timeLiveMissed, kind: 'tm' }
            : isBalanceTeachSess ? { topic: 'equations', title: 'Balance-Scale Visual Practice', href: 'packets-balance-teach.html#from=results', liveArr: balanceLiveMissed, kind: 'bs' }
            : isNumberLineTeachSess ? { topic: 'number_line', title: 'Number-Line Visual Practice', href: 'packets-number-line-teach.html#from=results', liveArr: numberLineLiveMissed, kind: 'nl' }
            : isWordProbTeachSess ? { topic: 'word_problems', title: 'Word-Problem Visual Practice', href: 'packets-word-problem-teach.html#from=results', liveArr: wordProblemMissedItems, kind: 'wp' }
            : { topic: 'general', title: String(it.activityTitle || 'Visual Math Practice').slice(0, 80), href: 'packets-math-routines.html', liveArr: null, kind: '' };
          if (vpMeta.kind === 'fr') fractionLiveTotal += 1;
          else if (vpMeta.kind === 'pv') placeValueLiveTotal += 1;
          else if (vpMeta.kind === 'am') areaModelLiveTotal += 1;
          else if (vpMeta.kind === 'tm') timeLiveTotal += 1;
          else if (vpMeta.kind === 'bs') balanceLiveTotal += 1;
          else if (vpMeta.kind === 'nl') numberLineLiveTotal += 1;
          else if (vpMeta.kind === 'wp') wordProblemTotal += 1;
          if (!visualPracticeMap[vpForm]) {
            visualPracticeMap[vpForm] = { form: vpForm, topic: vpMeta.topic, title: vpMeta.title, href: vpMeta.href, total: 0, missedCount: 0, missedItems: [] };
          }
          visualPracticeMap[vpForm].total += 1;
          if (it.attempted !== false && (!it.correct || !it.firstTry)) {
            visualPracticeMap[vpForm].missedCount += 1;
            var vpPrompt = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
            if (vpPrompt && visualPracticeMap[vpForm].missedItems.indexOf(vpPrompt) < 0 && visualPracticeMap[vpForm].missedItems.length < 12) {
              visualPracticeMap[vpForm].missedItems.push(vpPrompt);
            }
            if (vpMeta.kind === 'wp') {
              wordProblemMissedCount += 1;
              var wpSm = /^(total|change|compare|groups)\s*:/i.exec(String(it.target || '').trim());
              var wpSk = wpSm ? wpSm[1].toLowerCase() : 'schema';
              wordProblemSchemaCounts[wpSk] = (wordProblemSchemaCounts[wpSk] || 0) + 1;
            }
            if (vpMeta.liveArr && vpPrompt && vpMeta.liveArr.indexOf(vpPrompt) < 0 && vpMeta.liveArr.length < 12) {
              vpMeta.liveArr.push(vpPrompt);
            }
            if (sessDay && vpPrompt) recordMissDate(diagMissDates, 'vp:' + vpForm + ':' + vpPrompt.toLowerCase(), vpMeta.title + ' (' + vpPrompt + ')', sessDay, { kind: 'misconception', activity: 'math_visual_practice' });
          }
          return;
        }
        if (act === 'math_studio_worksheet') {
          if (lessonId) return;
          if (isWordProbTeachSess || (bag.bar_model || 0) > 0) {
            wordProblemTotal += 1;
            if (!it.correct || !it.firstTry) {
              wordProblemMissedCount += 1;
              var sm = /^(total|change|compare|groups)\s*:/i.exec(String(it.target || '').trim());
              var schemaKey = sm ? sm[1].toLowerCase() : 'schema';
              wordProblemSchemaCounts[schemaKey] = (wordProblemSchemaCounts[schemaKey] || 0) + 1;
              var wpItem = String(it.word || '').replace(/\s+/g, ' ').trim();
              if (wpItem && wordProblemMissedItems.indexOf(wpItem) < 0 && wordProblemMissedItems.length < 8) wordProblemMissedItems.push(wpItem);
              if (sessDay) recordMissDate(diagMissDates, 'wordprob:' + schemaKey, 'Word-problem ' + schemaKey + ' schema', sessDay, { kind: 'misconception', activity: 'math_studio_worksheet' });
            }
            return;
          }
          studioTotal += 1;
          var itemHelp = (bag.help || 0) > 0 || it.flag === 'asked_help';
          var itemSteps = (bag.steps_shown || 0) > 0;
          if (itemHelp) studioHelpCount += 1;
          if (itemSteps) studioStepsCount += 1;
          var itemTools = [];
          String(it.supports || '').split(';').forEach(function (tok) {
            var mTool = /^tools:(.+)$/i.exec(String(tok || '').trim());
            if (!mTool) return;
            mTool[1].split('+').forEach(function (tName) {
              var cleanT = String(tName || '').trim();
              if (cleanT) {
                studioToolsMap[cleanT] = (studioToolsMap[cleanT] || 0) + 1;
                if (itemTools.indexOf(cleanT) < 0) itemTools.push(cleanT);
              }
            });
          });
          var itemSkillId = String(it.skillId || '').trim();
          var itemSkillTitle = String(it.skillTitle || '').trim();
          var itemMatKind = String(it.matKind || '').trim();
          var itemColDiag = String(it.columnDiag || '').trim();
          if (itemColDiag === 'column_answer_mismatch' || itemColDiag === 'incomplete_column_row') {
            var colCode = 'diag_' + itemColDiag;
            var cdk = act + '\t' + colCode;
            if (!diagMap[cdk]) {
              diagMap[cdk] = {
                code: colCode,
                label: own(MATH_DIAG_LABELS, colCode) ? MATH_DIAG_LABELS[colCode] : itemColDiag.replace(/_/g, ' '),
                count: 0,
                activity: act,
                activityName: extActName(act),
              };
            }
            diagMap[cdk].count += 1;
          }
          var skMeta = resolveStudioTopicMeta(itemMatKind, itemSkillId, itemTools, {});
          var skGroupKey = itemSkillId || itemMatKind || skMeta.topic || 'general';
          if (!studioSkillsMap[skGroupKey]) {
            studioSkillsMap[skGroupKey] = {
              key: skGroupKey,
              skillId: itemSkillId,
              skillTitle: itemSkillTitle || skMeta.label,
              matKind: itemMatKind,
              topic: skMeta.topic,
              targetHref: skMeta.href,
              liveBase: skMeta.liveBase,
              total: 0,
              helpCount: 0,
              stepsCount: 0,
              matUsedCount: 0,
              toolsMap: Object.create(null),
              prompts: [],
            };
          }
          var skRow = studioSkillsMap[skGroupKey];
          skRow.total += 1;
          if (itemHelp) skRow.helpCount += 1;
          if (itemSteps) skRow.stepsCount += 1;
          if (it.matUsed) skRow.matUsedCount += 1;
          itemTools.forEach(function (tName) { skRow.toolsMap[tName] = (skRow.toolsMap[tName] || 0) + 1; });
          var itemPrompt = String(it.word || '').replace(/\s+/g, ' ').trim();
          if (itemPrompt && !/^Problem \d+$/i.test(itemPrompt) && skRow.prompts.indexOf(itemPrompt) < 0 && skRow.prompts.length < 8) {
            skRow.prompts.push(itemPrompt);
          }
        }
      });
    });

    var evidence = Object.keys(MATH_EVIDENCE).map(function (key) {
      var matches = checks.filter(function (c) { return c.outcome === key; });
      var examples = [];
      matches.forEach(function (c) {
        if (c.label && examples.length < 3 && examples.indexOf(c.label) < 0) examples.push(c.label);
      });
      return { key: key, label: MATH_EVIDENCE[key][0], next: MATH_EVIDENCE[key][1],
        count: matches.length, examples: examples, helped: matches.filter(function (c) { return c.helped; }).length };
    }).filter(function (row) { return row.count; });
    var verdictOrder = { 'Not yet': 0, Partly: 1, 'Taught, not checked': 2, Held: 3 };
    var taughtFacts = factList.filter(function (r) {
      return r.taughtCount > 0 || r.adultFlag;
    }).map(function (r) {
      var verdict, detail;
      if (r.adultFlag) {
        verdict = 'Not yet';
        detail = 'Missed again after teaching — teach with an adult.';
      } else if (r.afterTotal === 0) {
        verdict = 'Taught, not checked';
        detail = 'Teach card shown; no later card for this fact in the file.';
      } else if (r.afterFirstTry === r.afterTotal) {
        verdict = 'Held';
        detail = 'Right on the first try after teaching (' + r.afterFirstTry + ' of ' + r.afterTotal + ').';
      } else if (r.afterFirstTry > 0 || r.afterRightWithHelp > 0) {
        verdict = 'Partly';
        detail = 'Mixed or needed retry after teaching (' + (r.afterFirstTry + r.afterRightWithHelp) + ' of ' + r.afterTotal + ' right).';
      } else {
        verdict = 'Not yet';
        detail = 'Missed again after teaching (0 of ' + r.afterTotal + ' right).';
      }
      return {
        fact: r.fact,
        taughtCount: r.taughtCount,
        adultFlag: r.adultFlag,
        afterTotal: r.afterTotal,
        afterFirstTry: r.afterFirstTry,
        afterRightWithHelp: r.afterRightWithHelp,
        afterMissed: r.afterMissed,
        verdict: verdict,
        detail: detail,
      };
    }).sort(function (a, b) {
      return (verdictOrder[a.verdict] - verdictOrder[b.verdict])
        || (Number(b.adultFlag) - Number(a.adultFlag))
        || (b.taughtCount - a.taughtCount)
        || (a.fact < b.fact ? -1 : a.fact > b.fact ? 1 : 0);
    });

    var misconceptions = Object.keys(diagMap).map(function (k) { return diagMap[k]; }).sort(function (a, b) {
      return (b.count - a.count) || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0);
    });
    var manipRows = Object.keys(manipMap).map(function (k) { return manipMap[k]; }).sort(function (a, b) {
      return ((b.misconceptions + b.scaffolds) - (a.misconceptions + a.scaffolds)) || (a.activity < b.activity ? -1 : 1);
    });

    var heldN = taughtFacts.filter(function (r) { return r.verdict === 'Held'; }).length;
    var partlyN = taughtFacts.filter(function (r) { return r.verdict === 'Partly'; }).length;
    var notYetN = taughtFacts.filter(function (r) { return r.verdict === 'Not yet'; }).length;
    var notCheckedN = taughtFacts.filter(function (r) { return r.verdict === 'Taught, not checked'; }).length;
    var summaryParts = [];
    if (taughtFacts.length) {
      var bits = [];
      if (heldN) bits.push(heldN + ' held');
      if (partlyN) bits.push(partlyN + ' partly');
      if (notYetN) bits.push(notYetN + ' not yet');
      if (notCheckedN) bits.push(notCheckedN + ' taught, not checked');
      summaryParts.push('Facts taught on screen: ' + taughtFacts.length + ' (' + bits.join(', ') + ').');
    }
    if (misconceptions.length) {
      var totalDiag = misconceptions.reduce(function (acc, m) { return acc + m.count; }, 0);
      summaryParts.push('Misconception cues triggered: ' + totalDiag + ' across ' + misconceptions.length + (misconceptions.length === 1 ? ' pattern.' : ' patterns.'));
    }
    var studioToolsUsed = Object.keys(studioToolsMap).sort();
    var studioSkills = Object.keys(studioSkillsMap).map(function (k) {
      var r = studioSkillsMap[k];
      return {
        key: r.key,
        skillId: r.skillId,
        skillTitle: r.skillTitle,
        matKind: r.matKind,
        topic: r.topic,
        targetHref: r.targetHref,
        liveBase: r.liveBase,
        total: r.total,
        helpCount: r.helpCount,
        stepsCount: r.stepsCount,
        matUsedCount: r.matUsedCount,
        toolsUsed: Object.keys(r.toolsMap).sort(),
        prompts: r.prompts.slice(),
      };
    }).sort(function (a, b) {
      return (b.helpCount - a.helpCount) || (b.total - a.total) || (a.skillTitle < b.skillTitle ? -1 : 1);
    });
    var visualPracticeRows = Object.keys(visualPracticeMap).map(function (k) { return visualPracticeMap[k]; }).sort(function (a, b) {
      return (b.missedCount - a.missedCount) || (b.total - a.total) || (a.title < b.title ? -1 : 1);
    });
    var accurateButSlowFacts = Object.keys(slowFactMap).map(function (k) {
      var r = slowFactMap[k];
      return {
        fact: r.fact,
        recallMs: r.maxRecallMs,
        avgRecallMs: Math.round(r.sumRecallMs / Math.max(1, r.count)),
        count: r.count,
        band: 'hesitant',
        activity: r.activity,
      };
    }).sort(function (a, b) {
      return (b.recallMs - a.recallMs) || (a.fact < b.fact ? -1 : 1);
    });
    var studioFollowup = studioHelpCount > 0;
    var wordProblemMissedSchemas = Object.keys(wordProblemSchemaCounts).sort(function (a, b) {
      return (wordProblemSchemaCounts[b] - wordProblemSchemaCounts[a]) || (a < b ? -1 : 1);
    });
    var wordProblemFollowup = wordProblemMissedCount > 0;
    var fractionLiveFollowup = fractionLiveMissed.length > 0;
    var placeValueFollowup = placeValueLiveMissed.length > 0;
    var areaModelFollowup = areaModelLiveMissed.length > 0;
    var timeLiveFollowup = timeLiveMissed.length > 0;
    var balanceLiveFollowup = balanceLiveMissed.length > 0;
    var numberLineLiveFollowup = numberLineLiveMissed.length > 0;
    var primarySkill = studioSkills.length ? studioSkills[0] : null;
    var resolvedTopicMeta = resolveStudioTopicMeta(
      primarySkill ? primarySkill.matKind : '',
      primarySkill ? primarySkill.skillId : '',
      studioToolsUsed,
      {
        placeValue: placeValueFollowup,
        areaModel: areaModelFollowup,
        time: timeLiveFollowup,
        balance: balanceLiveFollowup,
        numberLine: numberLineLiveFollowup,
        wordProblem: wordProblemFollowup,
      }
    );
    var studioTopic = fractionLiveFollowup ? 'fractions' : resolvedTopicMeta.topic;
    var studioTargetHref = fractionLiveFollowup ? 'packets-fraction-teach.html#from=results' : resolvedTopicMeta.href;
    if (accurateButSlowFacts.length) {
      summaryParts.push('Accurate but slow (>4s): ' + accurateButSlowFacts.length + (accurateButSlowFacts.length === 1 ? ' fact (' : ' facts (')
        + accurateButSlowFacts.slice(0, 4).map(function (r) { return r.fact + ' ' + (r.recallMs / 1000).toFixed(1) + 's'; }).join(', ') + ').');
    }
    var persistentItems = [];
    [factMissDates, diagMissDates].forEach(function (bucket) {
      Object.keys(bucket).forEach(function (k) {
        var entry = bucket[k];
        var dList = Object.keys(entry.dates).sort();
        if (dList.length >= 2) {
          persistentItems.push({
            kind: entry.kind,
            label: entry.label,
            days: dList.length,
            dates: dList,
            activity: entry.activity,
          });
        }
      });
    });
    persistentItems.sort(function (a, b) { return (b.days - a.days) || (a.label < b.label ? -1 : 1); });
    var persistentSummary = persistentItems.length
      ? ('Repeatedly missed across 2+ dates: ' + persistentItems.slice(0, 5).map(function (p) { return p.label + ' (' + p.days + ' dates)'; }).join(', ') + ' — consider stepping back to a concrete manipulative model.')
      : '';
    var studioSummary = studioFollowup
      ? ('Math Intervention Studio: asked for worked-example help on ' + studioHelpCount + ' of ' + studioTotal + (studioTotal === 1 ? ' problem.' : ' problems.')
        + (studioToolsUsed.length ? (' Concrete tools used: ' + studioToolsUsed.join(', ') + '.') : ''))
      : '';
    if (studioSummary) summaryParts.push(studioSummary);
    if (wordProblemFollowup) {
      summaryParts.push('Word-Problem Schemas: needed guided bar-model support on ' + wordProblemMissedCount + ' of ' + wordProblemTotal + (wordProblemTotal === 1 ? ' problem' : ' problems')
        + (wordProblemMissedSchemas.length ? (' (' + wordProblemMissedSchemas.join(', ') + ').') : '.'));
    }
    if (persistentSummary) summaryParts.push(persistentSummary);
    var factsToTeachAgain = taughtFacts.filter(function (r) {
      return r.verdict === 'Not yet' || r.verdict === 'Partly' || r.adultFlag;
    }).map(function (r) { return r.fact; });
    if (!factsToTeachAgain.length && notCheckedN > 0) {
      factsToTeachAgain = taughtFacts.filter(function (r) { return r.verdict === 'Taught, not checked'; }).map(function (r) { return r.fact; });
    }
    var topStemActivity = Object.keys(stemDiagCounts).sort(function (a, b) {
      return (stemDiagCounts[b] - stemDiagCounts[a]) || (a < b ? -1 : 1);
    })[0] || '';
    var topLifeActivity = Object.keys(lifeDiagCounts).sort(function (a, b) {
      return (lifeDiagCounts[b] - lifeDiagCounts[a]) || (a < b ? -1 : 1);
    })[0] || '';

    return {
      hasData: evidence.length > 0 || taughtFacts.length > 0 || misconceptions.length > 0 || manipRows.length > 0 || studioFollowup || wordProblemFollowup || persistentItems.length > 0 || accurateButSlowFacts.length > 0 || visualPracticeRows.some(function (vp) { return vp.missedCount > 0; }),
      evidence: evidence,
      reviewLessons: Object.values(latestLessons).filter(function (lesson) { return lesson.needsReview; })
        .sort(function (a, b) { return b.started - a.started; }),
      taughtFacts: taughtFacts,
      factsToTeachAgain: factsToTeachAgain.slice(0, 12),
      adultFacts: taughtFacts.filter(function (r) { return r.adultFlag; }).map(function (r) { return r.fact; }),
      anyNotChecked: notCheckedN > 0,
      misconceptions: misconceptions,
      manipRows: manipRows,
      topManipActivity: manipRows.length ? manipRows[0].activity : '',
      topStemActivity: topStemActivity,
      topLifeActivity: topLifeActivity,
      studioTotal: studioTotal,
      studioHelpCount: studioHelpCount,
      studioStepsCount: studioStepsCount,
      studioToolsUsed: studioToolsUsed,
      studioSkills: studioSkills,
      studioTopic: studioTopic,
      studioTargetHref: studioTargetHref,
      studioFollowup: studioFollowup,
      studioSummary: studioSummary,
      visualPracticeRows: visualPracticeRows,
      latencyBands: latencyBands,
      accurateButSlowFacts: accurateButSlowFacts,
      fractionLiveTotal: fractionLiveTotal,
      fractionLiveMissed: fractionLiveMissed,
      fractionLiveFollowup: fractionLiveFollowup,
      placeValueLiveTotal: placeValueLiveTotal,
      placeValueLiveMissed: placeValueLiveMissed,
      placeValueFollowup: placeValueFollowup,
      areaModelLiveTotal: areaModelLiveTotal,
      areaModelLiveMissed: areaModelLiveMissed,
      areaModelFollowup: areaModelFollowup,
      timeLiveTotal: timeLiveTotal,
      timeLiveMissed: timeLiveMissed,
      timeLiveFollowup: timeLiveFollowup,
      balanceLiveTotal: balanceLiveTotal,
      balanceLiveMissed: balanceLiveMissed,
      balanceLiveFollowup: balanceLiveFollowup,
      numberLineLiveTotal: numberLineLiveTotal,
      numberLineLiveMissed: numberLineLiveMissed,
      numberLineLiveFollowup: numberLineLiveFollowup,
      wordProblemTotal: wordProblemTotal,
      wordProblemMissedCount: wordProblemMissedCount,
      wordProblemMissedSchemas: wordProblemMissedSchemas,
      wordProblemMissedItems: wordProblemMissedItems,
      wordProblemFollowup: wordProblemFollowup,
      persistentItems: persistentItems,
      persistentSummary: persistentSummary,
      summaryLine: summaryParts.join(' '),
      note: notCheckedN > 0 ? "Turn on 'Ask missed facts once more at the end' or use Fact rehearsal so later cards show whether teaching held." : '',
    };
  }

  function mathTeachingCsv(sessions, learnerLabel, adultRating) {
    var who = String(learnerLabel || '').trim() || NO_NAME;
    var rep = mathTeachingReport(sessions);
    var pats = classifyMathCheckErrors(sessions);
    var cols = ['student', 'section', 'item_or_pattern', 'activity', 'count', 'after_first_try', 'after_total', 'outcome_or_notes'];
    var lines = [cols.map(csvCell).join(',')];
    rep.evidence.forEach(function (r) {
      lines.push([who, 'math_response', r.label, 'Math practice', String(r.count), '', '',
        (r.examples.length ? r.examples.join(' · ') + ' — ' : '') + (r.helped ? r.helped + ' with help. ' : '') + r.next].map(csvCell).join(','));
    });
    rep.reviewLessons.forEach(function (lesson) {
      lesson.problems.forEach(function (problem) {
        var notes = [problem.outcome, problem.response, problem.modelNote].concat(problem.stepHelp.map(function (step) { return step.note; }));
        lines.push([who, 'math_revisit', problem.prompt, lesson.title, '1', '', '',
          notes.filter(Boolean).join(' · ')].map(csvCell).join(','));
      });
    });
    rep.taughtFacts.forEach(function (r) {
      lines.push([
        who,
        'fact_teaching',
        r.fact,
        'Math facts',
        String(r.taughtCount || (r.adultFlag ? 2 : 1)),
        String(r.afterFirstTry),
        String(r.afterTotal),
        r.verdict + ' — ' + r.detail,
      ].map(csvCell).join(','));
    });
    rep.misconceptions.forEach(function (m) {
      lines.push([
        who,
        'misconception_cue',
        m.label,
        m.activityName,
        String(m.count),
        '',
        '',
        m.code,
      ].map(csvCell).join(','));
    });
    (pats.patterns || []).forEach(function (p) {
      lines.push([
        who,
        'check_error_pattern',
        p.label,
        'Math check',
        String(p.count),
        '',
        '',
        p.examples.join('; '),
      ].map(csvCell).join(','));
    });
    if (rep.studioFollowup) {
      lines.push([
        who,
        'math_studio_help',
        'Requested worked-example help',
        'Math Intervention Studio',
        String(rep.studioHelpCount),
        '',
        String(rep.studioTotal),
        rep.studioToolsUsed.length ? ('Concrete tools: ' + rep.studioToolsUsed.join(', ')) : 'Follow up in Math Intervention Studio',
      ].map(csvCell).join(','));
    }
    (rep.accurateButSlowFacts || []).forEach(function (sf) {
      lines.push([
        who,
        'accurate_but_slow',
        sf.fact,
        'Math fluency latency',
        String(sf.count),
        '',
        '',
        'Accurate but slow (>4s): ' + (sf.recallMs / 1000).toFixed(1) + 's max (' + (sf.avgRecallMs / 1000).toFixed(1) + 's avg) — build automaticity.',
      ].map(csvCell).join(','));
    });
    adultRatingLines(adultRating).forEach(function (r) {
      lines.push([who, 'adult_observation', 'Adult observation', 'Math DI', '', '', '', r.question + ' ' + r.answer].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  var MATH_FAMILY_BUCKETS = [
    { key: 'add_within_10', label: 'Addition within 10', familyHref: 'packets-math-teach.html#family=add-make-10' },
    { key: 'add_over_10', label: 'Addition crossing 10 (Make-10 / Near Doubles)', familyHref: 'packets-math-teach.html#family=add-near-doubles' },
    { key: 'sub_within_10', label: 'Subtraction within 10', familyHref: 'packets-math-teach.html#family=sub-from-10' },
    { key: 'sub_over_10', label: 'Subtraction crossing 10 (Bridge-through-10)', familyHref: 'packets-math-teach.html#family=sub-near-doubles' },
    { key: 'mul_foundational', label: 'Multiplication foundational (\u00d70, \u00d71, \u00d72, \u00d75, \u00d710)', familyHref: 'packets-math-teach.html#family=mul-5' },
    { key: 'mul_derived', label: 'Multiplication derived (\u00d73, \u00d74, \u00d76, \u00d77, \u00d78, \u00d79)', familyHref: 'packets-math-teach.html#family=mul-6' },
    { key: 'div_foundational', label: 'Division foundational (\u00f71, \u00f72, \u00f75, \u00f710)', familyHref: 'packets-math-teach.html#family=div-5' },
    { key: 'div_derived', label: 'Division derived (\u00f73, \u00f74, \u00f76, \u00f77, \u00f78, \u00f79)', familyHref: 'packets-math-teach.html#family=div-6' },
  ];
  var MATH_FAMILY_META = Object.create(null);
  MATH_FAMILY_BUCKETS.forEach(function (b) { MATH_FAMILY_META[b.key] = b; });

  function classifyMathFactBucket(wordStr) {
    var m = /^(\d{1,3})\s*([+\-\u2212\u00D7xX*\u00F7/])\s*(\d{1,3})$/.exec(String(wordStr || '').trim());
    if (!m) return '';
    var a = Number(m[1]), op = m[2], b = Number(m[3]);
    if (op === '+') return (a + b) <= 10 ? 'add_within_10' : 'add_over_10';
    if (op === '-' || op === '\u2212') return a <= 10 ? 'sub_within_10' : 'sub_over_10';
    if (op === '\u00D7' || op === 'x' || op === 'X' || op === '*') {
      var foundMul = a === 0 || b === 0 || a === 1 || b === 1 || a === 2 || b === 2 || a === 5 || b === 5 || a === 10 || b === 10;
      return foundMul ? 'mul_foundational' : 'mul_derived';
    }
    if (b > 0) {
      var foundDiv = b === 1 || b === 2 || b === 5 || b === 10;
      return foundDiv ? 'div_foundational' : 'div_derived';
    }
    return '';
  }

  function sessionIsoDayOf(s) {
    if (!s || typeof s !== 'object') return '';
    var cand = String(s.date || s.startedLocal || s.finishedLocal || '').trim();
    var m = /^(\d{4}-\d{2}-\d{2})/.exec(cand);
    return m ? m[1] : '';
  }

  function summarizeBucketTrend(byDate) {
    var dates = Object.keys(byDate || {}).sort();
    if (!dates.length) {
      return { datesCount: 0, firstDatePct: null, latestDatePct: null, deltaPct: null, trendDirection: 'none', trendLabel: 'Undated' };
    }
    var firstRec = byDate[dates[0]];
    var lastRec = byDate[dates[dates.length - 1]];
    var firstPct = firstRec && firstRec.items ? Math.round((firstRec.firstTryRight / firstRec.items) * 100) : 0;
    var latestPct = lastRec && lastRec.items ? Math.round((lastRec.firstTryRight / lastRec.items) * 100) : 0;
    if (dates.length < 2) {
      return { datesCount: 1, firstDatePct: firstPct, latestDatePct: latestPct, deltaPct: null, trendDirection: 'single', trendLabel: '1 date' };
    }
    var delta = latestPct - firstPct;
    var dir = delta >= 5 ? 'improving' : (delta <= -5 ? 'slipping' : 'steady');
    var prefix = dir === 'improving' ? 'Improving' : (dir === 'slipping' ? 'Slipping' : 'Steady');
    var sign = delta > 0 ? '+' : '';
    return {
      datesCount: dates.length,
      firstDatePct: firstPct,
      latestDatePct: latestPct,
      deltaPct: delta,
      trendDirection: dir,
      trendLabel: prefix + ' (' + firstPct + '% \u2192 ' + latestPct + '%, ' + sign + delta + '% · ' + dates.length + ' dates)',
    };
  }

  function mathFamilyMasteryReport(sessions) {
    var acc = Object.create(null);
    var totalItems = 0;
    (sessions || []).forEach(function (s) {
      if (!s || !Array.isArray(s.items)) return;
      var day = sessionIsoDayOf(s);
      s.items.forEach(function (it) {
        if (!it || it.practice || it.attempted === false) return;
        var act = String(it.activity || '');
        if (act !== 'math_ccc' && act !== 'math_rehearsal' && act !== 'math_computation' && act !== 'teach_studio') return;
        var expr = String(it.word || '').replace(/\s+/g, ' ').trim();
        var bk = classifyMathFactBucket(expr);
        if (!bk || !MATH_FAMILY_META[bk]) return;
        if (!acc[bk]) acc[bk] = { items: 0, firstTryRight: 0, missed: [], missSet: Object.create(null), byDate: Object.create(null) };
        acc[bk].items += 1;
        totalItems += 1;
        if (day) {
          if (!acc[bk].byDate[day]) acc[bk].byDate[day] = { items: 0, firstTryRight: 0 };
          acc[bk].byDate[day].items += 1;
        }
        var ok = (s.mode === 'probe') ? !!it.correct
          : (!!it.correct && it.firstTry !== false && !mathAssisted(parseSupportsBag(it.supports)));
        if (ok) {
          acc[bk].firstTryRight += 1;
          if (day) acc[bk].byDate[day].firstTryRight += 1;
        } else if (expr && !acc[bk].missSet[expr] && acc[bk].missed.length < 4) {
          acc[bk].missSet[expr] = true;
          acc[bk].missed.push(expr);
        }
      });
    });
    var buckets = Object.keys(acc).map(function (bk) {
      var r = acc[bk];
      var meta = MATH_FAMILY_META[bk];
      var pct = r.items ? Math.round((r.firstTryRight / r.items) * 100) : 0;
      var tr = summarizeBucketTrend(r.byDate);
      return {
        key: bk,
        label: meta.label,
        familyHref: meta.familyHref,
        items: r.items,
        firstTryRight: r.firstTryRight,
        firstTryPct: pct,
        status: pct >= 85 ? 'Solid' : (pct >= 65 ? 'Building' : 'Focus'),
        sampleMissed: r.missed.slice(),
        datesCount: tr.datesCount,
        firstDatePct: tr.firstDatePct,
        latestDatePct: tr.latestDatePct,
        deltaPct: tr.deltaPct,
        trendDirection: tr.trendDirection,
        trendLabel: tr.trendLabel,
        _byDate: r.byDate,
      };
    }).sort(function (a, b) {
      return (a.firstTryPct - b.firstTryPct) || (b.items - a.items);
    });
    var focusBuckets = buckets.filter(function (b) { return b.firstTryPct < 85; });
    return {
      hasData: buckets.length > 0,
      totalItems: totalItems,
      buckets: buckets,
      focusBuckets: focusBuckets,
      disclaimer: 'Classroom fact-family counts from loaded files only; not a standardized math score.',
    };
  }

  function groupMathFamilyMasteryReport(learners) {
    var acc = Object.create(null);
    var totalItems = 0;
    (learners || []).forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      var who = String(lrn.label || '').trim() || NO_NAME;
      var rep = mathFamilyMasteryReport(lrn.sessions);
      rep.buckets.forEach(function (b) {
        if (!acc[b.key]) acc[b.key] = { items: 0, firstTryRight: 0, missed: [], missSet: Object.create(null), students: [], stuSet: Object.create(null), byDate: Object.create(null) };
        var slot = acc[b.key];
        slot.items += b.items;
        slot.firstTryRight += b.firstTryRight;
        totalItems += b.items;
        if (b._byDate) {
          Object.keys(b._byDate).forEach(function (d) {
            if (!slot.byDate[d]) slot.byDate[d] = { items: 0, firstTryRight: 0 };
            slot.byDate[d].items += b._byDate[d].items;
            slot.byDate[d].firstTryRight += b._byDate[d].firstTryRight;
          });
        }
        if (b.firstTryPct < 85 && who !== NO_NAME && !slot.stuSet[who]) {
          slot.stuSet[who] = true;
          slot.students.push(who);
        }
        b.sampleMissed.forEach(function (m) {
          if (!slot.missSet[m] && slot.missed.length < 4) {
            slot.missSet[m] = true;
            slot.missed.push(m);
          }
        });
      });
    });
    var buckets = Object.keys(acc).map(function (bk) {
      var r = acc[bk];
      var meta = MATH_FAMILY_META[bk];
      var pct = r.items ? Math.round((r.firstTryRight / r.items) * 100) : 0;
      var tr = summarizeBucketTrend(r.byDate);
      return {
        key: bk,
        label: meta.label,
        familyHref: meta.familyHref,
        items: r.items,
        firstTryRight: r.firstTryRight,
        firstTryPct: pct,
        status: pct >= 85 ? 'Solid' : (pct >= 65 ? 'Building' : 'Focus'),
        sampleMissed: r.missed.slice(),
        studentsNeedingFocus: r.students.slice().sort(),
        datesCount: tr.datesCount,
        firstDatePct: tr.firstDatePct,
        latestDatePct: tr.latestDatePct,
        deltaPct: tr.deltaPct,
        trendDirection: tr.trendDirection,
        trendLabel: tr.trendLabel,
      };
    }).sort(function (a, b) {
      return (a.firstTryPct - b.firstTryPct) || (b.items - a.items);
    });
    var focusBuckets = buckets.filter(function (b) { return b.firstTryPct < 85; });
    return {
      hasData: buckets.length > 0,
      totalItems: totalItems,
      buckets: buckets,
      focusBuckets: focusBuckets,
      disclaimer: 'Classroom group fact-family counts from loaded files only; not a standardized math score.',
    };
  }

  var LITERACY_SKILL_BUCKETS = [
    { key: 'short_vowels_cvc', label: 'Short vowels & CVC', studioPage: 'packets-chain-teach.html', supportsWords: true },
    { key: 'digraphs_blends', label: 'Digraphs & consonant blends', studioPage: 'packets-chain-teach.html', supportsWords: true },
    { key: 'silent_e_vce', label: 'Silent-e (VCe) long vowels', studioPage: 'packets-chain-teach.html', supportsWords: true },
    { key: 'vowel_teams_r_controlled', label: 'Vowel teams & r-controlled', studioPage: 'packets-spelling-teach.html', supportsWords: true },
    { key: 'multisyllabic_morphology', label: 'Multisyllabic words & morphology', studioPage: 'packets-morphology-teach.html', supportsWords: true },
    { key: 'spelling_encoding', label: 'Spelling & orthographic mapping', studioPage: 'packets-spelling-teach.html', supportsWords: true },
    { key: 'vocabulary_meaning', label: 'Vocabulary & word meaning', studioPage: 'packets-vocab-teach.html', supportsWords: true },
    { key: 'fluency_sentence_comprehension', label: 'Fluency, sentences & comprehension', studioPage: 'packets-fluency-teach.html', supportsWords: false },
  ];
  var LITERACY_SKILL_META = Object.create(null);
  LITERACY_SKILL_BUCKETS.forEach(function (b) { LITERACY_SKILL_META[b.key] = b; });

  var LIT_PHONICS_ACTIVITIES = {
    rhyming: true, word_families: true, isolation: true, sound_sort: true,
    blending: true, segmentation: true, counting: true, manipulation: true,
    mapping: true, letter_tracing: true, decoding: true,
    sound_check: true, sound_skills_check: true, word_reading_cat: true,
    nwf: true, cbm_nwf: true,
  };
  var LIT_SPELLING_ACTIVITIES = { missing_letter: true, orthography: true, word_scramble: true, spelling_bee: true };
  var LIT_MORPH_ACTIVITIES = { syllable_counting: true, syllable_blending: true };
  var LIT_FLUENCY_ACTIVITIES = { read_sentence: true, sentence_match: true, read_passage: true, read_along: true, maze_reading: true, orf: true, cbm_orf: true };

  function countWordVowelGroups(alpha) {
    if (!alpha) return 0;
    var stem = alpha;
    if (stem.length >= 3 && /[aeiouy][bcdfghjklmnpqrstvwxyz]+e$/.test(stem) && !/[bcdfghjklmnpqrstvwxyz]le$/.test(stem)) {
      stem = stem.slice(0, -1);
    }
    var m = stem.match(/[aeiouy]+/g);
    return m ? m.length : 0;
  }

  function classifyLiteracySkillBucket(activity, wordStr, supports) {
    var act = String(activity || '');
    if (own(VOCAB_ACTIVITIES, act)) return 'vocabulary_meaning';
    if (own(LIT_FLUENCY_ACTIVITIES, act)) return 'fluency_sentence_comprehension';
    if (own(LIT_SPELLING_ACTIVITIES, act)) return 'spelling_encoding';
    if (own(LIT_MORPH_ACTIVITIES, act)) return 'multisyllabic_morphology';
    if (!own(LIT_PHONICS_ACTIVITIES, act)) return '';
    if (Array.isArray(supports) && supports.indexOf('morpheme_tiles') >= 0) return 'multisyllabic_morphology';
    var alpha = String(wordStr || '').toLowerCase().replace(/[^a-z]/g, '');
    if (alpha.length < 2) return '';
    if (countWordVowelGroups(alpha) >= 2) return 'multisyllabic_morphology';
    if (/(ai|ay|ee|ea|oa|oe|oi|oy|ou|ow|oo|au|aw|ew|ie|igh|ei|ey|ue|ui|ar|er|ir|or|ur)/.test(alpha)) return 'vowel_teams_r_controlled';
    if (alpha.length >= 3 && /^[a-z]*[aeiou][bcdfghjklmnpqrstvwxyz]e$/.test(alpha)) return 'silent_e_vce';
    if (/(sh|ch|th|wh|ph|ck|ng|nk|qu|tch|dge)/.test(alpha) || /^[bcdfghjklmnpqrstvwxyz]{2,}/.test(alpha) || /[bcdfghjklmnpqrstvwxyz]{2,}$/.test(alpha)) return 'digraphs_blends';
    if (/[aeiou]/.test(alpha)) return 'short_vowels_cvc';
    return '';
  }

  function buildLiteracySkillStudioHref(meta, sampleMissed) {
    if (!meta || !meta.studioPage) return '';
    var words = (Array.isArray(sampleMissed) ? sampleMissed : []).filter(function (w) {
      return w && /^[A-Za-z][A-Za-z' -]{0,36}$/.test(String(w).trim());
    }).slice(0, 10);
    if (meta.supportsWords && words.length) {
      return meta.studioPage + '#words=' + encodeURIComponent(words.join(','));
    }
    return meta.studioPage + '#from=results';
  }

  function literacySkillMasteryReport(sessions) {
    var acc = Object.create(null);
    var totalItems = 0;
    (sessions || []).forEach(function (s) {
      if (!s || !Array.isArray(s.items)) return;
      var day = sessionIsoDayOf(s);
      s.items.forEach(function (it) {
        if (!it || it.practice || it.attempted === false) return;
        var act = String(it.activity || '');
        var rawWord = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
        var bk = classifyLiteracySkillBucket(act, rawWord, it.supports);
        if (!bk || !LITERACY_SKILL_META[bk]) return;
        if (!acc[bk]) acc[bk] = { items: 0, firstTryRight: 0, missed: [], missSet: Object.create(null), byDate: Object.create(null) };
        acc[bk].items += 1;
        totalItems += 1;
        if (day) {
          if (!acc[bk].byDate[day]) acc[bk].byDate[day] = { items: 0, firstTryRight: 0 };
          acc[bk].byDate[day].items += 1;
        }
        var ok = (s.mode === 'probe') ? !!it.correct : (!!it.correct && it.firstTry !== false);
        if (ok) {
          acc[bk].firstTryRight += 1;
          if (day) acc[bk].byDate[day].firstTryRight += 1;
        } else if (rawWord) {
          var disp = rawWord.slice(0, 40);
          var keyW = disp.toLowerCase();
          if (!acc[bk].missSet[keyW] && acc[bk].missed.length < 6) {
            acc[bk].missSet[keyW] = true;
            acc[bk].missed.push(disp);
          }
        }
      });
    });
    var buckets = Object.keys(acc).map(function (bk) {
      var r = acc[bk];
      var meta = LITERACY_SKILL_META[bk];
      var pct = r.items ? Math.round((r.firstTryRight / r.items) * 100) : 0;
      var misses = r.missed.slice();
      var tr = summarizeBucketTrend(r.byDate);
      return {
        key: bk,
        label: meta.label,
        studioHref: buildLiteracySkillStudioHref(meta, misses),
        items: r.items,
        firstTryRight: r.firstTryRight,
        firstTryPct: pct,
        status: pct >= 85 ? 'Solid' : (pct >= 65 ? 'Building' : 'Focus'),
        sampleMissed: misses,
        datesCount: tr.datesCount,
        firstDatePct: tr.firstDatePct,
        latestDatePct: tr.latestDatePct,
        deltaPct: tr.deltaPct,
        trendDirection: tr.trendDirection,
        trendLabel: tr.trendLabel,
        _byDate: r.byDate,
      };
    }).sort(function (a, b) {
      return (a.firstTryPct - b.firstTryPct) || (b.items - a.items);
    });
    var focusBuckets = buckets.filter(function (b) { return b.firstTryPct < 85; });
    return {
      hasData: buckets.length > 0,
      totalItems: totalItems,
      buckets: buckets,
      focusBuckets: focusBuckets,
      disclaimer: 'Classroom literacy skill-family counts from loaded files only; not a standardized reading score.',
    };
  }

  function groupLiteracySkillMasteryReport(learners) {
    var acc = Object.create(null);
    var totalItems = 0;
    (learners || []).forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      var who = String(lrn.label || '').trim() || NO_NAME;
      var rep = literacySkillMasteryReport(lrn.sessions);
      rep.buckets.forEach(function (b) {
        if (!acc[b.key]) acc[b.key] = { items: 0, firstTryRight: 0, missed: [], missSet: Object.create(null), students: [], stuSet: Object.create(null), byDate: Object.create(null) };
        var slot = acc[b.key];
        slot.items += b.items;
        slot.firstTryRight += b.firstTryRight;
        totalItems += b.items;
        if (b._byDate) {
          Object.keys(b._byDate).forEach(function (d) {
            if (!slot.byDate[d]) slot.byDate[d] = { items: 0, firstTryRight: 0 };
            slot.byDate[d].items += b._byDate[d].items;
            slot.byDate[d].firstTryRight += b._byDate[d].firstTryRight;
          });
        }
        if (b.firstTryPct < 85 && who !== NO_NAME && !slot.stuSet[who]) {
          slot.stuSet[who] = true;
          slot.students.push(who);
        }
        b.sampleMissed.forEach(function (m) {
          var km = String(m).toLowerCase();
          if (!slot.missSet[km] && slot.missed.length < 6) {
            slot.missSet[km] = true;
            slot.missed.push(m);
          }
        });
      });
    });
    var buckets = Object.keys(acc).map(function (bk) {
      var r = acc[bk];
      var meta = LITERACY_SKILL_META[bk];
      var pct = r.items ? Math.round((r.firstTryRight / r.items) * 100) : 0;
      var misses = r.missed.slice();
      var tr = summarizeBucketTrend(r.byDate);
      return {
        key: bk,
        label: meta.label,
        studioHref: buildLiteracySkillStudioHref(meta, misses),
        items: r.items,
        firstTryRight: r.firstTryRight,
        firstTryPct: pct,
        status: pct >= 85 ? 'Solid' : (pct >= 65 ? 'Building' : 'Focus'),
        sampleMissed: misses,
        studentsNeedingFocus: r.students.slice().sort(),
        datesCount: tr.datesCount,
        firstDatePct: tr.firstDatePct,
        latestDatePct: tr.latestDatePct,
        deltaPct: tr.deltaPct,
        trendDirection: tr.trendDirection,
        trendLabel: tr.trendLabel,
      };
    }).sort(function (a, b) {
      return (a.firstTryPct - b.firstTryPct) || (b.items - a.items);
    });
    var focusBuckets = buckets.filter(function (b) { return b.firstTryPct < 85; });
    return {
      hasData: buckets.length > 0,
      totalItems: totalItems,
      buckets: buckets,
      focusBuckets: focusBuckets,
      disclaimer: 'Classroom group literacy skill-family counts from loaded files only; not a standardized reading score.',
    };
  }

  function mathFamilyMasteryCsv(report, scopeLabel) {
    var scope = text(scopeLabel || 'Group', 80) || 'Group';
    var lines = [['scope', 'family_key', 'fact_family', 'items', 'first_try_right', 'first_try_pct', 'status', 'sample_missed', 'students_needing_focus', 'next_studio_link', 'dates_count', 'trend_delta_pct', 'trend_label'].map(csvCell).join(',')];
    var buckets = (report && Array.isArray(report.buckets)) ? report.buckets : [];
    buckets.forEach(function (b) {
      lines.push([
        scope,
        String(b.key || ''),
        String(b.label || ''),
        String(b.items || 0),
        String(b.firstTryRight || 0),
        String(b.firstTryPct || 0),
        String(b.status || ''),
        (Array.isArray(b.sampleMissed) ? b.sampleMissed : []).join('; '),
        (Array.isArray(b.studentsNeedingFocus) ? b.studentsNeedingFocus : []).join('; '),
        String(b.familyHref || ''),
        String(b.datesCount || 0),
        b.deltaPct == null ? '' : String(b.deltaPct),
        String(b.trendLabel || ''),
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function literacySkillMasteryCsv(report, scopeLabel) {
    var scope = text(scopeLabel || 'Group', 80) || 'Group';
    var lines = [['scope', 'skill_key', 'skill_family', 'items', 'first_try_right', 'first_try_pct', 'status', 'sample_missed', 'students_needing_focus', 'next_studio_link', 'dates_count', 'trend_delta_pct', 'trend_label'].map(csvCell).join(',')];
    var buckets = (report && Array.isArray(report.buckets)) ? report.buckets : [];
    buckets.forEach(function (b) {
      lines.push([
        scope,
        String(b.key || ''),
        String(b.label || ''),
        String(b.items || 0),
        String(b.firstTryRight || 0),
        String(b.firstTryPct || 0),
        String(b.status || ''),
        (Array.isArray(b.sampleMissed) ? b.sampleMissed : []).join('; '),
        (Array.isArray(b.studentsNeedingFocus) ? b.studentsNeedingFocus : []).join('; '),
        String(b.studioHref || ''),
        String(b.datesCount || 0),
        b.deltaPct == null ? '' : String(b.deltaPct),
        String(b.trendLabel || ''),
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function mathFamilyFocusOfflineQuizHref(report, scopeLabel) {
    var focus = (report && Array.isArray(report.focusBuckets)) ? report.focusBuckets : [];
    var lines = [];
    var seen = Object.create(null);
    focus.forEach(function (b) {
      (Array.isArray(b && b.sampleMissed) ? b.sampleMissed : []).forEach(function (expr) {
        var l = buildMathExitTicketLine(expr);
        var k = String(l || '').toLowerCase();
        if (l && !seen[k] && lines.length < 10) {
          seen[k] = true;
          lines.push(l);
        }
      });
    });
    if (!lines.length) return '';
    var title = text((scopeLabel ? (scopeLabel + ' — ') : '') + 'Focus Math Facts Exit Ticket', 110) || 'Focus Math Facts Exit Ticket';
    var encLines = encodeURIComponent(orderMathFollowup(lines));
    if (!encLines || encLines.length > 11000) return '';
    return 'packets-quiz-export.html#from=results&form-title=' + encodeURIComponent(title) + '&form-lines=' + encLines;
  }

  function literacySkillFocusOfflineQuizHref(report, scopeLabel) {
    var focus = (report && Array.isArray(report.focusBuckets)) ? report.focusBuckets : [];
    var lines = [];
    var seen = Object.create(null);
    var push = function (line) {
      var clean = String(line || '').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 260);
      var k = clean.toLowerCase();
      if (!clean || seen[k] || lines.length >= 10) return;
      seen[k] = true;
      lines.push(clean);
    };
    focus.forEach(function (b) {
      var key = String((b && b.key) || '');
      var misses = Array.isArray(b && b.sampleMissed) ? b.sampleMissed : [];
      if (key === 'fluency_sentence_comprehension') {
        push('Read your focus passage smoothly, then write a 10-word gist and one detail from the text.');
        return;
      }
      misses.forEach(function (rawW) {
        var w = String(rawW || '').replace(/\|/g, '-').trim();
        if (!/^[A-Za-z][A-Za-z' -]{1,32}$/.test(w)) return;
        if (key === 'multisyllabic_morphology') {
          push('Break "' + w + '" into prefix, base/root, and suffix parts, then explain what it means.');
        } else if (key === 'vocabulary_meaning') {
          push('Explain what "' + w + '" means in your own words and use it in a complete sentence.');
        } else if (key === 'spelling_encoding') {
          push('Tap each sound in "' + w + '", write it neatly in sound boxes, and check every letter.');
        } else {
          push('Read "' + w + '" smoothly, underline the ' + String(b.label || 'target').toLowerCase() + ' pattern, and write one rhyming or related word.');
        }
      });
    });
    if (!lines.length) return '';
    var title = text((scopeLabel ? (scopeLabel + ' — ') : '') + 'Focus Literacy Skills Exit Ticket', 110) || 'Focus Literacy Skills Exit Ticket';
    var encLines = encodeURIComponent(lines.join('\n'));
    if (!encLines || encLines.length > 11000) return '';
    return 'packets-quiz-export.html#from=results&form-title=' + encodeURIComponent(title) + '&form-lines=' + encLines;
  }

  function masteryMatrixBriefHtml(mathRep, litRep, opts) {
    var hasM = !!(mathRep && mathRep.hasData && Array.isArray(mathRep.buckets) && mathRep.buckets.length);
    var hasL = !!(litRep && litRep.hasData && Array.isArray(litRep.buckets) && litRep.buckets.length);
    if (!hasM && !hasL) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var scope = text(o.scope || 'Group', 80) || 'Group';
    var dateStr = String(o.date || '').replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 24);
    var title = text(o.title || ('MTSS Skill-Family Mastery Brief — ' + scope), 120);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.4;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.32em}',
      'h2{margin:12px 0 4px;font-size:1.05em;border-bottom:1.5px solid #222;padding-bottom:2px}',
      '.meta{margin:0 0 10px;color:#333;font-size:.92em}',
      'table{width:100%;border-collapse:collapse;margin:5px 0 10px}',
      'th,td{border:1px solid #333;padding:5px 7px;text-align:left;vertical-align:top}',
      'th{background:#f0f0f0;font-size:.9em}',
      '.st-focus{font-weight:700}',
      '.log-box{border:1px solid #333;border-radius:6px;padding:7px 10px;margin-top:10px;break-inside:avoid}',
      '.log-box p{margin:4px 0}',
      '.note{margin:8px 0 0;font-size:.82em;color:#444}',
      ':root{color-scheme:light}',
      '@media (forced-colors:active){body,.log-box,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.note{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.note{color:#000}.log-box,th,td{background:#fff;border-color:#000}}'
    ].join('\n');
    var renderTable = function (heading, attr, rep) {
      var isGroup = rep.buckets.some(function (b) { return Array.isArray(b.studentsNeedingFocus); });
      var head = '<tr><th scope="col">Skill / fact family</th><th scope="col">First-try</th><th scope="col">Status</th><th scope="col">Multi-date trend</th><th scope="col">Sample misses</th>'
        + (isGroup ? '<th scope="col">Code names needing focus</th>' : '') + '</tr>';
      var bodyRows = rep.buckets.map(function (b) {
        var stCls = b.status === 'Focus' ? ' class="st-focus"' : '';
        return '<tr>'
          + '<td><strong>' + escHuddleHtml(b.label) + '</strong></td>'
          + '<td>' + escHuddleHtml(b.firstTryRight + ' / ' + b.items + ' (' + b.firstTryPct + '%)') + '</td>'
          + '<td' + stCls + '>' + escHuddleHtml(b.status) + '</td>'
          + '<td>' + escHuddleHtml(b.trendLabel || '1 date') + '</td>'
          + '<td>' + escHuddleHtml((b.sampleMissed || []).join(', ') || 'None') + '</td>'
          + (isGroup ? ('<td>' + escHuddleHtml((b.studentsNeedingFocus || []).join(', ') || 'None') + '</td>') : '')
          + '</tr>';
      }).join('\n');
      return '<section ' + attr + '="1"><h2>' + escHuddleHtml(heading) + '</h2>'
        + '<table><thead>' + head + '</thead><tbody>' + bodyRows + '</tbody></table></section>';
    };
    var sections = [];
    var stalledRep = stalledSkillStepBackReport(mathRep, litRep, { scope: scope });
    if (stalledRep && stalledRep.hasData) {
      var stItems = stalledRep.items.map(function (it) {
        return '<li><strong>' + escHuddleHtml(it.domain + ' · ' + it.label) + '</strong> (' + escHuddleHtml(it.trendLabel) + '): ' + escHuddleHtml(it.stepBackCue) + '</li>';
      }).join('\n');
      sections.push('<section class="log-box" data-brief-stalled-box="1"><h2>Stalled skills across 2+ dates — Concrete step-back recommended</h2><ul>' + stItems + '</ul></section>');
    }
    if (hasM) sections.push(renderTable('Math fact-family mastery', 'data-brief-math-table', mathRep));
    if (hasL) sections.push(renderTable('Literacy skill-family mastery', 'data-brief-literacy-table', litRep));
    var totalFocus = (hasM ? (mathRep.focusBuckets || []).length : 0) + (hasL ? (litRep.focusBuckets || []).length : 0);
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHuddleHtml(title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n'
      + '<main data-mastery-matrix-brief="1">\n'
      + '<h1>' + escHuddleHtml(title) + '</h1>\n'
      + '<p class="meta">Scope: ' + escHuddleHtml(scope)
      + (dateStr ? (' \u00b7 Date: ' + escHuddleHtml(dateStr)) : '')
      + ' \u00b7 Focus/Building families: ' + totalFocus + ' \u00b7 Code names only (no real student names).</p>\n'
      + sections.join('\n')
      + '\n<div class="log-box"><p><strong>Next small-group / MTSS focus plan:</strong> ______________________________________________________</p>'
      + '<p><strong>Target studio / exit ticket check date:</strong> ___________________ &nbsp;&nbsp; <strong>Teacher initials:</strong> ________</p></div>\n'
      + '<p class="note">Classroom counts from loaded Packets files only; not a standardized test score. Zero scripts, zero network requests.</p>\n'
      + '</main>\n</body>\n</html>\n';
  }

  function masteryFocusWeekPlanObject(mathRep, litRep, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var fallbackLearners = Array.isArray(o.learners) ? o.learners.filter(function (c) { return c && c !== NO_NAME; }).slice(0, 6) : [];
    var mathDays = {
      add_within_10: ['math', 'number_line', 'math', 'place_value', 'math_check'],
      add_over_10: ['math', 'number_line', 'math', 'place_value', 'math_check'],
      sub_within_10: ['math', 'number_line', 'math', 'place_value', 'math_check'],
      sub_over_10: ['math', 'number_line', 'math', 'place_value', 'math_check'],
      mul_foundational: ['math', 'area_model', 'math', 'word_problem', 'math_check'],
      mul_derived: ['math', 'area_model', 'math', 'word_problem', 'math_check'],
      div_foundational: ['math', 'area_model', 'math', 'word_problem', 'math_check'],
      div_derived: ['math', 'area_model', 'math', 'word_problem', 'math_check'],
    };
    var litDays = {
      short_vowels_cvc: ['chain', 'spelling', 'chain', 'fluency', 'block:rapid_firmup_10'],
      digraphs_blends: ['chain', 'spelling', 'chain', 'fluency', 'block:rapid_firmup_10'],
      silent_e_vce: ['chain', 'spelling', 'chain', 'fluency', 'block:rapid_firmup_10'],
      vowel_teams_r_controlled: ['spelling', 'chain', 'spelling', 'fluency', 'block:rapid_firmup_10'],
      multisyllabic_morphology: ['morphology', 'vocab', 'morphology', 'fluency', 'block:morphology_upper_20'],
      spelling_encoding: ['spelling', 'chain', 'spelling', 'fluency', 'block:rapid_firmup_10'],
      vocabulary_meaning: ['vocab', 'sentence', 'vocab', 'fluency', 'block:literacy_upper_20'],
      fluency_sentence_comprehension: ['fluency', 'sentence', 'fluency', 'vocab', 'orf'],
    };
    var slots = ['9:00–9:20', '9:25–9:45', '9:50–10:10', '10:15–10:35', '10:40–11:00', '11:05–11:25'];
    var groups = [];
    var pushBucket = function (domain, b, dayMap, withWords) {
      if (!b || groups.length >= 6) return;
      var lList = Array.isArray(b.studentsNeedingFocus) && b.studentsNeedingFocus.length
        ? b.studentsNeedingFocus.slice(0, 6)
        : fallbackLearners;
      var wList = withWords && Array.isArray(b.sampleMissed)
        ? b.sampleMissed.filter(function (w) { return /^[A-Za-z][A-Za-z' -]{1,28}$/.test(String(w || '').trim()); }).slice(0, 8)
        : [];
      groups.push({
        label: text(domain + ' · ' + String(b.label || 'Focus group'), 80),
        time: slots[groups.length] || '',
        learners: lList.length ? lList : ['SmallGroup'],
        words: wList,
        days: (dayMap[b.key] || ['math', 'math', 'math', 'math', 'math_check']).slice(0, 5),
      });
    };
    var mFocus = (mathRep && Array.isArray(mathRep.focusBuckets)) ? mathRep.focusBuckets : [];
    var lFocus = (litRep && Array.isArray(litRep.focusBuckets)) ? litRep.focusBuckets : [];
    var maxEach = (mFocus.length && lFocus.length) ? 3 : 6;
    mFocus.slice(0, maxEach).forEach(function (b) { pushBucket('Math', b, mathDays, false); });
    lFocus.slice(0, 6 - groups.length).forEach(function (b) { pushBucket('Literacy', b, litDays, true); });
    if (!groups.length) return null;
    return {
      kind: 'alloflow-week-plan/1',
      version: 1,
      title: text(o.title || 'Mastery Focus Weekly Small-Group Rotation', 120),
      groups: groups,
    };
  }

  function weekPlanObjectToHref(obj) {
    if (!obj || !Array.isArray(obj.groups) || !obj.groups.length) return '';
    var rows = obj.groups.slice(0, 6).map(function (g) {
      var days = Array.isArray(g.days) ? g.days.slice(0, 5) : ['-', '-', '-', '-', '-'];
      while (days.length < 5) days.push('-');
      return [
        String(g.label || 'Group').replace(/\|/g, '-'),
        String(g.time || '').replace(/\|/g, '-'),
        (Array.isArray(g.learners) ? g.learners : []).join(', ').replace(/\|/g, '-'),
        (Array.isArray(g.words) ? g.words : []).join(', ').replace(/\|/g, '-')
      ].concat(days.map(function (d) { return String(d || '-').replace(/\|/g, ''); })).join(' | ');
    }).join('\n');
    if (!rows) return '';
    return 'packets-week-planner.html#title=' + encodeURIComponent(text(obj.title || 'Weekly Small-Group Rotation', 120))
      + '&rows=' + encodeURIComponent(rows);
  }

  function masteryFocusWeekPlanJson(mathRep, litRep, opts) {
    var obj = masteryFocusWeekPlanObject(mathRep, litRep, opts);
    return obj ? (JSON.stringify(obj, null, 2) + '\n') : '';
  }

  function masteryFocusWeekPlanHref(mathRep, litRep, opts) {
    return weekPlanObjectToHref(masteryFocusWeekPlanObject(mathRep, litRep, opts));
  }

  function masteryFocusLessonBlockHref(mathRep, litRep, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var mFocus = (mathRep && Array.isArray(mathRep.focusBuckets)) ? mathRep.focusBuckets : [];
    var lFocus = (litRep && Array.isArray(litRep.focusBuckets)) ? litRep.focusBuckets : [];
    if (!mFocus.length && !lFocus.length) return '';
    var steps = [];
    var learners = [];
    var words = [];
    var seenL = Object.create(null);
    var seenW = Object.create(null);
    var addLearners = function (arr) {
      (Array.isArray(arr) ? arr : []).forEach(function (c) {
        var clean = String(c || '').trim();
        if (clean && clean !== NO_NAME && clean !== 'SmallGroup' && !seenL[clean] && learners.length < 6) {
          seenL[clean] = true;
          learners.push(clean);
        }
      });
    };
    addLearners(o.learners);
    var litStudioOf = {
      short_vowels_cvc: 'chain',
      digraphs_blends: 'chain',
      silent_e_vce: 'chain',
      vowel_teams_r_controlled: 'spelling',
      multisyllabic_morphology: 'morphology',
      spelling_encoding: 'spelling',
      vocabulary_meaning: 'vocab',
      fluency_sentence_comprehension: 'fluency',
    };
    mFocus.slice(0, 2).forEach(function (b) {
      addLearners(b.studentsNeedingFocus);
      var missTxt = (b.sampleMissed || []).slice(0, 4).join(', ');
      var isMul = /^mul_|^div_/.test(String(b.key || ''));
      steps.push('5 | ' + String(b.label || 'Math Fact Focus').replace(/\|/g, '-') + ' | math | ' + (missTxt ? ('Focus: ' + missTxt) : 'Show -> Say together -> 3s Cover & ask'));
      if (steps.length < 4 && !lFocus.length) {
        steps.push('5 | Concrete Visual Model | ' + (isMul ? 'area_model' : 'number_line') + ' | Model missed facts visually before abstract recall.');
      }
    });
    lFocus.slice(0, 2).forEach(function (b) {
      addLearners(b.studentsNeedingFocus);
      (b.sampleMissed || []).forEach(function (w) {
        var cleanW = String(w || '').trim();
        if (/^[A-Za-z][A-Za-z' -]{1,28}$/.test(cleanW) && !seenW[cleanW.toLowerCase()] && words.length < 10) {
          seenW[cleanW.toLowerCase()] = true;
          words.push(cleanW);
        }
      });
      var stKey = litStudioOf[b.key] || 'spelling';
      var wTxt = (b.sampleMissed || []).slice(0, 4).join(', ');
      steps.push('6 | ' + String(b.label || 'Literacy Skill Focus').replace(/\|/g, '-') + ' | ' + stKey + ' | ' + (wTxt ? ('Target words: ' + wTxt) : 'Explicit I do -> We do -> You do check'));
    });
    if (mFocus.length && steps.length < 4) {
      steps.push('4 | 1-Minute Math Progress Check | math_check | Confirm first-try growth on focus family.');
    } else if (lFocus.length && steps.length < 4) {
      steps.push('4 | Assisted Fluency Check | fluency | Transfer focus words into connected text.');
    }
    var title = text(o.title || 'Mastery Focus Small-Group Lesson Block', 110) || 'Mastery Focus Small-Group Lesson Block';
    var parts = [
      'title=' + encodeURIComponent(title),
      'steps=' + encodeURIComponent(steps.join('\n')),
    ];
    if (learners.length) parts.push('learners=' + encodeURIComponent(learners.join(',')));
    if (words.length) parts.push('words=' + encodeURIComponent(words.join(',')));
    return 'packets-lesson-block.html#' + parts.join('&');
  }

  function stalledSkillStepBackReport(mathRep, litRep, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var mathStepBack = {
      add_within_10: { studio: 'number_line', href: 'packets-number-line-teach.html#from=results', cue: 'Step back from timed recall to ten-frame + open number-line jumps and make-10 partners.' },
      add_over_10: { studio: 'number_line', href: 'packets-number-line-teach.html#from=results', cue: 'Step back to bridge-through-10 open number-line jumps and place-value regrouping before abstract facts.' },
      sub_within_10: { studio: 'number_line', href: 'packets-number-line-teach.html#from=results', cue: 'Step back to part-part-whole fact triangles and count-up subtraction on an open number line.' },
      sub_over_10: { studio: 'place_value', href: 'packets-place-value-teach.html#from=results', cue: 'Step back to bridge-back-through-10 jumps and Base-10 regrouping blocks before abstract recall.' },
      mul_foundational: { studio: 'area_model', href: 'packets-area-model-teach.html#from=results', cue: 'Step back to equal-groups arrays and skip-counting number lines on ×2, ×5, and ×10 landmarks.' },
      mul_derived: { studio: 'area_model', href: 'packets-area-model-teach.html#from=results', cue: 'Step back to Area Model partial products and ×5 landmark splitting (e.g., 7×8 = 5×8 + 2×8).' },
      div_foundational: { studio: 'area_model', href: 'packets-area-model-teach.html#from=results', cue: 'Step back to Fact-Family Triangles (think multiplication) and equal-group sharing models.' },
      div_derived: { studio: 'area_model', href: 'packets-area-model-teach.html#from=results', cue: 'Step back to Fact-Family Triangles + Area Model unknown-side reasoning before timed division.' },
    };
    var litStepBack = {
      short_vowels_cvc: { studio: 'chain', page: 'packets-chain-teach.html', supportsWords: true, cue: 'Step back to 1-sound-at-a-time CVC word chaining and Elkonin sound tapping.' },
      digraphs_blends: { studio: 'chain', page: 'packets-chain-teach.html', supportsWords: true, cue: 'Step back to minimal-pair digraph/blend word chains and continuous blending.' },
      silent_e_vce: { studio: 'chain', page: 'packets-chain-teach.html', supportsWords: true, cue: 'Step back to CVC ↔ VCe minimal-pair chains (e.g., tap → tape) highlighting the silent-e signal.' },
      vowel_teams_r_controlled: { studio: 'spelling', page: 'packets-spelling-teach.html', supportsWords: true, cue: 'Step back to Elkonin sound-box dictation grouping multi-letter vowel teams into one sound box.' },
      multisyllabic_morphology: { studio: 'morphology', page: 'packets-morphology-teach.html', supportsWords: true, cue: 'Step back to color-coded prefix/root/suffix morpheme peeling and syllable-scoop blending.' },
      spelling_encoding: { studio: 'spelling', page: 'packets-spelling-teach.html', supportsWords: true, cue: 'Step back to phoneme-grapheme sound-box mapping with immediate 4-step error correction.' },
      vocabulary_meaning: { studio: 'vocab', page: 'packets-vocab-teach.html', supportsWords: true, cue: 'Step back to explicit oral definition, student-friendly example/non-example contrast, and partner talk.' },
      fluency_sentence_comprehension: { studio: 'fluency', page: 'packets-fluency-teach.html', supportsWords: false, cue: 'Step back to teacher-modeled echo reading, tricky-word preview, and 10-word text-evidence gist.' },
    };
    var items = [];
    var learners = [];
    var words = [];
    var seenL = Object.create(null);
    var seenW = Object.create(null);
    var addLearners = function (arr) {
      (Array.isArray(arr) ? arr : []).forEach(function (c) {
        var clean = String(c || '').trim();
        if (clean && clean !== NO_NAME && clean !== 'SmallGroup' && !seenL[clean] && learners.length < 6) {
          seenL[clean] = true;
          learners.push(clean);
        }
      });
    };
    addLearners(o.learners);
    var isStalled = function (b) {
      return !!(b && Number(b.datesCount) >= 2 && b.latestDatePct != null && b.latestDatePct < 80 && b.trendDirection !== 'improving');
    };
    ((mathRep && Array.isArray(mathRep.buckets)) ? mathRep.buckets : []).forEach(function (b) {
      if (!isStalled(b)) return;
      addLearners(b.studentsNeedingFocus);
      var meta = mathStepBack[b.key] || mathStepBack.add_over_10;
      var tail = (Array.isArray(b.studentsNeedingFocus) && b.studentsNeedingFocus.length)
        ? ('&learners=' + encodeURIComponent(b.studentsNeedingFocus.slice(0, 6).join(',')))
        : (learners.length ? ('&learners=' + encodeURIComponent(learners.join(','))) : '');
      items.push({
        domain: 'Math',
        key: b.key,
        label: b.label,
        datesCount: b.datesCount,
        firstDatePct: b.firstDatePct,
        latestDatePct: b.latestDatePct,
        deltaPct: b.deltaPct,
        trendDirection: b.trendDirection,
        trendLabel: b.trendLabel,
        stepBackStudio: meta.studio,
        stepBackCue: meta.cue,
        stepBackHref: meta.href + tail,
        sampleMissed: (b.sampleMissed || []).slice(),
        studentsNeedingFocus: (b.studentsNeedingFocus || []).slice(),
      });
    });
    ((litRep && Array.isArray(litRep.buckets)) ? litRep.buckets : []).forEach(function (b) {
      if (!isStalled(b)) return;
      addLearners(b.studentsNeedingFocus);
      var meta = litStepBack[b.key] || litStepBack.spelling_encoding;
      var wClean = (b.sampleMissed || []).filter(function (w) { return /^[A-Za-z][A-Za-z' -]{1,28}$/.test(String(w || '').trim()); }).slice(0, 8);
      wClean.forEach(function (w) {
        if (!seenW[w.toLowerCase()] && words.length < 10) {
          seenW[w.toLowerCase()] = true;
          words.push(w);
        }
      });
      var base = (meta.supportsWords && wClean.length)
        ? (meta.page + '#words=' + encodeURIComponent(wClean.join(',')))
        : (meta.page + '#from=results');
      var tail = (Array.isArray(b.studentsNeedingFocus) && b.studentsNeedingFocus.length)
        ? ('&learners=' + encodeURIComponent(b.studentsNeedingFocus.slice(0, 6).join(',')))
        : (learners.length ? ('&learners=' + encodeURIComponent(learners.join(','))) : '');
      items.push({
        domain: 'Literacy',
        key: b.key,
        label: b.label,
        datesCount: b.datesCount,
        firstDatePct: b.firstDatePct,
        latestDatePct: b.latestDatePct,
        deltaPct: b.deltaPct,
        trendDirection: b.trendDirection,
        trendLabel: b.trendLabel,
        stepBackStudio: meta.studio,
        stepBackCue: meta.cue,
        stepBackHref: base + tail,
        sampleMissed: (b.sampleMissed || []).slice(),
        studentsNeedingFocus: (b.studentsNeedingFocus || []).slice(),
      });
    });
    items.sort(function (a, b) { return (a.latestDatePct - b.latestDatePct) || ((a.deltaPct || 0) - (b.deltaPct || 0)); });
    var lbHref = '';
    if (items.length) {
      var steps = items.slice(0, 3).map(function (it) {
        return '6 | Step-Back: ' + String(it.label).replace(/\|/g, '-') + ' | ' + it.stepBackStudio + ' | ' + String(it.stepBackCue).replace(/\|/g, '-');
      });
      var title = text(o.title || 'Tier-3 Concrete Step-Back Lesson Block', 110) || 'Tier-3 Concrete Step-Back Lesson Block';
      var parts = ['title=' + encodeURIComponent(title), 'steps=' + encodeURIComponent(steps.join('\n'))];
      if (learners.length) parts.push('learners=' + encodeURIComponent(learners.join(',')));
      if (words.length) parts.push('words=' + encodeURIComponent(words.join(',')));
      lbHref = 'packets-lesson-block.html#' + parts.join('&');
    }
    return {
      hasData: items.length > 0,
      items: items,
      stepBackLessonBlockHref: lbHref,
      disclaimer: 'Classroom multi-date pattern from loaded files only (2+ dates without upward growth below 80%); not a formal diagnostic label.',
    };
  }

  function stalledSkillStepBackText(rep, scopeLabel) {
    if (!rep || !rep.hasData || !Array.isArray(rep.items) || !rep.items.length) return '';
    var scope = text(scopeLabel || 'Group', 80) || 'Group';
    var lines = [
      'MTSS Concrete Step-Back Note — ' + scope + ' (code names only)',
      'Skills stalled across 2+ dates (<80% latest accuracy, steady or slipping):',
    ];
    rep.items.forEach(function (it, idx) {
      var who = it.studentsNeedingFocus && it.studentsNeedingFocus.length ? (' [Code names: ' + it.studentsNeedingFocus.join(', ') + ']') : '';
      lines.push((idx + 1) + '. [' + it.domain + '] ' + it.label + ' — ' + it.trendLabel + who);
      lines.push('   Step-back plan: ' + it.stepBackCue);
    });
    lines.push('Note: Classroom counts from loaded Packets files only; not a standardized score.');
    return lines.join('\n');
  }

  var FAMILY_HOME_TIPS = {
    add_within_10: 'Play "Make 10" in the car or at dinner: say a number from 1 to 9 and see how fast your child names the partner that makes 10!',
    add_over_10: 'Try the "Jump to 10" trick together: for 8 + 5, hop 2 to make 10, then add the 3 left over to get 13.',
    sub_within_10: 'Think addition to subtract: for 9 − 6, ask "6 plus what makes 9?" Use fingers or coins to check.',
    sub_over_10: 'Hop back to 10 first: for 13 − 5, take away 3 to land on 10, then take away 2 more to get 8.',
    mul_foundational: 'Skip-count aloud by 2s, 5s, and 10s while walking or setting the table, then ask quick "5 groups of..." questions.',
    mul_derived: 'Use the ×5 helper! For 7 × 8, find five 8s (40) and add two more 8s (16) to make 56.',
    div_foundational: 'Turn division into a multiplication puzzle: for 35 ÷ 5, ask "5 times what equals 35?"',
    div_derived: 'Practice fact-family triangles together: cover one corner of (56, 7, 8) and take turns naming the missing number.',
    short_vowels_cvc: 'Play a 1-minute sound swap game: say "cat," then ask your child to swap one sound to make "hat," "hot," and "hop."',
    digraphs_blends: 'Hunt for two-letter teams like sh, ch, th, and blends like st, fl on signs or cereal boxes and read the words smoothly.',
    silent_e_vce: 'Compare short vs. silent-e word pairs aloud (tap → tape, kit → kite, hop → hope) and ask what the final e tells the vowel to say.',
    vowel_teams_r_controlled: 'Spot vowel teams (ai, ea, oa, oo) or r-controlled pairs (ar, er, or) in a word first, say their one team sound, then blend the whole word.',
    multisyllabic_morphology: 'Peel long words into prefix + base + suffix (like un + help + ful) and talk about how each part changes the meaning!',
    spelling_encoding: 'Tap each sound on your fingers before writing a tricky word, then check each sound box together.',
    vocabulary_meaning: 'Pick 1 or 2 focus words at dinner and challenge each other to use each word in a funny or real-life sentence!',
    fluency_sentence_comprehension: 'Read 2–3 sentences aloud together like an echo, then ask your child to tell what happened in 10 words or fewer.',
  };

  function renderFamilyNoteCardHtml(mathRep, litRep, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var codeName = text(o.codeName || 'Student', 60) || 'Student';
    var dateStr = String(o.date || '').replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 24);
    var homeLang = String(o.homeLang || '').trim().toLowerCase();
    var biLib = o.bilingualLib || (root && root.AlloPacketStationBilingual) || null;
    var biPack = (homeLang && biLib && typeof biLib.getLanguagePack === 'function') ? biLib.getLanguagePack(homeLang) : null;
    var solidLabels = [];
    var focusItems = [];
    var collect = function (rep, domain) {
      if (!rep || !rep.hasData || !Array.isArray(rep.buckets)) return;
      rep.buckets.forEach(function (b) {
        if (b.status === 'Solid') {
          if (solidLabels.length < 4) solidLabels.push(b.label);
        } else if (focusItems.length < 3) {
          focusItems.push({
            domain: domain,
            key: b.key,
            label: b.label,
            samples: (b.sampleMissed || []).slice(0, 4),
            tip: FAMILY_HOME_TIPS[b.key] || 'Practice 2–3 minutes together out loud and celebrate every effort!',
          });
        }
      });
    };
    collect(mathRep, 'Math');
    collect(litRep, 'Reading & Words');
    if (!solidLabels.length && !focusItems.length) return '';
    var biHtml = '';
    if (biPack && biPack.strings && biPack.strings.family_note) {
      var biDir = biPack.dir === 'rtl' ? 'rtl' : 'ltr';
      var biCode = String(biPack.code || homeLang).replace(/[^a-z-]/gi, '').slice(0, 10);
      var biHead = biPack.strings.family_note_heading || (biPack.nativeName || biPack.name || biCode);
      var biSub = [biPack.strings.keep_going, biPack.strings.practice_missed].filter(Boolean).join(' \u00b7 ');
      biHtml = '\n<div class="box bi-home" lang="' + escHuddleHtml(biCode) + '" dir="' + biDir + '" data-family-note-bilingual="' + escHuddleHtml(biCode) + '">'
        + '<h2>' + escHuddleHtml(biHead) + ' (' + escHuddleHtml(biPack.nativeName || biPack.name || biCode) + ')</h2>'
        + '<p class="tip-body">' + escHuddleHtml(biPack.strings.family_note) + '</p>'
        + (biSub ? ('<p class="ex"><strong>' + escHuddleHtml(biSub) + '</strong></p>') : '')
        + '</div>';
    }
    var celebHtml = solidLabels.length
      ? ('<div class="box celeb"><h2>What Is Going Great!</h2><ul>'
        + solidLabels.map(function (lbl) { return '<li>' + escHuddleHtml(lbl) + '</li>'; }).join('')
        + '</ul></div>')
      : '<div class="box celeb"><h2>Working Hard Every Day!</h2><p>Thank you for cheering on daily practice — steady 3-minute check-ins build lasting confidence.</p></div>';
    var focusHtml = focusItems.length
      ? ('<div class="box focus"><h2>3-Minute Practice Ideas at Home</h2>'
        + focusItems.map(function (it) {
            var ex = it.samples.length ? ('<p class="ex"><strong>Try these together:</strong> ' + escHuddleHtml(it.samples.join('  \u00b7  ')) + '</p>') : '';
            return '<div class="tip-row"><p class="tip-head"><strong>' + escHuddleHtml(it.domain + ': ' + it.label) + '</strong></p>'
              + ex + '<p class="tip-body">' + escHuddleHtml(it.tip) + '</p></div>';
          }).join('')
        + '</div>')
      : '<div class="box focus"><h2>Keep It Fresh (2 Minutes a Day)</h2><p>Everything in this set is feeling strong! Try a quick 1-minute lightning round of favorite facts or read a short page aloud together to keep skills sharp.</p></div>';
    return '<article class="page" data-learner-family-note="1">\n'
      + '<header class="head"><h1>3-Minute Home Practice &amp; Celebration Note</h1>'
      + '<p class="meta">Student code: <strong>' + escHuddleHtml(codeName) + '</strong> &nbsp;&middot;&nbsp; Name: ________________________'
      + (dateStr ? (' &nbsp;&middot;&nbsp; Date: ' + escHuddleHtml(dateStr)) : '') + '</p></header>'
      + biHtml + '\n'
      + celebHtml + '\n' + focusHtml + '\n'
      + '<div class="box check"><strong>Home High-Five Tracker (check 3 quick days this week!):</strong> '
      + '<span class="sq">&#9744; Day 1</span> <span class="sq">&#9744; Day 2</span> <span class="sq">&#9744; Day 3</span></div>\n'
      + '<p class="foot">Made offline with Packets &mdash; classroom practice guide only (not a test score or grade). Keep it upbeat and stop while it still feels fun!</p>\n'
      + '</article>';
  }

  function wrapFamilyNotesDocHtml(title, cardsHtml) {
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#111;background:#fff}',
      '.page{border:2px solid #222;border-radius:10px;padding:14px 16px;margin-bottom:14px;break-inside:avoid;page-break-after:always}',
      '.page:last-child{page-break-after:auto}',
      'h1{margin:0 0 4px;font-size:1.35em}',
      'h2{margin:0 0 6px;font-size:1.05em}',
      '.meta{margin:0 0 10px;color:#333;font-size:.92em}',
      '.box{border:1.5px solid #333;border-radius:8px;padding:10px 12px;margin:8px 0}',
      '.celeb{background:#f3f9f6}',
      '.bi-home{background:#f5f7ff}',
      '.bi-home[dir="rtl"]{text-align:right}',
      '.focus{background:#fff}',
      '.check{background:#f7f7f7;font-size:.95em}',
      '.sq{display:inline-block;margin-inline-start:10px;font-weight:700}',
      '.tip-row{border-top:1px dashed #999;padding-top:6px;margin-top:6px}',
      '.tip-row:first-of-type{border-top:none;padding-top:0;margin-top:0}',
      '.tip-head,.tip-body,.ex{margin:3px 0}',
      'ul{margin:4px 0;padding-inline-start:18px}',
      '.foot{margin:8px 0 0;font-size:.82em;color:#444}',
      ':root{color-scheme:light}',
      '@media (forced-colors:active){body,.bi-home,.focus,.check,.tip-row{background:Canvas;color:CanvasText;border-color:CanvasText}.foot{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.page{margin-bottom:0}.foot{color:#000}.bi-home,.focus,.check{background:#fff;border-color:#000}}'
    ].join('\n');
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHuddleHtml(title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n'
      + cardsHtml + '\n</body>\n</html>\n';
  }

  function learnerFamilyMasteryNoteHtml(mathRep, litRep, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var card = renderFamilyNoteCardHtml(mathRep, litRep, o);
    if (!card) return '';
    var title = text(o.title || ('Family Practice Note — ' + (o.codeName || 'Student')), 110);
    return wrapFamilyNotesDocHtml(title, card);
  }

  function groupFamilyMasteryNotesHtml(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var cards = [];
    (Array.isArray(learners) ? learners : []).forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      var mRep = mathFamilyMasteryReport(lrn.sessions);
      var lRep = literacySkillMasteryReport(lrn.sessions);
      var codeName = String(lrn.label || '').trim() || 'Student';
      var card = renderFamilyNoteCardHtml(mRep, lRep, {
        codeName: codeName,
        date: o.date || '',
        homeLang: o.homeLang || '',
        bilingualLib: o.bilingualLib || null,
      });
      if (card) cards.push(card);
    });
    if (!cards.length) return '';
    var title = text(o.title || ('Class Family Practice & Celebration Notes (' + cards.length + ' students)'), 110);
    return wrapFamilyNotesDocHtml(title, '<main data-group-family-notes-doc="1">\n' + cards.join('\n') + '\n</main>');
  }

  // 2026-12-13 (Wave 53 / P53): Automatic Flexible Skill-Based Small-Group Clustering (MTSS Intervention Tables).
  function flexibleSmallGroupsReport(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var maxGroupSize = Math.max(2, Math.min(8, Math.round(Number(o.maxGroupSize) || 6)));
    var mathDays = {
      add_within_10: ['math', 'number_line', 'math', 'place_value', 'math_check'],
      add_over_10: ['math', 'number_line', 'math', 'place_value', 'math_check'],
      sub_within_10: ['math', 'number_line', 'math', 'place_value', 'math_check'],
      sub_over_10: ['math', 'number_line', 'math', 'place_value', 'math_check'],
      mul_foundational: ['math', 'area_model', 'math', 'word_problem', 'math_check'],
      mul_derived: ['math', 'area_model', 'math', 'word_problem', 'math_check'],
      div_foundational: ['math', 'area_model', 'math', 'word_problem', 'math_check'],
      div_derived: ['math', 'area_model', 'math', 'word_problem', 'math_check'],
    };
    var litDays = {
      short_vowels_cvc: ['chain', 'spelling', 'chain', 'fluency', 'block:rapid_firmup_10'],
      digraphs_blends: ['chain', 'spelling', 'chain', 'fluency', 'block:rapid_firmup_10'],
      silent_e_vce: ['chain', 'spelling', 'chain', 'fluency', 'block:rapid_firmup_10'],
      vowel_teams_r_controlled: ['spelling', 'chain', 'spelling', 'fluency', 'block:rapid_firmup_10'],
      multisyllabic_morphology: ['morphology', 'vocab', 'morphology', 'fluency', 'block:morphology_upper_20'],
      spelling_encoding: ['spelling', 'chain', 'spelling', 'fluency', 'block:rapid_firmup_10'],
      vocabulary_meaning: ['vocab', 'sentence', 'vocab', 'fluency', 'block:literacy_upper_20'],
      fluency_sentence_comprehension: ['fluency', 'sentence', 'fluency', 'vocab', 'orf'],
    };

    var byCluster = Object.create(null);
    var solidLearners = [];
    var solidHasMath = false;
    var solidHasLit = false;
    var totalEvaluated = 0;

    (Array.isArray(learners) ? learners : []).forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      var who = text(lrn.label || NO_NAME, 60) || NO_NAME;
      var mRep = mathFamilyMasteryReport(lrn.sessions);
      var lRep = literacySkillMasteryReport(lrn.sessions);
      if (!(mRep && mRep.hasData) && !(lRep && lRep.hasData)) return;
      totalEvaluated += 1;
      var candidates = [];
      ((mRep && mRep.focusBuckets) || []).forEach(function (b) {
        candidates.push({
          domain: 'Math',
          key: b.key,
          label: b.label,
          firstTryPct: b.firstTryPct,
          items: b.items,
          sampleMissed: (b.sampleMissed || []).slice(),
        });
      });
      ((lRep && lRep.focusBuckets) || []).forEach(function (b) {
        candidates.push({
          domain: 'Literacy',
          key: b.key,
          label: b.label,
          firstTryPct: b.firstTryPct,
          items: b.items,
          sampleMissed: (b.sampleMissed || []).slice(),
        });
      });
      if (!candidates.length) {
        if (mRep && mRep.hasData) solidHasMath = true;
        if (lRep && lRep.hasData) solidHasLit = true;
        if (solidLearners.indexOf(who) < 0) solidLearners.push(who);
        return;
      }
      candidates.sort(function (a, b) {
        return (a.firstTryPct - b.firstTryPct)
          || (b.items - a.items)
          || (a.domain < b.domain ? -1 : a.domain > b.domain ? 1 : 0)
          || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
      });
      var primary = candidates[0];
      var ck = primary.domain + ':' + primary.key;
      if (!byCluster[ck]) {
        byCluster[ck] = {
          domain: primary.domain,
          skillKey: primary.key,
          skillLabel: primary.label,
          members: [],
        };
      }
      byCluster[ck].members.push({
        codeName: who,
        firstTryPct: primary.firstTryPct,
        items: primary.items,
        sampleMissed: primary.sampleMissed,
      });
    });

    solidLearners.sort();
    var groups = [];
    var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

    Object.keys(byCluster).forEach(function (ck) {
      var cl = byCluster[ck];
      cl.members.sort(function (a, b) {
        return (a.firstTryPct - b.firstTryPct) || (a.codeName < b.codeName ? -1 : a.codeName > b.codeName ? 1 : 0);
      });
      var n = cl.members.length;
      var numTables = Math.max(1, Math.ceil(n / maxGroupSize));
      var perTable = Math.ceil(n / numTables);
      for (var t = 0; t < numTables; t++) {
        var slice = cl.members.slice(t * perTable, (t + 1) * perTable);
        if (!slice.length) continue;
        var memberCodes = slice.map(function (m) { return m.codeName; });
        var urlCodes = memberCodes.filter(function (c) { return c && c !== NO_NAME && c !== 'SmallGroup'; }).slice(0, 6);
        var sumPct = slice.reduce(function (acc, m) { return acc + m.firstTryPct; }, 0);
        var avgPct = Math.round(sumPct / slice.length);
        var missSet = Object.create(null);
        var misses = [];
        slice.forEach(function (m) {
          (m.sampleMissed || []).forEach(function (it) {
            var clean = String(it || '').trim();
            var low = clean.toLowerCase();
            if (clean && !missSet[low] && misses.length < 8) {
              missSet[low] = true;
              misses.push(clean);
            }
          });
        });
        var groupName = cl.domain + ' \u00b7 ' + cl.skillLabel + (numTables > 1 ? (' (Table ' + (LETTERS[t] || String(t + 1)) + ')') : '');
        var teachLiveHref = '';
        var synthBucket = {
          key: cl.skillKey,
          label: cl.skillLabel,
          firstTryPct: avgPct,
          status: avgPct >= 85 ? 'Solid' : (avgPct >= 65 ? 'Building' : 'Focus'),
          sampleMissed: misses,
          studentsNeedingFocus: urlCodes,
        };
        var synthMath = cl.domain === 'Math' ? { hasData: true, buckets: [synthBucket], focusBuckets: [synthBucket] } : null;
        var synthLit = cl.domain === 'Literacy' ? { hasData: true, buckets: [synthBucket], focusBuckets: [synthBucket] } : null;
        if (cl.domain === 'Math') {
          var mMeta = MATH_FAMILY_META[cl.skillKey];
          var baseMathHref = misses.length
            ? ('packets-math-teach.html#rehearse=' + encodeURIComponent(misses.slice(0, 8).join(',')))
            : ((mMeta && mMeta.familyHref) ? mMeta.familyHref : 'packets-math-teach.html#family=mixed');
          teachLiveHref = baseMathHref + (urlCodes.length ? ('&learners=' + encodeURIComponent(urlCodes.join(','))) : '');
        } else {
          var lMeta = LITERACY_SKILL_META[cl.skillKey];
          var baseLitHref = buildLiteracySkillStudioHref(lMeta, misses) || 'packets-spelling-teach.html#from=results';
          teachLiveHref = baseLitHref + (urlCodes.length ? ('&learners=' + encodeURIComponent(urlCodes.join(','))) : '');
        }
        var lessonBlockHref = masteryFocusLessonBlockHref(synthMath, synthLit, {
          title: groupName + ' Lesson Block',
          learners: urlCodes,
        });
        var offlineQuizHref = cl.domain === 'Math'
          ? mathFamilyFocusOfflineQuizHref(synthMath, groupName)
          : literacySkillFocusOfflineQuizHref(synthLit, groupName);
        var daySeq = cl.domain === 'Math'
          ? (mathDays[cl.skillKey] || ['math', 'number_line', 'math', 'place_value', 'math_check']).slice(0, 5)
          : (litDays[cl.skillKey] || ['spelling', 'chain', 'spelling', 'fluency', 'block:rapid_firmup_10']).slice(0, 5);
        groups.push({
          id: 'flex-group-' + (groups.length + 1),
          name: groupName,
          domain: cl.domain,
          skillKey: cl.skillKey,
          skillLabel: cl.skillLabel,
          learners: memberCodes,
          studentCount: memberCodes.length,
          avgFirstTryPct: avgPct,
          sampleMissed: misses,
          teachLiveHref: teachLiveHref,
          lessonBlockHref: lessonBlockHref,
          offlineQuizHref: offlineQuizHref,
          days: daySeq,
        });
      }
    });

    groups.sort(function (a, b) {
      return (b.studentCount - a.studentCount)
        || (a.avgFirstTryPct - b.avgFirstTryPct)
        || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    });
    groups.forEach(function (g, idx) { g.id = 'flex-group-' + (idx + 1); });

    var solidUrlCodes = solidLearners.filter(function (c) { return c && c !== NO_NAME && c !== 'SmallGroup'; }).slice(0, 6);
    var maintenanceHref = '';
    if (solidLearners.length) {
      maintenanceHref = solidHasMath
        ? ('packets-math-teach.html#family=mixed' + (solidUrlCodes.length ? ('&learners=' + encodeURIComponent(solidUrlCodes.join(','))) : ''))
        : ('packets-fluency-teach.html#from=results' + (solidUrlCodes.length ? ('&learners=' + encodeURIComponent(solidUrlCodes.join(','))) : ''));
    }

    var groupedCount = groups.reduce(function (acc, g) { return acc + g.studentCount; }, 0);
    var summaryBits = [];
    if (groups.length) {
      summaryBits.push(groupedCount + (groupedCount === 1 ? ' student' : ' students') + ' clustered into '
        + groups.length + (groups.length === 1 ? ' flexible skill table' : ' flexible skill tables')
        + ' (max ' + maxGroupSize + ' per table)');
    }
    if (solidLearners.length) {
      summaryBits.push(solidLearners.length + (solidLearners.length === 1 ? ' student' : ' students') + (solidHasLit ? ' at \u226585% on the practice skills attempted. Confirm on new work' :
        ' ready for independent maintenance (\u226585% across attempted families)'));
    }
    return {
      hasData: groups.length > 0 || solidLearners.length > 0,
      maxGroupSize: maxGroupSize,
      totalEvaluated: totalEvaluated,
      groups: groups,
      solidLearners: solidLearners,
      solidHasLit: solidHasLit,
      maintenanceHref: maintenanceHref,
      summaryLine: summaryBits.length ? (summaryBits.join('; ') + '.') : '',
      disclaimer: 'Suggested flexible skill tables from loaded Packets practice files only (code names only); not a permanent track or standardized score.',
    };
  }

  function flexibleSmallGroupsCsv(report) {
    var rep = report && Array.isArray(report.groups) ? report : { groups: [], solidLearners: [] };
    var cols = ['group_name', 'domain', 'skill_family', 'student_count', 'student_codes', 'avg_first_try_pct', 'sample_misses', 'live_studio_link'];
    var lines = [cols.map(csvCell).join(',')];
    rep.groups.forEach(function (g) {
      lines.push([
        g.name,
        g.domain,
        g.skillLabel,
        String(g.studentCount),
        (g.learners || []).join('; '),
        String(g.avgFirstTryPct) + '%',
        (g.sampleMissed || []).join('; '),
        g.teachLiveHref || '',
      ].map(csvCell).join(','));
    });
    if (Array.isArray(rep.solidLearners) && rep.solidLearners.length) {
      lines.push([
        rep.solidHasLit ? 'Check fresh work' : 'Independent / Maintenance Ready',
        'Mixed',
        rep.solidHasLit ? 'Practice at >=85% across attempted skills' : 'Solid across attempted families (>=85%)',
        String(rep.solidLearners.length),
        rep.solidLearners.join('; '),
        '>=85%',
        'None',
        rep.maintenanceHref || '',
      ].map(csvCell).join(','));
    }
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function flexibleSmallGroupsHtml(report, opts) {
    if (!report || !report.hasData) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = text(o.title || 'Flexible Small-Group Intervention Table Cards', 110) || 'Flexible Small-Group Intervention Table Cards';
    var dateStr = String(o.date || '').replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 24);
    var cards = (report.groups || []).map(function (g, idx) {
      var rosterHtml = (g.learners || []).map(function (code) {
        return '<li><span class="sq">&#9744;</span> <strong>' + escHuddleHtml(code) + '</strong> &mdash; Notes: ________________________</li>';
      }).join('');
      var missesHtml = (g.sampleMissed && g.sampleMissed.length)
        ? ('<p class="focus-bank"><strong>Model first (missed items):</strong> ' + escHuddleHtml(g.sampleMissed.join('  \u00b7  ')) + '</p>')
        : '<p class="focus-bank"><strong>Model first:</strong> Run 3 guided examples with visual models before independent retrieval.</p>';
      return '<article class="grp-card" data-flexible-group-card="1">\n'
        + '<header class="card-head"><h2>Table ' + (idx + 1) + ': ' + escHuddleHtml(g.name) + '</h2>'
        + '<p class="meta">' + escHuddleHtml(g.studentCount + (g.studentCount === 1 ? ' student' : ' students'))
        + ' &nbsp;&middot;&nbsp; Avg first-try: <strong>' + escHuddleHtml(String(g.avgFirstTryPct)) + '%</strong>'
        + (dateStr ? (' &nbsp;&middot;&nbsp; Date: ' + escHuddleHtml(dateStr)) : '') + '</p></header>\n'
        + missesHtml + '\n'
        + '<div class="sub"><h3>Student Code Names (check off mastery)</h3><ul class="roster">' + rosterHtml + '</ul></div>\n'
        + '<div class="sub pace"><h3>10-Minute Direct Instruction Flow</h3>'
        + '<p><span class="sq">&#9744;</span> 2m I Do (explicit model) &nbsp; '
        + '<span class="sq">&#9744;</span> 4m We Do (choral + visual cues) &nbsp; '
        + '<span class="sq">&#9744;</span> 3m You Do (independent check) &nbsp; '
        + '<span class="sq">&#9744;</span> 1m Exit Ticket &amp; firm-up note</p></div>\n'
        + '</article>';
    });
    var solidBox = (Array.isArray(report.solidLearners) && report.solidLearners.length)
      ? ('<section class="grp-card solid-box" data-flexible-solid-box="1"><h2>' + (report.solidHasLit ? 'Check fresh work' : 'Independent / Maintenance Ready') + ' (&ge;85% across attempted families)</h2>'
        + '<p class="meta"><strong>Code names (' + escHuddleHtml(String(report.solidLearners.length)) + '):</strong> '
        + escHuddleHtml(report.solidLearners.join(', ')) + '</p>'
        + '<p>Assign a 2-minute mixed maintenance review or partner fluency game while small-group tables run.</p></section>')
      : '';
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35em}',
      'h2{margin:0 0 4px;font-size:1.1em}',
      'h3{margin:0 0 4px;font-size:.96em}',
      '.lead{margin:0 0 12px;color:#333;font-size:.92em}',
      '.grp-card{border:2px solid #222;border-radius:10px;padding:12px 14px;margin-bottom:12px;break-inside:avoid}',
      '.solid-box{background:#f3f9f6}',
      '.meta{margin:0 0 8px;color:#333;font-size:.92em}',
      '.focus-bank{margin:6px 0;padding:6px 10px;border:1px solid #444;border-radius:6px;background:#f8fafc}',
      '.sub{margin:8px 0 0}',
      '.pace{border-top:1px dashed #888;padding-top:6px}',
      '.roster{list-style:none;margin:4px 0 0;padding:0}',
      '.roster li{margin:4px 0}',
      '.sq{display:inline-block;font-weight:700;margin-inline-end:4px}',
      '.foot{margin:10px 0 0;font-size:.82em;color:#444}',
      ':root{color-scheme:light}',
      '@media (forced-colors:active){body,.solid-box,.focus-bank,.pace{background:Canvas;color:CanvasText;border-color:CanvasText}.meta,.foot{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.meta,.foot{color:#000}.solid-box,.focus-bank{background:#fff;border-color:#000}}'
    ].join('\n');
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHuddleHtml(title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n'
      + '<main data-flexible-groups-doc="1">\n'
      + '<h1>' + escHuddleHtml(title) + '</h1>\n'
      + '<p class="lead">' + escHuddleHtml(report.summaryLine || '') + '</p>\n'
      + cards.join('\n') + '\n' + solidBox + '\n'
      + '<p class="foot">' + escHuddleHtml(report.disclaimer || '') + '</p>\n'
      + '</main>\n</body>\n</html>\n';
  }

  function flexibleSmallGroupsWeekPlanObject(report, opts) {
    if (!report || !Array.isArray(report.groups) || !report.groups.length) return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var slots = ['9:00\u20139:20', '9:25\u20139:45', '9:50\u201310:10', '10:15\u201310:35', '10:40\u201311:00', '11:05\u201311:25'];
    var planGroups = report.groups.slice(0, 6).map(function (g, idx) {
      var lCodes = (g.learners || []).filter(function (c) { return c && c !== NO_NAME; }).slice(0, 6);
      var wList = g.domain === 'Literacy'
        ? (g.sampleMissed || []).filter(function (w) { return /^[A-Za-z][A-Za-z' -]{1,28}$/.test(String(w || '').trim()); }).slice(0, 8)
        : [];
      return {
        label: text(g.name || 'Skill Group', 80),
        time: slots[idx] || '',
        learners: lCodes.length ? lCodes : ['SmallGroup'],
        words: wList,
        days: (Array.isArray(g.days) && g.days.length ? g.days : ['math', 'math', 'math', 'math', 'math_check']).slice(0, 5),
      };
    });
    return {
      kind: 'alloflow-week-plan/1',
      version: 1,
      title: text(o.title || 'Flexible Small-Group Skill Rotation', 120),
      groups: planGroups,
    };
  }

  function flexibleSmallGroupsWeekPlanJson(report, opts) {
    var obj = flexibleSmallGroupsWeekPlanObject(report, opts);
    return obj ? (JSON.stringify(obj, null, 2) + '\n') : '';
  }

  function flexibleSmallGroupsWeekPlanHref(report, opts) {
    return weekPlanObjectToHref(flexibleSmallGroupsWeekPlanObject(report, opts));
  }

  function flexibleSmallGroupsText(report, opts) {
    if (!report || !report.hasData) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = text(o.title || 'Flexible Small-Group Skill Roster (code names only)', 110);
    var lines = [title];
    if (report.summaryLine) lines.push(report.summaryLine);
    (report.groups || []).forEach(function (g, idx) {
      var misses = (g.sampleMissed && g.sampleMissed.length) ? (' | Focus items: ' + g.sampleMissed.join(', ')) : '';
      lines.push((idx + 1) + '. ' + g.name + ' (avg ' + g.avgFirstTryPct + '%) — Students: ' + (g.learners || []).join(', ') + misses);
    });
    if (Array.isArray(report.solidLearners) && report.solidLearners.length) {
      lines.push((report.solidHasLit ? 'Check fresh work' : 'Independent / Maintenance Ready') + ' (>=85%): ' + report.solidLearners.join(', '));
    }
    lines.push('Note: Classroom counts from loaded Packets files only (code names only; not a permanent track or standardized score).');
    return lines.join('\n');
  }

  // 2026-12-13 (Wave 57 / P57): Multi-Date Growth & Ready-to-Fade Celebrations (Tier-2 Exit & Positive Progress).
  function groupGrowthCelebrationReport(learners) {
    var items = [];
    (Array.isArray(learners) ? learners : []).forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      var who = text(lrn.label || NO_NAME, 60) || NO_NAME;
      var scan = function (rep, domain) {
        if (!rep || !rep.hasData || !Array.isArray(rep.buckets)) return;
        rep.buckets.forEach(function (b) {
          if (!b || Number(b.datesCount) < 2 || b.deltaPct == null || b.deltaPct <= 0) return;
          var readyToFade = b.firstDatePct != null && b.firstDatePct < 85 && b.latestDatePct != null && b.latestDatePct >= 85;
          var strongGrowth = b.deltaPct >= 10;
          if (!readyToFade && !strongGrowth) return;
          items.push({
            codeName: who,
            domain: domain,
            skillKey: b.key,
            skillLabel: b.label,
            datesCount: b.datesCount,
            firstDatePct: b.firstDatePct,
            latestDatePct: b.latestDatePct,
            deltaPct: b.deltaPct,
            trendLabel: b.trendLabel || (b.firstDatePct + '% -> ' + b.latestDatePct + '% (+' + b.deltaPct + '%)'),
            readyToFade: readyToFade,
            statusLabel: readyToFade ? 'Teacher review: >=85% (confirm before reducing support)' : ('Strong growth (+' + b.deltaPct + '%)'),
          });
        });
      };
      scan(mathFamilyMasteryReport(lrn.sessions), 'Math');
      scan(literacySkillMasteryReport(lrn.sessions), 'Literacy');
    });
    items.sort(function (a, b) {
      return (Number(b.readyToFade) - Number(a.readyToFade))
        || (b.deltaPct - a.deltaPct)
        || (a.codeName < b.codeName ? -1 : a.codeName > b.codeName ? 1 : 0);
    });
    var readyToFade = items.filter(function (it) { return it.readyToFade; });
    var growing = items.filter(function (it) { return !it.readyToFade; });
    var summaryBits = [];
    if (readyToFade.length) {
      summaryBits.push(readyToFade.length + (readyToFade.length === 1 ? ' skill milestone >=85% for teacher review (confirm before reducing support)' : ' skill milestones >=85% for teacher review (confirm before reducing support)'));
    }
    if (growing.length) {
      summaryBits.push(growing.length + (growing.length === 1 ? ' skill showing strong upward growth (+10%+)' : ' skills showing strong upward growth (+10%+)'));
    }
    return {
      hasData: items.length > 0,
      items: items,
      readyToFade: readyToFade,
      growing: growing,
      summaryLine: summaryBits.length ? (summaryBits.join('; ') + '.') : '',
      disclaimer: 'Multi-date classroom progress from loaded Packets files only (code names only); review with teacher judgment before fading support.',
    };
  }

  function groupGrowthCelebrationCsv(report) {
    var rep = report && Array.isArray(report.items) ? report : { items: [] };
    var cols = ['student_code', 'domain', 'skill_family', 'dates_count', 'first_date_pct', 'latest_date_pct', 'delta_pct', 'milestone'];
    var lines = [cols.map(csvCell).join(',')];
    rep.items.forEach(function (it) {
      lines.push([
        it.codeName,
        it.domain,
        it.skillLabel,
        String(it.datesCount),
        String(it.firstDatePct) + '%',
        String(it.latestDatePct) + '%',
        '+' + String(it.deltaPct) + '%',
        it.statusLabel,
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function groupGrowthCelebrationText(report, opts) {
    if (!report || !report.hasData || !Array.isArray(report.items) || !report.items.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = text(o.title || 'MTSS Growth & Ready-to-Fade Celebrations (code names only)', 110);
    var lines = [title];
    if (report.summaryLine) lines.push(report.summaryLine);
    report.items.forEach(function (it, idx) {
      lines.push((idx + 1) + '. ' + it.codeName + ' — [' + it.domain + '] ' + it.skillLabel + ': ' + it.trendLabel + ' (' + it.statusLabel + ')');
    });
    lines.push('Note: Classroom counts from loaded Packets files only (code names only).');
    return lines.join('\n');
  }

  // 2026-12-13 (Wave 55 / P55): 1-Click Complete MTSS Data-Meeting & Small-Group Binder (.html, strict CSP, code names only).
  function mtssMeetingBinderHtml(learners, opts) {
    var list = Array.isArray(learners) ? learners : [];
    var o = opts && typeof opts === 'object' ? opts : {};
    var mGrp = groupMathFamilyMasteryReport(list);
    var lGrp = groupLiteracySkillMasteryReport(list);
    var stalled = stalledSkillStepBackReport(mGrp, lGrp);
    var growth = groupGrowthCelebrationReport(list);
    var flex = flexibleSmallGroupsReport(list, { maxGroupSize: o.maxGroupSize || 6 });
    if (!(mGrp && mGrp.hasData) && !(lGrp && lGrp.hasData) && !(flex && flex.hasData)) return '';

    var title = text(o.title || 'MTSS Data-Meeting & Small-Group Intervention Binder', 110) || 'MTSS Data-Meeting & Small-Group Intervention Binder';
    var scope = text(o.scope || 'Class / Group', 80) || 'Class / Group';
    var dateStr = String(o.date || '').replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 24);
    var dayLabels = {
      math: 'Math Facts', number_line: 'Number Line', place_value: 'Place Value', area_model: 'Area Model',
      word_problem: 'Word Problems', math_check: '1m Math Check', chain: 'Word Chain', spelling: 'Spelling Boxes',
      morphology: 'Morphology', vocab: 'Vocab DI', fluency: 'Fluency Echo', sentence: 'Sentence Combine', orf: 'ORF Check',
      'block:rapid_firmup_10': '10m Firm-Up Block', 'block:morphology_upper_20': '20m Morph Block', 'block:literacy_upper_20': '20m Lit Block',
    };

    var renderMatrixTable = function (rep, heading, attrName) {
      if (!rep || !rep.hasData || !Array.isArray(rep.buckets) || !rep.buckets.length) return '';
      var rows = rep.buckets.map(function (b) {
        var misses = (b.sampleMissed && b.sampleMissed.length) ? b.sampleMissed.join(', ') : 'None';
        var who = (b.studentsNeedingFocus && b.studentsNeedingFocus.length) ? b.studentsNeedingFocus.join(', ') : '—';
        return '<tr><td><strong>' + escHuddleHtml(b.label) + '</strong></td>'
          + '<td>' + escHuddleHtml(b.firstTryRight + ' / ' + b.items + ' (' + b.firstTryPct + '%)') + '</td>'
          + '<td>' + escHuddleHtml(b.status) + '</td>'
          + '<td>' + escHuddleHtml(b.trendLabel || '1 date') + '</td>'
          + '<td>' + escHuddleHtml(misses) + '</td>'
          + '<td>' + escHuddleHtml(who) + '</td></tr>';
      }).join('');
      return '<div class="sec"><h2>' + escHuddleHtml(heading) + '</h2>'
        + '<table ' + attrName + '="1"><thead><tr><th>Skill family</th><th>First-try</th><th>Status</th><th>Trend</th><th>Sample misses</th><th>Focus students (codes)</th></tr></thead>'
        + '<tbody>' + rows + '</tbody></table></div>';
    };

    var stalledHtml = (stalled && stalled.hasData)
      ? ('<div class="box warn" data-binder-stalled-box="1"><h2>Stalled Skills Across 2+ Dates — Concrete Step-Back Plan</h2><ul>'
        + stalled.items.map(function (it) {
            var who = (it.studentsNeedingFocus && it.studentsNeedingFocus.length) ? (' [' + it.studentsNeedingFocus.join(', ') + ']') : '';
            return '<li><strong>[' + escHuddleHtml(it.domain) + '] ' + escHuddleHtml(it.label) + ' (' + escHuddleHtml(it.trendLabel) + ')' + escHuddleHtml(who) + ':</strong> '
              + escHuddleHtml(it.stepBackCue) + '</li>';
          }).join('')
        + '</ul></div>')
      : '';

    var growthHtml = (growth && growth.hasData)
      ? ('<div class="box solid" data-binder-growth-box="1"><h2>Growing &amp; Ready-to-Fade Celebrations (2+ Dates)</h2><ul>'
        + growth.items.slice(0, 10).map(function (it) {
            return '<li><strong>' + escHuddleHtml(it.codeName) + '</strong> — [' + escHuddleHtml(it.domain) + '] '
              + escHuddleHtml(it.skillLabel) + ': ' + escHuddleHtml(it.trendLabel) + ' (<strong>' + escHuddleHtml(it.statusLabel) + '</strong>)</li>';
          }).join('')
        + '</ul></div>')
      : '';

    var page1 = '<section class="page" data-binder-page="overview">\n'
      + '<header class="head"><h1>' + escHuddleHtml(title) + '</h1>'
      + '<p class="meta">Scope: <strong>' + escHuddleHtml(scope) + '</strong> &nbsp;&middot;&nbsp; Students evaluated: <strong>'
      + escHuddleHtml(String(flex.totalEvaluated || list.length)) + '</strong> (code names only)'
      + (dateStr ? (' &nbsp;&middot;&nbsp; Date: ' + escHuddleHtml(dateStr)) : '') + '</p></header>\n'
      + renderMatrixTable(mGrp, '1. Math Fact-Family Mastery Matrix', 'data-binder-math-table') + '\n'
      + renderMatrixTable(lGrp, '2. Literacy Skill-Family Mastery Matrix', 'data-binder-literacy-table') + '\n'
      + stalledHtml + '\n'
      + growthHtml + '\n'
      + '</section>';

    var page2 = '';
    if (flex && flex.hasData) {
      var grpCards = (flex.groups || []).map(function (g, idx) {
        var misses = (g.sampleMissed && g.sampleMissed.length) ? g.sampleMissed.join('  \u00b7  ') : 'Guided model examples';
        var roster = (g.learners || []).map(function (c) {
          return '<li><span class="sq">&#9744;</span> <strong>' + escHuddleHtml(c) + '</strong> &mdash; Note: ______________________</li>';
        }).join('');
        return '<article class="grp-card" data-binder-group-card="1"><h3>Table ' + (idx + 1) + ': ' + escHuddleHtml(g.name)
          + ' (' + escHuddleHtml(String(g.studentCount)) + ', avg ' + escHuddleHtml(String(g.avgFirstTryPct)) + '%)</h3>'
          + '<p class="bank"><strong>Model first:</strong> ' + escHuddleHtml(misses) + '</p>'
          + '<ul class="roster">' + roster + '</ul>'
          + '<p class="pace"><span class="sq">&#9744;</span> 2m I Do &nbsp; <span class="sq">&#9744;</span> 4m We Do &nbsp; '
          + '<span class="sq">&#9744;</span> 3m You Do &nbsp; <span class="sq">&#9744;</span> 1m Exit Ticket</p></article>';
      }).join('\n');
      var solidBox = (flex.solidLearners && flex.solidLearners.length)
        ? ('<div class="box solid" data-binder-solid-box="1"><h3>' + (flex.solidHasLit ? 'Check fresh work' : 'Independent / Maintenance Ready') + ' (&ge;85% across attempted families)</h3>'
          + '<p><strong>Code names (' + escHuddleHtml(String(flex.solidLearners.length)) + '):</strong> '
          + escHuddleHtml(flex.solidLearners.join(', ')) + '</p></div>')
        : '';
      page2 = '<section class="page" data-binder-page="groups">\n'
        + '<h2>3. Suggested Flexible Small-Group Intervention Tables (max ' + escHuddleHtml(String(flex.maxGroupSize)) + ' per table)</h2>\n'
        + '<p class="meta">' + escHuddleHtml(flex.summaryLine || '') + '</p>\n'
        + grpCards + '\n' + solidBox + '\n</section>';
    }

    var rotRows = (flex && Array.isArray(flex.groups) ? flex.groups : []).slice(0, 6).map(function (g) {
      var days = (g.days || []).slice(0, 5);
      while (days.length < 5) days.push('math');
      return '<tr><td><strong>' + escHuddleHtml(g.name) + '</strong><br><span class="small">' + escHuddleHtml((g.learners || []).join(', ')) + '</span></td>'
        + days.map(function (d) { return '<td>' + escHuddleHtml(dayLabels[d] || d) + '</td>'; }).join('') + '</tr>';
    }).join('');
    var rotHtml = rotRows
      ? ('<div class="sec"><h2>4. Suggested Weekly Small-Group Rotation (Mon–Fri)</h2>'
        + '<table data-binder-rotation-table="1"><thead><tr><th>Flexible Group (Code Names)</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th></tr></thead>'
        + '<tbody>' + rotRows + '</tbody></table></div>')
      : '';
    var page3 = '<section class="page" data-binder-page="plan">\n'
      + rotHtml + '\n'
      + '<div class="box signoff" data-binder-signoff="1"><h2>5. MTSS / PLC Action &amp; Follow-Up Sign-Off</h2>'
      + '<p><strong>Lead adult(s):</strong> ___________________________ &nbsp;&nbsp; <strong>Next progress check date:</strong> _______________</p>'
      + '<p><span class="sq">&#9744;</span> Small-group live studios scheduled &nbsp; <span class="sq">&#9744;</span> Offline exit tickets printed &nbsp; <span class="sq">&#9744;</span> Home-language Family Notes sent</p>'
      + '<p><strong>Tier-2 / Tier-3 notes:</strong> _______________________________________________________________________</p>'
      + '<p>______________________________________________________________________________________________</p></div>\n'
      + '<p class="foot">Made offline with Packets &mdash; classroom practice summary from loaded files only (code names only; not a standardized score).</p>\n'
      + '</section>';

    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.4;color:#111;background:#fff}',
      '.page{page-break-after:always}.page:last-child{page-break-after:auto}',
      'h1{margin:0 0 4px;font-size:1.35em}h2{margin:10px 0 6px;font-size:1.08em}h3{margin:0 0 4px;font-size:1em}',
      '.meta,.small{color:#333;font-size:.88em;margin:0 0 8px}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 10px}th,td{border:1px solid #333;padding:5px 7px;text-align:left;vertical-align:top}',
      'th{background:#f1f5f9}',
      '.box,.grp-card{border:1.5px solid #222;border-radius:8px;padding:10px 12px;margin:8px 0;break-inside:avoid}',
      '.warn{background:#fff8eb;border-color:#9a3412}.solid{background:#f3f9f6}.signoff{background:#f8fafc}',
      '.bank{margin:4px 0 6px;font-size:.92em}.roster{list-style:none;margin:4px 0;padding:0}.roster li{margin:3px 0}',
      '.pace{border-top:1px dashed #888;padding-top:5px;margin:6px 0 0;font-size:.9em}.sq{font-weight:700;margin-inline-end:3px}',
      '.foot{margin:10px 0 0;font-size:.8em;color:#444}',
      ':root{color-scheme:light}',
      '@media (forced-colors:active){body,.box,.grp-card,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.meta,.small,.foot{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.meta,.small,.foot{color:#000}.box,.grp-card,th,td{background:#fff;border-color:#000}}'
    ].join('\n');

    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHuddleHtml(title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n'
      + '<main data-mtss-meeting-binder="1">\n'
      + page1 + '\n' + page2 + '\n' + page3 + '\n'
      + '</main>\n</body>\n</html>\n';
  }

  // 2026-12-13 (Wave 58 / P58): 1-Page Individual Student MTSS Progress & Celebration Brief (strict CSP, code names only).
  function renderLearnerMtssBriefArticleHtml(learner, opts) {
    if (!learner || !Array.isArray(learner.sessions)) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var mRep = mathFamilyMasteryReport(learner.sessions);
    var lRep = literacySkillMasteryReport(learner.sessions);
    if (!(mRep && mRep.hasData) && !(lRep && lRep.hasData)) return '';
    var codeName = text(o.codeName || learner.label || NO_NAME, 60) || NO_NAME;
    var dateStr = String(o.date || '').replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 24);
    var stalled = stalledSkillStepBackReport(mRep, lRep);
    var growth = groupGrowthCelebrationReport([{ label: codeName, sessions: learner.sessions }]);

    var renderTable = function (rep, heading, attrName) {
      if (!rep || !rep.hasData || !Array.isArray(rep.buckets) || !rep.buckets.length) return '';
      var rows = rep.buckets.map(function (b) {
        var misses = (b.sampleMissed && b.sampleMissed.length) ? b.sampleMissed.join(', ') : 'None';
        return '<tr><td><strong>' + escHuddleHtml(b.label) + '</strong></td>'
          + '<td>' + escHuddleHtml(b.firstTryRight + ' / ' + b.items + ' (' + b.firstTryPct + '%)') + '</td>'
          + '<td>' + escHuddleHtml(b.status) + '</td>'
          + '<td>' + escHuddleHtml(b.trendLabel || '1 date') + '</td>'
          + '<td>' + escHuddleHtml(misses) + '</td></tr>';
      }).join('');
      return '<section class="sec"><h2>' + escHuddleHtml(heading) + '</h2>'
        + '<table ' + attrName + '="1"><thead><tr><th scope="col">Skill family</th><th scope="col">First-try</th><th scope="col">Status</th><th scope="col">Trend</th><th scope="col">Sample misses</th></tr></thead>'
        + '<tbody>' + rows + '</tbody></table></section>';
    };

    var growthBox = (growth && growth.hasData)
      ? ('<section class="box solid" data-learner-brief-growth="1"><h2>Growth &amp; Ready-to-Fade Celebrations (2+ Dates)</h2><ul>'
        + growth.items.map(function (it) {
            return '<li><strong>[' + escHuddleHtml(it.domain) + '] ' + escHuddleHtml(it.skillLabel) + ':</strong> '
              + escHuddleHtml(it.trendLabel) + ' (<strong>' + escHuddleHtml(it.statusLabel) + '</strong>)</li>';
          }).join('')
        + '</ul></section>')
      : '';

    var stalledBox = (stalled && stalled.hasData)
      ? ('<section class="box warn" data-learner-brief-stalled="1"><h2>Stalled Skills Across 2+ Dates — Concrete Step-Back Plan</h2><ul>'
        + stalled.items.map(function (it) {
            return '<li><strong>[' + escHuddleHtml(it.domain) + '] ' + escHuddleHtml(it.label) + ' (' + escHuddleHtml(it.trendLabel) + '):</strong> '
              + escHuddleHtml(it.stepBackCue) + '</li>';
          }).join('')
        + '</ul></section>')
      : '';

    var signoff = '<section class="box signoff" data-learner-brief-signoff="1"><h2>MTSS / Conference Follow-Up Plan</h2>'
      + '<p><strong>Adult / Team:</strong> __________________________ &nbsp;&nbsp; <strong>Next Check Date:</strong> _______________</p>'
      + '<p><span class="sq">&#9744;</span> Live small-group / 1-on-1 studio focus &nbsp; <span class="sq">&#9744;</span> Concrete step-back &nbsp; <span class="sq">&#9744;</span> Fade to maintenance &nbsp; <span class="sq">&#9744;</span> Family Practice Note sent</p>'
      + '<p><strong>Notes:</strong> _____________________________________________________________________________</p></section>';

    return '<article class="brief-page" data-learner-mtss-brief="1">\n'
      + '<header><h1>Individual Student MTSS Progress &amp; Celebration Brief</h1>'
      + '<p class="meta">Student code: <strong>' + escHuddleHtml(codeName) + '</strong> &nbsp;&middot;&nbsp; Name: ________________________'
      + ' &nbsp;&middot;&nbsp; Sessions loaded: <strong>' + escHuddleHtml(String(learner.sessions.length)) + '</strong>'
      + (dateStr ? (' &nbsp;&middot;&nbsp; Date: ' + escHuddleHtml(dateStr)) : '') + '</p></header>\n'
      + renderTable(mRep, 'Math Fact-Family Mastery', 'data-learner-brief-math') + '\n'
      + renderTable(lRep, 'Literacy Skill-Family Mastery', 'data-learner-brief-literacy') + '\n'
      + growthBox + '\n' + stalledBox + '\n' + signoff + '\n'
      + '<p class="foot">Made offline with Packets &mdash; classroom practice progress from loaded files only (code names only; not a formal diagnostic or grade).</p>\n'
      + '</article>';
  }

  function wrapLearnerMtssBriefDocHtml(title, bodyHtml) {
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.42;color:#111;background:#fff}',
      '.brief-page{page-break-after:always}.brief-page:last-child{page-break-after:auto}',
      'h1{margin:0 0 4px;font-size:1.3em}h2{margin:8px 0 5px;font-size:1.05em}',
      '.meta{margin:0 0 10px;color:#333;font-size:.9em}',
      'table{width:100%;border-collapse:collapse;margin:4px 0 10px}th,td{border:1px solid #333;padding:5px 7px;text-align:left;vertical-align:top}',
      'th{background:#f1f5f9}',
      '.box{border:1.5px solid #222;border-radius:8px;padding:9px 12px;margin:8px 0;break-inside:avoid}',
      '.solid{background:#f3f9f6}.warn{background:#fff8eb;border-color:#9a3412}.signoff{background:#f8fafc}',
      'ul{margin:4px 0;padding-inline-start:18px}.sq{font-weight:700;margin-inline-end:3px}',
      '.foot{margin:8px 0 0;font-size:.8em;color:#444}',
      ':root{color-scheme:light}',
      '@media (forced-colors:active){body,.box,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.meta,.foot{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.meta,.foot{color:#000}.box,th,td{background:#fff;border-color:#000}}'
    ].join('\n');
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHuddleHtml(title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n'
      + bodyHtml + '\n</body>\n</html>\n';
  }

  function learnerMtssProgressHtml(learner, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var art = renderLearnerMtssBriefArticleHtml(learner, o);
    if (!art) return '';
    var codeName = text(o.codeName || (learner && learner.label) || NO_NAME, 60) || NO_NAME;
    var title = text(o.title || ('Student MTSS Progress & Celebration Brief — ' + codeName), 110);
    return wrapLearnerMtssBriefDocHtml(title, '<main>\n' + art + '\n</main>');
  }

  function groupStudentMtssBriefsHtml(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var arts = [];
    (Array.isArray(learners) ? learners : []).forEach(function (lrn) {
      var art = renderLearnerMtssBriefArticleHtml(lrn, { date: o.date || '' });
      if (art) arts.push(art);
    });
    if (!arts.length) return '';
    var title = text(o.title || ('Class Individual MTSS Progress & Celebration Briefs (' + arts.length + ' students)'), 110);
    return wrapLearnerMtssBriefDocHtml(title, '<main data-group-student-mtss-briefs-doc="1">\n' + arts.join('\n') + '\n</main>');
  }

  function vocabTeachingReport(sessions) {
    var wordMap = Object.create(null);
    var wordList = [];
    var previewSessions = 0;
    var vocabMissDates = Object.create(null);
    var ensureWord = function (wLabel) {
      var k = wLabel.toLowerCase();
      if (!wordMap[k]) {
        wordMap[k] = {
          word: wLabel,
          taughtCount: 0,
          adultFlag: false,
          afterTotal: 0,
          afterFirstTry: 0,
          afterRightWithHelp: 0,
          afterMissed: 0,
        };
        wordList.push(wordMap[k]);
      }
      return wordMap[k];
    };
    (sessions || []).forEach(function (s) {
      if (!s || s.mode === 'probe') return;
      var vDayM = /^(\d{4}-\d{2}-\d{2})/.exec(String(s.date || s.start || s.startedLocal || ''));
      var vDay = vDayM ? vDayM[1] : '';
      var sawPreview = false;
      (s.items || []).forEach(function (it) {
        if (!it) return;
        var act = String(it.activity || '');
        if (!/^vocab_/i.test(act)) return;
        var bag = parseSupportsBag(it.supports);
        if (bag.preteachwords > 0 || bag.vocabpreview > 0 || bag.previewwords > 0) sawPreview = true;
        var label = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
        if (!label) return;
        if (vDay && ((!it.correct && it.attempted !== false && it.done !== false) || bag.adultvocabword > 0)) {
          var vk = label.toLowerCase();
          if (!vocabMissDates[vk]) vocabMissDates[vk] = { word: label, dates: Object.create(null) };
          vocabMissDates[vk].dates[vDay] = true;
        }
        var isVocabTeachStudio = (bag.teacher_modeled || 0) > 0 || (bag.firm_up || 0) > 0 || String(s.packetVersion || '').toLowerCase().indexOf('vocab-teach-studio') === 0;
        var hasTeach = (bag.taughtword || 0) > 0 || (bag.adultvocabword || 0) > 0 || (bag.afterteaching || 0) > 0 || isVocabTeachStudio;
        if (!hasTeach) return;
        var row = ensureWord(label);
        if (bag.taughtword > 0) row.taughtCount += bag.taughtword;
        if (bag.adultvocabword > 0) row.adultFlag = true;
        if (isVocabTeachStudio) {
          row.taughtCount += 1;
          if (it.attempted !== false && it.done !== false) {
            row.afterTotal += 1;
            if (it.correct && it.firstTry) row.afterFirstTry += 1;
            else if (it.correct) row.afterRightWithHelp += 1;
            else {
              row.afterMissed += 1;
              row.adultFlag = true;
            }
          }
        } else if (bag.afterteaching > 0 && it.attempted !== false && it.done !== false) {
          row.afterTotal += 1;
          if (it.correct && it.firstTry) row.afterFirstTry += 1;
          else if (it.correct) row.afterRightWithHelp += 1;
          else row.afterMissed += 1;
        }
      });
      if (sawPreview) previewSessions += 1;
    });
    var verdictOrder = { 'Not yet': 0, Partly: 1, 'Taught, not checked': 2, Held: 3 };
    var taughtWords = wordList.filter(function (r) {
      return r.taughtCount > 0 || r.adultFlag;
    }).map(function (r) {
      var verdict, detail;
      if (r.adultFlag) {
        verdict = 'Not yet';
        detail = 'Missed again after teaching \u2014 teach with an adult.';
      } else if (r.afterTotal === 0) {
        verdict = 'Taught, not checked';
        detail = 'Teach card shown; no later question for this word in the file.';
      } else if (r.afterFirstTry === r.afterTotal) {
        verdict = 'Held';
        detail = 'Right on the first try after teaching (' + r.afterFirstTry + ' of ' + r.afterTotal + ').';
      } else if (r.afterFirstTry > 0 || r.afterRightWithHelp > 0) {
        verdict = 'Partly';
        detail = 'Mixed or needed retry after teaching (' + (r.afterFirstTry + r.afterRightWithHelp) + ' of ' + r.afterTotal + ' right).';
      } else {
        verdict = 'Not yet';
        detail = 'Missed again after teaching (0 of ' + r.afterTotal + ' right).';
      }
      return {
        word: r.word,
        taughtCount: r.taughtCount,
        adultFlag: r.adultFlag,
        afterTotal: r.afterTotal,
        afterFirstTry: r.afterFirstTry,
        afterRightWithHelp: r.afterRightWithHelp,
        afterMissed: r.afterMissed,
        verdict: verdict,
        detail: detail,
      };
    }).sort(function (a, b) {
      return (verdictOrder[a.verdict] - verdictOrder[b.verdict])
        || (Number(b.adultFlag) - Number(a.adultFlag))
        || (b.taughtCount - a.taughtCount)
        || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0);
    });
    var heldN = taughtWords.filter(function (r) { return r.verdict === 'Held'; }).length;
    var partlyN = taughtWords.filter(function (r) { return r.verdict === 'Partly'; }).length;
    var notYetN = taughtWords.filter(function (r) { return r.verdict === 'Not yet'; }).length;
    var notCheckedN = taughtWords.filter(function (r) { return r.verdict === 'Taught, not checked'; }).length;
    var bits = [];
    if (heldN) bits.push(heldN + ' held');
    if (partlyN) bits.push(partlyN + ' partly');
    if (notYetN) bits.push(notYetN + ' not yet');
    if (notCheckedN) bits.push(notCheckedN + ' taught, not checked');
    var wordsToTeachAgain = taughtWords.filter(function (r) {
      return r.verdict === 'Not yet' || r.verdict === 'Partly' || r.adultFlag;
    }).map(function (r) { return r.word; });
    if (!wordsToTeachAgain.length && notCheckedN > 0) {
      wordsToTeachAgain = taughtWords.filter(function (r) { return r.verdict === 'Taught, not checked'; }).map(function (r) { return r.word; });
    }
    var persistentWords = Object.keys(vocabMissDates).map(function (k) {
      var dList = Object.keys(vocabMissDates[k].dates).sort();
      return { word: vocabMissDates[k].word, days: dList.length, dates: dList };
    }).filter(function (p) { return p.days >= 2; }).sort(function (a, b) {
      return (b.days - a.days) || (a.word < b.word ? -1 : 1);
    });
    var persistentSummary = persistentWords.length
      ? ('Repeatedly missed across 2+ dates: ' + persistentWords.slice(0, 5).map(function (p) { return p.word + ' (' + p.days + ' dates)'; }).join(', ') + ' — consider 1-on-1 pre-teaching with picture/word cards.')
      : '';
    return {
      hasData: taughtWords.length > 0 || persistentWords.length > 0,
      taughtWords: taughtWords,
      wordsToTeachAgain: wordsToTeachAgain.slice(0, 12),
      adultWords: taughtWords.filter(function (r) { return r.adultFlag; }).map(function (r) { return r.word; }),
      persistentWords: persistentWords,
      persistentSummary: persistentSummary,
      previewSessions: previewSessions,
      summaryLine: taughtWords.length ? ('Words taught on screen: ' + taughtWords.length + ' (' + bits.join(', ') + ').') : '',
      note: notCheckedN > 0 ? "Turn on 'Ask missed words once more at the end' or include 2 question types so later cards show whether teaching held." : '',
    };
  }

  function quickNamingRehearsalReport(sessions) {
    var newStats = { total: 0, firstTry: 0, missed: 0 };
    var knownStats = { total: 0, firstTry: 0, missed: 0 };
    var bySym = Object.create(null);
    (sessions || []).forEach(function (s) {
      if (!s || s.mode === 'probe') return;
      (s.items || []).forEach(function (it) {
        if (!it || String(it.activity || '') !== 'symbol_runner' || it.attempted === false || it.done === false) return;
        var role = String(it.role || roleOf(it) || '').toLowerCase();
        if (role !== 'new' && role !== 'known') return;
        var bucket = role === 'new' ? newStats : knownStats;
        bucket.total += 1;
        if (it.correct && it.firstTry) bucket.firstTry += 1;
        else if (!it.correct || !it.firstTry) bucket.missed += 1;
        if (role === 'new') {
          var sym = String(it.target || it.word || '').trim();
          if (!sym) return;
          var k = sym.toLowerCase();
          if (!bySym[k]) bySym[k] = { symbol: sym, total: 0, firstTry: 0, missed: 0 };
          bySym[k].total += 1;
          if (it.correct && it.firstTry) bySym[k].firstTry += 1;
          else bySym[k].missed += 1;
        }
      });
    });
    var newSymbols = Object.keys(bySym).map(function (k) {
      var r = bySym[k];
      var verdict = r.firstTry === r.total ? 'Held' : (r.firstTry > 0 ? 'Partly' : 'Not yet');
      return { symbol: r.symbol, total: r.total, firstTry: r.firstTry, missed: r.missed, verdict: verdict };
    }).sort(function (a, b) { return (b.missed - a.missed) || (a.symbol < b.symbol ? -1 : 1); });
    var toRehearse = newSymbols.filter(function (r) { return r.verdict !== 'Held'; }).map(function (r) { return r.symbol; }).slice(0, 6);
    var newPct = newStats.total ? Math.round((newStats.firstTry / newStats.total) * 100) : null;
    var knownPct = knownStats.total ? Math.round((knownStats.firstTry / knownStats.total) * 100) : null;
    var parts = [];
    if (newStats.total) parts.push('New symbols: ' + newStats.firstTry + ' of ' + newStats.total + ' first-try (' + newPct + '%)');
    if (knownStats.total) parts.push('Known symbols: ' + knownStats.firstTry + ' of ' + knownStats.total + ' first-try (' + knownPct + '%)');
    return {
      hasData: newStats.total > 0,
      newStats: newStats,
      knownStats: knownStats,
      newPct: newPct,
      knownPct: knownPct,
      newSymbols: newSymbols,
      symbolsToRehearse: toRehearse,
      summaryLine: parts.length ? (parts.join(' \u00b7 ') + '.') : '',
    };
  }

  // 2026-12-13 (Wave 14): Whole-group Practice-only Quick Naming Incremental Rehearsal rollup.
  function groupQuickNamingRehearsalReport(learners) {
    var bySym = Object.create(null);
    var order = [];
    var activeStudents = Object.create(null);
    var activeCount = 0;

    (learners || []).forEach(function (learner) {
      if (!learner || !Array.isArray(learner.sessions)) return;
      var label = text(learner.label || NO_NAME, 60) || NO_NAME;
      var rep = quickNamingRehearsalReport(learner.sessions);
      if (!rep || !rep.hasData || !Array.isArray(rep.newSymbols)) return;
      if (!activeStudents[label]) {
        activeStudents[label] = true;
        activeCount++;
      }
      rep.newSymbols.forEach(function (ns) {
        var sk = String(ns.symbol || '').trim().toLowerCase();
        if (!sk) return;
        if (!bySym[sk]) {
          bySym[sk] = {
            symbol: ns.symbol,
            students: [],
            heldStudents: [],
            partlyStudents: [],
            notYetStudents: [],
          };
          order.push(bySym[sk]);
        }
        var row = bySym[sk];
        if (row.students.indexOf(label) < 0) row.students.push(label);
        if (ns.verdict === 'Held') {
          if (row.heldStudents.indexOf(label) < 0) row.heldStudents.push(label);
        } else if (ns.verdict === 'Partly') {
          if (row.partlyStudents.indexOf(label) < 0) row.partlyStudents.push(label);
        } else {
          if (row.notYetStudents.indexOf(label) < 0) row.notYetStudents.push(label);
        }
      });
    });

    var rows = order.map(function (r) {
      var reteach = r.notYetStudents.concat(r.partlyStudents).sort();
      return {
        symbol: r.symbol,
        studentCount: r.students.length,
        heldCount: r.heldStudents.length,
        partlyCount: r.partlyStudents.length,
        notYetCount: r.notYetStudents.length,
        students: r.students.slice().sort(),
        reteachStudents: reteach,
      };
    }).sort(function (a, b) {
      return (b.notYetCount - a.notYetCount)
        || (b.partlyCount - a.partlyCount)
        || (b.studentCount - a.studentCount)
        || (a.symbol < b.symbol ? -1 : a.symbol > b.symbol ? 1 : 0);
    });

    var needRehearse = rows.filter(function (r) { return r.notYetCount > 0 || r.partlyCount > 0; }).map(function (r) { return r.symbol; });
    var symbolsToRehearse = needRehearse.length
      ? needRehearse.slice(0, 12)
      : rows.slice(0, 12).map(function (r) { return r.symbol; });
    var summaryLine = rows.length
      ? (activeCount + (activeCount === 1 ? ' student' : ' students') + ' practiced incremental rehearsal across '
        + rows.length + (rows.length === 1 ? ' new symbol' : ' new symbols')
        + (needRehearse.length ? (' (' + needRehearse.length + (needRehearse.length === 1 ? ' symbol needs' : ' symbols need') + ' live rehearsal).') : ' (all checked symbols held).'))
      : '';

    return {
      hasData: rows.length > 0,
      studentCount: activeCount,
      rows: rows,
      symbolsToRehearse: symbolsToRehearse,
      summaryLine: summaryLine,
      disclaimer: 'Classroom Quick Naming practice counts only across these loaded files; not compared with any published scores.',
    };
  }

  function groupQuickNamingRehearsalCsv(learners) {
    var rep = groupQuickNamingRehearsalReport(learners);
    var cols = ['symbol', 'students_practiced', 'held', 'partly', 'not_yet', 'students_to_rehearse'];
    var lines = [cols.map(csvCell).join(',')];
    rep.rows.forEach(function (r) {
      lines.push([
        r.symbol,
        String(r.studentCount),
        String(r.heldCount),
        String(r.partlyCount),
        String(r.notYetCount),
        r.reteachStudents.join('; '),
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function mathCheckPatternMeta(code, examples) {
    var exList = Array.isArray(examples) ? examples.map(function (ex) {
      return String(ex || '').split('->')[0].trim();
    }).filter(Boolean).slice(0, 6) : [];
    var probParam = exList.length ? ('#problems=' + encodeURIComponent(exList.join('\n'))) : '#from=results';
    if (code === 'smaller_from_larger_sub') {
      return {
        href: 'packets-manipulatives.html#activity=manip_base_ten&starter=b10_regroup_sub_g3&script=1',
        linkLabel: 'Open Base-Ten Subtraction Regrouping DI script',
        studioHref: 'packets-place-value-teach.html' + probParam,
        studioLabel: 'Teach subtraction regrouping live in Place-Value Studio',
        visualLessonHref: 'packets-math-routines.html#routine=bridge-ten',
        cue: 'Model breaking 1 ten rod into 10 ones cubes on Base-Ten Blocks before subtracting the ones column (never subtract bottom minus top).',
      };
    }
    if (code === 'zero_or_identity_rule') {
      return {
        href: 'packets-math-practice.html#script=1',
        linkLabel: 'Open Zero & Ones Strategy Teacher script',
        studioHref: 'packets-math-teach.html' + (exList.length ? ('#rehearse=' + encodeURIComponent(exList.join(','))) : '#from=results'),
        studioLabel: 'Teach 0 & 1 facts live in Math Teach Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Contrast 0 groups (0 \u00d7 n = 0) and 1 group (1 \u00d7 n = n) with empty vs. filled circles before contrasting +0 and \u00d70.',
      };
    }
    if (code === 'regrouping_tens') {
      return {
        href: 'packets-manipulatives.html#activity=manip_base_ten&starter=b10_regroup_add_g3&script=1',
        linkLabel: 'Open Base-Ten Regrouping DI script',
        studioHref: 'packets-place-value-teach.html' + probParam,
        studioLabel: 'Teach regrouping live in Place-Value Studio',
        visualLessonHref: 'packets-math-routines.html#routine=make-ten',
        cue: 'Model trading 10 ones for 1 ten (or breaking 1 ten into 10 ones) with Base-Ten Blocks before returning to written vertical columns.',
      };
    }
    if (code === 'regrouping_multi_column') {
      return {
        href: 'packets-place-value-teach.html' + probParam,
        linkLabel: 'Teach multi-column & across-zero regrouping live',
        studioHref: 'packets-place-value-teach.html' + probParam,
        studioLabel: 'Teach multi-column regrouping live in Place-Value Studio',
        visualLessonHref: 'packets-math-routines.html#routine=bridge-ten',
        cue: 'Model trading flats, rods, and cubes across hundreds and zeros in Place-Value Studio before returning to vertical columns.',
      };
    }
    if (code === 'partial_product_zero_drop') {
      return {
        href: 'packets-area-model-teach.html' + probParam,
        linkLabel: 'Teach partial products live in Area-Model Studio',
        studioHref: 'packets-area-model-teach.html' + probParam,
        studioLabel: 'Teach partial products live in Area-Model Studio',
        visualLessonHref: 'packets-math-routines.html#routine=equal-groups',
        cue: 'Build each tens-by-tens and tens-by-ones box in Area-Model Studio so every place-value zero is visible before adding partial products.',
      };
    }
    if (code === 'multiplication_group_slip') {
      return {
        href: 'packets-math-teach.html' + (exList.length ? ('#rehearse=' + encodeURIComponent(exList.join(','))) : '#from=results'),
        linkLabel: 'Teach derived multiplication facts live',
        studioHref: 'packets-math-teach.html' + (exList.length ? ('#rehearse=' + encodeURIComponent(exList.join(','))) : '#from=results'),
        studioLabel: 'Teach derived multiplication facts live in Math Teach Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Anchor to a known helper fact (5s or doubles), then add or subtract one equal group aloud with an array model.',
      };
    }
    if (code === 'division_mixup') {
      return {
        href: 'packets-area-model-teach.html' + probParam,
        linkLabel: 'Teach division & inverse groups live',
        studioHref: 'packets-area-model-teach.html' + probParam,
        studioLabel: 'Teach division & inverse groups live in Area-Model Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Connect division to equal sharing and missing-factor multiplication ("how many groups of b make a?") before timed recall.',
      };
    }
    if (code === 'subtraction_missing_inversion') {
      return {
        href: 'packets-balance-teach.html' + probParam,
        linkLabel: 'Teach missing-number equations live in Balance-Scale Studio',
        studioHref: 'packets-balance-teach.html' + probParam,
        studioLabel: 'Teach missing-number equations live in Balance-Scale Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Distinguish whole-minus-part (14 \u2212 __ = 8) from unknown-whole (__ \u2212 6 = 8) using a part-whole bar or balance scale before solving.',
      };
    }
    if (code === 'negative_sign_flip' || code === 'diag_sign_error') {
      return {
        href: 'packets-number-line-teach.html' + probParam,
        linkLabel: 'Teach signed numbers live in Number-Line Studio',
        studioHref: 'packets-number-line-teach.html' + probParam,
        studioLabel: 'Teach signed numbers live in Number-Line Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Plot the starting integer and jump left (negative) or right (positive) across zero on the Open Number Line.',
      };
    }
    if (code === 'diag_frac_add_den') {
      return {
        href: 'packets-fraction-teach.html' + probParam,
        linkLabel: 'Teach common denominators live in Fraction Studio',
        studioHref: 'packets-fraction-teach.html' + probParam,
        studioLabel: 'Teach common denominators live in Fraction Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Build equal-size fraction bars to find a common denominator before adding numerators (never add denominators).',
      };
    }
    if (code === 'diag_decimal_place' || code === 'diag_regroup_carry' || code === 'diag_regroup_borrow') {
      return {
        href: 'packets-place-value-teach.html' + probParam,
        linkLabel: code === 'diag_decimal_place'
          ? 'Teach decimal place value live in Place-Value Studio'
          : 'Teach column regrouping live in Place-Value Studio',
        studioHref: 'packets-place-value-teach.html' + probParam,
        studioLabel: 'Teach place value & regrouping live in Place-Value Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: code === 'diag_decimal_place'
          ? 'Align tenths and hundredths columns on a place-value chart and estimate magnitude before computing.'
          : 'Model trading 10 ones for 1 ten (or breaking 1 ten into 10 ones) on Base-Ten Blocks before written columns.',
      };
    }
    if (code === 'diag_eq_inverse') {
      return {
        href: 'packets-balance-teach.html' + probParam,
        linkLabel: 'Teach inverse operations live in Balance-Scale Studio',
        studioHref: 'packets-balance-teach.html' + probParam,
        studioLabel: 'Teach inverse operations live in Balance-Scale Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Undo addition with subtraction (and multiplication with division) identically on both pans of the Balance Scale.',
      };
    }
    if (code === 'diag_area_partial' || code === 'diag_remainder_drop') {
      return {
        href: 'packets-area-model-teach.html' + probParam,
        linkLabel: 'Teach partial products & equal groups live in Area-Model Studio',
        studioHref: 'packets-area-model-teach.html' + probParam,
        studioLabel: 'Teach partial products & equal groups live in Area-Model Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: code === 'diag_remainder_drop'
          ? 'Group totals into equal shares and verify what the leftover remainder means in context.'
          : 'Build every tens/ones box in Area-Model Studio so no partial product or place-value zero is skipped.',
      };
    }
    if (code === 'diag_ratio_scale') {
      return {
        href: 'packets-math-secondary.html#strand=proportions_algebra',
        linkLabel: 'Teach proportional scaling in 6\u201312 Interactive Math Studio',
        studioHref: 'packets-math-secondary.html#strand=proportions_algebra',
        studioLabel: 'Teach proportional scaling in 6\u201312 Interactive Math Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Find the multiplicative scale factor between ratio quantities rather than adding a constant difference.',
      };
    }
    if (code === 'diag_studio_path_0' || code === 'diag_studio_path_1') {
      return {
        href: 'packets-math-studio.html#from=results',
        linkLabel: 'Reteach skill live in Math Intervention Studio',
        studioHref: 'packets-math-studio.html#from=results',
        studioLabel: 'Reteach skill live in Math Intervention Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Walk through the concrete strategy model step by step before independent Series B review.',
      };
    }
    if (code === 'order_of_operations' || code === 'diag_order_ops_ltr') {
      var oooHash = exList.length ? ('#strand=rational_ops&problems=' + encodeURIComponent(exList.join('\n'))) : '#strand=rational_ops';
      return {
        href: 'packets-math-secondary.html' + oooHash,
        linkLabel: 'Teach order of operations in 6\u201312 Interactive Math Studio',
        studioHref: 'packets-math-secondary.html' + oooHash,
        studioLabel: 'Teach order of operations in 6\u201312 Interactive Math Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Box parentheses, exponents, and multiplication/division chunks before adding or subtracting left to right.',
      };
    }
    if (code === 'percent_fraction_of_quantity') {
      var pfqHash = '#routine=fraction-to-percent' + (exList.length ? ('&problems=' + encodeURIComponent(exList.join('\n'))) : '');
      return {
        href: 'packets-math-routines.html' + pfqHash,
        linkLabel: 'Teach fraction & percent of a quantity in Visual Math Lessons',
        studioHref: 'packets-math-secondary.html#strand=rational_ops' + (exList.length ? ('&problems=' + encodeURIComponent(exList.join('\n'))) : ''),
        studioLabel: 'Teach rational benchmarks in 6\u201312 Interactive Math Studio',
        visualLessonHref: 'packets-math-routines.html' + pfqHash,
        cue: 'Find one benchmark unit first (1/d of the whole, or 10%/25%), then scale up by the numerator or percent.',
      };
    }
    if (code === 'fraction_decimal_error') {
      var isDecOnly = exList.length > 0 && exList.every(function (x) { return /\d\.\d/.test(x) && !/\d\/\d/.test(x); });
      var isFracArith = !isDecOnly && exList.some(function (x) { return /\d+\s*\/\s*\d+\s*[+\-\u2212\u00D7xX*\u00F7]\s*\d+\s*\/\s*\d+/.test(x); });
      var fdHref = isDecOnly
        ? ('packets-place-value-teach.html' + probParam)
        : (isFracArith
          ? ('packets-math-routines.html#routine=unlike-denominators' + (exList.length ? ('&problems=' + encodeURIComponent(exList.join('\n'))) : ''))
          : ('packets-fraction-teach.html' + probParam));
      return {
        href: fdHref,
        linkLabel: isDecOnly
          ? 'Teach decimal place value live in Place-Value Studio'
          : (isFracArith ? 'Teach unlike-denominator fractions in Visual Math Lessons' : 'Teach fractions live in Fraction Studio'),
        studioHref: fdHref,
        studioLabel: isDecOnly
          ? 'Teach decimal place value live in Place-Value Studio'
          : (isFracArith ? 'Teach unlike-denominator fractions in Visual Math Lessons' : 'Teach fractions live in Fraction Studio'),
        visualLessonHref: isDecOnly ? 'packets-math-routines.html#routine=decimal-to-percent' : 'packets-math-routines.html#routine=unlike-denominators',
        cue: isDecOnly
          ? 'Align tenths and hundredths columns on a place-value chart and estimate the size before computing.'
          : 'Build equal-size fraction bars or common denominators before adding or subtracting numerators (never add denominators).',
      };
    }
    if (code === 'relational_equals') {
      return {
        href: 'packets-balance-teach.html' + probParam,
        linkLabel: 'Teach relational equals live in Balance-Scale Studio',
        studioHref: 'packets-balance-teach.html' + probParam,
        studioLabel: 'Teach relational equals live in Balance-Scale Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Show on a Balance Scale that "=" means "same value on both sides", not "put the answer here".',
      };
    }
    if (code === 'qd_digit_reversal' || code === 'qd_same_tens_ones') {
      return {
        href: 'packets-place-value-teach.html' + probParam,
        linkLabel: 'Teach place-value comparison live in Place-Value Studio',
        studioHref: 'packets-place-value-teach.html' + probParam,
        studioLabel: 'Teach place-value comparison live in Place-Value Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: code === 'qd_same_tens_ones'
          ? 'Compare tens first, then point explicitly to the ones column when both numbers share the same tens digit.'
          : 'Build both numbers side by side in tens rods and ones cubes to contrast teens vs. decades and reversed digits.',
      };
    }
    if (code === 'qd_close_magnitude' || code === 'qd_position_bias') {
      return {
        href: 'packets-number-line-teach.html' + probParam,
        linkLabel: 'Teach magnitude comparison live in Number-Line Studio',
        studioHref: 'packets-number-line-teach.html' + probParam,
        studioLabel: 'Teach magnitude comparison live in Number-Line Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: code === 'qd_position_bias'
          ? 'Have the student read both numbers aloud and point to the greater value on a Number Line before choosing left or right.'
          : 'Place close-magnitude numbers on an Open Number Line to see which lands farther right.',
      };
    }
    if (code === 'off_by_one') {
      return {
        href: 'packets-number-line-teach.html' + probParam,
        linkLabel: 'Teach jump counting live in Number-Line Studio',
        studioHref: 'packets-number-line-teach.html' + probParam,
        studioLabel: 'Teach jump counting live in Number-Line Studio',
        visualLessonHref: 'packets-math-routines.html',
        cue: 'Slow counting slips by grouping dots in 5s and counting hops (spaces) on a Number Line instead of hash marks.',
      };
    }
    return {
      href: 'packets-math-practice.html#script=1',
      linkLabel: 'Open Math Fact Teacher script',
      studioHref: 'packets-math-teach.html' + (exList.length ? ('#rehearse=' + encodeURIComponent(exList.join(','))) : '#from=results'),
      studioLabel: 'Teach facts live in Math Teach Studio',
      visualLessonHref: 'packets-math-routines.html',
      cue: 'Point to the operation sign first, name what it means aloud ("times means equal groups"), and model one parallel fact before independent tries.',
    };
  }

  function smallGroupDiHuddleReport(learners, openMarks) {
    var stationMap = Object.create(null);
    var persistMap = Object.create(null);
    var addPersist = function (domain, label, who, days) {
      var cleanLbl = String(label || '').trim();
      if (!cleanLbl || !who || !(days >= 2)) return;
      var pk = domain + '\t' + cleanLbl.toLowerCase();
      if (!persistMap[pk]) persistMap[pk] = { domain: domain, label: cleanLbl, students: [], maxDays: 0 };
      if (persistMap[pk].students.indexOf(who) < 0) persistMap[pk].students.push(who);
      if (days > persistMap[pk].maxDays) persistMap[pk].maxDays = days;
    };
    var addHit = function (key, meta, learnerName, itemText) {
      if (!stationMap[key]) {
        stationMap[key] = {
          key: key,
          domain: meta.domain,
          title: meta.title,
          cue: meta.cue,
          href: meta.href,
          students: [],
          studentSet: Object.create(null),
          items: [],
          itemSet: Object.create(null),
          count: 0,
        };
      }
      var st = stationMap[key];
      st.count += 1;
      if (learnerName && !st.studentSet[learnerName]) {
        st.studentSet[learnerName] = true;
        st.students.push(learnerName);
      }
      if (itemText && !st.itemSet[itemText] && st.items.length < 8) {
        st.itemSet[itemText] = true;
        st.items.push(itemText);
      }
    };
    (learners || []).forEach(function (l) {
      if (!l || !Array.isArray(l.sessions)) return;
      var who = String(l.label || NO_NAME);
      var mRep = mathTeachingReport(l.sessions);
      (mRep.persistentItems || []).forEach(function (pi) {
        addPersist('Math', pi.label, who, pi.days);
      });
      (mRep.reviewLessons || []).forEach(function (rl) {
        if (!rl || !rl.id || !Array.isArray(rl.problems) || !rl.problems.length) return;
        addHit('routine:' + rl.id, {
          domain: 'Visual Math Lesson',
          title: rl.title || rl.id,
          cue: 'Re-teach the missed step with the visual model, cover it, and return after a different problem.',
          href: 'packets-math-routines.html#routine=' + encodeURIComponent(rl.id),
        }, who, rl.problems[0].number || rl.title || rl.id);
      });
      mRep.factsToTeachAgain.forEach(function (fact) {
        addHit('math_facts', {
          domain: 'Math Facts',
          title: 'Re-teach missed math facts (strategy + 2-fact return)',
          cue: 'Model derived strategy (Make 10, Split at 5, Double) with dot picture, say together, return after 2 known facts.',
          href: 'packets-math-practice.html#script=1',
        }, who, fact);
      });
      mRep.misconceptions.forEach(function (m) {
        var href = /^stem_/i.test(m.activity) ? ('packets-stem-lab.html#activity=' + encodeURIComponent(m.activity) + '&script=1')
          : /^life_/i.test(m.activity) ? ('packets-life-skills.html#activity=' + encodeURIComponent(m.activity) + '&script=1')
          : ('packets-manipulatives.html#activity=' + encodeURIComponent(m.activity) + '&script=1');
        addHit('misc:' + m.activity + ':' + m.code, {
          domain: m.activityName,
          title: m.activityName + ' — ' + m.label,
          cue: 'Model a parallel example on the visual workspace targeting: ' + m.label + '.',
          href: href,
        }, who, m.label);
      });
      if (mRep.studioFollowup) {
        addHit('math_studio_help', {
          domain: 'Math Intervention Studio',
          title: 'Math Intervention Studio — worked-example & concrete re-teach',
          cue: 'Re-teach with concrete models, choral guided steps, and faded prompts in Math Intervention Studio.',
          href: 'packets-math-studio.html#from=results',
        }, who, 'Asked for help (' + mRep.studioHelpCount + ')');
      }
      if (mRep.wordProblemFollowup) {
        var wpItemLabel = (mRep.wordProblemMissedSchemas && mRep.wordProblemMissedSchemas.length)
          ? mRep.wordProblemMissedSchemas.join(', ')
          : ((mRep.wordProblemMissedItems && mRep.wordProblemMissedItems[0]) || 'bar-model schema');
        addHit('word_problem_schemas', {
          domain: 'Word-Problem Schemas',
          title: 'Word-Problem Schema & Bar-Model re-teach',
          cue: 'Identify the problem schema (Total, Change, Compare, Equal Groups), map known/unknown values onto a bar model, then solve together.',
          href: 'packets-word-problem-teach.html#from=results',
        }, who, wpItemLabel);
      }
      var mcPats = classifyMathCheckErrors(l.sessions);
      (mcPats.patterns || []).forEach(function (p) {
        var meta = mathCheckPatternMeta(p.code);
        addHit('math_check:' + p.code, {
          domain: 'Math Check Pattern',
          title: 'Math Check — ' + p.label,
          cue: meta.cue,
          href: meta.href,
        }, who, (p.examples && p.examples.length ? p.examples[0] : p.label));
      });
      var seenCheckFact = Object.create(null);
      (l.sessions || []).forEach(function (s) {
        if (!s || !Array.isArray(s.items)) return;
        s.items.forEach(function (it) {
          if (!it || it.practice || !it.attempted || it.correct || String(it.activity || '') !== 'math_computation') return;
          var wStr = String(it.word || '').replace(/\s+/g, ' ').trim();
          if (!wStr || seenCheckFact[wStr]) return;
          seenCheckFact[wStr] = true;
          addHit('math_facts', {
            domain: 'Math Facts',
            title: 'Re-teach missed math facts (strategy + 2-fact return)',
            cue: 'Model derived strategy (Make 10, Split at 5, Double) with dot picture, say together, return after 2 known facts.',
            href: 'packets-math-practice.html#script=1',
          }, who, wStr);
        });
      });
      var vRep = vocabTeachingReport(l.sessions);
      (vRep.persistentWords || []).forEach(function (pw) {
        addPersist('Vocabulary', pw.word, who, pw.days);
      });
      vRep.wordsToTeachAgain.forEach(function (w) {
        addHit('vocab_teach', {
          domain: 'Vocabulary',
          title: 'Pre-teach and re-check missed vocabulary words',
          cue: 'Say the word, give a student-friendly definition and example sentence, check with a non-example, then re-test.',
          href: 'packets-vocab.html#script=1',
        }, who, w);
      });
      var vResp = vocabTeachingResponsiveness(l.sessions);
      if (vResp && Array.isArray(vResp.wordsNeedReteach)) {
        vResp.wordsNeedReteach.forEach(function (w) {
          addHit('vocab_teach', {
            domain: 'Vocabulary',
            title: 'Pre-teach and re-check missed vocabulary words',
            cue: 'Say the word, give a student-friendly definition and example sentence, check with a non-example, then re-test.',
            href: 'packets-vocab.html#script=1',
          }, who, w);
        });
      }
      var litScaf = literacyScaffoldReport(l.sessions);
      if (litScaf && Array.isArray(litScaf.persistentWords)) {
        litScaf.persistentWords.forEach(function (pw) {
          addPersist('Decoding & Spelling', pw.word, who, pw.days);
        });
      }
      if (litScaf && litScaf.hasData && Array.isArray(litScaf.wordsToReteach)) {
        litScaf.wordsToReteach.slice(0, 6).forEach(function (w) {
          addHit('literacy_scaffolds', {
            domain: 'Decoding & Spelling',
            title: 'Re-teach scaffolded decoding & spelling words',
            cue: 'Model sound-by-sound blending and sound boxes cleanly, guide one trial together, then check independent reading and spelling.',
            href: 'packets-make.html#script=1',
          }, who, w);
        });
      }
      var raCompRep = readAlongComprehensionReport(l.sessions, openMarks);
      var raCompGuide = raCompRep && raCompRep.questions && raCompRep.questions.length ? readAlongComprehensionGuide(raCompRep) : null;
      if (raCompGuide && raCompGuide.hasData && Array.isArray(raCompGuide.focusSkills)) {
        raCompGuide.focusSkills.forEach(function (sk) {
          addHit('read_along_comp:' + sk.skill, {
            domain: 'Read-Along Comprehension',
            title: sk.name + ' (look-back evidence routine)',
            cue: 'My turn: ' + sk.model + ' Together: ' + sk.lead + ' Your turn: ' + sk.test,
            href: 'packets-read-along.html#script=1',
          }, who, sk.name);
        });
      }
      var dRep = dynamicResponsivenessReport(l.sessions);
      if (dRep && Array.isArray(dRep.taughtRows)) {
        dRep.taughtRows.forEach(function (r) {
          if (r.verdict === 'Not yet' || r.verdict === 'Partly') {
            addHit('phonics:' + r.sound, {
              domain: 'Phonics & Sounds',
              title: 'Direct sound teaching: /' + r.sound + '/',
              cue: 'Run 3-beat Watch -> Say it with me -> Your turn on /' + r.sound + '/ and contrast with confused sounds.',
              href: 'packets-make.html#teach=1&sound=' + encodeURIComponent(r.sound),
            }, who, '/' + r.sound + '/');
          }
        });
      }
      var qnRep = quickNamingRehearsalReport(l.sessions);
      qnRep.symbolsToRehearse.forEach(function (sym) {
        addHit('quick_naming', {
          domain: 'Quick Naming',
          title: 'Incremental Rehearsal for hesitant symbols',
          cue: 'Model pure sound/name immediately, then fold 1 new symbol into 1, 2, then 3 known symbols.',
          href: 'packets-symbol-runner.html#script=1',
        }, who, sym);
      });
      (l.sessions || []).forEach(function (s) {
        if (!s) return;
        var mazeMeta = {
          domain: 'Maze Reading',
          title: 'Context-clue & syntax check (Maze Reading)',
          cue: 'Model reading past the blank aloud, test all 3 choices for meaning and grammar, guide 1 item together, then check solo.',
          href: 'packets-maze.html#practice-mode&script=1',
        };
        if (s.mazeCeiling) {
          addHit('maze_context', mazeMeta, who, '3 consecutive misses (item ' + s.mazeCeiling.ceilingItem + ')');
        }
        if (s.mode === 'probe') return;
        (s.items || []).forEach(function (it) {
          if (!it || String(it.activity || '') !== 'maze_reading' || it.attempted === false || it.done === false) return;
          if (it.correct && it.firstTry) return;
          var mw = String(it.target || it.word || '').replace(/\s+/g, ' ').trim();
          if (mw) addHit('maze_context', mazeMeta, who, mw);
        });
      });
      var cRep = comprehensionDiReport(l.sessions);
      if (cRep && cRep.hasData) {
        cRep.signals.forEach(function (sig) {
          addHit('comp:' + sig.key, {
            domain: sig.domain,
            title: sig.label,
            cue: sig.recommendation,
            href: sig.href,
          }, who, (sig.items && sig.items.length ? sig.items[0] : sig.label));
        });
      }
    });
    var stations = Object.keys(stationMap).map(function (k) {
      var st = stationMap[k];
      var resolvedHref = st.href;
      if (st.key === 'math_facts' && st.items.length) {
        resolvedHref = 'packets-math-practice.html#rehearse=' + encodeURIComponent(st.items.slice(0, 8).join(',')) + '&script=1';
      } else if (st.key === 'vocab_teach' && st.items.length) {
        resolvedHref = 'packets-vocab.html#rehearse=' + encodeURIComponent(st.items.slice(0, 12).join(',')) + '&script=1';
      } else if (st.key === 'literacy_scaffolds' && st.items.length) {
        resolvedHref = 'packets-make.html#rehearse=' + encodeURIComponent(st.items.slice(0, 12).join(',')) + '&script=1';
      } else if (st.key === 'quick_naming' && st.items.length) {
        resolvedHref = 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(st.items.slice(0, 8).join(',')) + '&script=1';
      }
      return {
        key: st.key,
        domain: st.domain,
        title: st.title,
        cue: st.cue,
        href: resolvedHref,
        students: st.students.slice().sort(),
        items: st.items.slice(),
        count: st.count,
      };
    }).sort(function (a, b) {
      return (b.students.length - a.students.length) || (b.count - a.count) || (a.title < b.title ? -1 : 1);
    }).slice(0, 8);
    var persistentTargets = Object.keys(persistMap).map(function (k) {
      var pr = persistMap[k];
      return {
        domain: pr.domain,
        label: pr.label,
        students: pr.students.slice().sort(),
        maxDays: pr.maxDays,
      };
    }).sort(function (a, b) {
      return (b.students.length - a.students.length) || (b.maxDays - a.maxDays) || (a.label < b.label ? -1 : 1);
    }).slice(0, 8);
    return {
      hasData: stations.length > 0,
      stations: stations,
      persistentTargets: persistentTargets,
    };
  }

  function escHuddleHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function smallGroupDiHuddleText(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rep = smallGroupDiHuddleReport(learners, o.openMarks);
    if (!rep || !rep.hasData) return '';
    var title = String(o.title || 'Small-Group Direct Instruction Huddle Plan (10 min)').trim().slice(0, 120);
    var pacing = String(o.pacing || 'Pacing: 1 min Warm-Up | 3 min I Do (Model) | 3 min We Do (Choral) | 3 min You Do (Solo Check)').trim().slice(0, 220);
    var lines = [
      title,
      pacing,
      '',
    ];
    rep.stations.forEach(function (st, idx) {
      lines.push((idx + 1) + '. [' + st.domain + '] ' + st.title);
      lines.push('   Students: ' + st.students.join(', '));
      if (st.items && st.items.length) lines.push('   Targets: ' + st.items.slice(0, 6).join(', '));
      lines.push('   Cue: ' + st.cue);
      lines.push('   Tally: [ + ] [ - ]');
      lines.push('');
    });
    if (rep.persistentTargets && rep.persistentTargets.length) {
      lines.push('Persistence Watch (missed on 2+ dates — consider concrete re-teaching or Tier 3 step-back):');
      rep.persistentTargets.forEach(function (pt) {
        lines.push(' - [' + pt.domain + '] ' + pt.label + ' (' + pt.students.join(', ') + '; ' + pt.maxDays + ' dates)');
      });
      lines.push('');
    }
    lines.push('Classroom grouping from these loaded files only; not a standardized test.');
    return lines.join('\n');
  }

  function smallGroupDiHuddleHtml(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rep = smallGroupDiHuddleReport(learners, o.openMarks);
    if (!rep || !rep.hasData) return '';
    var title = String(o.title || 'Small-Group Direct Instruction Huddle Plan').trim().slice(0, 120);
    var dateStr = String(o.date || '').replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 24);
    var pacingLabel = String(o.pacingLabel || '10-minute huddle pacing:').trim().slice(0, 60);
    var pacingText = String(o.pacingText || '1 min Warm-Up (2 known items) -> 3 min I Do (Model 1 parallel item) -> 3 min We Do (Choral guided trial) -> 3 min You Do (Quick solo check & tally)').trim().slice(0, 240);
    var studentSet = Object.create(null);
    rep.stations.forEach(function (st) {
      (st.students || []).forEach(function (s) { studentSet[s] = true; });
    });
    var totalStudents = Object.keys(studentSet).length;
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.42;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35em}',
      '.meta{margin:0 0 10px;color:#333;font-size:.94em}',
      '.pacing{border:1.5px solid #222;border-radius:6px;padding:7px 10px;margin:0 0 11px;background:#f7f7f7}',
      '.pacing strong{display:inline-block;margin-inline-end:6px}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 12px}',
      'th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f0f0f0;font-size:.92em}',
      '.st-domain{font-weight:700;font-size:.86em;text-transform:uppercase;letter-spacing:.03em;color:#222}',
      '.st-title{font-weight:700;margin:2px 0}',
      '.st-targets{font-size:.92em;color:#222;margin-top:3px}',
      '.tally{white-space:nowrap;font-family:monospace;text-align:center}',
      '.di-paper-log{border:1px solid #333;border-radius:6px;padding:7px 10px;margin:10px 0 6px;font-size:.92em;break-inside:avoid}',
      '.di-paper-log p{margin:4px 0}',
      '.note{margin:8px 0 0;font-size:.85em;color:#444}',
      ':root{color-scheme:light}',
      '@media (forced-colors:active){body,.pacing,.di-paper-log,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.meta,.st-targets,.note{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.meta,.st-targets,.note{color:#000}.pacing,.di-paper-log,th,td{background:#fff;border-color:#000}}',
    ].join('\n');
    var rows = rep.stations.map(function (st, idx) {
      var targetsHtml = st.items && st.items.length
        ? ('<div class="st-targets"><strong>Targets:</strong> ' + escHuddleHtml(st.items.slice(0, 6).join(', ')) + '</div>')
        : '';
      return '<tr data-huddle-station="' + escHuddleHtml(st.key) + '">'
        + '<td>' + (idx + 1) + '</td>'
        + '<td><div class="st-domain">' + escHuddleHtml(st.domain) + '</div><div class="st-title">' + escHuddleHtml(st.title) + '</div>' + targetsHtml + '</td>'
        + '<td>' + escHuddleHtml(st.students.join(', ')) + '</td>'
        + '<td>' + escHuddleHtml(st.cue) + '</td>'
        + '<td class="tally">[ ] + &nbsp; [ ] \u2212</td>'
        + '</tr>';
    }).join('\n');
    var metaLine = rep.stations.length + (rep.stations.length === 1 ? ' focus station' : ' focus stations')
      + ' \u00b7 ' + totalStudents + (totalStudents === 1 ? ' student' : ' students')
      + (dateStr ? (' \u00b7 ' + dateStr) : '');
    var persistBox = (rep.persistentTargets && rep.persistentTargets.length)
      ? ('<div class="pacing" data-huddle-persistence="1"><strong>Tier 2 &rarr; Tier 3 Persistence Watch (missed on 2+ dates):</strong> '
        + rep.persistentTargets.map(function (pt) {
          return escHuddleHtml(pt.domain + ': ' + pt.label + ' (' + pt.students.join(', ') + ', ' + pt.maxDays + ' dates)');
        }).join(' &middot; ')
        + ' &mdash; consider stepping back to a concrete model or intensified 1-on-1 practice.</div>')
      : '';
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHuddleHtml(title) + ' — Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main>',
      '<h1>' + escHuddleHtml(title) + '</h1>',
      '<p class="meta">' + escHuddleHtml(metaLine) + '</p>',
      '<div class="pacing" data-huddle-pacing="1"><strong>' + escHuddleHtml(pacingLabel) + '</strong> ' + escHuddleHtml(pacingText) + '</div>',
      '<table>',
      '<thead><tr><th scope="col">#</th><th scope="col">Station &amp; Targets</th><th scope="col">Students</th><th scope="col">Teaching Cue</th><th scope="col">Check</th></tr></thead>',
      '<tbody>',
      rows,
      '</tbody>',
      '</table>',
      persistBox,
      '<div class="di-paper-log" data-di-paper-log="1">',
      '<p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Teacher / group: ________________ &nbsp; Stations firmed (+): ____ / ' + rep.stations.length + '</p>',
      '<p>Carry into next warm-up: ___________________________________________________________</p>',
      '</div>',
      '<p class="note">Classroom grouping from these loaded files only; not a standardized test. Use student code names only.</p>',
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  function smallGroupDiHuddleCsv(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rep = smallGroupDiHuddleReport(learners, o.openMarks);
    var cols = ['station_n', 'domain', 'focus_title', 'student_count', 'student_codes', 'target_items', 'teaching_cue'];
    var lines = [cols.map(csvCell).join(',')];
    if (rep && rep.hasData) {
      rep.stations.forEach(function (st, idx) {
        lines.push([
          String(idx + 1),
          st.domain || '',
          st.title || '',
          String((st.students || []).length),
          (st.students || []).join('; '),
          (st.items || []).slice(0, 6).join('; '),
          st.cue || '',
        ].map(csvCell).join(','));
      });
    }
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function persistenceBriefHtml(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rep = smallGroupDiHuddleReport(learners, o.openMarks);
    var targets = rep && Array.isArray(rep.persistentTargets) ? rep.persistentTargets : [];
    if (!targets.length) return '';
    var title = String(o.title || 'Multi-Date Persistence Intervention Brief (2+ Dates)').trim().slice(0, 120);
    var dateStr = String(o.date || '').replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 24);
    var studentSet = Object.create(null);
    targets.forEach(function (pt) {
      (pt.students || []).forEach(function (c) { studentSet[c] = true; });
    });
    var totalStudents = Object.keys(studentSet).length;
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.42;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35em}',
      '.meta{margin:0 0 10px;color:#333;font-size:.92em}',
      '.cue{border:1.5px solid #222;border-radius:6px;padding:7px 10px;margin:0 0 10px;background:#f7f7f7}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 12px}',
      'th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f0f0f0;font-size:.92em}',
      '.di-paper-log{border:1px solid #333;border-radius:6px;padding:7px 10px;margin:10px 0 6px;font-size:.92em;break-inside:avoid}',
      '.di-paper-log p{margin:4px 0}',
      '.note{margin:8px 0 0;font-size:.84em;color:#444}',
      ':root{color-scheme:light}',
      '@media (forced-colors:active){body,.cue,.di-paper-log,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.meta,.note{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.meta,.note{color:#000}.cue,.di-paper-log,th,td{background:#fff;border-color:#000}}'
    ].join('\n');
    var nextStepFor = function (domain) {
      if (domain === 'Math') return 'Step back to concrete visual model (Open Number Line, Place Value, Fraction Bars, or Area Model) + 1-min daily firm-up.';
      if (domain === 'Vocabulary') return 'Run explicit oral definition + example/non-example routine in Vocabulary Studio before next text.';
      return 'Step back to sound-by-sound Elkonin mapping and word-chaining in Spelling or Word-Chaining Studio.';
    };
    var rows = targets.map(function (pt, idx) {
      return '<tr data-persistence-row="' + escHuddleHtml(pt.domain) + '">'
        + '<td>' + (idx + 1) + '</td>'
        + '<td><strong>' + escHuddleHtml(pt.domain) + '</strong></td>'
        + '<td>' + escHuddleHtml(pt.label) + '</td>'
        + '<td>' + escHuddleHtml((pt.students || []).join(', ')) + '</td>'
        + '<td>' + String(pt.maxDays || 2) + ' dates</td>'
        + '<td>' + escHuddleHtml(nextStepFor(pt.domain)) + '</td>'
        + '</tr>';
    }).join('\n');
    var meta = targets.length + (targets.length === 1 ? ' persistent target' : ' persistent targets')
      + ' \u00b7 ' + totalStudents + (totalStudents === 1 ? ' student' : ' students')
      + (dateStr ? (' \u00b7 ' + dateStr) : '');
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHuddleHtml(title) + ' — Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main data-persistence-brief="1">',
      '<h1>' + escHuddleHtml(title) + '</h1>',
      '<p class="meta">' + escHuddleHtml(meta) + '</p>',
      '<div class="cue"><strong>Tier 2 &rarr; Tier 3 Decision Aid:</strong> Items below were missed or required repeated scaffolding across 2 or more distinct dates. Pair concrete manipulative or sound-box re-teaching with daily 1-minute firm-up checks.</div>',
      '<table>',
      '<thead><tr><th>#</th><th>Domain</th><th>Persistent Target</th><th>Code Names</th><th>Dates</th><th>Recommended Next Step</th></tr></thead>',
      '<tbody>',
      rows,
      '</tbody>',
      '</table>',
      '<div class="di-paper-log" data-di-paper-log="1">',
      '<p><strong>Team Check-In Log</strong> &mdash; Review date: ____________ &nbsp; Interventionist: ________________ &nbsp; Follow-up check date: ____________</p>',
      '<p>Adjustments (group size / concrete scaffold / frequency): __________________________________________</p>',
      '</div>',
      '<p class="note">Informal classroom persistence summary from loaded files only; not a diagnostic or standardized score. Use code names only.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function persistenceBriefText(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rep = smallGroupDiHuddleReport(learners, o.openMarks);
    var targets = rep && Array.isArray(rep.persistentTargets) ? rep.persistentTargets : [];
    if (!targets.length) return '';
    var title = String(o.title || 'Multi-Date Persistence Intervention Brief (2+ Dates)').trim().slice(0, 120);
    var lines = [
      title,
      'Tier 2 -> Tier 3 Decision Aid: items missed or scaffolded across 2+ distinct dates.',
      '',
    ];
    targets.forEach(function (pt, idx) {
      var step = pt.domain === 'Math'
        ? 'Step back to concrete visual model + 1-min daily firm-up.'
        : (pt.domain === 'Vocabulary'
          ? 'Run oral definition + example/non-example routine in Vocabulary Studio.'
          : 'Step back to Elkonin sound-box mapping and word-chaining.');
      lines.push((idx + 1) + '. [' + pt.domain + '] ' + pt.label + ' (' + (pt.students || []).join(', ') + '; ' + (pt.maxDays || 2) + ' dates) -> ' + step);
    });
    lines.push('');
    lines.push('Informal classroom persistence summary from loaded files only; code names only.');
    return lines.join('\n');
  }

  function weekPlanDaysForStation(st) {
    var k = String((st && st.key) || '');
    if (k === 'math_facts') return ['math', 'number_line', 'math', 'area_model', 'math_check'];
    if (k.indexOf('misc:manip_fraction_bars:') === 0) return ['fractions', 'number_line', 'fractions', 'word_problem', 'math_check'];
    if (k.indexOf('misc:manip_base_ten:') === 0 || k === 'math_check:regrouping_tens' || k === 'math_check:smaller_from_larger_sub' || k === 'math_check:qd_digit_reversal') {
      return ['place_value', 'number_line', 'place_value', 'math', 'math_check'];
    }
    if (k.indexOf('misc:manip_area_model:') === 0) return ['area_model', 'math', 'area_model', 'word_problem', 'math_check'];
    if (k.indexOf('misc:manip_clock:') === 0 || k.indexOf('misc:life_calendar:') === 0 || k.indexOf('misc:life_transit:') === 0) {
      return ['time', 'number_line', 'time', 'word_problem', 'math_check'];
    }
    if (k.indexOf('misc:manip_balance_scale:') === 0 || k === 'math_check:relational_equals') {
      return ['balance', 'number_line', 'balance', 'word_problem', 'math_check'];
    }
    if (k.indexOf('misc:manip_number_line:') === 0) return ['number_line', 'math', 'number_line', 'word_problem', 'math_check'];
    if (k === 'word_problem_schemas') return ['word_problem', 'number_line', 'word_problem', 'math', 'math_check'];
    if (k.indexOf('math_check:') === 0 || k.indexOf('misc:') === 0) return ['math', 'number_line', 'math', 'word_problem', 'math_check'];
    if (k === 'vocab_teach') return ['vocab', 'morphology', 'vocab', 'sentence', 'orf'];
    if (k === 'literacy_scaffolds') {
      var hasMulti = (st.items || []).some(function (w) { return /^[A-Za-z]{6,}$/.test(String(w || '').trim()); });
      return hasMulti
        ? ['morphology', 'spelling', 'morphology', 'fluency', 'orf']
        : ['spelling', 'chain', 'spelling', 'fluency', 'orf'];
    }
    if (k.indexOf('phonics:') === 0) return ['chain', 'spelling', 'chain', 'fluency', 'orf'];
    if (k === 'comp:sentence_routine' || k === 'comp:diag_seq_anchor') return ['sentence', 'vocab', 'sentence', 'fluency', 'orf'];
    if (k === 'comp:echoread' || k === 'comp:evidencejump' || k.indexOf('read_along_comp:') === 0 || k === 'maze_context') {
      return ['fluency', 'vocab', 'fluency', 'sentence', 'orf'];
    }
    if (k === 'quick_naming') return ['chain', 'math', 'chain', 'fluency', 'orf'];
    return ['vocab', 'fluency', 'vocab', 'sentence', 'orf'];
  }

  function smallGroupWeekPlanObject(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rep = smallGroupDiHuddleReport(learners, o.openMarks);
    if (!rep || !rep.hasData || !rep.stations.length) return null;
    var slots = ['9:00-9:20', '9:25-9:45', '9:50-10:10', '10:15-10:35', '10:40-11:00', '11:05-11:25'];
    var title = String(o.title || 'Data-Driven Small-Group Rotation').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    var groups = rep.stations.slice(0, 6).map(function (st, idx) {
      var k = String(st.key || '');
      var isLit = k === 'vocab_teach' || k === 'literacy_scaffolds' || k.indexOf('phonics:') === 0 || k === 'maze_context';
      var words = isLit
        ? (st.items || []).map(function (w) { return String(w || '').trim(); }).filter(function (w) { return /^[A-Za-z][A-Za-z'-]{1,23}$/.test(w); }).slice(0, 12)
        : [];
      var students = (st.students || []).filter(function (c) { return c && c !== NO_NAME; }).slice(0, 6);
      return {
        label: ('Group ' + (idx + 1) + ' - ' + String(st.domain || 'Focus')).slice(0, 80),
        time: slots[idx] || '',
        learners: students.length ? students : ['SmallGroup'],
        words: words,
        days: weekPlanDaysForStation(st),
      };
    });
    return {
      kind: 'alloflow-week-plan/1',
      version: 1,
      title: title || 'Data-Driven Small-Group Rotation',
      groups: groups,
    };
  }

  function smallGroupWeekPlanJson(learners, opts) {
    var obj = smallGroupWeekPlanObject(learners, opts);
    return obj ? (JSON.stringify(obj, null, 2) + '\n') : '';
  }

  function smallGroupLessonBlockHref(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rep = smallGroupDiHuddleReport(learners, o.openMarks);
    if (!rep || !rep.hasData || !rep.stations.length) return '';
    var title = String(o.title || 'Data-Driven Small-Group DI Block')
      .replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110);
    var minsEach = rep.stations.length <= 2 ? 6 : (rep.stations.length <= 4 ? 5 : 4);
    var allLearners = [];
    var allWords = [];
    var stepLines = [];
    rep.stations.slice(0, 6).forEach(function (st) {
      var days = weekPlanDaysForStation(st);
      var studioKey = (days && days[0]) ? days[0] : 'vocab';
      var stStudents = (st.students || []).filter(function (c) { return c && c !== NO_NAME; }).slice(0, 6);
      stStudents.forEach(function (c) {
        if (allLearners.indexOf(c) < 0 && allLearners.length < 6) allLearners.push(c);
      });
      var k = String(st.key || '');
      var isLit = k === 'vocab_teach' || k === 'literacy_scaffolds' || k.indexOf('phonics:') === 0 || k === 'maze_context';
      if (isLit) {
        (st.items || []).forEach(function (w) {
          var cleanW = String(w || '').trim();
          if (/^[A-Za-z][A-Za-z'-]{1,23}$/.test(cleanW) && allWords.indexOf(cleanW) < 0 && allWords.length < 16) {
            allWords.push(cleanW);
          }
        });
      }
      var safeStepTitle = String((st.domain || 'Focus') + ' - ' + (st.title || ''))
        .replace(/\|/g, '-').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
      var noteParts = [];
      if (stStudents.length) noteParts.push('Group: ' + stStudents.join(', '));
      if (st.items && st.items.length) noteParts.push('Targets: ' + st.items.slice(0, 5).join(', '));
      var safeNote = noteParts.join(' · ').replace(/\|/g, '-').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
      stepLines.push([minsEach, safeStepTitle, studioKey, safeNote].join(' | '));
    });
    if (!stepLines.length) return '';
    var parts = [
      'title=' + encodeURIComponent(title || 'Data-Driven Small-Group DI Block'),
      'steps=' + encodeURIComponent(stepLines.join('\n')),
    ];
    if (allLearners.length) parts.push('learners=' + encodeURIComponent(allLearners.join(',')));
    if (allWords.length) parts.push('words=' + encodeURIComponent(allWords.join(',')));
    return 'packets-lesson-block.html#' + parts.join('&');
  }

  function buildMathExitTicketLine(rawExpr) {
    var m = /^(\d{1,3})\s*([+\-\u2212\u00D7xX*\u00F7/])\s*(\d{1,3})$/.exec(String(rawExpr || '').trim());
    if (!m) return '';
    var a = Number(m[1]), op = m[2], b = Number(m[3]);
    var ans = NaN, sym = op;
    if (op === '+') { ans = a + b; sym = '+'; }
    else if (op === '-' || op === '\u2212') { ans = a - b; sym = '\u2212'; }
    else if (op === '\u00D7' || op === 'x' || op === 'X' || op === '*') { ans = a * b; sym = '\u00D7'; }
    else if (b !== 0 && a % b === 0) { ans = a / b; sym = '\u00F7'; }
    if (!isFinite(ans) || ans < 0) return '';
    var cands = [ans + 1, ans - 1, ans + 2, ans + (sym === '\u00D7' ? b : 10), ans - 2];
    var dist = [];
    for (var i = 0; i < cands.length && dist.length < 3; i++) {
      var v = Math.round(cands[i]);
      if (isFinite(v) && v >= 0 && v !== ans && dist.indexOf(v) < 0) dist.push(v);
    }
    var step = 1;
    while (dist.length < 3) {
      if (ans + step !== ans && dist.indexOf(ans + step) < 0) dist.push(ans + step);
      step += 1;
    }
    return 'What is ' + a + ' ' + sym + ' ' + b + '? | *' + ans + ' | ' + dist.join(' | ');
  }

  // Rotate choices only for the reader's own four-choice math items.
  function orderMathFollowup(lines) {
    var slots = [];
    return lines.map(function (line) {
      var parts = line.split(' | ');
      if (parts.length !== 5 || parts[1].charAt(0) !== '*') return line;
      if (!slots.length) slots = [1, 2, 3, 4];
      var pos = slots.splice(parseInt(fnv1a(line), 16) % slots.length, 1)[0];
      parts.splice(pos, 0, parts.splice(1, 1)[0]);
      return parts.join(' | ');
    }).join('\n');
  }

  function smallGroupOfflineQuizLines(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rep = smallGroupDiHuddleReport(learners, o.openMarks);
    if (!rep || !rep.hasData || !rep.stations.length) return '';
    var lines = [];
    var seen = Object.create(null);
    var pushLine = function (line) {
      var clean = String(line || '').trim();
      var k = clean.toLowerCase();
      if (!clean || seen[k] || lines.length >= 12) return;
      seen[k] = true;
      lines.push(clean);
    };
    rep.stations.forEach(function (st) {
      var k = String((st && st.key) || '');
      if (k === 'math_facts') {
        (st.items || []).forEach(function (expr) {
          var l = buildMathExitTicketLine(expr);
          if (l) pushLine(l);
        });
      } else if (k === 'vocab_teach' || k === 'literacy_scaffolds') {
        (st.items || []).forEach(function (w) {
          var cleanW = String(w || '').replace(/\|/g, '-').trim();
          if (/^[A-Za-z][A-Za-z' -]{1,28}$/.test(cleanW)) {
            pushLine(k === 'vocab_teach'
              ? ('Explain what "' + cleanW + '" means or use it in a complete sentence.')
              : ('Read and write "' + cleanW + '" carefully, then mark its parts or sounds.'));
          }
        });
      }
    });
    return orderMathFollowup(lines);
  }

  function smallGroupOfflineQuizHref(learners, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var linesText = smallGroupOfflineQuizLines(learners, o);
    if (!linesText) return '';
    var title = String(o.title || 'Follow-Up Exit Ticket')
      .replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110);
    var encLines = encodeURIComponent(linesText);
    if (!encLines || encLines.length > 11000) return '';
    return 'packets-quiz-export.html#from=results&form-title=' + encodeURIComponent(title || 'Follow-Up Exit Ticket') + '&form-lines=' + encLines;
  }

  // 2026-12-12 (Wave 4): Closed-loop Vocabulary teaching response (practice only).
  // Aggregates taughtWord and afterTeaching support markers across Vocabulary practice items
  // to show whether words taught on screen held on later questions in the same file.
  function vocabTeachingResponsiveness(sessions) {
    var wordMap = Object.create(null);
    var wordList = [];
    var ensureWord = function (label) {
      var k = label.toLowerCase();
      if (!wordMap[k]) {
        wordMap[k] = {
          word: label,
          taughtCount: 0,
          afterTotal: 0,
          afterFirstTry: 0,
          afterRightWithHelp: 0,
          afterMissed: 0,
        };
        wordList.push(wordMap[k]);
      }
      return wordMap[k];
    };

    (sessions || []).forEach(function (s) {
      if (!s || s.mode === 'probe') return;
      (s.items || []).forEach(function (it) {
        if (!it) return;
        var act = String(it.activity || '');
        if (!own(VOCAB_ACTIVITIES, act)) return;
        var bag = parseSupportsBag(it.supports);
        var isVocabTeachStudio = (bag.teacher_modeled || 0) > 0 || (bag.firm_up || 0) > 0 || String(s.packetVersion || '').toLowerCase().indexOf('vocab-teach-studio') === 0;
        var hasTeach = (bag.taughtword || 0) > 0 || (bag.afterteaching || 0) > 0 || isVocabTeachStudio;
        if (!hasTeach) return;
        var label = String(it.word || '').replace(/\s+/g, ' ').trim();
        if (!label && act !== 'vocab_meaning') label = String(it.target || '').replace(/\s+/g, ' ').trim();
        if (!label) return;
        var row = ensureWord(label);
        if (bag.taughtword > 0) row.taughtCount += bag.taughtword;
        if (isVocabTeachStudio) {
          row.taughtCount += 1;
          if (it.attempted !== false && it.done !== false) {
            row.afterTotal += 1;
            if (it.correct && it.firstTry) row.afterFirstTry += 1;
            else if (it.correct) row.afterRightWithHelp += 1;
            else row.afterMissed += 1;
          }
        } else if (bag.afterteaching > 0 && it.attempted !== false && it.done !== false) {
          row.afterTotal += 1;
          if (it.correct && it.firstTry) row.afterFirstTry += 1;
          else if (it.correct) row.afterRightWithHelp += 1;
          else row.afterMissed += 1;
        }
      });
    });

    var verdictOrder = { 'Not yet': 0, Partly: 1, 'Taught, not checked': 2, Held: 3 };
    var taughtWords = wordList.filter(function (r) {
      return r.taughtCount > 0 || r.afterTotal > 0;
    }).map(function (r) {
      var verdict, detail;
      if (r.afterTotal === 0) {
        verdict = 'Taught, not checked';
        detail = 'Teach card shown; no later question for this word in the file.';
      } else if (r.afterFirstTry === r.afterTotal) {
        verdict = 'Held';
        detail = 'Right on the first try after teaching (' + r.afterFirstTry + ' of ' + r.afterTotal + ').';
      } else if (r.afterFirstTry > 0 || r.afterRightWithHelp > 0) {
        verdict = 'Partly';
        detail = 'Mixed or needed a second try after teaching (' + (r.afterFirstTry + r.afterRightWithHelp) + ' of ' + r.afterTotal + ' right).';
      } else {
        verdict = 'Not yet';
        detail = 'Missed again after teaching (0 of ' + r.afterTotal + ' right).';
      }
      return {
        word: r.word,
        taughtCount: r.taughtCount || 1,
        afterTotal: r.afterTotal,
        afterFirstTry: r.afterFirstTry,
        afterRightWithHelp: r.afterRightWithHelp,
        afterMissed: r.afterMissed,
        verdict: verdict,
        detail: detail,
      };
    }).sort(function (a, b) {
      return (verdictOrder[a.verdict] - verdictOrder[b.verdict])
        || (b.taughtCount - a.taughtCount)
        || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0);
    });

    var heldN = taughtWords.filter(function (r) { return r.verdict === 'Held'; }).length;
    var partlyN = taughtWords.filter(function (r) { return r.verdict === 'Partly'; }).length;
    var notYetN = taughtWords.filter(function (r) { return r.verdict === 'Not yet'; }).length;
    var notCheckedN = taughtWords.filter(function (r) { return r.verdict === 'Taught, not checked'; }).length;
    var summaryLine = '';
    if (taughtWords.length) {
      var bits = [];
      if (heldN) bits.push(heldN + ' held');
      if (partlyN) bits.push(partlyN + ' partly');
      if (notYetN) bits.push(notYetN + ' not yet');
      if (notCheckedN) bits.push(notCheckedN + ' taught, not checked');
      summaryLine = 'Words taught on screen: ' + taughtWords.length + ' (' + bits.join(', ') + ').';
    }
    var wordsNeedReteach = taughtWords.filter(function (r) {
      return r.verdict === 'Not yet' || r.verdict === 'Partly';
    }).map(function (r) { return r.word; });
    var wordsToWorkOn = wordsNeedReteach.length
      ? wordsNeedReteach.slice(0, 12)
      : taughtWords.filter(function (r) { return r.verdict === 'Taught, not checked'; }).map(function (r) { return r.word; }).slice(0, 12);

    return {
      hasData: taughtWords.length > 0,
      taughtWords: taughtWords,
      wordsNeedReteach: wordsNeedReteach.slice(0, 12),
      wordsToWorkOn: wordsToWorkOn,
      heldCount: heldN,
      partlyCount: partlyN,
      notYetCount: notYetN,
      notCheckedCount: notCheckedN,
      anyNotChecked: notCheckedN > 0,
      summaryLine: summaryLine,
      note: notCheckedN > 0 ? "Turn on 'At the end, go over the missed questions once more' or choose two question types so later questions show whether word teaching held." : '',
      disclaimer: 'Classroom practice counts only; not a standardized vocabulary score.',
    };
  }

  function vocabTeachingCsv(sessions, learnerLabel, adultRating) {
    var who = String(learnerLabel || '').trim() || NO_NAME;
    var rep = vocabTeachingResponsiveness(sessions);
    var cols = ['student', 'word', 'times_taught', 'after_first_try', 'after_right_with_help', 'after_missed', 'after_total', 'outcome', 'notes'];
    var lines = [cols.map(csvCell).join(',')];
    rep.taughtWords.forEach(function (r) {
      lines.push([
        who,
        r.word,
        String(r.taughtCount),
        String(r.afterFirstTry),
        String(r.afterRightWithHelp),
        String(r.afterMissed),
        String(r.afterTotal),
        r.verdict,
        r.detail,
      ].map(csvCell).join(','));
    });
    adultRatingLines(adultRating).forEach(function (r) {
      lines.push([who, 'Adult observation', '', '', '', '', '', '', r.question + ' ' + r.answer].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // 2026-12-13 (Wave 10): Group-level Practice-only Vocabulary teaching responsiveness rollup across students.
  function groupVocabTeachingReport(learners) {
    var byWord = Object.create(null);
    var order = [];
    var persistentMap = Object.create(null);
    var activeStudents = Object.create(null);
    var activeCount = 0;

    (learners || []).forEach(function (learner) {
      if (!learner || !Array.isArray(learner.sessions)) return;
      var label = text(learner.label || NO_NAME, 60) || NO_NAME;
      var vFull = vocabTeachingReport(learner.sessions);
      if (vFull && Array.isArray(vFull.persistentWords)) {
        vFull.persistentWords.forEach(function (pw) {
          var pk = String(pw.word || '').trim().toLowerCase();
          if (!pk) return;
          if (!persistentMap[pk]) persistentMap[pk] = { word: pw.word, students: [], maxDays: 0 };
          if (persistentMap[pk].students.indexOf(label) < 0) persistentMap[pk].students.push(label);
          if (pw.days > persistentMap[pk].maxDays) persistentMap[pk].maxDays = pw.days;
        });
      }
      var rep = vocabTeachingResponsiveness(learner.sessions);
      if (!rep || !rep.hasData) return;
      if (!activeStudents[label]) {
        activeStudents[label] = true;
        activeCount++;
      }
      rep.taughtWords.forEach(function (tw) {
        var wk = String(tw.word || '').trim().toLowerCase();
        if (!wk) return;
        if (!byWord[wk]) {
          byWord[wk] = {
            word: tw.word,
            students: [],
            heldStudents: [],
            partlyStudents: [],
            notYetStudents: [],
            notCheckedStudents: [],
            totalTaught: 0,
          };
          order.push(byWord[wk]);
        }
        var row = byWord[wk];
        row.totalTaught += tw.taughtCount;
        if (row.students.indexOf(label) < 0) row.students.push(label);
        if (tw.verdict === 'Held' && row.heldStudents.indexOf(label) < 0) row.heldStudents.push(label);
        else if (tw.verdict === 'Partly' && row.partlyStudents.indexOf(label) < 0) row.partlyStudents.push(label);
        else if (tw.verdict === 'Not yet' && row.notYetStudents.indexOf(label) < 0) row.notYetStudents.push(label);
        else if (row.notCheckedStudents.indexOf(label) < 0) row.notCheckedStudents.push(label);
      });
    });

    var rows = order.map(function (r) {
      var reteachStudents = r.notYetStudents.concat(r.partlyStudents);
      return {
        word: r.word,
        students: r.students.slice(),
        studentCount: r.students.length,
        heldCount: r.heldStudents.length,
        partlyCount: r.partlyStudents.length,
        notYetCount: r.notYetStudents.length,
        notCheckedCount: r.notCheckedStudents.length,
        reteachStudents: reteachStudents,
        totalTaught: r.totalTaught,
      };
    }).sort(function (a, b) {
      return (b.notYetCount - a.notYetCount)
        || (b.partlyCount - a.partlyCount)
        || (b.studentCount - a.studentCount)
        || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0);
    });

    var needReteach = rows.filter(function (r) { return r.notYetCount > 0 || r.partlyCount > 0; }).map(function (r) { return r.word; });
    var wordsToReteach = needReteach.length
      ? needReteach.slice(0, 12)
      : rows.slice(0, 12).map(function (r) { return r.word; });
    var summaryLine = rows.length
      ? (activeCount + (activeCount === 1 ? ' student' : ' students') + ' received on-screen vocabulary teaching across '
        + rows.length + (rows.length === 1 ? ' word' : ' words')
        + (needReteach.length ? (' (' + needReteach.length + (needReteach.length === 1 ? ' word needs' : ' words need') + ' live reteaching).') : ' (all checked words held).'))
      : '';

    var persistentRows = Object.keys(persistentMap).map(function (k) {
      var pr = persistentMap[k];
      return {
        word: pr.word,
        students: pr.students.slice().sort(),
        studentCount: pr.students.length,
        maxDays: pr.maxDays,
      };
    }).sort(function (a, b) {
      return (b.studentCount - a.studentCount) || (b.maxDays - a.maxDays) || (a.word < b.word ? -1 : 1);
    });
    var persistentSummary = persistentRows.length
      ? ('Repeatedly missed across 2+ dates: ' + persistentRows.slice(0, 4).map(function (p) { return p.word + ' (' + p.students.join(', ') + ')'; }).join('; ') + ' — consider explicit oral pre-teaching with concrete examples and non-examples.')
      : '';

    return {
      hasData: rows.length > 0 || persistentRows.length > 0,
      studentCount: activeCount,
      rows: rows,
      persistentRows: persistentRows,
      persistentSummary: persistentSummary,
      wordsToReteach: wordsToReteach,
      summaryLine: summaryLine,
      disclaimer: 'Classroom practice counts only across these loaded files; not a standardized vocabulary score.',
    };
  }

  function groupVocabTeachingCsv(learners) {
    var rep = groupVocabTeachingReport(learners);
    var cols = ['word', 'students_taught', 'held', 'partly', 'not_yet', 'not_checked', 'students_to_reteach'];
    var lines = [cols.map(csvCell).join(',')];
    rep.rows.forEach(function (r) {
      lines.push([
        r.word,
        String(r.studentCount),
        String(r.heldCount),
        String(r.partlyCount),
        String(r.notYetCount),
        String(r.notCheckedCount),
        r.reteachStudents.join('; '),
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // 2026-12-13 (Wave 5): Practice-only decoding & spelling scaffold summary.
  var LITERACY_SCAFFOLD_ACTS = {
    decoding: 'Read & Match',
    mapping: 'Sound Mapping',
    missing_letter: 'Missing Letter',
    orthography: 'Sight & Spell',
    word_scramble: 'Word Scramble',
    spelling_bee: 'Spelling Bee',
    read_sentence: 'Finish the Sentence',
    sentence_match: 'Picture the Sentence',
    read_passage: 'Read the Story',
    rhyming: 'Rhyme Match',
    word_families: 'Word Families',
    sound_sort: 'Sound Sort',
    syllable_blending: 'Blend Syllables',
    syllable_counting: 'Count Syllables',
    manipulation: 'Word Chaining',
    read_along: 'Fluency & Echo Reading',
  };
  var LITERACY_SCAFFOLD_KEYS = {
    decodingscaffold: 'Sound-part reading guide',
    decodingsoundpart: 'Sound-part audio clip',
    phonicsretrycue: 'Phonics retry cue',
    soundwarmup: 'Sound warm-up',
    firstsoundhint: 'First-sound spelling hint',
    slowwordcue: 'Slow word audio cue',
    wordshown: 'Show word',
    spellingnotes: 'Surprising-sound note',
    spelling_first_letter: 'First-letter hint',
    spelling_vowels: 'Show vowels hint',
    spelling_more_letters: 'Show more letters hint',
    syllabledots: 'Syllable dots',
    elkonin_boxes: 'Sound-box Elkonin mapping',
    word_chain_swap: 'Word-chain sound swap',
    word_chain_add: 'Word-chain sound add',
    word_chain_delete: 'Word-chain sound delete',
    word_chain_start: 'Word-chain start',
    flagged_during_echo: 'Flagged tricky word in Echo Reading',
    morpheme_tiles: 'Color-coded morpheme tiles (Morphology Studio)',
    delayed_return: 'Delayed-return review (Live Studio)',
    phrasecues: 'Phrase scoops (/)',
    fluencytracker: 'Cold-to-Warm reading timer',
    prosodycheck: '4-Point Prosody self-check',
    stepdownrescue: 'Adaptive step-down rescue',
    ear_test_read_aloud: 'Ear Test draft read-aloud',
    mentor_deconstruct: 'Mentor text deconstruction',
    planner_to_draft: 'Graphic planner to draft',
    sentence_combine_warmup: 'Sentence-combining warm-up',
  };
  function literacyScaffoldReport(sessions) {
    var byKey = Object.create(null);
    var wordMap = Object.create(null);
    var wordList = [];
    var totalUses = 0;
    var litWordDates = Object.create(null);

    (sessions || []).forEach(function (s) {
      if (!s || s.mode === 'probe') return;
      var lDayM = /^(\d{4}-\d{2}-\d{2})/.exec(String(s.date || s.start || s.startedLocal || ''));
      var lDay = lDayM ? lDayM[1] : '';
      (s.items || []).forEach(function (it) {
        if (!it || it.practice) return;
        var act = String(it.activity || '');
        if (!own(LITERACY_SCAFFOLD_ACTS, act)) return;
        var bag = parseSupportsBag(it.supports);
        var usedHere = [];
        Object.keys(bag).forEach(function (k) {
          if (!own(LITERACY_SCAFFOLD_KEYS, k) || !(bag[k] > 0)) return;
          byKey[k] = (byKey[k] || 0) + bag[k];
          totalUses += bag[k];
          usedHere.push({ key: k, label: LITERACY_SCAFFOLD_KEYS[k], count: bag[k] });
        });
        if (!usedHere.length) return;
        var wordLabel = String(it.word || it.target || '').replace(/\s+/g, ' ').trim();
        if (!wordLabel) return;
        if (lDay) {
          var ldk = wordLabel.toLowerCase();
          if (!litWordDates[ldk]) litWordDates[ldk] = { word: wordLabel, dates: Object.create(null) };
          litWordDates[ldk].dates[lDay] = true;
        }
        var wk = wordLabel.toLowerCase() + '\t' + act;
        if (!wordMap[wk]) {
          wordMap[wk] = {
            word: wordLabel,
            activity: act,
            activityName: LITERACY_SCAFFOLD_ACTS[act],
            scaffolds: [],
            scaffoldCount: 0,
            stillMissed: false,
            rightAfter: false,
          };
          wordList.push(wordMap[wk]);
        }
        var row = wordMap[wk];
        usedHere.forEach(function (u) {
          row.scaffoldCount += u.count;
          if (row.scaffolds.indexOf(u.label) < 0) row.scaffolds.push(u.label);
        });
        if (it.correct) row.rightAfter = true;
        else row.stillMissed = true;
      });
    });

    var scaffoldCounts = Object.keys(byKey).map(function (k) {
      return { key: k, label: LITERACY_SCAFFOLD_KEYS[k], count: byKey[k] };
    }).sort(function (a, b) {
      return (b.count - a.count) || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0);
    });

    var wordRows = wordList.map(function (r) {
      return {
        word: r.word,
        activity: r.activity,
        activityName: r.activityName,
        scaffolds: r.scaffolds.slice(),
        scaffoldCount: r.scaffoldCount,
        stillMissed: r.stillMissed,
        outcome: r.stillMissed ? 'Still missed' : 'Right after scaffold',
      };
    }).sort(function (a, b) {
      return (Number(b.stillMissed) - Number(a.stillMissed))
        || (b.scaffoldCount - a.scaffoldCount)
        || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0);
    });

    var seenW = Object.create(null);
    var wordsToReteach = [];
    wordRows.forEach(function (r) {
      var low = r.word.toLowerCase();
      if (seenW[low] || wordsToReteach.length >= 12) return;
      seenW[low] = true;
      wordsToReteach.push(r.word);
    });
    var stillMissedN = wordRows.filter(function (r) { return r.stillMissed; }).length;
    var rightAfterN = wordRows.length - stillMissedN;
    var summaryLine = wordRows.length
      ? ('Practice decoding and spelling scaffolds used ' + totalUses + (totalUses === 1 ? ' time' : ' times')
        + ' across ' + wordRows.length + (wordRows.length === 1 ? ' item' : ' items')
        + (stillMissedN ? (' (' + stillMissedN + ' still missed, ' + rightAfterN + ' right after scaffold).') : (' (all ' + rightAfterN + ' right after scaffold).')))
      : '';

    var litPersistentWords = Object.keys(litWordDates).map(function (k) {
      var dList = Object.keys(litWordDates[k].dates).sort();
      return { word: litWordDates[k].word, days: dList.length, dates: dList };
    }).filter(function (p) { return p.days >= 2; }).sort(function (a, b) {
      return (b.days - a.days) || (a.word < b.word ? -1 : 1);
    });
    var litPersistentSummary = litPersistentWords.length
      ? ('Repeatedly needed scaffolds across 2+ dates: ' + litPersistentWords.slice(0, 5).map(function (p) { return p.word + ' (' + p.days + ' dates)'; }).join(', ') + ' — consider live sound-by-sound teaching & blending.')
      : '';

    return {
      hasData: wordRows.length > 0,
      totalUses: totalUses,
      scaffoldCounts: scaffoldCounts,
      wordRows: wordRows,
      wordsToReteach: wordsToReteach,
      persistentWords: litPersistentWords,
      persistentSummary: litPersistentSummary,
      stillMissedCount: stillMissedN,
      rightAfterCount: rightAfterN,
      summaryLine: summaryLine,
      disclaimer: 'Classroom practice counts only; not a standardized reading or spelling score.',
    };
  }

  function literacyScaffoldCsv(sessions, learnerLabel) {
    var who = String(learnerLabel || '').trim() || NO_NAME;
    var rep = literacyScaffoldReport(sessions);
    var cols = ['student', 'word', 'activity', 'scaffolds_used', 'scaffold_count', 'outcome'];
    var lines = [cols.map(csvCell).join(',')];
    rep.wordRows.forEach(function (r) {
      lines.push([
        who,
        r.word,
        r.activityName,
        r.scaffolds.join('; '),
        String(r.scaffoldCount),
        r.outcome,
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // 2026-12-13 (Wave 6): Group-level Practice-only decoding & spelling scaffold rollup across students.
  function groupLiteracyScaffoldReport(learners) {
    var byWord = Object.create(null);
    var order = [];
    var persistentMap = Object.create(null);
    var totalUses = 0;
    var activeStudents = Object.create(null);
    var activeStudentCount = 0;

    (learners || []).forEach(function (learner) {
      if (!learner || !Array.isArray(learner.sessions)) return;
      var label = text(learner.label || NO_NAME, 60) || NO_NAME;
      var rep = literacyScaffoldReport(learner.sessions);
      if (!rep || !rep.hasData) return;
      if (Array.isArray(rep.persistentWords)) {
        rep.persistentWords.forEach(function (pw) {
          var pk = String(pw.word || '').trim().toLowerCase();
          if (!pk) return;
          if (!persistentMap[pk]) persistentMap[pk] = { word: pw.word, students: [], maxDays: 0 };
          if (persistentMap[pk].students.indexOf(label) < 0) persistentMap[pk].students.push(label);
          if (pw.days > persistentMap[pk].maxDays) persistentMap[pk].maxDays = pw.days;
        });
      }
      if (!activeStudents[label]) {
        activeStudents[label] = true;
        activeStudentCount++;
      }
      rep.wordRows.forEach(function (wr) {
        var wk = String(wr.word || '').trim().toLowerCase();
        if (!wk) return;
        if (!byWord[wk]) {
          byWord[wk] = {
            word: wr.word,
            students: [],
            stillMissedStudents: [],
            activities: [],
            scaffolds: [],
            totalUses: 0,
          };
          order.push(byWord[wk]);
        }
        var row = byWord[wk];
        row.totalUses += wr.scaffoldCount;
        totalUses += wr.scaffoldCount;
        if (row.students.indexOf(label) < 0) row.students.push(label);
        if (wr.stillMissed && row.stillMissedStudents.indexOf(label) < 0) row.stillMissedStudents.push(label);
        if (wr.activityName && row.activities.indexOf(wr.activityName) < 0) row.activities.push(wr.activityName);
        (wr.scaffolds || []).forEach(function (sc) {
          if (sc && row.scaffolds.indexOf(sc) < 0) row.scaffolds.push(sc);
        });
      });
    });

    var rows = order.map(function (r) {
      return {
        word: r.word,
        students: r.students.slice(),
        studentCount: r.students.length,
        stillMissedStudents: r.stillMissedStudents.slice(),
        stillMissedCount: r.stillMissedStudents.length,
        activities: r.activities.slice(),
        scaffolds: r.scaffolds.slice(),
        totalUses: r.totalUses,
      };
    }).sort(function (a, b) {
      return (b.stillMissedCount - a.stillMissedCount)
        || (b.studentCount - a.studentCount)
        || (b.totalUses - a.totalUses)
        || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0);
    });

    var wordsToReteach = rows.slice(0, 12).map(function (r) { return r.word; });
    var summaryLine = rows.length
      ? (activeStudentCount + (activeStudentCount === 1 ? ' student used ' : ' students used ')
        + 'decoding or spelling practice scaffolds ' + totalUses + (totalUses === 1 ? ' time' : ' times')
        + ' across ' + rows.length + (rows.length === 1 ? ' word.' : ' words.'))
      : '';

    var persistentRows = Object.keys(persistentMap).map(function (k) {
      var pr = persistentMap[k];
      return {
        word: pr.word,
        students: pr.students.slice().sort(),
        studentCount: pr.students.length,
        maxDays: pr.maxDays,
      };
    }).sort(function (a, b) {
      return (b.studentCount - a.studentCount) || (b.maxDays - a.maxDays) || (a.word < b.word ? -1 : 1);
    });
    var persistentSummary = persistentRows.length
      ? ('Repeatedly needed scaffolding across 2+ dates: ' + persistentRows.slice(0, 4).map(function (p) { return p.word + ' (' + p.students.join(', ') + ')'; }).join('; ') + ' — consider stepping back to sound-by-sound mapping and direct phonics blending.')
      : '';

    return {
      hasData: rows.length > 0 || persistentRows.length > 0,
      studentCount: activeStudentCount,
      totalUses: totalUses,
      rows: rows,
      persistentRows: persistentRows,
      persistentSummary: persistentSummary,
      wordsToReteach: wordsToReteach,
      summaryLine: summaryLine,
      disclaimer: 'Classroom practice counts only across these loaded files; not a standardized reading or spelling score.',
    };
  }

  function groupLiteracyScaffoldCsv(learners) {
    var rep = groupLiteracyScaffoldReport(learners);
    var cols = ['word', 'students_needing_scaffold', 'still_missed_count', 'activities', 'scaffolds_used', 'scaffold_count', 'student_codes'];
    var lines = [cols.map(csvCell).join(',')];
    rep.rows.forEach(function (r) {
      lines.push([
        r.word,
        String(r.studentCount),
        String(r.stillMissedCount),
        r.activities.join('; '),
        r.scaffolds.join('; '),
        String(r.totalUses),
        r.students.join('; '),
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // 2026-12-13 (Wave 6 / P6): Comprehension, fluency, sort/sequence, & confusable-letter DI scaffold summary.
  var COMP_DI_SIGNALS = {
    diag_maze_grammar: {
      domain: 'Maze Comprehension',
      label: 'Maze grammar-fit context cue',
      recommendation: 'Model reading the words directly before and after the blank aloud to test grammar and part of speech.',
      href: 'packets-maze.html#mode=practice',
      linkLabel: 'Open Maze practice & script',
    },
    diag_maze_meaning: {
      domain: 'Maze Comprehension',
      label: 'Maze meaning-fit context cue',
      recommendation: 'Re-read the prior sentence aloud and check which choice fits the story or topic meaning.',
      href: 'packets-maze.html#mode=practice',
      linkLabel: 'Open Maze practice & script',
    },
    echoread: {
      domain: 'Read-Along Fluency',
      label: 'Echo reading fluency pacing',
      recommendation: 'Run Echo Reading (model 1 smooth sentence, pause for student echo) before independent re-reads.',
      href: 'packets-read-along.html#script=1',
      linkLabel: 'Open Read-Along Teacher script',
    },
    echo_read: {
      domain: 'Read-Along Fluency',
      label: 'Live Fluency & Echo Reading Studio',
      recommendation: 'Run Echo Reading with phrase scooping and gist look-back in the Fluency Studio.',
      href: 'packets-fluency-teach.html#from=results',
      linkLabel: 'Teach fluency live',
    },
    evidencejump: {
      domain: 'Read-Along Comprehension',
      label: 'Evidence-sentence jump-back used',
      recommendation: 'Practice pointing to the exact proof sentence before locking in a comprehension answer.',
      href: 'packets-read-along.html#script=1',
      linkLabel: 'Open Read-Along Teacher script',
    },
    diag_sort_rule: {
      domain: 'Concept Sort',
      label: 'Concept Sort category-rule cue',
      recommendation: 'State the category rule aloud first, test one non-example together, then sort the next card.',
      href: 'packets-choice.html#activity=concept_sort',
      linkLabel: 'Open Concept Sort practice',
    },
    diag_seq_anchor: {
      domain: 'Sequence Order',
      label: 'Sequence Order anchor-step cue',
      recommendation: 'Lock the first and last events first, then verify time and cause-and-effect clues in between.',
      href: 'packets-choice.html#activity=sequence_order',
      linkLabel: 'Open Sequence Order practice',
    },
    diag_sr_letter_cue: {
      domain: 'Quick Naming Literacy',
      label: 'Confusable letter visual anchor cue',
      recommendation: 'Contrast confusable letter pairs (b/d, p/q, m/n) explicitly, then fold 1 new letter into 2 known letters.',
      href: 'packets-symbol-runner.html#script=1',
      linkLabel: 'Open Quick Naming DI script',
    },
    soundwarmup: {
      domain: 'Phonics Warm-Up',
      label: 'Sound Warm-Up (Watch · Say · Try)',
      recommendation: 'Keep the 60-second Sound Warm-Up active before phonics practice or run Teach sounds live.',
      href: 'packets-make.html#teach=1',
      linkLabel: 'Open Teach sounds (Watch · Say · Try)',
    },
    sentence_routine: {
      domain: 'Sentence Building',
      label: 'Sentence Building & syntax routine',
      recommendation: 'Model expanding or combining 1 core kernel sentence orally, rehearse together, then check a fresh sentence.',
      href: 'packets-sentence-teach.html#from=results',
      linkLabel: 'Teach sentences live',
    },
    offline_quiz: {
      domain: 'Offline Exit Ticket',
      label: 'Offline student quiz item missed or retried',
      recommendation: 'Review the missed exit-ticket prompt orally with a worked example, then re-check on a fresh item.',
      href: 'packets-quiz-export.html#from=results',
      linkLabel: 'Open Offline Quiz Builder',
    },
  };
  function comprehensionDiReport(sessions) {
    var byKey = Object.create(null);
    var totalUses = 0;
    var confusableLetters = [];
    var seenLetter = Object.create(null);
    (sessions || []).forEach(function (s) {
      if (!s || s.mode === 'probe') return;
      (s.items || []).forEach(function (it) {
        if (!it || it.practice) return;
        var bag = parseSupportsBag(it.supports);
        var label = String(it.word || it.target || it.prompt || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        Object.keys(bag).forEach(function (k) {
          if (!own(COMP_DI_SIGNALS, k) || !(bag[k] > 0)) return;
          if (k === 'offline_quiz' && it.correct && it.firstTry !== false) return;
          if (!byKey[k]) byKey[k] = { count: 0, items: [], itemSet: Object.create(null) };
          byKey[k].count += bag[k];
          totalUses += bag[k];
          if (label && !byKey[k].itemSet[label.toLowerCase()] && byKey[k].items.length < 8) {
            byKey[k].itemSet[label.toLowerCase()] = true;
            byKey[k].items.push(label);
          }
          if (k === 'diag_sr_letter_cue' && label && /^[A-Za-z]{1,3}$/.test(label)) {
            var lowL = label.toLowerCase();
            if (!seenLetter[lowL] && confusableLetters.length < 8) {
              seenLetter[lowL] = true;
              confusableLetters.push(label);
            }
          }
        });
      });
    });
    var signals = Object.keys(byKey).map(function (k) {
      var meta = COMP_DI_SIGNALS[k];
      var href = meta.href;
      if (k === 'diag_sr_letter_cue' && confusableLetters.length) {
        href = 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(confusableLetters.join(',')) + '&script=1';
      }
      return {
        key: k,
        domain: meta.domain,
        label: meta.label,
        count: byKey[k].count,
        items: byKey[k].items.slice(),
        recommendation: meta.recommendation,
        href: href,
        linkLabel: meta.linkLabel,
      };
    }).sort(function (a, b) {
      return (b.count - a.count) || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0);
    });
    var mazeGrammarCount = byKey.diag_maze_grammar ? byKey.diag_maze_grammar.count : 0;
    var mazeMeaningCount = byKey.diag_maze_meaning ? byKey.diag_maze_meaning.count : 0;
    var evidenceJumpCount = byKey.evidencejump ? byKey.evidencejump.count : 0;
    var echoReadCount = byKey.echoread ? byKey.echoread.count : 0;
    var summaryLine = signals.length
      ? ('Practice comprehension, fluency, and visual-cue scaffolds triggered ' + totalUses + (totalUses === 1 ? ' time' : ' times')
        + ' across ' + signals.length + (signals.length === 1 ? ' signal.' : ' signals.'))
      : '';
    return {
      hasData: signals.length > 0,
      totalUses: totalUses,
      signals: signals,
      confusableLetters: confusableLetters,
      mazeGrammarCount: mazeGrammarCount,
      mazeMeaningCount: mazeMeaningCount,
      evidenceJumpCount: evidenceJumpCount,
      echoReadCount: echoReadCount,
      summaryLine: summaryLine,
      disclaimer: 'Classroom practice counts only; not a standardized reading or fluency score.',
    };
  }
  function comprehensionDiCsv(sessions, learnerLabel) {
    var who = String(learnerLabel || '').trim() || NO_NAME;
    var rep = comprehensionDiReport(sessions);
    var cols = ['student', 'domain', 'signal', 'uses', 'items', 'recommended_action'];
    var lines = [cols.map(csvCell).join(',')];
    rep.signals.forEach(function (sig) {
      lines.push([
        who,
        sig.domain,
        sig.label,
        String(sig.count),
        sig.items.join('; '),
        sig.recommendation,
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // 2026-12-13 (Wave 9 / P9): Group-level comprehension, fluency, sort/sequence, & confusable-letter DI rollup.
  function groupComprehensionDiReport(learners) {
    var byKey = Object.create(null);
    var activeStudents = Object.create(null);
    var activeStudentCount = 0;
    var totalUses = 0;
    var confusableLetters = [];
    var seenLetter = Object.create(null);
    (learners || []).forEach(function (learner) {
      if (!learner || !Array.isArray(learner.sessions)) return;
      var label = text(learner.label || NO_NAME, 60) || NO_NAME;
      var rep = comprehensionDiReport(learner.sessions);
      if (!rep || !rep.hasData) return;
      if (!activeStudents[label]) {
        activeStudents[label] = true;
        activeStudentCount += 1;
      }
      (rep.confusableLetters || []).forEach(function (ch) {
        var low = String(ch || '').toLowerCase();
        if (low && !seenLetter[low] && confusableLetters.length < 10) {
          seenLetter[low] = true;
          confusableLetters.push(ch);
        }
      });
      rep.signals.forEach(function (sig) {
        if (!byKey[sig.key]) {
          byKey[sig.key] = {
            key: sig.key,
            domain: sig.domain,
            label: sig.label,
            recommendation: sig.recommendation,
            href: sig.href,
            linkLabel: sig.linkLabel,
            students: [],
            items: [],
            itemSet: Object.create(null),
            totalUses: 0,
          };
        }
        var row = byKey[sig.key];
        row.totalUses += sig.count;
        totalUses += sig.count;
        if (row.students.indexOf(label) < 0) row.students.push(label);
        (sig.items || []).forEach(function (it) {
          var lk = String(it || '').toLowerCase();
          if (lk && !row.itemSet[lk] && row.items.length < 8) {
            row.itemSet[lk] = true;
            row.items.push(it);
          }
        });
      });
    });
    var rows = Object.keys(byKey).map(function (k) {
      var r = byKey[k];
      var href = r.href;
      if (k === 'diag_sr_letter_cue' && confusableLetters.length) {
        href = 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(confusableLetters.join(',')) + '&script=1';
      }
      return {
        key: r.key,
        domain: r.domain,
        label: r.label,
        recommendation: r.recommendation,
        href: href,
        linkLabel: r.linkLabel,
        students: r.students.slice().sort(),
        studentCount: r.students.length,
        items: r.items.slice(),
        totalUses: r.totalUses,
      };
    }).sort(function (a, b) {
      return (b.studentCount - a.studentCount) || (b.totalUses - a.totalUses) || (a.label < b.label ? -1 : 1);
    });
    var summaryLine = rows.length
      ? (activeStudentCount + (activeStudentCount === 1 ? ' student used ' : ' students used ')
        + 'comprehension, fluency, or visual-cue practice scaffolds ' + totalUses + (totalUses === 1 ? ' time' : ' times')
        + ' across ' + rows.length + (rows.length === 1 ? ' signal.' : ' signals.'))
      : '';
    return {
      hasData: rows.length > 0,
      studentCount: activeStudentCount,
      totalUses: totalUses,
      rows: rows,
      confusableLetters: confusableLetters,
      summaryLine: summaryLine,
      disclaimer: 'Classroom practice counts only across these loaded files; not a standardized reading or fluency score.',
    };
  }
  function groupComprehensionDiCsv(learners) {
    var rep = groupComprehensionDiReport(learners);
    var cols = ['domain', 'signal', 'students_count', 'total_uses', 'student_codes', 'items', 'recommended_action'];
    var lines = [cols.map(csvCell).join(',')];
    rep.rows.forEach(function (r) {
      lines.push([
        r.domain,
        r.label,
        String(r.studentCount),
        String(r.totalUses),
        r.students.join('; '),
        r.items.join('; '),
        r.recommendation,
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // 2026-12-13 (Wave 10 / P10 & Wave 11 / P11): Group-level Math Facts, Math Check patterns, Math Studio, Manipulative, STEM, & Life Skills DI rollup.
  function groupMathTeachingReport(learners) {
    var factMap = Object.create(null);
    var slowMap = Object.create(null);
    var miscMap = Object.create(null);
    var checkPatMap = Object.create(null);
    var studioSkillMap = Object.create(null);
    var studioTotalHelp = 0;
    var wordProblemStudents = [];
    var wordProblemSchemaMap = Object.create(null);
    var wordProblemTotalMissed = 0;
    var routineMap = Object.create(null);
    var persistentMap = Object.create(null);
    var activeStudents = Object.create(null);
    var activeStudentCount = 0;

    (learners || []).forEach(function (learner) {
      if (!learner || !Array.isArray(learner.sessions)) return;
      var who = text(learner.label || NO_NAME, 60) || NO_NAME;
      var rep = mathTeachingReport(learner.sessions);
      var chkPats = classifyMathCheckErrors(learner.sessions);
      var hadHit = false;
      if (rep && rep.hasData) {
        (rep.taughtFacts || []).forEach(function (tf) {
          if (tf.verdict === 'Held' && !tf.needsAdult && !tf.adultFlag) return;
          var fk = String(tf.fact || '').trim();
          if (!fk) return;
          hadHit = true;
          if (!factMap[fk]) factMap[fk] = { fact: fk, students: [], notYetCount: 0, adultFlagCount: 0, totalTaught: 0 };
          var fr = factMap[fk];
          fr.totalTaught += (tf.taughtCount || 1);
          if (fr.students.indexOf(who) < 0) fr.students.push(who);
          if (tf.verdict === 'Not yet') fr.notYetCount += 1;
          if (tf.needsAdult || tf.adultFlag) fr.adultFlagCount += 1;
        });
        (rep.misconceptions || []).forEach(function (m) {
          var mk = String(m.activity || '') + '\t' + String(m.code || '');
          if (!m.code) return;
          hadHit = true;
          if (!miscMap[mk]) {
            var href = mathDiagStudioHref(m.code, m.activity);
            miscMap[mk] = {
              activity: m.activity,
              activityName: m.activityName || m.activity,
              code: m.code,
              label: m.label || m.code,
              students: [],
              totalUses: 0,
              href: href,
            };
          }
          var mr = miscMap[mk];
          mr.totalUses += (m.count || 1);
          if (mr.students.indexOf(who) < 0) mr.students.push(who);
        });
        if (rep.studioFollowup) {
          hadHit = true;
          studioTotalHelp += (rep.studioHelpCount || 1);
          var learnerSkills = (Array.isArray(rep.studioSkills) && rep.studioSkills.length)
            ? rep.studioSkills.filter(function (sk) { return sk && sk.helpCount > 0; })
            : [];
          if (!learnerSkills.length) {
            var fbMeta = resolveStudioTopicMeta('', '', rep.studioToolsUsed || [], {});
            learnerSkills = [{
              key: fbMeta.topic || 'general',
              skillId: '',
              skillTitle: fbMeta.label,
              matKind: '',
              topic: fbMeta.topic,
              liveBase: fbMeta.liveBase,
              helpCount: rep.studioHelpCount || 1,
              toolsUsed: rep.studioToolsUsed || [],
              prompts: [],
            }];
          }
          learnerSkills.forEach(function (sk) {
            var gk = sk.key || sk.skillId || sk.matKind || sk.topic || 'general';
            if (!studioSkillMap[gk]) {
              studioSkillMap[gk] = {
                key: gk,
                skillId: sk.skillId || '',
                skillTitle: sk.skillTitle || 'Math Intervention Studio',
                matKind: sk.matKind || '',
                topic: sk.topic || 'general',
                liveBase: sk.liveBase || 'packets-math-studio.html',
                students: [],
                totalHelp: 0,
                toolsMap: Object.create(null),
                prompts: [],
              };
            }
            var bucket = studioSkillMap[gk];
            bucket.totalHelp += (sk.helpCount || 1);
            if (bucket.students.indexOf(who) < 0) bucket.students.push(who);
            (sk.toolsUsed || []).forEach(function (t) { bucket.toolsMap[t] = (bucket.toolsMap[t] || 0) + 1; });
            (sk.prompts || []).forEach(function (pr) {
              if (bucket.prompts.indexOf(pr) < 0 && bucket.prompts.length < 8) bucket.prompts.push(pr);
            });
          });
        }
        (rep.accurateButSlowFacts || []).forEach(function (sf) {
          var fk = String(sf.fact || '').trim();
          if (!fk) return;
          hadHit = true;
          if (!slowMap[fk]) {
            slowMap[fk] = { fact: fk, students: [], maxRecallMs: sf.recallMs || 0, sumRecallMs: 0, totalCount: 0 };
          }
          var sr = slowMap[fk];
          sr.totalCount += (sf.count || 1);
          sr.sumRecallMs += (sf.avgRecallMs || sf.recallMs || 0) * (sf.count || 1);
          if ((sf.recallMs || 0) > sr.maxRecallMs) sr.maxRecallMs = sf.recallMs;
          if (sr.students.indexOf(who) < 0) sr.students.push(who);
        });
        if (rep.wordProblemFollowup) {
          hadHit = true;
          wordProblemTotalMissed += (rep.wordProblemMissedCount || 1);
          if (wordProblemStudents.indexOf(who) < 0) wordProblemStudents.push(who);
          (rep.wordProblemMissedSchemas || []).forEach(function (sc) { wordProblemSchemaMap[sc] = (wordProblemSchemaMap[sc] || 0) + 1; });
        }
        (rep.reviewLessons || []).forEach(function (rl) {
          if (!rl || !rl.id || !Array.isArray(rl.problems) || !rl.problems.length) return;
          hadHit = true;
          if (!routineMap[rl.id]) {
            routineMap[rl.id] = {
              id: rl.id,
              title: rl.title || rl.id,
              students: [],
              totalProblems: 0,
              slots: [],
            };
          }
          var rm = routineMap[rl.id];
          if (rm.students.indexOf(who) < 0) rm.students.push(who);
          rm.totalProblems += rl.problems.length;
          rl.problems.forEach(function (pr) {
            if (pr && pr.slot && rm.slots.indexOf(pr.slot) < 0) rm.slots.push(pr.slot);
          });
        });
        (rep.persistentItems || []).forEach(function (pi) {
          hadHit = true;
          var pk = pi.kind + '\t' + pi.label.toLowerCase();
          if (!persistentMap[pk]) persistentMap[pk] = { kind: pi.kind, label: pi.label, students: [], maxDays: 0, activity: pi.activity || '' };
          if (persistentMap[pk].students.indexOf(who) < 0) persistentMap[pk].students.push(who);
          if (pi.days > persistentMap[pk].maxDays) persistentMap[pk].maxDays = pi.days;
        });
      }
      if (chkPats && Array.isArray(chkPats.patterns) && chkPats.patterns.length) {
        chkPats.patterns.forEach(function (p) {
          hadHit = true;
          if (!checkPatMap[p.code]) {
            var meta = mathCheckPatternMeta(p.code, p.examples);
            checkPatMap[p.code] = {
              code: p.code,
              label: p.label,
              students: [],
              totalCount: 0,
              examples: [],
              href: meta.href,
              linkLabel: meta.linkLabel,
              studioHref: meta.studioHref || meta.href,
              studioLabel: meta.studioLabel || meta.linkLabel,
              visualLessonHref: meta.visualLessonHref || 'packets-math-routines.html',
              cue: meta.cue,
            };
          }
          var cp = checkPatMap[p.code];
          cp.totalCount += (p.count || 1);
          if (cp.students.indexOf(who) < 0) cp.students.push(who);
          (p.examples || []).forEach(function (ex) {
            if (cp.examples.length < 4 && cp.examples.indexOf(ex) < 0) cp.examples.push(ex);
          });
        });
      }
      // Also surface missed timed Math Check computation facts for group re-teaching.
      var seenLearnerCheckFacts = Object.create(null);
      (learner.sessions || []).forEach(function (s) {
        if (!s || !Array.isArray(s.items)) return;
        s.items.forEach(function (it) {
          if (!it || it.practice || !it.attempted || it.correct || String(it.activity || '') !== 'math_computation') return;
          var fk = String(it.word || '').replace(/\s+/g, ' ').trim();
          if (!fk || seenLearnerCheckFacts[fk]) return;
          seenLearnerCheckFacts[fk] = true;
          hadHit = true;
          if (!factMap[fk]) factMap[fk] = { fact: fk, students: [], notYetCount: 0, adultFlagCount: 0, totalTaught: 0 };
          var fr = factMap[fk];
          fr.totalTaught += 1;
          fr.notYetCount += 1;
          if (fr.students.indexOf(who) < 0) fr.students.push(who);
        });
      });
      if (hadHit && !activeStudents[who]) {
        activeStudents[who] = true;
        activeStudentCount += 1;
      }
    });

    var factRows = Object.keys(factMap).map(function (k) {
      var r = factMap[k];
      return {
        fact: r.fact,
        students: r.students.slice().sort(),
        studentCount: r.students.length,
        notYetCount: r.notYetCount,
        adultFlagCount: r.adultFlagCount,
        totalTaught: r.totalTaught,
      };
    }).sort(function (a, b) {
      return (b.studentCount - a.studentCount) || (b.notYetCount - a.notYetCount) || (a.fact < b.fact ? -1 : 1);
    });

    var misconceptionRows = Object.keys(miscMap).map(function (k) {
      var r = miscMap[k];
      return {
        activity: r.activity,
        activityName: r.activityName,
        code: r.code,
        label: r.label,
        students: r.students.slice().sort(),
        studentCount: r.students.length,
        totalUses: r.totalUses,
        href: r.href,
      };
    }).sort(function (a, b) {
      return (b.studentCount - a.studentCount) || (b.totalUses - a.totalUses) || (a.label < b.label ? -1 : 1);
    });

    var factsToReteach = factRows.slice(0, 12).map(function (r) { return r.fact; });

    var checkPatternRows = Object.keys(checkPatMap).map(function (k) {
      var r = checkPatMap[k];
      var resolvedMeta = mathCheckPatternMeta(r.code, r.examples);
      var resolvedHref = resolvedMeta.href;
      if ((r.code === 'operation_mixup' || r.code === 'zero_or_identity_rule') && factsToReteach.length) {
        resolvedHref = 'packets-math-practice.html#rehearse=' + encodeURIComponent(factsToReteach.slice(0, 8).join(',')) + '&script=1';
      }
      return {
        code: r.code,
        label: r.label,
        students: r.students.slice().sort(),
        studentCount: r.students.length,
        totalCount: r.totalCount,
        examples: r.examples.slice(),
        href: resolvedHref,
        linkLabel: resolvedMeta.linkLabel,
        studioHref: resolvedMeta.studioHref || resolvedHref,
        studioLabel: resolvedMeta.studioLabel || resolvedMeta.linkLabel,
        visualLessonHref: resolvedMeta.visualLessonHref || 'packets-math-routines.html',
        cue: resolvedMeta.cue,
      };
    }).sort(function (a, b) {
      return (b.studentCount - a.studentCount) || (b.totalCount - a.totalCount) || (a.code < b.code ? -1 : 1);
    });

    var accurateButSlowRows = Object.keys(slowMap).map(function (k) {
      var r = slowMap[k];
      return {
        fact: r.fact,
        students: r.students.slice().sort(),
        studentCount: r.students.length,
        maxRecallMs: r.maxRecallMs,
        avgRecallMs: Math.round(r.sumRecallMs / Math.max(1, r.totalCount)),
        totalCount: r.totalCount,
      };
    }).sort(function (a, b) {
      return (b.studentCount - a.studentCount) || (b.maxRecallMs - a.maxRecallMs) || (a.fact < b.fact ? -1 : 1);
    });
    var slowFactsToRehearse = accurateButSlowRows.slice(0, 12).map(function (r) { return r.fact; });

    var studioRows = Object.keys(studioSkillMap).map(function (k) {
      var b = studioSkillMap[k];
      var sortedStudents = b.students.slice().sort();
      var toolsSorted = Object.keys(b.toolsMap).sort();
      var resolved = resolveStudioTopicMeta(b.matKind, b.skillId, toolsSorted, {});
      var studioHref = 'packets-math-studio.html#from=results' + (b.skillId ? ('&skill=' + encodeURIComponent(b.skillId)) : '');
      var extraProb = (resolved.liveBase !== 'packets-math-studio.html' && b.prompts.length)
        ? ('problems=' + encodeURIComponent(b.prompts.slice(0, 6).join(',')))
        : (b.skillId && resolved.liveBase === 'packets-math-studio.html' ? ('from=results&skill=' + encodeURIComponent(b.skillId)) : (resolved.liveBase === 'packets-math-studio.html' ? 'from=results' : ''));
      var batches = chunkStudentBatches(sortedStudents, resolved.liveBase, extraProb, 6);
      var liveHref = resolved.liveBase === 'packets-math-studio.html'
        ? studioHref
        : batches[0].href;
      var rowLabel = b.skillTitle && b.skillTitle !== 'Math Intervention Studio'
        ? ('Requested worked-example help — ' + b.skillTitle)
        : 'Requested worked-example help';
      return {
        key: b.key,
        skillId: b.skillId,
        skillTitle: b.skillTitle,
        matKind: b.matKind,
        topic: resolved.topic,
        activityName: 'Math Intervention Studio',
        label: rowLabel,
        students: sortedStudents,
        studentCount: sortedStudents.length,
        totalHelp: b.totalHelp,
        toolsUsed: toolsSorted,
        href: studioHref,
        liveStudioHref: liveHref,
        groupBatches: batches,
      };
    }).sort(function (a, b) {
      return (b.studentCount - a.studentCount) || (b.totalHelp - a.totalHelp) || (a.label < b.label ? -1 : 1);
    });
    var wpSchemasSorted = Object.keys(wordProblemSchemaMap).sort(function (a, b) {
      return (wordProblemSchemaMap[b] - wordProblemSchemaMap[a]) || (a < b ? -1 : 1);
    });
    var wpStudentsSorted = wordProblemStudents.slice().sort();
    var wpBatches = chunkStudentBatches(wpStudentsSorted, 'packets-word-problem-teach.html', '', 6);
    var wordProblemRows = wpStudentsSorted.length ? [{
      activityName: 'Word-Problem Schemas',
      label: 'Needed guided bar-model support' + (wpSchemasSorted.length ? (' (' + wpSchemasSorted.join(', ') + ')') : ''),
      schemas: wpSchemasSorted,
      students: wpStudentsSorted,
      studentCount: wpStudentsSorted.length,
      totalMissed: wordProblemTotalMissed,
      href: wpBatches[0].href,
      groupBatches: wpBatches,
    }] : [];
    var persistentRows = Object.keys(persistentMap).map(function (k) {
      var pr = persistentMap[k];
      return {
        kind: pr.kind,
        label: pr.label,
        students: pr.students.slice().sort(),
        studentCount: pr.students.length,
        maxDays: pr.maxDays,
        activity: pr.activity,
      };
    }).sort(function (a, b) { return (b.studentCount - a.studentCount) || (b.maxDays - a.maxDays) || (a.label < b.label ? -1 : 1); });

    var routineRows = Object.keys(routineMap).map(function (k) {
      var rm = routineMap[k];
      var sortedSt = rm.students.slice().sort();
      var extraR = 'routine=' + encodeURIComponent(rm.id) + (rm.slots.length === 1 ? ('&problem=' + encodeURIComponent(String(rm.slots[0]))) : '');
      var href = 'packets-math-routines.html#' + extraR;
      return {
        id: rm.id,
        title: rm.title,
        students: sortedSt,
        studentCount: sortedSt.length,
        totalProblems: rm.totalProblems,
        slots: rm.slots.slice().sort(function (a, b) { return a - b; }),
        href: href,
        groupBatches: chunkStudentBatches(sortedSt, 'packets-math-routines.html', extraR, 6),
      };
    }).sort(function (a, b) { return (b.studentCount - a.studentCount) || (b.totalProblems - a.totalProblems) || (a.title < b.title ? -1 : 1); });

    var parts = [];
    if (routineRows.length) parts.push(routineRows.length + (routineRows.length === 1 ? ' visual math lesson' : ' visual math lessons'));
    if (factRows.length) parts.push(factRows.length + (factRows.length === 1 ? ' missed fact' : ' missed facts'));
    if (accurateButSlowRows.length) parts.push(accurateButSlowRows.length + (accurateButSlowRows.length === 1 ? ' accurate-but-slow (>4s) fact' : ' accurate-but-slow (>4s) facts'));
    if (misconceptionRows.length) parts.push(misconceptionRows.length + (misconceptionRows.length === 1 ? ' misconception pattern' : ' misconception patterns'));
    if (checkPatternRows.length) parts.push(checkPatternRows.length + (checkPatternRows.length === 1 ? ' check error pattern' : ' check error patterns'));
    if (studioRows.length) parts.push(studioTotalHelp + (studioTotalHelp === 1 ? ' Studio help request' : ' Studio help requests'));
    if (wordProblemRows.length) parts.push(wordProblemTotalMissed + (wordProblemTotalMissed === 1 ? ' word-problem schema miss' : ' word-problem schema misses'));
    if (persistentRows.length) parts.push(persistentRows.length + (persistentRows.length === 1 ? ' multi-date persistent target' : ' multi-date persistent targets'));
    var summaryLine = parts.length
      ? (activeStudentCount + (activeStudentCount === 1 ? ' student flagged ' : ' students flagged ') + parts.join(', ') + ' across math, STEM, or life skills.')
      : '';

    return {
      hasData: routineRows.length > 0 || factRows.length > 0 || accurateButSlowRows.length > 0 || misconceptionRows.length > 0 || checkPatternRows.length > 0 || studioRows.length > 0 || wordProblemRows.length > 0 || persistentRows.length > 0,
      studentCount: activeStudentCount,
      routineRows: routineRows,
      factRows: factRows,
      accurateButSlowRows: accurateButSlowRows,
      slowFactsToRehearse: slowFactsToRehearse,
      misconceptionRows: misconceptionRows,
      checkPatternRows: checkPatternRows,
      studioRows: studioRows,
      wordProblemRows: wordProblemRows,
      persistentRows: persistentRows,
      factsToReteach: factsToReteach,
      summaryLine: summaryLine,
      disclaimer: 'Classroom counts only across these loaded files; not a standardized math or STEM score.',
    };
  }

  function groupMathTeachingCsv(learners) {
    var rep = groupMathTeachingReport(learners);
    var cols = ['category', 'activity', 'item_or_pattern', 'students_count', 'total_uses', 'student_codes', 'recommended_action'];
    var lines = [cols.map(csvCell).join(',')];
    (rep.routineRows || []).forEach(function (r) {
      lines.push([
        'Visual Math Lesson',
        r.title,
        r.title,
        String(r.studentCount),
        String(r.totalProblems),
        r.students.join('; '),
        'Re-teach the missed step with the visual model, cover it, and return after a different problem.',
      ].map(csvCell).join(','));
    });
    rep.factRows.forEach(function (r) {
      lines.push([
        'Math Fact',
        'Math Fact Practice',
        r.fact,
        String(r.studentCount),
        String(r.totalTaught),
        r.students.join('; '),
        'Model derived strategy (Make 10 / Split at 5 / Double) with dot picture, then fold back after 2 known facts.',
      ].map(csvCell).join(','));
    });
    (rep.accurateButSlowRows || []).forEach(function (r) {
      lines.push([
        'Accurate but Slow (>4s)',
        'Math Fact Fluency',
        r.fact + ' (' + (r.maxRecallMs / 1000).toFixed(1) + 's max)',
        String(r.studentCount),
        String(r.totalCount),
        r.students.join('; '),
        'Build automaticity with 2-minute Incremental Rehearsal or strategy shortcut cue in Math Teach Studio.',
      ].map(csvCell).join(','));
    });
    rep.misconceptionRows.forEach(function (r) {
      lines.push([
        'Misconception Cue',
        r.activityName,
        r.label,
        String(r.studentCount),
        String(r.totalUses),
        r.students.join('; '),
        'Model a parallel example on the visual workspace targeting: ' + r.label + '.',
      ].map(csvCell).join(','));
    });
    (rep.checkPatternRows || []).forEach(function (r) {
      lines.push([
        'Math Check Pattern',
        'Math Check',
        r.label,
        String(r.studentCount),
        String(r.totalCount),
        r.students.join('; '),
        r.cue,
      ].map(csvCell).join(','));
    });
    (rep.studioRows || []).forEach(function (r) {
      lines.push([
        'Math Studio Worksheet',
        r.activityName,
        r.label + (r.toolsUsed.length ? (' (' + r.toolsUsed.join(', ') + ')') : ''),
        String(r.studentCount),
        String(r.totalHelp),
        r.students.join('; '),
        'Re-teach with concrete models, choral guided steps, and faded prompts in Math Intervention Studio.',
      ].map(csvCell).join(','));
    });
    (rep.wordProblemRows || []).forEach(function (r) {
      lines.push([
        'Word-Problem Schema',
        r.activityName,
        r.label,
        String(r.studentCount),
        String(r.totalMissed),
        r.students.join('; '),
        'Model Total/Change/Compare/Equal-Groups bar model live in Word-Problem Teach Studio.',
      ].map(csvCell).join(','));
    });
    (rep.persistentRows || []).forEach(function (r) {
      lines.push([
        'Multi-Date Persistent Target',
        r.kind === 'fact' ? 'Math Fact Practice' : 'Visual Math / DI',
        r.label + ' (' + r.maxDays + ' dates)',
        String(r.studentCount),
        String(r.maxDays),
        r.students.join('; '),
        'Repeatedly missed across 2+ dates; consider stepping back to a concrete manipulative model.',
      ].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function classifyMathCheckErrors(sessions) {
    var counts = {
      operation_mixup: 0,
      division_mixup: 0,
      off_by_one: 0,
      relational_equals: 0,
      subtraction_missing_inversion: 0,
      regrouping_tens: 0,
      regrouping_multi_column: 0,
      smaller_from_larger_sub: 0,
      zero_or_identity_rule: 0,
      partial_product_zero_drop: 0,
      multiplication_group_slip: 0,
      negative_sign_flip: 0,
      fraction_decimal_error: 0,
      order_of_operations: 0,
      percent_fraction_of_quantity: 0,
      qd_digit_reversal: 0,
      qd_same_tens_ones: 0,
      qd_close_magnitude: 0,
      qd_position_bias: 0,
    };
    var examples = {
      operation_mixup: [],
      division_mixup: [],
      off_by_one: [],
      relational_equals: [],
      subtraction_missing_inversion: [],
      regrouping_tens: [],
      regrouping_multi_column: [],
      smaller_from_larger_sub: [],
      zero_or_identity_rule: [],
      partial_product_zero_drop: [],
      multiplication_group_slip: [],
      negative_sign_flip: [],
      fraction_decimal_error: [],
      order_of_operations: [],
      percent_fraction_of_quantity: [],
      qd_digit_reversal: [],
      qd_same_tens_ones: [],
      qd_close_magnitude: [],
      qd_position_bias: [],
    };
    var labels = {
      operation_mixup: 'mixed up the operation (e.g., added instead of multiplying)',
      division_mixup: 'mixed up division (e.g., multiplied, subtracted, or echoed a number instead of dividing)',
      off_by_one: 'off by 1 (counting slip)',
      relational_equals: 'treated = as "combine the two shown numbers" on missing-number items',
      subtraction_missing_inversion: 'inverted the missing-number subtraction equation (e.g., 14 \u2212 __ = 8 \u2192 22 or __ \u2212 6 = 8 \u2192 2)',
      regrouping_tens: 'off by 1 ten (multi-digit regrouping carry/borrow)',
      regrouping_multi_column: 'multi-column or across-zero regrouping error (e.g., \u00b1100/\u00b11000, across-zero borrow, or no-trade concatenation)',
      smaller_from_larger_sub: 'subtracted smaller digit from larger instead of regrouping a ten',
      zero_or_identity_rule: 'mixed up the 0 or 1 rule (e.g., 6 \u00d7 0 \u2192 6 or 5 + 0 \u2192 0)',
      partial_product_zero_drop: 'dropped a place-value zero or partial product in multi-digit multiplication',
      multiplication_group_slip: 'off by one equal group in multiplication (\u00b1a or \u00b1b)',
      negative_sign_flip: 'signed-number or negative sign error (e.g., flipped sign or ignored negative)',
      fraction_decimal_error: 'fraction or decimal place-value error (e.g., adding denominators or misplacing the decimal point)',
      order_of_operations: 'order-of-operations error on multi-step, parentheses, or exponent expression (diag_order_ops_ltr)',
      percent_fraction_of_quantity: 'percent-of-quantity or fraction-of-quantity benchmark scaling error',
      qd_digit_reversal: 'teen/decade or reversed-digit confusion on number comparison',
      qd_same_tens_ones: 'missed comparison when both numbers share the same tens digit',
      qd_close_magnitude: 'missed comparison on close-magnitude numbers (small distance apart)',
      qd_position_bias: 'left/right position bias on number comparison (repeatedly chose the same side)',
    };
    var addPat = function (code, ex) {
      counts[code] += 1;
      if (ex && examples[code].length < 4 && examples[code].indexOf(ex) < 0) examples[code].push(ex);
    };
    var qdLeftMiss = 0;
    var qdRightMiss = 0;

    (sessions || []).forEach(function (s) {
      if (!s) return;
      (s.items || []).forEach(function (it) {
        if (!it || it.practice || !it.attempted || it.correct) return;
        var act = String(it.activity || '');
        var wordStr = String(it.word || '').trim();
        var rawResp = Array.isArray(it.responses) && it.responses.length
          ? String(it.responses[it.responses.length - 1] || '').trim()
          : '';
        var cleanResp = rawResp.replace(/\u2212/g, '-');
        if (act === 'math_computation') {
          var exLabel = wordStr + ' -> ' + rawResp;
          var pctOfM = /^(\d+(?:\.\d+)?)\s*%\s+of\s+(\d+(?:\.\d+)?)$/i.exec(wordStr);
          var fracOfM = /^(\d+)\s*(?:\/|\u00F7)\s*(\d+)\s+of\s+(\d+(?:\.\d+)?)$/i.exec(wordStr);
          if ((pctOfM || fracOfM) && rawResp) {
            addPat('percent_fraction_of_quantity', exLabel);
            return;
          }
          var fracM = /^(\d+)\s*\/\s*(\d+)\s*([+\-\u2212\u00D7xX*\u00F7])\s*(\d+)\s*\/\s*(\d+)$/.exec(wordStr);
          if (fracM && rawResp) {
            addPat('fraction_decimal_error', exLabel);
            return;
          }
          var m = /^\(?([-\u2212+]?\d+(?:\.\d+)?)\)?\s*([+\-\u2212\u00D7xX*\u00F7/])\s*\(?([-\u2212+]?\d+(?:\.\d+)?)\)?$/.exec(wordStr);
          var ansNum = /^-?\d+(?:\.\d+)?$/.test(cleanResp) ? Number(cleanResp) : NaN;
          if (!m || !isFinite(ansNum)) {
            if (rawResp && (/\u00B2|\u00B3|\^\s*\d|\([^()]+\)/.test(wordStr)
              || (/[+\-\u2212]/.test(wordStr) && /[\u00D7xX*\u00F7]/.test(wordStr)))) {
              addPat('order_of_operations', exLabel);
              return;
            }
            if ((/\d+\s*\/\s*\d+/.test(wordStr) || /\d+\.\d+/.test(wordStr)) && rawResp) {
              addPat('fraction_decimal_error', exLabel);
            }
            return;
          }
          var aStr = m[1].replace(/\u2212/g, '-');
          var bStr = m[3].replace(/\u2212/g, '-');
          var a = Number(aStr), op = m[2], b = Number(bStr);
          var hasDecimal = aStr.indexOf('.') >= 0 || bStr.indexOf('.') >= 0 || cleanResp.indexOf('.') >= 0;
          var isMulOp = (op === '\u00D7' || op === 'x' || op === 'X' || op === '*');
          var isSubOp = (op === '-' || op === '\u2212');
          var isDivOp = (op === '\u00F7' || op === '/');
          var expected = op === '+' ? (a + b)
            : isSubOp ? (a - b)
            : isMulOp ? (a * b)
            : (b !== 0 ? a / b : NaN);
          if (!isFinite(expected)) return;
          if (hasDecimal) {
            if (Math.abs(ansNum - expected) > 1e-9) {
              addPat('fraction_decimal_error', exLabel);
            }
            return;
          }
          if ((a < 0 || b < 0 || expected < 0) && expected !== 0) {
            if (ansNum === -expected) {
              addPat('negative_sign_flip', exLabel);
              return;
            }
            if ((op === '+' || isSubOp) && (a < 0 || b < 0) && Math.abs(ansNum) === Math.abs(a) + Math.abs(b) && ansNum !== expected) {
              addPat('negative_sign_flip', exLabel);
              return;
            }
          }
          if (isMulOp && (((a === 0 || b === 0) && ansNum === a + b) || (((a === 1 && b > 1) || (b === 1 && a > 1)) && ansNum === a + b))) {
            addPat('zero_or_identity_rule', exLabel);
            return;
          }
          if (op === '+' && (a === 0 || b === 0) && (a + b) > 0 && ansNum === 0) {
            addPat('zero_or_identity_rule', exLabel);
            return;
          }
          if (isSubOp && b === 0 && a > 0 && ansNum === 0) {
            addPat('zero_or_identity_rule', exLabel);
            return;
          }
          if (isDivOp && a >= 0 && b > 0) {
            if ((ansNum === a * b && a * b !== expected)
              || (ansNum === a - b && a - b !== expected)
              || (ansNum === a + b && a + b !== expected)
              || (b > 1 && (ansNum === a || (ansNum === b && b !== expected)))) {
              addPat('division_mixup', exLabel);
              return;
            }
          }
          if (isSubOp && a >= 10 && b >= 1 && a > b && (a % 10) < (b % 10)) {
            var sflBuggy = (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + ((b % 10) - (a % 10));
            if (ansNum === sflBuggy && sflBuggy !== expected) {
              addPat('smaller_from_larger_sub', exLabel);
              return;
            }
          }
          if (isMulOp && ansNum === a + b && a + b !== expected) {
            addPat('operation_mixup', exLabel);
            return;
          }
          if (op === '+' && ((ansNum === a * b && a * b !== expected) || (b > 0 && ansNum === a - b))) {
            addPat('operation_mixup', exLabel);
            return;
          }
          if (isSubOp && b > 0 && ansNum === a + b) {
            addPat('operation_mixup', exLabel);
            return;
          }
          if (op === '+' && a >= 10 && b >= 10 && (a % 10) + (b % 10) >= 10) {
            var concatNoTrade = Number(String(Math.floor(a / 10) + Math.floor(b / 10)) + String((a % 10) + (b % 10)));
            var concatWithCarry = Number(String(Math.floor(a / 10) + Math.floor(b / 10) + 1) + String((a % 10) + (b % 10)));
            if ((ansNum === concatNoTrade || ansNum === concatWithCarry) && ansNum !== expected) {
              addPat('regrouping_multi_column', exLabel);
              return;
            }
          }
          if (isMulOp && a >= 2 && b >= 2 && (a >= 10 || b >= 10)) {
            var dropZeroB = b >= 10 ? (a * (b % 10) + a * Math.floor(b / 10)) : NaN;
            var dropZeroA = a >= 10 ? (b * (a % 10) + b * Math.floor(a / 10)) : NaN;
            var trailingDrop = expected % 10 === 0 && (ansNum * 10 === expected || ansNum * 100 === expected);
            var crossDrop = a >= 10 && a < 100 && b >= 10 && b < 100
              && String(ansNum) === String(Math.floor(a / 10) * Math.floor(b / 10)) + String((a % 10) * (b % 10));
            if (ansNum === dropZeroB || ansNum === dropZeroA || trailingDrop || crossDrop) {
              addPat('partial_product_zero_drop', exLabel);
              return;
            }
          }
          if (Math.abs(ansNum - expected) === 1) {
            addPat('off_by_one', exLabel);
            return;
          }
          if (isMulOp && a >= 2 && b >= 2 && (Math.abs(ansNum - expected) === a || Math.abs(ansNum - expected) === b)) {
            addPat('multiplication_group_slip', exLabel);
            return;
          }
          if ((op === '+' || isSubOp) && (a >= 100 || b >= 100 || expected >= 100)) {
            var diffAbs = Math.abs(ansNum - expected);
            var hasInteriorZero = isSubOp && a >= 100 && /0/.test(String(Math.abs(a)).slice(1));
            if ((diffAbs === 100 && (((ansNum % 100) + 100) % 100) === (((expected % 100) + 100) % 100))
              || (diffAbs === 1000 && (((ansNum % 1000) + 1000) % 1000) === (((expected % 1000) + 1000) % 1000))
              || (hasInteriorZero && (diffAbs === 10 || diffAbs === 90 || diffAbs === 100 || diffAbs === 110 || diffAbs % 10 === 0))) {
              addPat('regrouping_multi_column', exLabel);
              return;
            }
          }
          if ((a >= 10 || b >= 10) && expected >= 10 && Math.abs(ansNum - expected) === 10 && (((ansNum % 10) + 10) % 10) === (((expected % 10) + 10) % 10)) {
            addPat('regrouping_tens', exLabel);
          }
          return;
        }
        if (act === 'missing_number') {
          var mnAns = /^-?\d+$/.test(cleanResp) ? Number(cleanResp) : NaN;
          var mnExp = /^-?\d+$/.test(String(it.target == null ? '' : it.target).replace(/\u2212/g, '-').trim()) ? Number(String(it.target).replace(/\u2212/g, '-').trim()) : NaN;
          if (!isFinite(mnAns)) return;
          var subEq1 = /^(\d+)\s*[-\u2212]\s*(?:_|__|\?)\s*=\s*(\d+)$/.exec(wordStr);
          var subEq2 = /^(?:_|__|\?)\s*[-\u2212]\s*(\d+)\s*=\s*(\d+)$/.exec(wordStr);
          if (subEq1 && mnAns === Number(subEq1[1]) + Number(subEq1[2])) {
            addPat('subtraction_missing_inversion', wordStr + ' -> ' + rawResp);
            return;
          }
          if (subEq2 && mnAns === Math.abs(Number(subEq2[2]) - Number(subEq2[1]))) {
            addPat('subtraction_missing_inversion', wordStr + ' -> ' + rawResp);
            return;
          }
          var eq1 = /^(?:_|__|\?)\s*\+\s*(\d+)\s*=\s*(\d+)$/.exec(wordStr);
          var eq2 = /^(\d+)\s*\+\s*(?:_|__|\?)\s*=\s*(\d+)$/.exec(wordStr);
          var eq3 = /^(\d+)\s*\+\s*(\d+)\s*=\s*(?:_|__|\?)\s*\+\s*(\d+)$/.exec(wordStr);
          if (eq1 && mnAns === Number(eq1[1]) + Number(eq1[2])) {
            addPat('relational_equals', wordStr + ' -> ' + rawResp);
            return;
          }
          if (eq2 && mnAns === Number(eq2[1]) + Number(eq2[2])) {
            addPat('relational_equals', wordStr + ' -> ' + rawResp);
            return;
          }
          if (eq3 && mnAns === Number(eq3[1]) + Number(eq3[2])) {
            addPat('relational_equals', wordStr + ' -> ' + rawResp);
            return;
          }
          if (isFinite(mnExp) && mnExp !== 0 && mnAns === -mnExp) {
            addPat('negative_sign_flip', wordStr + ' -> ' + rawResp);
            return;
          }
          if (isFinite(mnExp) && Math.abs(mnAns - mnExp) === 1) {
            addPat('off_by_one', wordStr + ' -> ' + rawResp);
          }
          return;
        }
        if (act === 'quantity_discrimination') {
          var nums = wordStr.match(/\d+/g);
          if (!nums || nums.length < 2) return;
          var n1 = Number(nums[0]), n2 = Number(nums[1]);
          var qdRespNum = /^\d+$/.test(cleanResp) ? Number(cleanResp) : NaN;
          if (isFinite(qdRespNum) && n1 !== n2) {
            if (qdRespNum === n1) qdLeftMiss += 1;
            else if (qdRespNum === n2) qdRightMiss += 1;
          }
          if (n1 >= 10 && n1 <= 99 && n2 >= 10 && n2 <= 99 && n1 !== n2) {
            var s1 = String(n1), s2 = String(n2);
            var isRev = s1.charAt(0) === s2.charAt(1) && s1.charAt(1) === s2.charAt(0);
            var isTeenDec = (n1 >= 12 && n1 <= 19 && n2 === (n1 % 10) * 10) || (n2 >= 12 && n2 <= 19 && n1 === (n2 % 10) * 10);
            if (isRev || isTeenDec) {
              addPat('qd_digit_reversal', n1 + ' vs ' + n2);
              return;
            }
          }
          if (n1 >= 10 && n2 >= 10 && n1 !== n2 && Math.floor(n1 / 10) === Math.floor(n2 / 10)) {
            addPat('qd_same_tens_ones', n1 + ' vs ' + n2);
            return;
          }
          var qdMax = Math.max(n1, n2);
          if (n1 !== n2 && qdMax >= 10 && (Math.abs(n1 - n2) <= 3 || (Math.abs(n1 - n2) / qdMax) <= 0.12)) {
            addPat('qd_close_magnitude', n1 + ' vs ' + n2);
          }
        }
      });
    });

    var qdPosTotal = qdLeftMiss + qdRightMiss;
    if (qdPosTotal >= 3) {
      if (qdLeftMiss / qdPosTotal >= 0.8) {
        counts.qd_position_bias = qdLeftMiss;
        examples.qd_position_bias.push('Picked left choice on ' + qdLeftMiss + ' of ' + qdPosTotal + ' misses');
      } else if (qdRightMiss / qdPosTotal >= 0.8) {
        counts.qd_position_bias = qdRightMiss;
        examples.qd_position_bias.push('Picked right choice on ' + qdRightMiss + ' of ' + qdPosTotal + ' misses');
      }
    }

    var patterns = Object.keys(counts).filter(function (code) { return counts[code] > 0; }).map(function (code) {
      return { code: code, label: labels[code], count: counts[code], examples: examples[code].slice() };
    }).sort(function (a, b) { return b.count - a.count; });
    var totalClassified = patterns.reduce(function (acc, p) { return acc + p.count; }, 0);
    var summaryLine = patterns.map(function (p) {
      return p.count + (p.count === 1 ? ' miss ' : ' misses ') + p.label;
    }).join('; ');
    if (summaryLine) summaryLine += '.';
    return {
      totalClassified: totalClassified,
      counts: counts,
      patterns: patterns,
      summaryLine: summaryLine,
    };
  }

  // ---------------------------------------------------------------------------
  // Grades 6–12 3-Strand Math Placement Check Report & Group Rollup
  // ---------------------------------------------------------------------------
  var MATH_PLACEMENT_STRANDS = [
    { key: 'rational_ops', prefix: 'ms_rat_', label: 'Rational Numbers & Operations', studioHref: 'packets-number-line-teach.html', practiceBase: 'packets-math-placement.html' },
    { key: 'proportions_algebra', prefix: 'ms_alg_', label: 'Proportional Reasoning & Linear Algebra', studioHref: 'packets-balance-teach.html', practiceBase: 'packets-math-placement.html' },
    { key: 'geometry_data', prefix: 'ms_geo_', label: 'Geometry, Measurement & Data', studioHref: 'packets-math-routines.html', practiceBase: 'packets-math-placement.html' },
  ];

  function mathPlacementTrackMeta(track) {
    if (track === 'bridge') return { track: 'bridge', label: 'Foundational Bridge', band: 'reteach', nextStep: 'Reteach foundational concept with visual model, then assign Bridge practice.' };
    if (track === 'stretch') return { track: 'stretch', label: 'Stretch & Mastery', band: 'advance', nextStep: 'Advance to Stretch practice or next secondary math unit.' };
    return { track: 'builder', label: 'Core Builder', band: 'parallel', nextStep: 'Assign Core Builder parallel practice before advancing.' };
  }

  function buildMathDiagCoachingCards(diagCountsMap) {
    var counts = diagCountsMap && typeof diagCountsMap === 'object' ? diagCountsMap : {};
    var mi = typeof root !== 'undefined' && root && root.AlloPacketMathInstruction;
    return Object.keys(counts).filter(function (k) { return Number(counts[k]) > 0; }).sort(function (a, b) {
      return (counts[b] - counts[a]) || a.localeCompare(b);
    }).map(function (code) {
      var canon = resolveMathDiagCode(code);
      var coach = (mi && typeof mi.resolveDiagCoaching === 'function')
        ? (mi.resolveDiagCoaching(code) || mi.resolveDiagCoaching(canon))
        : null;
      var rawHref = (coach && coach.studioHref) ? String(coach.studioHref) : mathDiagStudioHref(canon, 'hs_math_placement');
      var studioHref = rawHref.indexOf('#') >= 0 ? rawHref : (rawHref + '#from=results');
      return {
        code: canon,
        count: Number(counts[code]) || 1,
        label: (coach && coach.label) ? coach.label : resolveMathDiagLabel(canon),
        summary: (coach && coach.summary) || '',
        concrete: (coach && coach.concrete) || '',
        representational: (coach && coach.representational) || '',
        abstract: (coach && coach.abstract) || '',
        studioHref: studioHref,
        studioLabel: (coach && coach.studioLabel) || '',
        altStudioHref: (coach && coach.altStudioHref) || '',
        altStudioLabel: (coach && coach.altStudioLabel) || '',
        coaching: coach || null,
      };
    });
  }

  function mathPlacementReport(sessions, learnerLabel) {
    var list = (Array.isArray(sessions) ? sessions : []).slice().sort(function (a, b) {
      return ((a && Number(a.start)) || 0) - ((b && Number(b.start)) || 0);
    });
    var buckets = {};
    MATH_PLACEMENT_STRANDS.forEach(function (st) {
      buckets[st.key] = {
        strand: st.key,
        label: st.label,
        studioHref: st.studioHref,
        total: 0,
        correct: 0,
        z1Total: 0,
        z1Correct: 0,
        z3Total: 0,
        z3Correct: 0,
        hsTotal: 0,
        hsCorrect: 0,
        hsReadyHint: false,
        missedIds: [],
        diagCounts: Object.create(null),
        summaryTrack: '',
      };
    });
    var dates = [];
    var hasAny = false;
    var adaptiveFlag = false;
    var summaryHsReady = false;
    var diagCountsAll = Object.create(null);
    var bumpPlacementDiag = function (bucket, rawCode, n) {
      var canon = resolveMathDiagCode(rawCode);
      if (!canon || canon.indexOf('diag_') !== 0) return;
      var amt = Math.max(1, Number(n) || 1);
      diagCountsAll[canon] = (diagCountsAll[canon] || 0) + amt;
      if (bucket) bucket.diagCounts[canon] = (bucket.diagCounts[canon] || 0) + amt;
    };
    var classifyItem = function (it) {
      var idLow = String((it && (it.itemId || it.id)) || '').toLowerCase();
      var wLow = String((it && it.word) || '').toLowerCase();
      if (/^ms_rat_/.test(idLow) || /^ms_rat_/.test(wLow)) return 'rational_ops';
      if (/^ms_alg_/.test(idLow) || /^ms_alg_/.test(wLow)) return 'proportions_algebra';
      if (/^ms_geo_/.test(idLow) || /^ms_geo_/.test(wLow)) return 'geometry_data';
      return '';
    };

    list.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var sDate = String(s.date || '').slice(0, 10);
      var sMeasure = String(s.measure || '').toLowerCase();
      if (/adaptive|mst/i.test(String(s.form || '')) || s.adaptive === true) adaptiveFlag = true;
      var sItems = Array.isArray(s.items) ? s.items : [];
      var hitThisSess = sMeasure === 'hs_math_placement';
      sItems.forEach(function (it) {
        if (!it) return;
        var act = String(it.activity || '').toLowerCase();
        if (act === 'math_placement_item') {
          var sk = classifyItem(it);
          if (!sk || !buckets[sk]) return;
          hitThisSess = true;
          hasAny = true;
          var b = buckets[sk];
          b.total += 1;
          var ok = it.correct === true;
          if (ok) b.correct += 1;
          var mpIdLow = String(it.itemId || it.id || '').toLowerCase();
          var zStr = (mpIdLow + ' ' + String(it.word || '').toLowerCase()).trim();
          var itemSup = parseSupportsBag(it.supports);
          if (itemSup.adaptive || itemSup.mst || itemSup.mst_adaptive) adaptiveFlag = true;
          var isHs = /_(?:9|10)$/.test(mpIdLow) || /\b(?:hs_ceiling|hs_stretch)\b/.test(zStr) || Number(itemSup.hs_ceiling_item) > 0;
          if (isHs) {
            b.hsTotal += 1;
            if (ok) b.hsCorrect += 1;
            b.z3Total += 1;
            if (ok) b.z3Correct += 1;
          } else if (/_z1\b|zone1|bridge/.test(zStr) || /_[123]$/.test(mpIdLow)) {
            b.z1Total += 1;
            if (ok) b.z1Correct += 1;
          } else if (/_z3\b|zone3|stretch/.test(zStr) || /_[78]$/.test(mpIdLow)) {
            b.z3Total += 1;
            if (ok) b.z3Correct += 1;
          }
          Object.keys(itemSup).forEach(function (k) {
            if (k.indexOf('diag_') === 0) bumpPlacementDiag(b, k, itemSup[k]);
          });
          if (it.diag && typeof it.diag === 'string') bumpPlacementDiag(b, it.diag, 1);
          if (it.diagCode && typeof it.diagCode === 'string') bumpPlacementDiag(b, it.diagCode, 1);
          if (!ok && b.missedIds.length < 10) {
            var mLabel = String(it.itemId || it.word || '').trim();
            if (mLabel && b.missedIds.indexOf(mLabel) < 0) b.missedIds.push(mLabel);
          }
          return;
        }
        if (act === 'math_placement_summary') {
          hitThisSess = true;
          hasAny = true;
          var sumSup = parseSupportsBag(it.supports);
          if (sumSup.adaptive || sumSup.mst || sumSup.mst_adaptive) adaptiveFlag = true;
          if (sumSup.hsready || sumSup.hs_ready) summaryHsReady = true;
          Object.keys(sumSup).forEach(function (k) {
            if (k.indexOf('diag_') === 0) bumpPlacementDiag(null, k, sumSup[k]);
          });
          var rArr = Array.isArray(it.responses) ? it.responses : [];
          var tokStr = String(rArr[rArr.length - 1] || '').trim();
          tokStr.split(';').forEach(function (part) {
            var trimmed = part.trim();
            if (!trimmed) return;
            if (/^(?:adaptive(?:[:=](?:1|true|yes))?|mode[:=]adaptive|mst(?:[:=](?:1|true|yes))?)$/i.test(trimmed)) {
              adaptiveFlag = true;
              return;
            }
            if (/^hs[_-]?ready(?:[:=](?:1|true|yes))?$/i.test(trimmed)) {
              summaryHsReady = true;
              return;
            }
            var dm = /^(diag_[a-z0-9_]+)(?:[:=](\d+))?$/i.exec(trimmed);
            if (dm) {
              bumpPlacementDiag(null, dm[1], dm[2] ? Number(dm[2]) : 1);
              return;
            }
            var pm = /^(rational_ops|proportions_algebra|geometry_data):(bridge|builder|stretch):(\d+)\/(\d+)(?::hs=(\d+)\/(\d+))?$/i.exec(trimmed);
            if (!pm) return;
            var bk = buckets[pm[1].toLowerCase()];
            if (!bk) return;
            bk.summaryTrack = pm[2].toLowerCase();
            if (bk.total === 0) {
              bk.correct = Number(pm[3]) || 0;
              bk.total = Number(pm[4]) || 0;
            }
            if (pm[5] != null && pm[6] != null && bk.hsTotal === 0) {
              bk.hsCorrect = Number(pm[5]) || 0;
              bk.hsTotal = Number(pm[6]) || 0;
              if (bk.hsTotal > 0 && (bk.hsCorrect / bk.hsTotal) >= 0.5) bk.hsReadyHint = true;
            }
          });
        }
      });
      if (hitThisSess && sDate) dates.push(sDate);
    });

    var strands = [];
    var tracks = {};
    var k5BridgeNudge = false;
    var totalItems = 0;
    var totalCorrect = 0;
    var hsTotal = 0;
    var hsCorrect = 0;
    var anyStrandHsReady = false;
    var maxPerStrand = 0;
    MATH_PLACEMENT_STRANDS.forEach(function (def) {
      var b = buckets[def.key];
      if (!b.total && !b.summaryTrack) return;
      totalItems += b.total;
      totalCorrect += b.correct;
      hsTotal += b.hsTotal;
      hsCorrect += b.hsCorrect;
      if (b.total > maxPerStrand) maxPerStrand = b.total;
      var pct = b.total ? Math.round((b.correct / b.total) * 100) : null;
      var z1Pct = b.z1Total ? Math.round((b.z1Correct / b.z1Total) * 100) : null;
      var z3Pct = b.z3Total ? Math.round((b.z3Correct / b.z3Total) * 100) : null;
      var hsPct = b.hsTotal ? Math.round((b.hsCorrect / b.hsTotal) * 100) : null;
      var stHsReady = b.hsReadyHint || (b.hsTotal > 0 && (b.hsCorrect / b.hsTotal) >= 0.5);
      if (stHsReady) anyStrandHsReady = true;
      var effZ1 = z1Pct != null ? z1Pct : pct;
      var effZ3 = z3Pct != null ? z3Pct : pct;
      var trKey = b.summaryTrack || (pct == null ? 'builder'
        : ((pct < 60 || effZ1 < 60) ? 'bridge' : ((pct >= 80 && effZ3 >= 50) ? 'stretch' : 'builder')));
      var tMeta = mathPlacementTrackMeta(trKey);
      if (b.z1Total > 0 && (b.z1Correct / b.z1Total) < 0.6) k5BridgeNudge = true;
      tracks[def.key] = trKey;
      var stCoachingCards = buildMathDiagCoachingCards(b.diagCounts);
      strands.push({
        strand: def.key,
        label: def.label,
        total: b.total,
        correct: b.correct,
        pct: pct,
        z1Total: b.z1Total,
        z1Correct: b.z1Correct,
        z1Pct: z1Pct,
        z3Total: b.z3Total,
        z3Correct: b.z3Correct,
        z3Pct: z3Pct,
        hsTotal: b.hsTotal,
        hsCorrect: b.hsCorrect,
        hsPct: hsPct,
        hsReady: stHsReady,
        track: tMeta.track,
        trackLabel: tMeta.label,
        band: tMeta.band,
        nextStep: tMeta.nextStep,
        missedIds: b.missedIds.slice(),
        diagCounts: Object.assign({}, b.diagCounts),
        diags: stCoachingCards.map(function (c) { return { code: c.code, count: c.count, label: c.label }; }),
        coachingCards: stCoachingCards,
        studioHref: def.studioHref + '#from=results',
        practiceHref: 'packets-math-placement.html#strand=' + encodeURIComponent(def.key) + '&track=' + encodeURIComponent(tMeta.track),
      });
    });

    var isAdaptive = adaptiveFlag || (hsTotal > 0 && maxPerStrand <= 5) || (strands.length === 3 && totalItems === 15 && maxPerStrand === 5);
    var hsPctAll = hsTotal > 0 ? Math.round((hsCorrect / hsTotal) * 100) : null;
    var hsReady = summaryHsReady || (hsTotal > 0 && (hsCorrect / hsTotal) >= 0.5) || anyStrandHsReady;
    var coachingCards = buildMathDiagCoachingCards(diagCountsAll);
    var topDiag = coachingCards.length ? coachingCards[0].code : '';

    dates.sort();
    var overallPct = totalItems ? Math.round((totalCorrect / totalItems) * 100) : null;
    var summaryLine = strands.map(function (st) {
      return st.label + ': ' + st.trackLabel + (st.pct != null ? (' (' + st.correct + '/' + st.total + ', ' + st.pct + '%)') : '');
    }).join('; ');
    if (summaryLine) {
      if (hsReady) summaryLine += ' | HS Stretch Ready (' + hsCorrect + '/' + hsTotal + ')';
      summaryLine += '.';
    }

    return {
      hasData: hasAny && strands.length > 0,
      learner: String(learnerLabel || '').trim(),
      dateStart: dates.length ? dates[0] : '',
      dateEnd: dates.length ? dates[dates.length - 1] : '',
      adaptive: isAdaptive,
      mode: isAdaptive ? 'adaptive' : 'fixed',
      strands: strands,
      tracks: tracks,
      k5BridgeNudge: k5BridgeNudge,
      totalItems: totalItems,
      totalCorrect: totalCorrect,
      overallPct: overallPct,
      hsTotal: hsTotal,
      hsCorrect: hsCorrect,
      hsPct: hsPctAll,
      hsReady: hsReady,
      diagCounts: Object.assign({}, diagCountsAll),
      topDiag: topDiag,
      diags: coachingCards.map(function (c) { return { code: c.code, count: c.count, label: c.label }; }),
      coachingCards: coachingCards,
      summaryLine: summaryLine,
      disclaimer: 'Informal 3-strand math placement check from loaded offline files only; not a standardized test or formal placement. Confirm with teacher judgment.',
    };
  }

  function mathPlacementCsv(report, learnerLabel) {
    var who = String(learnerLabel || (report && report.learner) || NO_NAME).trim();
    var cols = ['student', 'strand', 'correct', 'total', 'pct', 'track', 'k5_bridge_nudge', 'next_step', 'mode', 'hs_ready', 'top_diag'];
    var lines = [cols.map(csvCell).join(',')];
    if (report && Array.isArray(report.strands)) {
      report.strands.forEach(function (st) {
        var stTopDiag = (st.coachingCards && st.coachingCards[0]) ? st.coachingCards[0].code : (report.topDiag || '');
        lines.push([
          who,
          st.label,
          String(st.correct),
          String(st.total),
          st.pct != null ? (st.pct + '%') : '',
          st.trackLabel,
          report.k5BridgeNudge ? 'yes' : 'no',
          st.nextStep,
          report.adaptive ? 'adaptive' : 'fixed',
          (st.hsReady || report.hsReady) ? 'yes' : 'no',
          stTopDiag,
        ].map(csvCell).join(','));
      });
    }
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function groupMathPlacementReport(learners) {
    var list = Array.isArray(learners) ? learners : [];
    var groupDefs = {
      rational_bridge: { key: 'rational_bridge', label: 'Rational Numbers & Operations — Foundational Bridge', students: [], actionLabel: 'Teach Rational Ops live in Number-Line Studio', baseHref: 'packets-number-line-teach.html' },
      algebra_bridge: { key: 'algebra_bridge', label: 'Proportional Reasoning & Linear Algebra — Foundational Bridge', students: [], actionLabel: 'Teach Equations live in Balance-Scale Studio', baseHref: 'packets-balance-teach.html' },
      geometry_bridge: { key: 'geometry_bridge', label: 'Geometry, Measurement & Data — Foundational Bridge', students: [], actionLabel: 'Open Visual Math Lessons', baseHref: 'packets-math-routines.html' },
      k5_bridge: { key: 'k5_bridge', label: 'K\u20135 Foundational Math Bridge Check (Zone 1 < 60%)', students: [], actionLabel: 'Open K\u20135 Foundational Math Check', baseHref: 'packets-check.html' },
      stretch_ready: { key: 'stretch_ready', label: 'Ready for Stretch & Extension', students: [], actionLabel: 'Open 6\u201312 Math Placement & Practice', baseHref: 'packets-math-placement.html' },
    };
    var studentRows = [];

    list.forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      var code = String(lrn.label || lrn.learner || NO_NAME).trim();
      var rep = mathPlacementReport(lrn.sessions, code);
      if (!rep || !rep.hasData) return;
      var bySt = {};
      rep.strands.forEach(function (st) { bySt[st.strand] = st; });
      var anyBridge = false;
      var allStretch = rep.strands.length > 0;
      if (bySt.rational_ops) {
        if (bySt.rational_ops.track === 'bridge') { anyBridge = true; groupDefs.rational_bridge.students.push(code); }
        if (bySt.rational_ops.track !== 'stretch') allStretch = false;
      }
      if (bySt.proportions_algebra) {
        if (bySt.proportions_algebra.track === 'bridge') { anyBridge = true; groupDefs.algebra_bridge.students.push(code); }
        if (bySt.proportions_algebra.track !== 'stretch') allStretch = false;
      }
      if (bySt.geometry_data) {
        if (bySt.geometry_data.track === 'bridge') { anyBridge = true; groupDefs.geometry_bridge.students.push(code); }
        if (bySt.geometry_data.track !== 'stretch') allStretch = false;
      }
      if (rep.k5BridgeNudge) {
        anyBridge = true;
        groupDefs.k5_bridge.students.push(code);
      }
      if (!anyBridge && allStretch) {
        groupDefs.stretch_ready.students.push(code);
      }
      var fmt = function (st) {
        if (!st) return '\u2014';
        return st.trackLabel + (st.pct != null ? (' (' + st.correct + '/' + st.total + ', ' + st.pct + '%)') : '');
      };
      studentRows.push({
        learner: code,
        rationalOps: fmt(bySt.rational_ops),
        proportionsAlgebra: fmt(bySt.proportions_algebra),
        geometryData: fmt(bySt.geometry_data),
        k5BridgeNudge: rep.k5BridgeNudge,
        nextMove: rep.k5BridgeNudge ? 'K\u20135 foundational bridge + visual model' : (anyBridge ? 'Small-group Bridge reteach' : (allStretch ? 'Stretch & Mastery track' : 'Core Builder parallel practice')),
      });
    });

    var activeGroups = [groupDefs.rational_bridge, groupDefs.algebra_bridge, groupDefs.geometry_bridge, groupDefs.k5_bridge, groupDefs.stretch_ready]
      .filter(function (g) { return g.students.length > 0; })
      .map(function (g) {
        var sorted = g.students.slice().sort();
        var batches = chunkStudentBatches(sorted, g.baseHref, '', 6);
        return {
          key: g.key,
          label: g.label,
          studentCount: sorted.length,
          students: sorted,
          actionLabel: g.actionLabel,
          href: batches[0].href,
          groupBatches: batches,
        };
      });

    var summaryLine = studentRows.length
      ? (studentRows.length + ' student' + (studentRows.length === 1 ? '' : 's') + ' with Grades 6\u201312 Math Placement data; ' + activeGroups.length + ' flexible instructional group' + (activeGroups.length === 1 ? '' : 's') + ' identified.')
      : '';

    return {
      hasData: studentRows.length > 0,
      studentCount: studentRows.length,
      groups: activeGroups,
      studentRows: studentRows,
      summaryLine: summaryLine,
      disclaimer: 'Flexible grouping suggestions from loaded offline Math Placement files only; not a standardized test or formal placement. Confirm with teacher judgment.',
    };
  }

  function groupMathPlacementCsv(learners) {
    var rep = groupMathPlacementReport(learners);
    var cols = ['Student Code', 'Rational Numbers & Operations', 'Proportional Reasoning & Linear Algebra', 'Geometry, Measurement & Data', 'K-5 Bridge Check', 'Suggested Next Move'];
    var lines = [cols.map(csvCell).join(',')];
    rep.studentRows.forEach(function (r) {
      lines.push([r.learner, r.rationalOps, r.proportionsAlgebra, r.geometryData, r.k5BridgeNudge ? 'Yes (Zone 1 < 60%)' : 'No', r.nextMove].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // ---------------------------------------------------------------------------
  // Grades 6–12 Secondary Interactive 3-Strand Math Progress Report & Group Rollup
  // ---------------------------------------------------------------------------
  var SECONDARY_MATH_STRANDS = [
    { activity: 'math_sec_rational', strand: 'rational_ops', unitPrefix: 'ms_rat_u', label: 'Rational Numbers & Operations', studioHref: 'packets-number-line-teach.html', studioLabel: 'Teach Rational Ops live in Number-Line Studio' },
    { activity: 'math_sec_algebra', strand: 'proportions_algebra', unitPrefix: 'ms_alg_u', label: 'Proportional Reasoning & Linear Algebra', studioHref: 'packets-balance-teach.html', studioLabel: 'Teach Equations live in Balance-Scale Studio' },
    { activity: 'math_sec_geometry', strand: 'geometry_data', unitPrefix: 'ms_geo_u', label: 'Linear Relationships, Geometry & Data', studioHref: 'packets-math-routines.html', studioLabel: 'Open Visual Math Lessons' },
  ];

  function extractSecondaryMathUnit(it, sess) {
    var sources = [
      it && it.itemId,
      it && it.id,
      sess && sess.packetId,
      sess && sess.form,
      it && it.word,
    ];
    for (var i = 0; i < sources.length; i++) {
      var m = /(?:^|[^a-z0-9])(ms_(?:rat|alg|geo)_u(?:11|10|[1-9]))(?![0-9])/i.exec(String(sources[i] || ''));
      if (m) return m[1].toLowerCase();
    }
    return '';
  }

  function detectSecondaryFormAB(s) {
    if (!s || typeof s !== 'object') return '';
    var f = String(s.form || '').trim();
    if (/^(?:form[\s_-]*)?a$/i.test(f)) return 'A';
    if (/^(?:form[\s_-]*)?b$/i.test(f)) return 'B';
    var hay = String(s.title || '') + ' ' + String(s.sourceFile || '') + ' ' + String(s.packetId || '');
    if (/(?:^|[\s_-])form[\s_-]*b(?:$|[\s_.-])/i.test(hay)) return 'B';
    if (/(?:^|[\s_-])form[\s_-]*a(?:$|[\s_.-])/i.test(hay)) return 'A';
    return '';
  }

  function secondaryMathReport(sessions, learnerLabel) {
    var list = (Array.isArray(sessions) ? sessions : []).slice().sort(function (a, b) {
      return ((a && Number(a.start)) || 0) - ((b && Number(b.start)) || 0);
    });
    var byAct = Object.create(null);
    SECONDARY_MATH_STRANDS.forEach(function (def) {
      byAct[def.activity] = {
        activity: def.activity,
        strand: def.strand,
        label: def.label,
        studioHref: def.studioHref,
        studioLabel: def.studioLabel,
        sessions: 0,
        items: 0,
        firstTryRight: 0,
        rightAny: 0,
        scaffolds: 0,
        rescues: 0,
        guidedRescuePasses: 0,
        rescueTransferPasses: 0,
        diagCounts: Object.create(null),
        latestUnit: '',
        missed: [],
        seenMissed: Object.create(null),
        firstFormA: null,
        lastFormB: null,
      };
    });
    var dates = [];
    var totalRescues = 0;
    var totalGuidedPasses = 0;
    var totalTransferPasses = 0;
    var errorAnalysisPassed = 0;
    var errorAnalysisTried = 0;
    var hintLadderCounts = { step1: 0, step2: 0, step3: 0 };
    var overallFirstFormA = null;
    var overallLastFormB = null;
    var allDiagMap = Object.create(null);

    list.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var sDate = String(s.date || '').slice(0, 10);
      var sForm = detectSecondaryFormAB(s);
      var sItems = Array.isArray(s.items) ? s.items : [];
      var touched = Object.create(null);
      var sessByAct = Object.create(null);
      var sessTot = 0;
      var sessRight = 0;
      sItems.forEach(function (it) {
        if (!it) return;
        var act = String(it.activity || '').toLowerCase();
        var sup = parseSupportsBag(it.supports);
        if (sup.hint_step_1) hintLadderCounts.step1 += sup.hint_step_1;
        if (sup.hint_step_2) hintLadderCounts.step2 += sup.hint_step_2;
        if (sup.hint_step_3) hintLadderCounts.step3 += sup.hint_step_3;
        if (sup.error_analysis_pass) {
          errorAnalysisPassed += sup.error_analysis_pass;
          errorAnalysisTried += sup.error_analysis_pass;
        } else if (sup.error_analysis_try || sup.error_analysis_shown) {
          errorAnalysisTried += (sup.error_analysis_try || sup.error_analysis_shown);
        }
        var b = byAct[act];
        if (!b) return;
        touched[act] = true;
        var uCode = extractSecondaryMathUnit(it, s);
        if (uCode) b.latestUnit = uCode;
        var isRescue = (sup.step_down_rescue || 0) > 0;
        var isGuidedPass = (sup.guided_rescue_pass || 0) > 0;
        var isTransferPass = (sup.rescue_transfer_pass || 0) > 0;
        if (isRescue) { b.rescues += sup.step_down_rescue; totalRescues += sup.step_down_rescue; }
        if (isGuidedPass) { b.guidedRescuePasses += sup.guided_rescue_pass; totalGuidedPasses += sup.guided_rescue_pass; }
        if (isTransferPass) { b.rescueTransferPasses += sup.rescue_transfer_pass; totalTransferPasses += sup.rescue_transfer_pass; }
        if (sup.math_hint || sup.strategy_hint || sup.hint || sup.hint_step_1 || sup.hint_step_2 || sup.hint_step_3 || sup.workedexample || sup.worked_example || sup.rule_card_used) b.scaffolds += 1;
        Object.keys(sup).forEach(function (sk) {
          if (sk.indexOf('diag_') !== 0) return;
          b.diagCounts[sk] = (b.diagCounts[sk] || 0) + sup[sk];
          allDiagMap[sk] = (allDiagMap[sk] || 0) + sup[sk];
        });
        if (it.practice && it.part === 'teaching') return;
        if (it.attempted === false) return;
        b.items += 1;
        var isRight = it.correct === true;
        var tries = Number(it.tries);
        var isFirst = isRight && (!isFinite(tries) || tries <= 1);
        if (isRight) b.rightAny += 1;
        if (isFirst) b.firstTryRight += 1;
        sessTot += 1;
        if (isFirst) sessRight += 1;
        if (!sessByAct[act]) sessByAct[act] = { total: 0, right: 0 };
        sessByAct[act].total += 1;
        if (isFirst) sessByAct[act].right += 1;
        if (!isFirst) {
          var lbl = String(it.word || it.target || act).replace(/\s+/g, ' ').trim().slice(0, 64);
          var lk = lbl.toLowerCase();
          if (lbl && !b.seenMissed[lk] && b.missed.length < 10) {
            b.seenMissed[lk] = true;
            b.missed.push(lbl);
          }
        }
      });
      var touchedKeys = Object.keys(touched);
      if (touchedKeys.length) {
        if (sDate) dates.push(sDate);
        touchedKeys.forEach(function (ak) {
          byAct[ak].sessions += 1;
          var sb = sessByAct[ak];
          if (sForm && sb && sb.total > 0) {
            var snap = { pct: Math.round((sb.right / sb.total) * 100), right: sb.right, total: sb.total, date: sDate };
            if (sForm === 'A' && !byAct[ak].firstFormA) byAct[ak].firstFormA = snap;
            if (sForm === 'B') byAct[ak].lastFormB = snap;
          }
        });
        if (sForm && sessTot > 0) {
          var oSnap = { pct: Math.round((sessRight / sessTot) * 100), right: sessRight, total: sessTot, date: sDate };
          if (sForm === 'A' && !overallFirstFormA) overallFirstFormA = oSnap;
          if (sForm === 'B') overallLastFormB = oSnap;
        }
      }
    });

    var makeGrowthObj = function (fa, fb) {
      if (!fa || !fb) return null;
      var delta = fb.pct - fa.pct;
      return {
        formAPct: fa.pct,
        formBPct: fb.pct,
        deltaPct: delta,
        formADate: fa.date || '',
        formBDate: fb.date || '',
        summary: 'Form A ' + fa.pct + '% \u2192 Form B ' + fb.pct + '% (' + (delta >= 0 ? '+' : '') + delta + ' pts)',
      };
    };
    var overallGrowth = makeGrowthObj(overallFirstFormA, overallLastFormB);
    var growthByStrand = {};
    var strands = [];
    SECONDARY_MATH_STRANDS.forEach(function (def) {
      var b = byAct[def.activity];
      if (!b.sessions && !b.items) return;
      var pct = b.items ? Math.round((b.firstTryRight / b.items) * 100) : null;
      var band = pct === null ? 'parallel'
        : (pct >= 85 && b.rescues === 0 ? 'advance'
          : (pct < 65 || b.rescues >= 2 ? 'reteach' : 'parallel'));
      var recTrack = band === 'reteach' ? 'bridge' : (band === 'advance' ? 'stretch' : 'builder');
      var nextStep = band === 'advance'
        ? 'Advance to the next Secondary Math unit or Stretch track'
        : (band === 'reteach'
          ? 'Reteach live with concrete visual model, then assign Foundational Bridge practice'
          : 'Assign parallel Core Builder practice before advancing');
      var diags = Object.keys(b.diagCounts).map(function (code) {
        return {
          code: code,
          label: own(MATH_DIAG_LABELS, code) ? MATH_DIAG_LABELS[code] : code.replace(/^diag_/, '').replace(/_/g, ' '),
          count: b.diagCounts[code],
        };
      }).sort(function (a, b2) { return (b2.count - a.count) || (a.code < b2.code ? -1 : 1); });
      var rescueRecoveryPct = b.rescues > 0 ? Math.min(100, Math.round((b.rescueTransferPasses / b.rescues) * 100)) : null;
      var stGrowth = makeGrowthObj(b.firstFormA, b.lastFormB);
      if (stGrowth) growthByStrand[b.strand] = stGrowth;
      var pParts = ['strand=' + encodeURIComponent(b.strand), 'track=' + encodeURIComponent(recTrack)];
      if (b.latestUnit) pParts.push('unit=' + encodeURIComponent(b.latestUnit));
      strands.push({
        activity: b.activity,
        strand: b.strand,
        label: b.label,
        sessions: b.sessions,
        items: b.items,
        firstTryRight: b.firstTryRight,
        pctFirstTry: pct,
        scaffolds: b.scaffolds,
        rescues: b.rescues,
        guidedRescuePasses: b.guidedRescuePasses,
        rescueTransferPasses: b.rescueTransferPasses,
        rescueRecoveryPct: rescueRecoveryPct,
        formGrowth: stGrowth,
        misconceptions: diags,
        latestUnit: b.latestUnit,
        missed: b.missed.slice(),
        band: band,
        recommendedTrack: recTrack,
        nextStep: nextStep,
        practiceHref: 'packets-math-secondary.html#' + pParts.join('&'),
        studioHref: b.studioHref + '#from=results',
        studioLabel: b.studioLabel,
      });
    });

    var topMisconceptions = Object.keys(allDiagMap).map(function (code) {
      return {
        code: code,
        label: own(MATH_DIAG_LABELS, code) ? MATH_DIAG_LABELS[code] : code.replace(/^diag_/, '').replace(/_/g, ' '),
        count: allDiagMap[code],
      };
    }).sort(function (a, b2) { return (b2.count - a.count) || (a.code < b2.code ? -1 : 1); });

    dates.sort();
    var summaryBits = strands.map(function (st) {
      var core = st.label + ': ' + (st.pctFirstTry != null ? (st.pctFirstTry + '% first-try (' + st.firstTryRight + '/' + st.items + ')') : (st.sessions + ' session(s)'));
      if (st.rescues > 0) core += ', ' + st.rescues + ' rescue / ' + st.rescueTransferPasses + ' transfer';
      return core;
    });
    if (overallGrowth) summaryBits.push('Parallel growth: ' + overallGrowth.summary);
    if (errorAnalysisPassed > 0) summaryBits.push('Error analysis spotted: ' + errorAnalysisPassed);
    var summaryLine = summaryBits.join('; ');
    if (summaryLine) summaryLine += '.';
    var formGrowth = {
      hasGrowth: !!(overallGrowth || Object.keys(growthByStrand).length),
      overall: overallGrowth,
      byStrand: growthByStrand,
    };

    return {
      hasData: strands.length > 0,
      learner: String(learnerLabel || '').trim(),
      dateStart: dates.length ? dates[0] : '',
      dateEnd: dates.length ? dates[dates.length - 1] : '',
      strands: strands,
      totalRescues: totalRescues,
      totalGuidedPasses: totalGuidedPasses,
      totalTransferPasses: totalTransferPasses,
      errorAnalysisPassed: errorAnalysisPassed,
      errorAnalysisTotal: Math.max(errorAnalysisPassed, errorAnalysisTried),
      hintLadderCounts: hintLadderCounts,
      formGrowth: formGrowth,
      topMisconceptions: topMisconceptions,
      summaryLine: summaryLine,
      disclaimer: 'Informal Grades 6\u201312 interactive math practice data from loaded offline files only; not a standardized test or formal placement.',
    };
  }

  function secondaryMathCsv(report, learnerLabel) {
    var who = String(learnerLabel || (report && report.learner) || NO_NAME).trim();
    var cols = ['student', 'strand', 'items', 'first_try_right', 'first_try_pct', 'rescues', 'guided_passes', 'transfer_passes', 'misconceptions', 'recommended_track', 'next_step'];
    var lines = [cols.map(csvCell).join(',')];
    if (report && Array.isArray(report.strands)) {
      report.strands.forEach(function (st) {
        lines.push([
          who,
          st.label,
          String(st.items),
          String(st.firstTryRight),
          st.pctFirstTry != null ? (st.pctFirstTry + '%') : '',
          String(st.rescues),
          String(st.guidedRescuePasses),
          String(st.rescueTransferPasses),
          st.misconceptions.map(function (m) { return m.label + ' (' + m.count + ')'; }).join('; '),
          st.recommendedTrack,
          st.nextStep,
        ].map(csvCell).join(','));
      });
    }
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function groupSecondaryMathReport(learners) {
    var list = Array.isArray(learners) ? learners : [];
    var groupDefs = {
      sec_rat_reteach: { key: 'sec_rat_reteach', label: 'Rational Numbers & Operations \u2014 Reteach Group', students: [], units: Object.create(null), actionLabel: 'Teach Rational Ops live in Number-Line Studio', baseHref: 'packets-number-line-teach.html', practiceBase: 'packets-math-secondary.html#strand=rational_ops&track=bridge' },
      sec_alg_reteach: { key: 'sec_alg_reteach', label: 'Proportional Reasoning & Linear Algebra \u2014 Reteach Group', students: [], units: Object.create(null), actionLabel: 'Teach Equations live in Balance-Scale Studio', baseHref: 'packets-balance-teach.html', practiceBase: 'packets-math-secondary.html#strand=proportions_algebra&track=bridge' },
      sec_geo_reteach: { key: 'sec_geo_reteach', label: 'Linear Relationships, Geometry & Data \u2014 Reteach Group', students: [], units: Object.create(null), actionLabel: 'Open Visual Math Lessons', baseHref: 'packets-math-routines.html', practiceBase: 'packets-math-secondary.html#strand=geometry_data&track=bridge' },
      sec_math_advance: { key: 'sec_math_advance', label: 'Ready to Advance / Stretch Units', students: [], units: Object.create(null), actionLabel: 'Open Grades 6\u201312 Interactive Math Studio', baseHref: 'packets-math-secondary.html#track=stretch', practiceBase: 'packets-math-secondary.html#track=stretch' },
    };
    var studentRows = [];
    var diagMap = Object.create(null);
    var totalRescues = 0;
    var totalTransfers = 0;
    var errorAnalysisPassed = 0;
    var errorAnalysisTotal = 0;
    var hintLadderCounts = { step1: 0, step2: 0, step3: 0 };
    var growthRows = [];

    list.forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      var code = String(lrn.label || lrn.learner || NO_NAME).trim();
      var rep = secondaryMathReport(lrn.sessions, code);
      if (!rep || !rep.hasData) return;
      totalRescues += rep.totalRescues;
      totalTransfers += rep.totalTransferPasses;
      errorAnalysisPassed += (rep.errorAnalysisPassed || 0);
      errorAnalysisTotal += (rep.errorAnalysisTotal || 0);
      if (rep.hintLadderCounts) {
        hintLadderCounts.step1 += (rep.hintLadderCounts.step1 || 0);
        hintLadderCounts.step2 += (rep.hintLadderCounts.step2 || 0);
        hintLadderCounts.step3 += (rep.hintLadderCounts.step3 || 0);
      }
      if (rep.formGrowth && rep.formGrowth.overall) {
        growthRows.push({
          learner: code,
          formAPct: rep.formGrowth.overall.formAPct,
          formBPct: rep.formGrowth.overall.formBPct,
          deltaPct: rep.formGrowth.overall.deltaPct,
          summary: rep.formGrowth.overall.summary,
        });
      }
      var bySt = {};
      rep.strands.forEach(function (st) { bySt[st.strand] = st; });
      rep.topMisconceptions.forEach(function (m) {
        if (!diagMap[m.code]) diagMap[m.code] = { code: m.code, label: m.label, count: 0, students: [] };
        diagMap[m.code].count += m.count;
        if (diagMap[m.code].students.indexOf(code) < 0) diagMap[m.code].students.push(code);
      });
      var anyReteach = false;
      var allAdvance = rep.strands.length > 0;
      [
        ['rational_ops', groupDefs.sec_rat_reteach],
        ['proportions_algebra', groupDefs.sec_alg_reteach],
        ['geometry_data', groupDefs.sec_geo_reteach],
      ].forEach(function (pair) {
        var st = bySt[pair[0]];
        var gd = pair[1];
        if (!st) return;
        if (st.band === 'reteach') {
          anyReteach = true;
          gd.students.push(code);
          if (st.latestUnit) gd.units[st.latestUnit] = (gd.units[st.latestUnit] || 0) + 1;
        }
        if (st.band !== 'advance') allAdvance = false;
      });
      if (!anyReteach && allAdvance) groupDefs.sec_math_advance.students.push(code);

      var fmt = function (st) {
        if (!st) return '\u2014';
        return st.pctFirstTry != null ? (st.pctFirstTry + '% (' + st.firstTryRight + '/' + st.items + ')') : (st.sessions + ' sess');
      };
      var rescueStr = rep.totalRescues > 0
        ? (rep.totalRescues + ' rescue / ' + rep.totalTransferPasses + ' transfer')
        : 'None needed';
      var diagStr = rep.topMisconceptions.slice(0, 2).map(function (m) { return m.label + ' (' + m.count + ')'; }).join('; ') || 'None logged';
      studentRows.push({
        learner: code,
        rationalOps: fmt(bySt.rational_ops),
        proportionsAlgebra: fmt(bySt.proportions_algebra),
        geometryData: fmt(bySt.geometry_data),
        rescueTransfer: rescueStr,
        formGrowthSummary: (rep.formGrowth && rep.formGrowth.overall) ? rep.formGrowth.overall.summary : '',
        errorAnalysisPassed: rep.errorAnalysisPassed || 0,
        topMisconceptions: diagStr,
        nextMove: anyReteach ? 'Small-group reteach + Bridge' : (allAdvance ? 'Advance / Stretch' : 'Core Builder parallel practice'),
      });
    });

    var activeGroups = [groupDefs.sec_rat_reteach, groupDefs.sec_alg_reteach, groupDefs.sec_geo_reteach, groupDefs.sec_math_advance]
      .filter(function (g) { return g.students.length > 0; })
      .map(function (g) {
        var sorted = g.students.slice().sort();
        var topUnit = Object.keys(g.units).sort(function (a, b2) { return (g.units[b2] - g.units[a]) || (a < b2 ? -1 : 1); })[0] || '';
        var pBase = g.practiceBase + (topUnit ? ('&unit=' + encodeURIComponent(topUnit)) : '');
        var studioBatches = chunkStudentBatches(sorted, g.baseHref, '', 6);
        var practiceBatches = chunkStudentBatches(sorted, pBase, '', 6);
        return {
          key: g.key,
          label: g.label,
          studentCount: sorted.length,
          students: sorted,
          topUnit: topUnit,
          actionLabel: g.actionLabel,
          href: studioBatches[0].href,
          practiceHref: practiceBatches[0].href,
          groupBatches: studioBatches,
          practiceBatches: practiceBatches,
        };
      });

    var topMisconceptions = Object.keys(diagMap).map(function (code) {
      var m = diagMap[code];
      return { code: m.code, label: m.label, count: m.count, students: m.students.slice().sort(), studentCount: m.students.length };
    }).sort(function (a, b2) { return (b2.studentCount - a.studentCount) || (b2.count - a.count) || (a.code < b2.code ? -1 : 1); });

    var avgDeltaPct = growthRows.length
      ? Math.round(growthRows.reduce(function (acc, r) { return acc + r.deltaPct; }, 0) / growthRows.length)
      : null;
    var groupFormGrowth = {
      hasGrowth: growthRows.length > 0,
      studentsWithGrowth: growthRows.length,
      avgDeltaPct: avgDeltaPct,
      rows: growthRows,
      summary: growthRows.length
        ? ('Form A \u2192 Form B growth (' + growthRows.length + (growthRows.length === 1 ? ' student' : ' students') + '): avg ' + (avgDeltaPct >= 0 ? '+' : '') + avgDeltaPct + ' pts')
        : '',
    };
    var summaryLine = studentRows.length
      ? (studentRows.length + ' student' + (studentRows.length === 1 ? '' : 's') + ' with Grades 6\u201312 Interactive Math data; '
        + activeGroups.length + ' flexible instructional group' + (activeGroups.length === 1 ? '' : 's') + ' identified'
        + (totalRescues > 0 ? ('; ' + totalRescues + ' step-down rescue' + (totalRescues === 1 ? '' : 's') + ' (' + totalTransfers + ' fresh transfer pass' + (totalTransfers === 1 ? '' : 'es') + ')') : '')
        + (groupFormGrowth.summary ? ('; ' + groupFormGrowth.summary) : '')
        + (errorAnalysisPassed > 0 ? ('; ' + errorAnalysisPassed + ' worked-example error-analysis pass' + (errorAnalysisPassed === 1 ? '' : 'es')) : '')
        + '.')
      : '';

    return {
      hasData: studentRows.length > 0,
      studentCount: studentRows.length,
      groups: activeGroups,
      studentRows: studentRows,
      topMisconceptions: topMisconceptions,
      totalRescues: totalRescues,
      totalRescueTransfers: totalTransfers,
      errorAnalysisPassed: errorAnalysisPassed,
      errorAnalysisTotal: errorAnalysisTotal,
      hintLadderCounts: hintLadderCounts,
      formGrowth: groupFormGrowth,
      summaryLine: summaryLine,
      disclaimer: 'Flexible grouping suggestions from loaded offline Secondary Math files only; not a standardized test or formal placement.',
    };
  }

  function groupSecondaryMathCsv(learners) {
    var rep = groupSecondaryMathReport(learners);
    var cols = ['Student Code', 'Rational Ops', 'Proportions & Algebra', 'Linear, Geometry & Data', 'Rescue & Transfer', 'Misconceptions', 'Suggested Next Move'];
    var lines = [cols.map(csvCell).join(',')];
    rep.studentRows.forEach(function (r) {
      lines.push([r.learner, r.rationalOps, r.proportionsAlgebra, r.geometryData, r.rescueTransfer, r.topMisconceptions, r.nextMove].map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  // ---------------------------------------------------------------------------
  // Grades 6–12 Secondary Literacy Progress Report & Factual IEP/RTI Note
  // ---------------------------------------------------------------------------
  var SEC_SUPPORT_LABELS = {
    readaloud: 'Read aloud',
    wordreplays: 'Word audio replays',
    lookback_used: 'Look-back hints',
    lookback: 'Look-back hints',
    rule_card_used: 'Rule cards',
    rulecard: 'Rule cards',
    step_down_rescue: 'Step-down rescue cards',
    guided_rescue_pass: 'Guided practice checks',
    rescue_transfer_pass: 'Mastery transfer checks',
    transfer_recheck: 'Delayed transfer checks',
    vocab_glossary: 'Word-parts glossary',
    active_highlight: 'Active reading highlights',
    signal_words: 'Signal-word spotlight',
    vocab_preview: 'Pre-reading vocab warm-up',
    comp_strategy: 'Reading strategy tips',
    evidence_filter: 'Evidence filter check',
    organizer_tip: 'Graphic organizer tip',
    syllable_strategy: 'Syllable division strategy',
    affix_key: 'Affix quick key',
    punct_test: 'Punctuation & boundary test',
    connector_guide: 'Connector meaning map',
    revision_check: '3-point revision check',
    ear_test: 'Sentence ear test (read aloud)',
    blend_audio: 'Part-to-word audio blending',
    orf_readback: 'Oral reading self-recording',
    click_to_cite: 'Click-to-cite quotes',
    mentor_example: 'Mentor response comparisons',
    cognate_bridge: 'Cognate bridges',
    grammar_ref: 'Syntax quick-reference',
    clause_helper: 'Clause diagnostic helper',
    model_viewed: 'Pre-lesson worked models',
    tier_frames: 'Sentence frame scaffold',
    tier_starters: 'Sentence starter scaffold',
    tier_independent: 'Independent writing mode',
    hint: 'Guided hints',
  };

  function parseSecSupports(raw) {
    var out = Object.create(null);
    if (!raw) return out;
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      Object.keys(raw).forEach(function (k) {
        var key = String(k || '').trim().toLowerCase();
        var n = Number(raw[k]);
        if (key && !(key in {}) && isFinite(n) && n > 0) out[key] = Math.round(n);
      });
      return out;
    }
    String(raw).split(';').forEach(function (part) {
      var ix = part.indexOf(':');
      if (ix <= 0) return;
      var key = String(part.slice(0, ix) || '').trim().toLowerCase();
      var n = Number(part.slice(ix + 1));
      if (key && !(key in {}) && isFinite(n) && n > 0) out[key] = Math.round(n);
    });
    return out;
  }

  // The same item evidence drives the teacher report, My Progress and Guided
  // Reading. The track card is a fallback for old files without individual rows.
  function secondaryPlacement(sessions) {
    var keys = ['word_study', 'grammar', 'comprehension'];
    var strands = Object.create(null);
    var latest = null;
    var latestTime = -1;
    (Array.isArray(sessions) ? sessions : []).forEach(function (session) {
      if (!session || !Array.isArray(session.items)) return;
      var date = text(session.date || session.startedLocal || session.finishedLocal, 10);
      var time = Number(session.start) || Date.parse(session.startedLocal || date) || 0;
      var rows = Object.create(null);
      var card = Object.create(null);
      var seen = Object.create(null);
      session.items.forEach(function (it) {
        if (!it) return;
        var act = text(it.activity, 40).toLowerCase();
        if (act === 'hs_placement_summary') {
          var answers = Array.isArray(it.responses) ? it.responses : [];
          text(answers[answers.length - 1] || it.answer || it.word, 240).split(';').forEach(function (part) {
            var m = /^\s*(word_study|grammar|comprehension)\s*:\s*(bridge|builder|advanced)\s*:\s*(\d{1,3})\s*\/\s*(\d{1,3})\s*$/i.exec(part);
            if (!m || +m[4] < 1 || +m[3] > +m[4]) return;
            card[m[1].toLowerCase()] = { source: 'summary', track: m[2].toLowerCase(), correct: +m[3], total: +m[4],
              zone1Total: 0, zone3Total: 0, supported: null, firstTry: null };
          });
          return;
        }
        if (act !== 'hs_placement_item' || it.practice || it.scored === false ||
            it.done === false || it.attempted === false || typeof it.correct !== 'boolean') return;
        var id = text(it.itemId || it.id, 80).toLowerCase();
        var label = (id + ' ' + text(it.word, 80) + ' ' + text(it.strand, 40)).toLowerCase();
        var key = /(?:^|[-_ ])ws(?:[-_ ]|$)|word_study|morph/.test(label) ? 'word_study'
          : /(?:^|[-_ ])gr(?:[-_ ]|$)|gram/.test(label) ? 'grammar'
          : /(?:^|[-_ ])cp(?:[-_ ]|$)|comp(?:rehension)?(?:[-_ ]|$)/.test(label) ? 'comprehension' : '';
        if (!key || (id && seen[id])) return;
        if (id) seen[id] = true;
        var versioned = /^pl-(?:ws|gr|cp)-[1-8]-v2([ab])$/i.exec(id);
        var b = rows[key] || (rows[key] = { source: 'items', currentItems: 0, form: '', total: 0, correct: 0, firstTry: 0, supported: 0,
          zone1Total: 0, zone1Correct: 0, zone3Total: 0, zone3Correct: 0 });
        if (versioned) {
          if (!b.form) b.form = versioned[1].toUpperCase();
          if (b.form === versioned[1].toUpperCase()) b.currentItems++;
        }
        b.total++;
        if (it.correct) b.correct++;
        if (it.correct && it.firstTry) b.firstTry++;
        if (Object.keys(parseSecSupports(it.supports)).length || Number(it.helpLevel) > 0) b.supported++;
        var zone = /(?:^|[-_ ])z([123])(?:[-_ ]|$)/.exec(label);
        var z = zone ? +zone[1] : Number(it.zone) || (/bridge/.test(label) ? 1 : (/advanced/.test(label) ? 3 : 0));
        if (z === 1 || z === 3) {
          b['zone' + z + 'Total']++;
          if (it.correct) b['zone' + z + 'Correct']++;
        }
      });
      keys.forEach(function (key) {
        var b = rows[key] || card[key];
        if (!b || (strands[key] && strands[key].time > time)) return;
        b.strand = key;
        b.provisional = true;
        b.complete = b.source === 'items' && b.total === 8 && b.currentItems === 8;
        b.legacy = b.source !== 'items' || b.currentItems !== b.total;
        b.reason = b.legacy ? 'Earlier form or summary only' : !b.complete ? 'Incomplete strand' :
          b.supported ? 'Support recorded. Check a new example together' : 'Confirm on a new example';
        b.date = date;
        b.time = time;
        b.pct = Math.round(100 * b.correct / b.total);
        b.zone1Pct = b.zone1Total ? Math.round(100 * b.zone1Correct / b.zone1Total) : null;
        b.zone3Pct = b.zone3Total ? Math.round(100 * b.zone3Correct / b.zone3Total) : null;
        if (!b.track) {
          var low = b.zone1Pct === null ? b.pct : b.zone1Pct;
          var high = b.zone3Pct === null ? b.pct : b.zone3Pct;
          b.track = b.pct < 60 || low < 60 ? 'bridge' : (b.pct >= 80 && high >= 50 ? 'advanced' : 'builder');
        }
        strands[key] = b;
        if (time >= latestTime) { latest = session; latestTime = time; }
      });
    });
    if (!latest) return null;
    var ranks = Object.keys(strands).map(function (k) { return { bridge: 1, builder: 2, advanced: 3 }[strands[k].track]; });
    var avg = ranks.reduce(function (a, n) { return a + n; }, 0) / ranks.length;
    var word = strands.word_study;
    return {
      sessionId: text(latest.sessionId, 64), date: text(latest.date || latest.startedLocal || latest.finishedLocal, 10),
      title: text(latest.title, 80) || '3-Strand Reading Placement Check',
      provisional: true, needsTeacherCheck: true,
      complete: keys.every(function (k) { return strands[k] && strands[k].complete; }),
      legacy: keys.some(function (k) { return strands[k] && strands[k].legacy; }),
      overallTrack: Math.min.apply(null, ranks) === 1 && avg < 1.8 ? 'bridge' : (avg >= 2.5 ? 'advanced' : 'builder'),
      catNudge: !!(word && word.supported === 0 && word.zone1Total && word.zone1Pct < 60 &&
        keys.every(function (k) { return strands[k] && strands[k].complete && !strands[k].legacy; })),
      strands: strands,
    };
  }

  function secondaryLiteracyReport(sessions, learnerLabel) {
    var list = (Array.isArray(sessions) ? sessions : []).slice().sort(function (a, b) {
      var sa = (a && Number(a.start)) || 0;
      var sb = (b && Number(b.start)) || 0;
      if (sa !== sb) return sa - sb;
      var da = String((a && a.date) || '');
      var db = String((b && b.date) || '');
      if (da !== db) return da < db ? -1 : 1;
      var ia = String((a && a.sessionId) || '');
      var ib = String((b && b.sessionId) || '');
      return ia < ib ? -1 : (ia > ib ? 1 : 0);
    });
    var strandOrder = ['word_study_morphology', 'grammar_syntax', 'comprehension_strategy', 'maze_fluency'];
    var strandNames = {
      word_study_morphology: 'Word Study & Morphology',
      grammar_syntax: 'Grammar & Academic Syntax',
      comprehension_strategy: 'Guided Comprehension',
      maze_fluency: 'Maze Reading Fluency',
    };
    var buckets = {};
    strandOrder.forEach(function (k) {
      buckets[k] = {
        strand: k,
        label: strandNames[k],
        sessions: 0,
        items: 0,
        firstTryRight: 0,
        rightAny: 0,
        summaryTotal: 0,
        summaryRight: 0,
        scaffolds: 0,
        rescues: 0,
        missed: [],
        seenMissed: Object.create(null),
        sessionSeries: [],
      };
    });
    var supportTotals = Object.create(null);
    var writtenSamples = [];
    var dates = [];
    var placement = {
      hasData: false,
      wsTotal: 0, wsRight: 0, wsZ1Total: 0, wsZ1Right: 0,
      grTotal: 0, grRight: 0,
      cpTotal: 0, cpRight: 0,
      catNudge: false,
      tracks: null,
    };

    var NON_SCORED = { morph_model: 1, comp_model: 1, gram_model: 1, comp_reflect: 1, hs_placement_summary: 1 };

    list.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var sDate = String(s.date || '').slice(0, 10);
      var sMeasure = String(s.measure || '').toLowerCase();
      var sItems = Array.isArray(s.items) ? s.items : [];
      var touchedStrands = Object.create(null);
      var sessionStrandTotals = Object.create(null);
      var touchedAny = false;

      function classify(it) {
        var act = String((it && it.activity) || '').toLowerCase();
        if (/^morph_/.test(act)) return 'word_study_morphology';
        if (/^gram_/.test(act)) return 'grammar_syntax';
        if (act === 'comp_passage_item' || act === 'comp_evidence_click' || act === 'comp_organizer' || act === 'comp_reflect' || act === 'comp_model') return 'comprehension_strategy';
        if (act === 'maze_reading') return 'maze_fluency';
        if (act === 'hs_placement_item' || act === 'hs_placement_summary') return 'hs_reading_placement';
        if (sMeasure === 'morphology_items') return 'word_study_morphology';
        if (sMeasure === 'grammar_items') return 'grammar_syntax';
        if (sMeasure === 'comprehension_items') return 'comprehension_strategy';
        if (sMeasure === 'maze_correct_3m') return 'maze_fluency';
        if (sMeasure === 'hs_reading_placement') return 'hs_reading_placement';
        return '';
      }

      sItems.forEach(function (it) {
        var st = classify(it);
        if (!st) return;
        touchedAny = true;
        var act = String((it && it.activity) || '').toLowerCase();
        var sup = parseSecSupports(it && it.supports);
        Object.keys(sup).forEach(function (sk) {
          supportTotals[sk] = (supportTotals[sk] || 0) + sup[sk];
        });
        if (act === 'comp_reflect') {
          var rArr = Array.isArray(it && it.responses) ? it.responses : [];
          var ansText = String((rArr.length ? rArr[rArr.length - 1] : '') || (it && (it.answer || it.response)) || '');
          if (ansText.trim() && (rArr.length || !/^(recorded|traced|read)$/i.test(ansText.trim()))) {
            writtenSamples.push({
              date: sDate,
              title: String(s.title || 'Guided Comprehension').slice(0, 80),
              text: ansText.slice(0, 1400),
              summary: s.qrShort === 4 || (!!s.collectedQr && ansText.length === 260),
            });
          }
          touchedStrands.comprehension_strategy = true;
          return;
        }
        if (st === 'hs_reading_placement' || !buckets[st] || NON_SCORED[act] || !it ||
            it.practice || it.scored === false || it.done === false || it.attempted === false) return;
        touchedStrands[st] = true;

        var b = buckets[st];
        b.items++;
        var isRight = it && it.correct === true;
        var tries = Number(it.tries || it.attempts);
        var isFirst = isRight && (typeof it.firstTry === 'boolean' ? it.firstTry : tries === 1);
        if (isRight) b.rightAny++;
        if (isFirst) b.firstTryRight++;
        if (!sessionStrandTotals[st]) sessionStrandTotals[st] = { items: 0, right: 0 };
        sessionStrandTotals[st].items++;
        if (isFirst) sessionStrandTotals[st].right++;
        if (sup.lookback_used || sup.lookback || sup.rule_card_used || sup.rulecard || sup.hint) b.scaffolds++;
        if (sup.step_down_rescue) b.rescues++;
        if (!isFirst) {
          var lbl = String((it && (it.word || it.target)) || act).trim().slice(0, 48);
          if (lbl && lbl.indexOf('_') >= 0 && lbl.indexOf(' ') < 0) {
            lbl = lbl.replace(/^(?:comp|gram|morph)_/i, '').replace(/_/g, ' ');
          }
          var lk = lbl.toLowerCase();
          if (lbl && !b.seenMissed[lk] && b.missed.length < 12) {
            b.seenMissed[lk] = true;
            b.missed.push(lbl);
          }
        }
      });

      // Also support summary-only sessions (e.g. score-only CSVs with measure set)
      if (!sItems.length && (sMeasure === 'morphology_items' || sMeasure === 'grammar_items' || sMeasure === 'comprehension_items' || sMeasure === 'maze_correct_3m')) {
        var stOnly = sMeasure === 'morphology_items' ? 'word_study_morphology'
          : sMeasure === 'grammar_items' ? 'grammar_syntax'
            : sMeasure === 'comprehension_items' ? 'comprehension_strategy'
              : 'maze_fluency';
        var totalN = number(s.total);
        var rightN = number(s.correct);
        if (Number.isSafeInteger(totalN) && totalN > 0 && Number.isSafeInteger(rightN) && rightN >= 0 && rightN <= totalN && buckets[stOnly]) {
          touchedAny = true;
          touchedStrands[stOnly] = true;
          // Final totals say nothing about the number of tries. Keep them out
          // of the first-try denominator, trend series and teaching groups.
          buckets[stOnly].summaryTotal += totalN;
          buckets[stOnly].summaryRight += rightN;
        }
      }

      if (touchedAny) {
        if (sDate) dates.push(sDate);
        Object.keys(touchedStrands).forEach(function (st) {
          if (buckets[st]) {
            buckets[st].sessions++;
            var sst = sessionStrandTotals[st];
            if (sst && sst.items > 0) {
              buckets[st].sessionSeries.push({
                date: sDate || ('S' + (buckets[st].sessionSeries.length + 1)),
                items: sst.items,
                right: sst.right,
                pct: Math.round((sst.right / sst.items) * 100),
              });
            }
          }
        });
      }
    });

    var check = secondaryPlacement(list);
    if (check) {
      placement.hasData = true;
      placement.provisional = true;
      placement.complete = check.complete;
      placement.legacy = check.legacy;
      placement.strands = check.strands;
      // A historical score may describe what happened. It must never
      // create a group, a handoff, or a decoding alert on its own.
      placement.catNudge = !!(check.complete && !check.legacy && check.catNudge && !check.strands.word_study.supported);
      placement.tracks = {};
      [['word_study', 'wordStudy', 'ws'], ['grammar', 'grammar', 'gr'], ['comprehension', 'comprehension', 'cp']].forEach(function (spec) {
        var row = check.strands[spec[0]];
        placement.tracks[spec[1]] = !row ? 'not sampled' : !row.complete || row.supported ?
          'check a new example' : row.track;
        if (!row) return;
        placement[spec[2] + 'Total'] = row.total;
        placement[spec[2] + 'Right'] = row.correct;
        if (spec[0] === 'word_study') {
          placement.wsZ1Total = row.zone1Total;
          placement.wsZ1Right = row.zone1Correct || 0;
        }
      });
    }

    var strands = [];
    strandOrder.forEach(function (k) {
      var b = buckets[k];
      if (!b.sessions && !b.items) return;
      var pct = b.items ? Math.round((b.firstTryRight / b.items) * 100) : null;
      var band = pct === null ? 'unmeasured'
        : (pct >= 85 && b.rescues === 0 && b.scaffolds / b.items < 0.25 ? 'advance'
          : (pct < 65 || b.rescues >= 2 ? 'reteach' : 'parallel'));
      var nextStep = band === 'advance'
        ? 'Try an unfamiliar example, then check the same skill on another day before changing the level'
        : (band === 'reteach'
          ? 'Reteach core pattern live and assign parallel scaffolded practice'
          : 'Assign parallel practice at current zone before advancing');
      var summaryNote = b.summaryTotal ? 'Summary only · ' + b.summaryRight + ' of ' + b.summaryTotal + ' right. First tries unavailable.' : '';
      if (!b.items) nextStep = 'Collect an item-level sample before choosing the next practice level';
      if (summaryNote) nextStep = summaryNote + ' ' + nextStep;
      var ser = b.sessionSeries.slice(-10);
      var firstPct = ser.length >= 2 ? ser[0].pct : null;
      var latestPct = ser.length >= 2 ? ser[ser.length - 1].pct : null;
      var deltaPts = (firstPct !== null && latestPct !== null) ? (latestPct - firstPct) : null;
      var trendLabel = '';
      if (deltaPts !== null) {
        if (deltaPts > 0) trendLabel = '+' + deltaPts + ' pts (' + firstPct + '% \u2192 ' + latestPct + '%)';
        else if (deltaPts < 0) trendLabel = deltaPts + ' pts (' + firstPct + '% \u2192 ' + latestPct + '%)';
        else trendLabel = 'Steady (' + firstPct + '% \u2192 ' + latestPct + '%)';
      }
      strands.push({
        strand: b.strand,
        label: b.label,
        sessions: b.sessions,
        items: b.items,
        firstTryRight: b.firstTryRight,
        pctFirstTry: pct,
        summaryTotal: b.summaryTotal,
        summaryRight: b.summaryRight,
        summaryNote: summaryNote,
        scaffolds: b.scaffolds,
        rescues: b.rescues,
        band: band,
        recommendedZone: pct === null ? null : (band === 'reteach' ? 'bridge' : (band === 'advance' ? 'advanced' : 'builder')),
        nextStep: nextStep,
        missed: b.missed.slice(),
        sessionSeries: ser,
        firstPct: firstPct,
        latestPct: latestPct,
        deltaPts: deltaPts,
        trendLabel: trendLabel,
      });
    });

    var mergedSupports = Object.create(null);
    Object.keys(supportTotals).forEach(function (sk) {
      var nice = SEC_SUPPORT_LABELS[sk] || sk;
      mergedSupports[nice] = (mergedSupports[nice] || 0) + supportTotals[sk];
    });
    var supportEntries = Object.keys(mergedSupports).map(function (lbl) {
      return { label: lbl, count: mergedSupports[lbl] };
    }).sort(function (a, b) { return b.count - a.count; });

    var review = readingNotices(list.filter(function (s) { return s && s.readingReview; }));
    var hasData = strands.length > 0 || placement.hasData || writtenSamples.length > 0 || review.length > 0;
    dates.sort();
    var summaryLine = strands.map(function (st) {
      return st.label + ': ' + (st.pctFirstTry != null ? (st.pctFirstTry + '% first-try (' + st.firstTryRight + '/' + st.items + ')')
        : (st.summaryTotal ? st.summaryRight + '/' + st.summaryTotal + ' right (summary only)' : (st.sessions + ' session(s)')));
    }).join('; ');
    if (summaryLine) summaryLine += '.';

    return {
      hasData: hasData,
      learner: String(learnerLabel || '').trim(),
      dateStart: dates.length ? dates[0] : '',
      dateEnd: dates.length ? dates[dates.length - 1] : '',
      strands: strands,
      placement: placement,
      supports: supportEntries,
      writtenSamples: writtenSamples.slice(-4),
      readingNotes: review,
      summaryLine: summaryLine,
      disclaimer: 'Informal classroom practice data across loaded files; not a standardized test or published score comparison. Use alongside live reading and classwork.',
    };
  }

  function secondaryLiteracyNoteText(report, learnerLabel) {
    if (!report || !report.hasData) return '';
    var who = String(learnerLabel || report.learner || 'Student').trim();
    var span = report.dateStart
      ? (report.dateEnd && report.dateEnd !== report.dateStart ? (report.dateStart + ' to ' + report.dateEnd) : report.dateStart)
      : 'loaded sessions';
    var lines = ['Grades 6-12 Literacy Progress Summary — ' + who + ' (' + span + ')'];
    report.strands.forEach(function (st) {
      var acc = st.pctFirstTry != null ? (st.pctFirstTry + '% first-try accuracy (' + st.firstTryRight + '/' + st.items + ' items)') : (st.sessions + ' practice session(s)');
      var trend = st.trendLabel ? (' Growth trend across ' + st.sessionSeries.length + ' sessions: ' + st.trendLabel + '.') : '';
      var detail = '- ' + st.label + ': ' + acc + '.' + trend + ' Next step: ' + st.nextStep + '.';
      if (st.missed.length) detail += ' Focus items: ' + st.missed.slice(0, 6).join(', ') + '.';
      lines.push(detail);
    });
    (report.readingNotes || []).forEach(function (entry) {
      lines.push('- ' + (entry.id || 'Reading') + ' ' + (entry.version || '') + ' · ' + entry.note);
    });
    if (report.placement && report.placement.hasData && report.placement.tracks) {
      lines.push('- Provisional practice starts · confirm on new work with a teacher. Word Study (' + report.placement.tracks.wordStudy + '), Grammar (' + report.placement.tracks.grammar + '), Comprehension (' + report.placement.tracks.comprehension + ').');
      if (report.placement.catNudge) {
        lines.push('- Decoding note: Foundational Word Study items were below 60%; consider the 4-minute Word Reading Check (packets-cat.html).');
      }
    }
    if (report.supports && report.supports.length) {
      lines.push('- Supports & accommodations observed: ' + report.supports.slice(0, 8).map(function (s) { return s.label + ' (' + s.count + ')'; }).join(', ') + '.');
    }
    if (report.writtenSamples && report.writtenSamples.length) {
      var latest = report.writtenSamples[report.writtenSamples.length - 1];
      lines.push('- Latest Written Synthesis (CER) sample [' + latest.title + ']: "' + latest.text.slice(0, 220) + (latest.text.length > 220 ? '...' : '') + '"');
    }
    lines.push('Note: ' + report.disclaimer);
    return lines.join('\n');
  }

  function groupSecondaryLiteracyReport(learners) {
    var list = Array.isArray(learners) ? learners : [];
    var groups = {
      wsReteach: { key: 'ws_reteach', label: 'Word Study & Morphology — Reteach Group', students: [], focusMap: Object.create(null), actionLabel: 'Teach group Morphology live', baseHref: 'packets-morphology-teach.html' },
      grReteach: { key: 'gr_reteach', label: 'Grammar & Academic Syntax — Reteach Group', students: [], focusMap: Object.create(null), actionLabel: 'Teach group Sentences live', baseHref: 'packets-sentence-teach.html' },
      cpReteach: { key: 'cp_reteach', label: 'Guided Comprehension — Strategy Reteach Group', students: [], focusMap: Object.create(null), actionLabel: 'Build group Comprehension practice', baseHref: 'packets-comprehension.html#zone=hilo' },
      catCheck: { key: 'cat_nudge', label: 'Foundational Decoding Check Alert (Zone 1 < 60%)', students: [], focusMap: Object.create(null), actionLabel: 'Open 4-min Word Reading Check', baseHref: 'packets-cat.html' },
      advance: { key: 'advance', label: 'Check new work in all three strands', students: [], focusMap: Object.create(null), actionLabel: 'Plan a fresh reading sample', baseHref: 'packets-reading-plan.html' },
    };
    var studentRows = [];
    var sharedWsMissed = Object.create(null);
    var classSupports = Object.create(null);
    var improvingCount = 0;

    list.forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      var code = String(lrn.label || lrn.learner || 'Student').trim();
      var rep = secondaryLiteracyReport(lrn.sessions, code);
      if (!rep || !rep.hasData) return;
      var bySt = {};
      rep.strands.forEach(function (st) { bySt[st.strand] = st; });
      rep.supports.forEach(function (sp) { classSupports[sp.label] = (classSupports[sp.label] || 0) + sp.count; });

      var hasAnyReteach = false;
      var hasMeasured = rep.strands.some(function (st) { return st.pctFirstTry != null && st.strand !== 'maze_fluency'; });
      var allAdvance = ['word_study_morphology', 'grammar_syntax', 'comprehension_strategy'].every(function (key) {
        var st = bySt[key];
        return st && st.band === 'advance' && st.scaffolds === 0 && st.rescues === 0;
      });
      if (bySt.word_study_morphology) {
        var ws = bySt.word_study_morphology;
        ws.missed.forEach(function (w) { sharedWsMissed[w] = (sharedWsMissed[w] || 0) + 1; });
        if (ws.band === 'reteach') {
          hasAnyReteach = true;
          groups.wsReteach.students.push(code);
          ws.missed.forEach(function (w) { groups.wsReteach.focusMap[w] = (groups.wsReteach.focusMap[w] || 0) + 1; });
        }
      }
      if (bySt.grammar_syntax) {
        var gr = bySt.grammar_syntax;
        if (gr.band === 'reteach') {
          hasAnyReteach = true;
          groups.grReteach.students.push(code);
          gr.missed.forEach(function (w) { groups.grReteach.focusMap[w] = (groups.grReteach.focusMap[w] || 0) + 1; });
        }
      }
      if (bySt.comprehension_strategy) {
        var cp = bySt.comprehension_strategy;
        if (cp.band === 'reteach') {
          hasAnyReteach = true;
          groups.cpReteach.students.push(code);
          cp.missed.forEach(function (w) { groups.cpReteach.focusMap[w] = (groups.cpReteach.focusMap[w] || 0) + 1; });
        }
      }
      var checkWord = !!(rep.placement && rep.placement.catNudge);
      if (checkWord) {
        groups.catCheck.students.push(code);
        groups.catCheck.focusMap['Word Study Zone 1 < 60%'] = (groups.catCheck.focusMap['Word Study Zone 1 < 60%'] || 0) + 1;
      }
      if (!hasAnyReteach && !checkWord && allAdvance) {
        groups.advance.students.push(code);
      }

      var fmtSt = function (st) {
        if (!st) return '—';
        return st.pctFirstTry != null ? (st.pctFirstTry + '% (' + st.firstTryRight + '/' + st.items + ')')
          : (st.summaryTotal ? st.summaryRight + '/' + st.summaryTotal + ' (summary only)' : (st.sessions + ' sess'));
      };
      var topSupStr = rep.supports.slice(0, 3).map(function (s) { return s.label + ' (' + s.count + ')'; }).join(', ') || 'None logged';
      var nextMove = hasAnyReteach ? 'Small-group reteach' :
        checkWord ? 'Check decoding on new words' :
        allAdvance ? 'Check new work in all three strands' :
        hasMeasured ? 'Parallel practice' : 'Collect an item-level sample';
      var growthParts = [];
      var hasPosGrowth = false;
      [
        ['Word Study', bySt.word_study_morphology],
        ['Grammar', bySt.grammar_syntax],
        ['Comprehension', bySt.comprehension_strategy],
      ].forEach(function (pair) {
        var stObj = pair[1];
        if (stObj && stObj.deltaPts !== null) {
          if (stObj.deltaPts > 0) hasPosGrowth = true;
          var sign = stObj.deltaPts > 0 ? '+' : '';
          growthParts.push(pair[0] + ' ' + sign + stObj.deltaPts + ' pts');
        }
      });
      if (hasPosGrowth) improvingCount++;
      var growthTrend = growthParts.length ? growthParts.join(', ') : '\u2014';

      studentRows.push({
        learner: code,
        wordStudy: fmtSt(bySt.word_study_morphology),
        grammar: fmtSt(bySt.grammar_syntax),
        comprehension: fmtSt(bySt.comprehension_strategy),
        maze: fmtSt(bySt.maze_fluency),
        growthTrend: growthTrend,
        cerCount: rep.writtenSamples.length,
        topSupports: topSupStr,
        nextMove: nextMove,
      });
    });

    var topKeys = function (map, maxN) {
      return Object.keys(map).sort(function (a, b) { return map[b] - map[a] || a.localeCompare(b); }).slice(0, maxN || 8);
    };
    var sharedMissedWords = topKeys(sharedWsMissed, 12);
    var activeGroups = [groups.wsReteach, groups.grReteach, groups.cpReteach, groups.catCheck, groups.advance]
      .filter(function (g) { return g.students.length > 0; })
      .map(function (g) {
        var focusItems = topKeys(g.focusMap, 6);
        var href = g.baseHref;
        if (g.key === 'ws_reteach') {
          var wsParams = [];
          if (focusItems.length) wsParams.push('words=' + encodeURIComponent(focusItems.join(',')));
          if (g.students.length) wsParams.push('learners=' + encodeURIComponent(g.students.join(',')));
          if (wsParams.length) href = 'packets-morphology-teach.html#' + wsParams.join('&');
        } else if (g.key === 'gr_reteach') {
          var grParams = [];
          if (g.students.length) grParams.push('learners=' + encodeURIComponent(g.students.join(',')));
          if (focusItems.length) grParams.push('focus=' + encodeURIComponent(focusItems.join(',')));
          if (grParams.length) href = 'packets-sentence-teach.html#' + grParams.join('&');
        }
        return {
          key: g.key,
          label: g.label,
          studentCount: g.students.length,
          students: g.students.slice(),
          focusItems: focusItems,
          actionLabel: g.actionLabel,
          href: href,
        };
      });

    var topSupports = Object.keys(classSupports).map(function (lbl) {
      return { label: lbl, count: classSupports[lbl] };
    }).sort(function (a, b) { return b.count - a.count; });

    var summaryLine = studentRows.length
      ? (studentRows.length + ' student' + (studentRows.length === 1 ? '' : 's') + ' with Grades 6\u201312 literacy data; ' + activeGroups.length + ' flexible instructional group' + (activeGroups.length === 1 ? '' : 's') + ' identified' + (improvingCount ? ('; ' + improvingCount + ' showing multi-session growth.') : '.'))
      : '';

    return {
      hasData: studentRows.length > 0,
      studentCount: studentRows.length,
      improvingCount: improvingCount,
      groups: activeGroups,
      studentRows: studentRows,
      sharedMissedWords: sharedMissedWords,
      topSupports: topSupports.slice(0, 8),
      summaryLine: summaryLine,
      disclaimer: 'Flexible grouping suggestions from loaded offline files only; not a standardized test or formal placement. Confirm with teacher judgment.',
    };
  }

  function groupSecondaryLiteracyCsv(learners) {
    var rep = groupSecondaryLiteracyReport(learners);
    var header = ['Student Code', 'Word Study', 'Grammar', 'Comprehension', 'Maze Fluency', 'Growth Trend', 'CER Samples', 'Top Supports Observed', 'Suggested Next Move'];
    var lines = [header.map(csvCell).join(',')];
    rep.studentRows.forEach(function (r) {
      lines.push([r.learner, r.wordStudy, r.grammar, r.comprehension, r.maze, r.growthTrend || '\u2014', String(r.cerCount), r.topSupports, r.nextMove].map(csvCell).join(','));
    });
    return lines.join('\r\n') + '\r\n';
  }

  function secondaryLiteracyProfileHtml(report, learnerLabel, opts) {
    if (!report || !report.hasData) return '';
    var lang = String((opts && opts.lang) || 'en').toLowerCase();
    var BILINGUAL_PACKS = {
      es: {
        name: 'Espa\u00f1ol', tag: 'EN/ES', dir: 'ltr',
        h1: 'Perfil de Lectura', sub: 'Sesiones recientes', next: 'Pr\u00f3ximo paso', focus: 'Enfoque', noMiss: 'Sin errores repetidos',
        strands: { word_study_morphology: 'Estudio de Palabras y Morfolog\u00eda', grammar_syntax: 'Gram\u00e1tica y Sintaxis Acad\u00e9mica', comprehension_strategy: 'Comprensi\u00f3n Guiada', maze_fluency: 'Fluidez de Lectura Maze' },
        tipTitle: 'Sugerencia para la Familia',
        tipText: 'Sesiones breves y tranquilas de 10 a 15 minutos, 3 o 4 d\u00edas por semana, fortalecen la lectura. Elogie el esfuerzo e invite a su estudiante a explicar una nueva parte de palabra o la idea principal en el idioma del hogar (no hace falta leer en ingl\u00e9s para apoyar el pensamiento).',
        tracksH2: 'Rutas Iniciales Sugeridas', supH2: 'Apoyos de Estudio Observados', cerH2: 'Muestras de Escritura',
        foot: 'Espa\u00f1ol: Estos datos provienen solo de pr\u00e1ctica informal sin conexi\u00f3n; no son una prueba estandarizada ni una calificaci\u00f3n oficial.',
      },
      fr: {
        name: 'Fran\u00e7ais', tag: 'EN/FR', dir: 'ltr',
        h1: 'Profil de Lecture', sub: 'S\u00e9ances r\u00e9centes', next: '\u00c9tape suivante', focus: 'Priorit\u00e9', noMiss: 'Aucune erreur r\u00e9p\u00e9t\u00e9e',
        strands: { word_study_morphology: '\u00c9tude des Mots et Morphologie', grammar_syntax: 'Grammaire et Syntaxe Acad\u00e9mique', comprehension_strategy: 'Compr\u00e9hension Guid\u00e9e', maze_fluency: 'Fluidit\u00e9 de Lecture Maze' },
        tipTitle: 'Conseil pour la Famille',
        tipText: 'De courtes s\u00e9ances calmes de 10 \u00e0 15 minutes, 3 \u00e0 4 jours par semaine, renforcent la lecture. F\u00e9licitez les efforts et demandez \u00e0 votre enfant d\u2019expliquer une racine de mot ou l\u2019id\u00e9e principale dans votre langue maternelle.',
        tracksH2: 'Parcours Initiaux Sugg\u00e9r\u00e9s', supH2: 'Aides \u00e0 l\u2019\u00c9tude Observ\u00e9es', cerH2: 'Exemples d\u2019\u00c9criture',
        foot: 'Fran\u00e7ais : Ces donn\u00e9es proviennent uniquement d\u2019exercices informels hors ligne ; ce n\u2019est ni un examen officiel ni une note.',
      },
      zh: {
        name: '\u4e2d\u6587', tag: 'EN/ZH', dir: 'ltr',
        h1: '\u9605\u8bfb\u8fdb\u5ea6\u6982\u89c8', sub: '\u8fd1\u671f\u7ec3\u4e60', next: '\u4e0b\u4e00\u6b65', focus: '\u91cd\u70b9', noMiss: '\u6682\u65e0\u91cd\u590d\u9519\u9898',
        strands: { word_study_morphology: '\u8bcd\u6c47\u4e0e\u8bcd\u6839\u7ed3\u6784', grammar_syntax: '\u8bed\u6cd5\u4e0e\u5b66\u672f\u53e5\u5f0f', comprehension_strategy: '\u5f15\u5bfc\u5f0f\u9605\u8bfb\u7406\u89e3', maze_fluency: 'Maze \u9605\u8bfb\u6d41\u7545\u5ea6' },
        tipTitle: '\u5bb6\u5ead\u9605\u8bfb\u5efa\u8bae',
        tipText: '\u6bcf\u5468 3\u20134 \u5929\u3001\u6bcf\u6b21 10\u201315 \u5206\u949f\u7684\u5b89\u9759\u7ec3\u4e60\u53ef\u5e2e\u52a9\u517b\u6210\u826f\u597d\u9605\u8bfb\u4e60\u60ef\u3002\u8bf7\u80af\u5b9a\u5b69\u5b50\u7684\u52aa\u529b\uff0c\u5e76\u9080\u8bf7\u5b69\u5b50\u7528\u6bcd\u8bed\u8bb2\u4e00\u4e2a\u65b0\u5b66\u7684\u8bcd\u6839\u6216\u6587\u7ae0\u4e3b\u65e8\u3002',
        tracksH2: '\u5efa\u8bae\u8d77\u6b65\u8def\u7ebf', supH2: '\u4f7f\u7528\u7684\u5b66\u4e60\u652f\u6301\u5de5\u5177', cerH2: '\u5199\u4f5c\u7ec3\u4e60\u6837\u4f8b',
        foot: '\u4e2d\u6587\uff1a\u4ee5\u4e0a\u6570\u636e\u4ec5\u6765\u81ea\u79bb\u7ebf\u8bfe\u5802\u7ec3\u4e60\uff0c\u4e0d\u662f\u6807\u51c6\u5316\u8003\u8bd5\u6216\u6b63\u5f0f\u6210\u7ee9\u3002',
      },
      ar: {
        name: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', tag: 'EN/AR', dir: 'rtl',
        h1: '\u0645\u0644\u0641 \u062a\u0642\u062f\u0645 \u0627\u0644\u0642\u0631\u0627\u0621\u0629', sub: '\u0627\u0644\u062c\u0644\u0633\u0627\u062a \u0627\u0644\u0623\u062e\u064a\u0631\u0629', next: '\u0627\u0644\u062e\u0637\u0648\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629', focus: '\u0627\u0644\u062a\u0631\u0643\u064a\u0632', noMiss: '\u0644\u0627 \u062a\u0648\u062c\u062f \u0623\u062e\u0637\u0627\u0621 \u0645\u062a\u0643\u0631\u0631\u0629',
        strands: { word_study_morphology: '\u062f\u0631\u0627\u0633\u0629 \u0627\u0644\u0643\u0644\u0645\u0627\u062a \u0648\u0627\u0644\u0635\u0631\u0641', grammar_syntax: '\u0627\u0644\u0642\u0648\u0627\u0639\u062f \u0648\u062a\u0631\u0643\u064a\u0628 \u0627\u0644\u062c\u0645\u0644', comprehension_strategy: '\u0627\u0644\u0641\u0647\u0645 \u0627\u0644\u0642\u0631\u0627\u0626\u064a \u0627\u0644\u0645\u0648\u062c\u0647', maze_fluency: '\u0637\u0644\u0627\u0642\u0629 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 Maze' },
        tipTitle: '\u0646\u0635\u064a\u062d\u0629 \u0644\u0644\u0623\u0633\u0631\u0629',
        tipText: '\u062c\u0644\u0633\u0627\u062a \u0642\u0635\u064a\u0631\u0629 \u0648\u0647\u0627\u062f\u0626\u0629 \u0644\u0645\u062f\u0629 10 \u0625\u0644\u0649 15 \u062f\u0642\u064a\u0642\u0629\u060c 3 \u0625\u0644\u0649 4 \u0623\u064a\u0627\u0645 \u0623\u0633\u0628\u0648\u0639\u064a\u064b\u0627\u060c \u062a\u0628\u0646\u064a \u0639\u0627\u062f\u0627\u062a \u0642\u0631\u0627\u0621\u0629 \u0642\u0648\u064a\u0629. \u0634\u062c\u0639\u0648\u0627 \u0627\u0644\u062c\u0647\u062f \u0648\u0627\u0637\u0644\u0628\u0648\u0627 \u0645\u0646 \u0627\u0644\u0637\u0627\u0644\u0628 \u0634\u0631\u062d \u0641\u0643\u0631\u0629 \u0631\u0626\u064a\u0633\u064a\u0629 \u0628\u0644\u063a\u0629 \u0627\u0644\u0645\u0646\u0632\u0644.',
        tracksH2: '\u0627\u0644\u0645\u0633\u0627\u0631\u0627\u062a \u0627\u0644\u0623\u0648\u0644\u064a\u0629 \u0627\u0644\u0645\u0642\u062a\u0631\u062d\u0629', supH2: '\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u0629', cerH2: '\u0646\u0645\u0627\u0630\u062c \u0627\u0644\u0643\u062a\u0627\u0628\u0629',
        foot: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629: \u0647\u0630\u0647 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u0645\u0646 \u062a\u062f\u0631\u064a\u0628\u0627\u062a \u0635\u0641\u064a\u0629 \u063a\u064a\u0631 \u0631\u0633\u0645\u064a\u0629 \u0641\u0642\u0637 \u0648\u0644\u064a\u0633\u062a \u0627\u062e\u062a\u0628\u0627\u0631\u064b\u0627 \u0645\u0639\u064a\u0627\u0631\u064a\u064b\u0627 \u0623\u0648 \u062f\u0631\u062c\u0629 \u0631\u0633\u0645\u064a\u0629.',
      },
      vi: {
        name: 'Ti\u1ebfng Vi\u1ec7t', tag: 'EN/VI', dir: 'ltr',
        h1: 'H\u1ed3 S\u01a1 Ti\u1ebfn B\u1ed9 \u0110\u1ecdc', sub: 'C\u00e1c bu\u1ed5i g\u1ea7n \u0111\u00e2y', next: 'B\u01b0\u1edbc ti\u1ebfp theo', focus: 'Tr\u1ecdng t\u00e2m', noMiss: 'Kh\u00f4ng c\u00f3 l\u1ed7i l\u1eb7p l\u1ea1i',
        strands: { word_study_morphology: 'H\u1ecdc T\u1eeb & C\u1ea5u T\u1ea1o T\u1eeb', grammar_syntax: 'Ng\u1eef Ph\u00e1p & C\u00fa Ph\u00e1p H\u1ecdc Thu\u1eadt', comprehension_strategy: '\u0110\u1ecdc Hi\u1ec3u C\u00f3 H\u01b0\u1edbng D\u1eabn', maze_fluency: '\u0110\u1ed9 Tr\u00f4i Ch\u1ea3y \u0110\u1ecdc Maze' },
        tipTitle: 'G\u1ee3i \u00dd Cho Gia \u0110\u00ecnh',
        tipText: 'Luy\u1ec7n t\u1eadp nh\u1eb9 nh\u00e0ng 10\u201315 ph\u00fat, 3\u20134 ng\u00e0y m\u1ed7i tu\u1ea7n gi\u00fap x\u00e2y d\u1ef1ng th\u00f3i quen \u0111\u1ecdc v\u1eefng ch\u1eafc. H\u00e3y khen ng\u1ee3i s\u1ef1 c\u1ed1 g\u1eafng v\u00e0 h\u1ecfi con gi\u1ea3i th\u00edch \u00fd ch\u00ednh b\u1eb1ng ng\u00f4n ng\u1eef gia \u0111\u00ecnh.',
        tracksH2: 'L\u1ed9 Tr\u00ecnh G\u1ee3i \u00dd Ban \u0110\u1ea7u', supH2: 'C\u00f4ng C\u1ee5 H\u1ed7 Tr\u1ee3 \u0110\u00e3 D\u00f9ng', cerH2: 'M\u1eabu Vi\u1ebft T\u1ed5ng H\u1ee3p',
        foot: 'Ti\u1ebfng Vi\u1ec7t: D\u1eef li\u1ec7u n\u00e0y ch\u1ec9 t\u1eeb b\u00e0i luy\u1ec7n t\u1eadp ngo\u1ea1i tuy\u1ebfn tr\u00ean l\u1edbp, kh\u00f4ng ph\u1ea3i b\u00e0i thi chu\u1ea9n h\u00f3a hay \u0111i\u1ec3m s\u1ed1 ch\u00ednh th\u1ee9c.',
      },
      pt: {
        name: 'Portugu\u00eas', tag: 'EN/PT', dir: 'ltr',
        h1: 'Perfil de Leitura', sub: 'Sess\u00f5es recentes', next: 'Pr\u00f3ximo passo', focus: 'Foco', noMiss: 'Sem erros repetidos',
        strands: { word_study_morphology: 'Estudo de Palavras e Morfologia', grammar_syntax: 'Gram\u00e1tica e Sintaxe Acad\u00eamica', comprehension_strategy: 'Compreens\u00e3o Guiada', maze_fluency: 'Flu\u00eancia de Leitura Maze' },
        tipTitle: 'Dica para a Fam\u00edlia',
        tipText: 'Sess\u00f5es calmas de 10 a 15 minutos, 3 a 4 dias por semana, fortalecem a leitura. Elogie o esfor\u00e7o e convide seu estudante a explicar uma raiz de palavra ou a ideia principal no idioma de casa.',
        tracksH2: 'Trilhas Iniciais Sugeridas', supH2: 'Apoios de Estudo Observados', cerH2: 'Amostras de Escrita',
        foot: 'Portugu\u00eas: Estes dados v\u00eam apenas de pr\u00e1tica informal offline; n\u00e3o s\u00e3o um teste padronizado nem nota oficial.',
      },
      so: {
        name: 'Soomaali', tag: 'EN/SO', dir: 'ltr',
        h1: 'Warbixinta Akhriska', sub: 'Kulamadii u dambeeyay', next: 'Tallaabada xigta', focus: 'Diiradda', noMiss: 'Khaladaad soo noqnoqda ma jiraan',
        strands: { word_study_morphology: 'Barashada Erayada & Qaab-dhismeedka', grammar_syntax: 'Naxwaha & Dhismaha Jumladaha', comprehension_strategy: 'Fahamka Akhriska La Hago', maze_fluency: 'Fududeynta Akhriska Maze' },
        tipTitle: 'Talo Qoyska',
        tipText: 'Tababar deggan oo 10–15 daqiiqo ah, 3–4 maalmood toddobaadkii, ayaa dhisa caadooyin akhris oo xooggan. Ammaan dadaalka oo weydii ardayga inuu fikradda ugu weyn ku sharraxo luqadda guriga.',
        tracksH2: 'Waddooyinka Bilowga La Soo Jeediyay', supH2: 'Taageerooyinka Waxbarashada La Arkay', cerH2: 'Tusaalooyinka Qoraalka',
        foot: 'Soomaali: Xogtani waxay ka timid tababar fasal oo aan khadka ku jirin; ma aha imtixaan rasmi ah ama darajo.',
      },
      ht: {
        name: 'Kreyòl ayisyen', tag: 'EN/HT', dir: 'ltr',
        h1: 'Pwofil Lekti', sub: 'Sesyon resan yo', next: 'Pwochen etap', focus: 'Konsantrasyon', noMiss: 'Pa gen erè ki repete',
        strands: { word_study_morphology: 'Etid Mo ak Mòfoloji', grammar_syntax: 'Gramè ak Estrikti Fraz', comprehension_strategy: 'Konpreyansyon Gide', maze_fluency: 'Flidite Lekti Maze' },
        tipTitle: 'Konsèy pou Fanmi an',
        tipText: 'Ti sesyon kalm 10–15 minit, 3–4 jou pa semèn, bati bon abitid lekti. Felisite efò a epi envite elèv la eksplike yon pati mo oswa ide prensipal la nan lang lakay ou.',
        tracksH2: 'Chemen Kòmansman Sijere', supH2: 'Sipò Etid yo Obsève', cerH2: 'Egzanp Ekriti',
        foot: 'Kreyòl ayisyen: Done sa yo soti nan pratik enfòmèl òfline sèlman; se pa yon egzamen ofisyèl ni yon nòt.',
      },
      sw: {
        name: 'Kiswahili', tag: 'EN/SW', dir: 'ltr',
        h1: 'Wasifu wa Kusoma', sub: 'Vipindi vya hivi karibuni', next: 'Hatua inayofuata', focus: 'Lengo', noMiss: 'Hakuna makosa ya kujirudia',
        strands: { word_study_morphology: 'Utafiti wa Maneno na Mofolojia', grammar_syntax: 'Sarufi na Muundo wa Sentensi', comprehension_strategy: 'Ufahamu Unaoongozwa', maze_fluency: 'Ufasaha wa Kusoma Maze' },
        tipTitle: 'Ushauri kwa Familia',
        tipText: 'Vipindi vifupi na tulivu vya dakika 10–15, siku 3–4 kwa wiki, hujenga tabia bora za kusoma. Pongeza juhudi na muombe mwanafunzi aeleze wazo kuu kwa lugha ya nyumbani.',
        tracksH2: 'Njia za Kuanzia Zilizopendekezwa', supH2: 'Misaada ya Kujifunza Iliyoonekana', cerH2: 'Mifano ya Uandishi',
        foot: 'Kiswahili: Data hii inatoka kwenye mazoezi ya darasani nje ya mtandao pekee; si mtihani rasmi wala alama.',
      },
      fa: {
        name: 'دری / فارسی', tag: 'EN/FA', dir: 'rtl',
        h1: 'نمایه پیشرفت خواندن', sub: 'جلسات اخیر', next: 'گام بعدی', focus: 'تمرکز', noMiss: 'خطای تکراری ثبت نشده',
        strands: { word_study_morphology: 'واژه‌شناسی و ساختار کلمه', grammar_syntax: 'دستور زبان و ساختار جمله', comprehension_strategy: 'درک مطلب هدایت‌شده', maze_fluency: 'روان‌خوانی Maze' },
        tipTitle: 'پیشنهاد برای خانواده',
        tipText: 'جلسات کوتاه و آرام ۱۰ تا ۱۵ دقیقه‌ای، ۳ تا ۴ روز در هفته، عادت‌های خواندن را تقویت می‌کند. تلاش را تحسین کنید و از دانش‌آموز بخواهید ایده اصلی را به زبان خانه توضیح دهد.',
        tracksH2: 'مسیرهای آغازین پیشنهادی', supH2: 'ابزارهای کمکی مشاهده‌شده', cerH2: 'نمونه‌های نوشتار',
        foot: 'دری/فارسی: این داده‌ها فقط از تمرین غیررسمی آفلاین است و آزمون یا نمره رسمی نیست.',
      },
      ln: {
        name: 'Lingála', tag: 'EN/LN', dir: 'ltr',
        h1: 'Talo ya Botángi', sub: 'Misala ya mikolo oyo eleki', next: 'Litambe elandi', focus: 'Esika ya kotya likebi', noMiss: 'Mabunga ezongi te',
        strands: { word_study_morphology: 'Boyekoli ya Maloba', grammar_syntax: 'Gramɛrɛ mpe Bafraze', comprehension_strategy: 'Bososoli oyo Etambwisami', maze_fluency: 'Botángi ya Maze' },
        tipTitle: 'Toli mpo na Libota',
        tipText: 'Miniti 10–15 ya botángi na kimya, mikolo 3–4 na pɔsɔ, ekolisaka botángi. Kumisá milende mpe sɛngá mwana alimbola likanisi monene na monɔkɔ ya ndako.',
        tracksH2: 'Banzela ya Kobanda', supH2: 'Bisaleli ya Lisungi', cerH2: 'Bandakisa ya Bokomi',
        foot: 'Lingála: Makambo oyo euti kaka na komesana ya kelasi kozanga internet; ezali ekzamɛ to noti te.',
      },
      rw: {
        name: 'Ikinyarwanda', tag: 'EN/RW', dir: 'ltr',
        h1: 'Incamake y’Imisomere', sub: 'Imyitozo iheruka', next: 'Intambwe ikurikira', focus: 'Icyibandwaho', noMiss: 'Nta makosa yisubiramo',
        strands: { word_study_morphology: 'Inyigisho y’Amagambo n’Ibice byayo', grammar_syntax: 'Ikibonezamvugo n’Interuro', comprehension_strategy: 'Kumva Umwandiko Kuyobowe', maze_fluency: 'Umuvuduko wo Gusoma Maze' },
        tipTitle: 'Inama ku Muryango',
        tipText: 'Iminota 10–15 yo gusoma mu mutuzo, iminsi 3–4 mu cyumweru, yubaka ubushobozi bwo gusoma. Shimira umuhate kandi usabe umwana gusobanura igitekerezo nyamukuru mu rurimi rwo mu rugo.',
        tracksH2: 'Inzira z’Itangiriro Zisabwa', supH2: 'Ubufasha bwo Kwiga Bwagaragaye', cerH2: 'Ingero z’Imyandikire',
        foot: 'Ikinyarwanda: Aya makuru ava mu myitozo yo mu ishuri gusa; si ikizamini gisanzwe cyangwa amanota.',
      },
      rn: {
        name: 'Kirundi', tag: 'EN/RN', dir: 'ltr',
        h1: 'Incamake y’Ugusoma', sub: 'Imyimenyerezo iheruka', next: 'Intambwe ikurikira', focus: 'Ico kwitaho', noMiss: 'Nta makosa yisubiramwo',
        strands: { word_study_morphology: 'Inyigisho y’Amajambo', grammar_syntax: 'Indimburo n’Ivyungane', comprehension_strategy: 'Gutahura Umwandiko Kuyobowe', maze_fluency: 'Ubusobanuke bw’Ugusoma Maze' },
        tipTitle: 'Impanuro ku Muryango',
        tipText: 'Iminota 10–15 yo gusoma mu mutekano, imisi 3–4 mu ndwi, irakomeza ugusoma. Shimira umwete maze usabe umwana asigure iciyumviro nyamukuru mu rurimi rwo muhira.',
        tracksH2: 'Inzira z’Intango Zisabwa', supH2: 'Imfashanyo z’Ukwiga Zabonywe', cerH2: 'Uturorero tw’Ukwandika',
        foot: 'Kirundi: Aya makuru ava mu myimenyerezo yo mw’ishure gusa; si ikibazo c’ishure canke amanota.',
      },
      ps: {
        name: 'پښتو', tag: 'EN/PS', dir: 'rtl',
        h1: 'د لوستلو پرمختګ لنډیز', sub: 'وروستۍ ناستې', next: 'بل ګام', focus: 'پاملرنه', noMiss: 'تکراري تېروتنې نشته',
        strands: { word_study_morphology: 'د وییو جوړښت', grammar_syntax: 'ګرامر او د جملې جوړښت', comprehension_strategy: 'لارښود پوهېدنه', maze_fluency: 'Maze روان لوستل' },
        tipTitle: 'د کورنۍ لپاره لارښوونه',
        tipText: 'په اونۍ کې ۳–۴ ورځې د ۱۰–۱۵ دقیقو آرام لوستل قوي عادتونه جوړوي. هڅه وستایئ او له زده‌کوونکي وغواړئ اصلي مفهوم په کورنۍ ژبه بیان کړي.',
        tracksH2: 'وړاندیز شوې لومړنۍ لارې', supH2: 'کتل شوي د زده‌کړې مرستندویه وسایل', cerH2: 'د لیکنې بېلګې',
        foot: 'پښتو: دا معلومات یوازې د آفلاین ټولګي تمرین څخه دي، رسمي ازموینه یا نمره نه ده.',
      },
      uk: {
        name: 'Українська', tag: 'EN/UK', dir: 'ltr',
        h1: 'Профіль читання', sub: 'Нещодавні заняття', next: 'Наступний крок', focus: 'Фокус', noMiss: 'Повторних помилок немає',
        strands: { word_study_morphology: 'Будова слова та морфологія', grammar_syntax: 'Граматика та синтаксис', comprehension_strategy: 'Кероване розуміння тексту', maze_fluency: 'Плавність читання Maze' },
        tipTitle: 'Порада для родини',
        tipText: 'Короткі спокійні заняття по 10–15 хвилин 3–4 рази на тиждень формують міцні навички читання. Хваліть за старання та попросіть дитину пояснити головну думку рідною мовою.',
        tracksH2: 'Рекомендовані стартові напрямки', supH2: 'Використані навчальні опори', cerH2: 'Зразки письма',
        foot: 'Українська: Ці дані лише з неформальної офлайн-практики; це не стандартизований тест і не оцінка.',
      },
      ru: {
        name: 'Русский', tag: 'EN/RU', dir: 'ltr',
        h1: 'Профиль чтения', sub: 'Недавние занятия', next: 'Следующий шаг', focus: 'Фокус', noMiss: 'Повторных ошибок нет',
        strands: { word_study_morphology: 'Состав слова и морфология', grammar_syntax: 'Грамматика и синтаксис', comprehension_strategy: 'Направляемое понимание текста', maze_fluency: 'Беглость чтения Maze' },
        tipTitle: 'Совет для семьи',
        tipText: 'Короткие спокойные занятия по 10–15 минут 3–4 раза в неделю укрепляют навык чтения. Хвалите усилия и просите ребёнка объяснить главную мысль на родном языке.',
        tracksH2: 'Рекомендуемые стартовые треки', supH2: 'Использованные учебные опоры', cerH2: 'Образцы письма',
        foot: 'Русский: Эти данные получены только из неформальной офлайн-практики; это не экзамен и не оценка.',
      },
      hi: {
        name: 'हिन्दी', tag: 'EN/HI', dir: 'ltr',
        h1: 'पठन प्रोफाइल', sub: 'हालिया सत्र', next: 'अगला कदम', focus: 'ध्यान', noMiss: 'कोई दोहराई गई त्रुटि नहीं',
        strands: { word_study_morphology: 'शब्द अध्ययन और रूपविज्ञान', grammar_syntax: 'व्याकरण और वाक्य संरचना', comprehension_strategy: 'मार्गदर्शित समझ', maze_fluency: 'Maze पठन प्रवाह' },
        tipTitle: 'परिवार के लिए सुझाव',
        tipText: 'सप्ताह में 3–4 दिन, 10–15 मिनट का शांत अभ्यास मजबूत पठन आदतें बनाता है। प्रयास की सराहना करें और मुख्य विचार घर की भाषा में समझाने को कहें।',
        tracksH2: 'सुझाए गए प्रारंभिक मार्ग', supH2: 'देखे गए अध्ययन सहयोग', cerH2: 'लेखन नमूने',
        foot: 'हिन्दी: यह डेटा केवल ऑफलाइन अभ्यास से है; यह कोई मानकीकृत परीक्षा या आधिकारिक अंक नहीं है।',
      },
      bn: {
        name: 'বাংলা', tag: 'EN/BN', dir: 'ltr',
        h1: 'পঠন প্রোফাইল', sub: 'সাম্প্রতিক সেশন', next: 'পরবর্তী ধাপ', focus: 'মনোযোগ', noMiss: 'পুনরাবৃত্ত ভুল নেই',
        strands: { word_study_morphology: 'শব্দ গঠন ও রূপতত্ত্ব', grammar_syntax: 'ব্যাকরণ ও বাক্য গঠন', comprehension_strategy: 'নির্দেশিত বোধগম্যতা', maze_fluency: 'Maze পঠন সাবলীলতা' },
        tipTitle: 'পরিবারের জন্য পরামর্শ',
        tipText: 'সপ্তাহে ৩–৪ দিন ১০–১৫ মিনিটের শান্ত অনুশীলন ভালো পড়ার অভ্যাস গড়ে তোলে। চেষ্টার প্রশংসা করুন এবং মূল ভাব মাতৃভাষায় ব্যাখ্যা করতে বলুন।',
        tracksH2: 'প্রস্তাবিত শুরুর ধারা', supH2: 'পর্যবেক্ষিত শেখার সহায়তা', cerH2: 'লেখার নমুনা',
        foot: 'বাংলা: এই তথ্য শুধু অফলাইন শ্রেণিকক্ষ অনুশীলন থেকে নেওয়া; এটি আনুষ্ঠানিক পরীক্ষা বা নম্বর নয়।',
      },
      ur: {
        name: 'اردو', tag: 'EN/UR', dir: 'rtl',
        h1: 'مطالعہ کی پیش رفت', sub: 'حالیہ نشستیں', next: 'اگلا قدم', focus: 'توجہ', noMiss: 'کوئی دہرائی گئی غلطی نہیں',
        strands: { word_study_morphology: 'الفاظ اور صرفی ساخت', grammar_syntax: 'گرائمر اور جملوں کی بناوٹ', comprehension_strategy: 'رہنمائی شدہ فہم', maze_fluency: 'Maze روانی' },
        tipTitle: 'خاندان کے لیے مشورہ',
        tipText: 'ہفتے میں 3 سے 4 دن 10 سے 15 منٹ کی پرسکون مشق پڑھنے کی مضبوط عادت بناتی ہے۔ کوشش کی تعریف کریں اور طالب علم سے مرکزی خیال گھر کی زبان میں بتانے کو کہیں۔',
        tracksH2: 'تجویز کردہ ابتدائی راستے', supH2: 'استعمال شدہ تعلیمی معاونتیں', cerH2: 'تحریر کے نمونے',
        foot: 'اردو: یہ ڈیٹا صرف آف لائن کلاس کی مشق سے ہے، کوئی رسمی امتحان یا نمبر نہیں۔',
      },
      ne: {
        name: 'नेपाली', tag: 'EN/NE', dir: 'ltr',
        h1: 'पठन प्रोफाइल', sub: 'हालका सत्रहरू', next: 'अर्को चरण', focus: 'ध्यान', noMiss: 'दोहोरिएका गल्ती छैनन्',
        strands: { word_study_morphology: 'शब्द अध्ययन र रूपविज्ञान', grammar_syntax: 'व्याकरण र वाक्य संरचना', comprehension_strategy: 'मार्गदर्शित बुझाइ', maze_fluency: 'Maze पठन प्रवाह' },
        tipTitle: 'परिवारका लागि सुझाव',
        tipText: 'हप्तामा ३–४ दिन १०–१५ मिनेटको शान्त अभ्यासले बलियो पढ्ने बानी बनाउँछ। प्रयासको प्रशंसा गर्नुहोस् र मुख्य विचार घरको भाषामा बताउन लगाउनुहोस्।',
        tracksH2: 'सुझाइएका सुरुवाती मार्ग', supH2: 'देखिएका अध्ययन सहयोग', cerH2: 'लेखन नमुना',
        foot: 'नेपाली: यो तथ्याङ्क अफलाइन कक्षा अभ्यासबाट मात्र हो; आधिकारिक परीक्षा वा अङ्क होइन।',
      },
      ko: {
        name: '한국어', tag: 'EN/KO', dir: 'ltr',
        h1: '읽기 프로필', sub: '최근 활동', next: '다음 단계', focus: '집중 영역', noMiss: '반복 오답 없음',
        strands: { word_study_morphology: '단어 구조 및 형태소', grammar_syntax: '문법 및 학술 문장 구조', comprehension_strategy: '안내형 독해', maze_fluency: 'Maze 읽기 유창성' },
        tipTitle: '가정 읽기 도움말',
        tipText: '주 3~4회, 10~15분의 차분한 읽기 연습이 탄탄한 읽기 습관을 길러 줍니다. 노력을 칭찬하고 핵심 내용을 가정 언어로 설명해 보도록 격려해 주세요.',
        tracksH2: '권장 시작 트랙', supH2: '관찰된 학습 지원', cerH2: '글쓰기 샘플',
        foot: '한국어: 이 자료는 오프라인 수업 연습 기록일 뿐이며 표준화 시험이나 공식 성적이 아닙니다.',
      },
      tl: {
        name: 'Tagalog', tag: 'EN/TL', dir: 'ltr',
        h1: 'Profile sa Pagbasa', sub: 'Mga kamakailang sesyon', next: 'Susunod na hakbang', focus: 'Tuon', noMiss: 'Walang paulit-ulit na mali',
        strands: { word_study_morphology: 'Pag-aaral ng Salita at Morpolohiya', grammar_syntax: 'Gramatika at Estruktura ng Pangungusap', comprehension_strategy: 'Ginabayang Pag-unawa', maze_fluency: 'Kasanayan sa Pagbasa ng Maze' },
        tipTitle: 'Payo para sa Pamilya',
        tipText: 'Ang mahinahong 10–15 minutong pagbabasa, 3–4 araw bawat linggo, ay nagpapalakas ng gawi sa pagbasa. Purihin ang pagsisikap at hikayatin ang mag-aaral na ipaliwanag ang pangunahing ideya sa wika sa bahay.',
        tracksH2: 'Iminumungkahing Panimulang Landas', supH2: 'Mga Nakitang Suporta sa Pag-aaral', cerH2: 'Mga Halimbawa ng Pagsulat',
        foot: 'Tagalog: Ang datos na ito ay mula lamang sa impormal na offline na pagsasanay; hindi ito opisyal na pagsusulit o marka.',
      },
    };
    var bi = Object.prototype.hasOwnProperty.call(BILINGUAL_PACKS, lang) ? BILINGUAL_PACKS[lang] : null;
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var who = String(learnerLabel || report.learner || 'Student').trim();
    var span = report.dateStart
      ? (report.dateEnd && report.dateEnd !== report.dateStart ? (report.dateStart + ' to ' + report.dateEnd) : report.dateStart)
      : 'loaded sessions';
    var buildSparkSvg = function (series, label) {
      if (!Array.isArray(series) || series.length < 2) return '';
      var w = 180, h = 40, pad = 6;
      var step = (w - pad * 2) / Math.max(1, series.length - 1);
      var pts = series.map(function (pt, idx) {
        var x = Math.round((pad + idx * step) * 10) / 10;
        var y = Math.round((h - pad - (Math.max(0, Math.min(100, pt.pct)) / 100) * (h - pad * 2)) * 10) / 10;
        return { x: x, y: y, pct: pt.pct };
      });
      var poly = pts.map(function (p) { return p.x + ',' + p.y; }).join(' ');
      var dots = pts.map(function (p) { return '<circle cx="' + p.x + '" cy="' + p.y + '" r="3" fill="#1d4ed8"/>'; }).join('');
      var aria = label + ' multi-session accuracy trend: ' + series.map(function (p) { return p.pct + '%'; }).join(' to ');
      return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" width="180" height="40" role="img" focusable="false" aria-label="' + esc(aria) + '">'
        + '<line x1="' + pad + '" y1="' + (h - pad) + '" x2="' + (w - pad) + '" y2="' + (h - pad) + '" stroke="#cbd5e1" stroke-width="1"/>'
        + '<polyline fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + poly + '"/>'
        + dots + '</svg>';
    };
    var strandRowsHtml = report.strands.map(function (st) {
      var pct = st.pctFirstTry != null ? Math.max(0, Math.min(100, st.pctFirstTry)) : 0;
      var accTxt = st.pctFirstTry != null ? (st.pctFirstTry + '% (' + st.firstTryRight + '/' + st.items + ')') : (st.sessions + ' session(s)');
      var focusTxt = st.missed.length ? ((bi ? ('Focus / ' + bi.focus + ': ') : 'Focus: ') + st.missed.slice(0, 6).join(', ')) : (bi ? ('No repeated misses logged / ' + bi.noMiss) : 'No repeated misses logged');
      var stTitle = bi && bi.strands[st.strand] ? (st.label + ' \u00b7 ' + bi.strands[st.strand]) : st.label;
      var trendHtml = st.trendLabel
        ? ('<div class="trend-row"><span class="trend-pill' + (st.deltaPts > 0 ? ' is-up' : (st.deltaPts < 0 ? ' is-down' : '')) + '">Trend: ' + esc(st.trendLabel) + '</span>' + buildSparkSvg(st.sessionSeries, st.label) + '</div>')
        : '';
      return '<div class="card">'
        + '<div class="row"><strong>' + esc(stTitle) + '</strong><span>' + esc(accTxt) + '</span></div>'
        + (st.pctFirstTry == null ? '' : '<div class="bar"><div class="fill" style="width:' + pct + '%"></div></div>')
        + trendHtml
        + '<p class="meta"><strong>' + (bi ? ('Next step / ' + esc(bi.next) + ':') : 'Next step:') + '</strong> ' + esc(st.nextStep) + '</p>'
        + '<p class="meta">' + esc(focusTxt) + '</p>'
        + '</div>';
    }).join('');
    var familyBoxHtml = bi
      ? ('<section class="sec family-box"><h2>Family Reading Partner Tip / ' + esc(bi.tipTitle) + '</h2>'
        + '<p><strong>English:</strong> Short, calm 10&ndash;15 minute reading sessions 3&ndash;4 days a week build strong habits. Praise effort and invite your student to explain one new word part or main idea in your home language.</p>'
        + '<p dir="' + bi.dir + '"><strong>' + esc(bi.name) + ':</strong> ' + esc(bi.tipText) + '</p>'
        + '</section>')
      : '';
    var placeHtml = (report.placement && report.placement.hasData && report.placement.tracks)
      ? ('<section class="sec"><h2>' + (bi ? ('3-Strand Informal Placement Tracks / ' + esc(bi.tracksH2)) : '3-Strand Informal Placement Tracks') + '</h2><p>Provisional. Confirm each starting point on new work with a teacher.</p><p>Word Study: <strong>' + esc(report.placement.tracks.wordStudy)
        + '</strong> &middot; Grammar: <strong>' + esc(report.placement.tracks.grammar)
        + '</strong> &middot; Comprehension: <strong>' + esc(report.placement.tracks.comprehension) + '</strong>'
        + (report.placement.catNudge ? ' &middot; Decoding note: Foundational Word Study &lt; 60% (consider 4-min Word Reading Check).' : '')
        + '</p></section>')
      : '';
    var supHtml = report.supports.length
      ? ('<section class="sec"><h2>' + (bi ? ('Supports &amp; Accommodations Observed (Never Penalized) / ' + esc(bi.supH2)) : 'Supports &amp; Accommodations Observed (Never Penalized)') + '</h2><p>'
        + report.supports.slice(0, 10).map(function (s) { return '<span class="pill">' + esc(s.label + ' (' + s.count + ')') + '</span>'; }).join(' ')
        + '</p></section>')
      : '';
    var cerHtml = report.writtenSamples.length
      ? ('<section class="sec"><h2>' + (bi ? ('Written Synthesis (CER) Samples / ' + esc(bi.cerH2)) : 'Written Synthesis (CER) Samples') + '</h2>'
        + report.writtenSamples.slice(-2).map(function (ws) {
          return '<blockquote><strong>' + esc((ws.date ? (ws.date + ' \u00b7 ') : '') + ws.title) + ':</strong> &ldquo;' + esc(ws.text) + '&rdquo;</blockquote>';
        }).join('')
        + '</section>')
      : '';
    var footHtml = '<p class="foot">' + esc(report.disclaimer)
      + (bi ? ('<br><span dir="' + bi.dir + '">' + esc(bi.foot) + '</span>') : '')
      + '</p>';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">'
      + '<meta name="referrer" content="no-referrer">'
      + '<title>' + (bi ? ('Grades 6-12 Bilingual Literacy Profile (' + esc(bi.tag) + ') — ') : 'Grades 6-12 Literacy Profile — ') + esc(who) + '</title>'
      + '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:24px;line-height:1.45}'
      + '.wrap{max-width:780px;margin:0 auto}h1{margin:0 0 4px;font-size:21px}.sub{margin:0 0 16px;color:#4b5563;font-size:14px}'
      + '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.card{border:1.5px solid #cbd5e1;border-radius:10px;padding:12px}'
      + '.row{display:flex;justify-content:space-between;gap:8px;font-size:14px}.bar{height:10px;background:#e5e7eb;border-radius:999px;margin:8px 0;overflow:hidden}'
      + '.fill{height:100%;background:#1d4ed8}.trend-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin:6px 0 2px}.trend-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#f1f5f9;color:#1e293b;border:1px solid #cbd5e1}.trend-pill.is-up{background:#ecfdf5;color:#065f46;border-color:#6ee7b7}.trend-pill.is-down{background:#fffbeb;color:#92400e;border-color:#fcd34d}.spark{display:block;flex:0 0 auto}.meta{margin:4px 0 0;font-size:13px;color:#374151}.sec{margin-top:16px;padding-top:12px;border-top:1px solid #e5e7eb}'
      + '.family-box{background:#eff6ff;border:1.5px solid #93c5fd;border-radius:10px;padding:12px 14px;border-top:1.5px solid #93c5fd}'
      + '.family-box p{margin:6px 0 0;font-size:13px}h2{margin:0 0 6px;font-size:15px}.pill{display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border:1px solid #94a3b8;border-radius:999px;font-size:12px;font-weight:600}'
      + 'blockquote{margin:6px 0;padding:8px 12px;border-inline-start:4px solid #1d4ed8;background:#f8fafc;font-size:13px}'
      + '.foot{margin-top:18px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:12px;color:#4b5563}'
      + '@media (forced-colors:active){body,.card,.family-box,.pill,.trend-pill,blockquote{background:Canvas;color:CanvasText;border-color:CanvasText}.sub,.meta,.foot{color:CanvasText}}'
      + '@media print{body{padding:0;color:#000;background:#fff}.sub,.meta,.foot{color:#000}.card,.family-box,.pill,.trend-pill,blockquote{background:#fff;border-color:#000}.card,.sec,blockquote{break-inside:avoid}}</style></head><body><div class="wrap">'
      + '<h1>' + (bi ? ('Grades 6&ndash;12 Literacy Profile / ' + esc(bi.h1) + ' &mdash; ') : 'Grades 6&ndash;12 Literacy Progress Profile &mdash; ') + esc(who) + '</h1>'
      + '<p class="sub">' + (bi ? ('Loaded offline sessions / ' + esc(bi.sub) + ': ') : 'Loaded offline sessions: ') + esc(span) + '</p>'
      + '<div class="grid">' + strandRowsHtml + '</div>'
      + (report.readingNotes || []).map(function (entry) {
        return '<p class="meta">' + esc((entry.id || 'Reading') + ' ' + (entry.version || '') + ' · ' + entry.note) + '</p>';
      }).join('')
      + familyBoxHtml + placeHtml + supHtml + cerHtml + footHtml
      + '</div></body></html>';
  }

  function groupSecondaryLiteracyPrintHtml(reportOrLearners) {
    var rep = (reportOrLearners && !Array.isArray(reportOrLearners) && reportOrLearners.hasData)
      ? reportOrLearners
      : groupSecondaryLiteracyReport(reportOrLearners);
    if (!rep || !rep.hasData) return '';
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var routineByKey = {
      ws_reteach: '10-Min Routine: 3 min peel 2 target words live (prefix + root + syllable types) -> 4 min guided pair split -> 3 min solo context check.',
      gr_reteach: '10-Min Routine: 3 min model Before -> After clause boundary -> 4 min oral sentence combining -> 3 min solo paragraph fix.',
      cp_reteach: '10-Min Routine: 3 min model Signal Words + Paragraph Look-Back -> 4 min partner evidence highlight -> 3 min written claim + quote.',
      cat_nudge: 'Listen to unfamiliar real and invented words. Check spelling separately before choosing word work.',
      advance: 'Ask for a new word, a sentence and an inference with evidence. Check each again on another day.',
    };
    var groupCardsHtml = rep.groups.map(function (g) {
      var routine = routineByKey[g.key] || '10-Min Routine: Model one parallel example, guide one turn together, and verify independence.';
      return '<article class="gcard">'
        + '<div class="grow"><strong>' + esc(g.label) + '</strong><span class="pill">' + esc(g.studentCount + ' student' + (g.studentCount === 1 ? '' : 's')) + '</span></div>'
        + '<p class="meta"><strong>Students:</strong> ' + esc(g.students.join(', ')) + '</p>'
        + '<p class="meta"><strong>Shared focus:</strong> ' + esc(g.focusItems.join(', ') || 'General track pacing') + '</p>'
        + '<p class="meta"><strong>Next tool:</strong> ' + esc(g.actionLabel) + '</p>'
        + '<p class="routine">' + esc(routine) + '</p>'
        + '</article>';
    }).join('');
    var tableRowsHtml = rep.studentRows.map(function (r) {
      return '<tr><td><strong>' + esc(r.learner) + '</strong></td><td>' + esc(r.wordStudy) + '</td><td>' + esc(r.grammar)
        + '</td><td>' + esc(r.comprehension) + '</td><td>' + esc(r.growthTrend || '\u2014') + '</td><td>' + esc(String(r.cerCount)) + '</td><td>' + esc(r.topSupports) + '</td><td>' + esc(r.nextMove) + '</td></tr>';
    }).join('');
    var supHtml = rep.topSupports.length
      ? ('<section class="sec"><h2>Class Accommodations &amp; Reading Tools Observed</h2><p>'
        + rep.topSupports.map(function (s) { return '<span class="pill">' + esc(s.label + ' (' + s.count + ')') + '</span>'; }).join(' ')
        + '</p></section>')
      : '';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">'
      + '<meta name="referrer" content="no-referrer">'
      + '<title>Grades 6-12 Class Intervention &amp; Rotation Plan</title>'
      + '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:20px;line-height:1.42}'
      + '.wrap{max-width:960px;margin:0 auto}h1{margin:0 0 4px;font-size:21px}.sub{margin:0 0 14px;color:#4b5563;font-size:13.5px}'
      + '.ggrid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}'
      + '.gcard{border:1.5px solid #cbd5e1;border-radius:10px;padding:11px 12px;break-inside:avoid}'
      + '.grow{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px}'
      + '.meta{margin:4px 0 0;font-size:12.5px;color:#374151}.routine{margin:6px 0 0;padding:6px 8px;border-inline-start:3px solid #1d4ed8;background:#f8fafc;font-size:12px;color:#1f2937}'
      + '.sec{margin-top:16px;padding-top:12px;border-top:1px solid #e5e7eb}h2{margin:0 0 8px;font-size:15px}'
      + 'table{width:100%;border-collapse:collapse;font-size:12.5px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;vertical-align:top}'
      + 'th{background:#f1f5f9;font-weight:700}.pill{display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border:1px solid #94a3b8;border-radius:999px;font-size:11.5px;font-weight:600}'
      + '.foot{margin-top:16px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:11.5px;color:#4b5563}'
      + '@media (forced-colors:active){body,.gcard,.routine,.pill,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.sub,.meta,.foot{color:CanvasText}}'
      + '@media print{body{padding:0;color:#000;background:#fff}.sub,.meta,.foot{color:#000}.gcard,.routine,.pill,th,td{background:#fff;border-color:#000}.gcard,.sec,tr{break-inside:avoid}}</style></head><body><div class="wrap">'
      + '<h1>Grades 6&ndash;12 Flexible Intervention &amp; Small-Group Rotation Plan</h1>'
      + '<p class="sub">' + esc(rep.summaryLine) + '</p>'
      + '<div class="ggrid">' + groupCardsHtml + '</div>'
      + '<section class="sec"><h2>Class 3-Strand Snapshot</h2><table><thead><tr><th scope="col">Student</th><th scope="col">Word Study</th><th scope="col">Grammar</th><th scope="col">Comprehension</th><th scope="col">Growth Trend</th><th scope="col">CER</th><th scope="col">Supports</th><th scope="col">Next Move</th></tr></thead><tbody>'
      + tableRowsHtml + '</tbody></table></section>'
      + supHtml
      + '<p class="foot">' + esc(rep.disclaimer) + '</p>'
      + '</div></body></html>';
  }

  function groupSecondaryLiteracyBriefText(report) {
    if (!report || !report.hasData) return '';
    var lines = ['Grades 6-12 Flexible Intervention Huddle Brief (' + report.studentCount + ' students)'];
    report.groups.forEach(function (g) {
      lines.push('- ' + g.label + ' (' + g.studentCount + '): ' + g.students.join(', ') + (g.focusItems.length ? (' | Shared focus: ' + g.focusItems.join(', ')) : ''));
    });
    if (report.improvingCount > 0) {
      lines.push('- Growth momentum: ' + report.improvingCount + ' student' + (report.improvingCount === 1 ? '' : 's') + ' showing positive multi-session gains.');
    }
    if (report.topSupports.length) {
      lines.push('Class accommodations & tools used: ' + report.topSupports.slice(0, 6).map(function (s) { return s.label + ' (' + s.count + ')'; }).join(', ') + '.');
    }
    lines.push('Note: ' + report.disclaimer);
    return lines.join('\n');
  }

  // ---------------------------------------------------------------------------
  // Longitudinal Multi-Session Math Growth & Misconception Resolution
  // ---------------------------------------------------------------------------
  function isMathLongitudinalActivity(act) {
    var a = String(act || '').trim().toLowerCase();
    if (!a) return false;
    if (own(MATH_ACTIVITIES, a)) return true;
    return /^(?:math_|manip_|place_value|area_model|fraction|balance|number_line|word_problem|clock|time_teach|coord_teach|ratio_teach|geom_teach|data_teach|quantity_discrimination|missing_number|hs_math_placement|guided_math_pathway)/.test(a);
  }

  function isMathLongitudinalSession(sess) {
    if (!sess || typeof sess !== 'object') return false;
    if (isMathLongitudinalActivity(sess.activity)) return true;
    var pid = String(sess.packetId || sess.title || sess.form || '').toLowerCase();
    if (/(?:^|[^a-z])(ms_(?:rat|alg|geo)_u(?:11|10|[1-9])|math|rti1-math|rti1-arithmetic|rti1-missing|rti1-quantity|coord-teach|ratio-teach|geom-teach|data-teach|balance-teach|fraction-teach|number-line-teach|place-value-teach|area-model-teach|time-teach|word-problem-teach)/.test(pid)) {
      return true;
    }
    if (sess.stated && isMathLongitudinalActivity(sess.stated.measure)) return true;
    if (sess.diags || sess.diag) return true;
    var items = Array.isArray(sess.items) ? sess.items : [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it || typeof it !== 'object') continue;
      if (isMathLongitudinalActivity(it.activity)) return true;
      if (it.diag || it.diagCode || it.errorCode || it.misconception) return true;
      var bag = parseSupportsBag(it.supports);
      var keys = Object.keys(bag);
      for (var j = 0; j < keys.length; j++) {
        if (keys[j].indexOf('diag_') === 0) return true;
      }
    }
    return false;
  }

  function collectSessionMathDiags(sess) {
    var counts = Object.create(null);
    var bump = function (rawCode, n) {
      var canon = resolveMathDiagCode(rawCode);
      if (!canon || canon.indexOf('diag_') !== 0) return;
      var inc = Number(n);
      counts[canon] = (counts[canon] || 0) + (isFinite(inc) && inc > 0 ? inc : 1);
    };
    var ingestBag = function (raw) {
      if (!raw) return;
      if (typeof raw === 'string') {
        var b = parseSupportsBag(raw);
        Object.keys(b).forEach(function (k) { if (k.indexOf('diag_') === 0) bump(k, b[k]); });
      } else if (Array.isArray(raw)) {
        raw.forEach(function (v) {
          if (typeof v === 'string') bump(v, 1);
          else if (v && v.code) bump(v.code, v.count || 1);
        });
      } else if (typeof raw === 'object') {
        Object.keys(raw).forEach(function (k) {
          if (k.indexOf('diag_') === 0) bump(k, raw[k]);
        });
      }
    };
    ingestBag(sess && sess.diags);
    ingestBag(sess && sess.diag);
    var items = Array.isArray(sess && sess.items) ? sess.items : [];
    items.forEach(function (it) {
      if (!it || typeof it !== 'object' || it.practice) return;
      ingestBag(it.supports);
      if (it.diag) ingestBag(it.diag);
      if (it.diagCode) bump(it.diagCode, 1);
      if (it.errorCode) bump(it.errorCode, 1);
      if (it.misconception) bump(it.misconception, 1);
    });
    return counts;
  }

  function studioLabelForHref(href, fallback) {
    var h = String(href || '').toLowerCase();
    if (h.indexOf('packets-coord-teach.html') === 0) return 'Coordinate Plane & Linear Studio';
    if (h.indexOf('packets-ratio-teach.html') === 0) return 'Ratios & Double Number Line Studio';
    if (h.indexOf('packets-geom-teach.html') === 0) return 'Geometry, Angles & Volume Studio';
    if (h.indexOf('packets-data-teach.html') === 0) return 'Data, Statistics & Probability Studio';
    if (h.indexOf('packets-balance-teach.html') === 0) return 'Teach Balance-Scale Equations';
    if (h.indexOf('packets-number-line-teach.html') === 0) return 'Teach Open Number Lines & Integers';
    if (h.indexOf('packets-fraction-teach.html') === 0) return 'Teach Fraction Comparison';
    if (h.indexOf('packets-place-value-teach.html') === 0) return 'Teach Place Value & Regrouping';
    if (h.indexOf('packets-area-model-teach.html') === 0) return 'Teach Multiplication Area Models';
    if (h.indexOf('packets-time-teach.html') === 0) return 'Teach Clocks & Elapsed Time';
    if (h.indexOf('packets-word-problem-teach.html') === 0) return 'Teach Word-Problem Schemas';
    if (h.indexOf('packets-math-teach.html') === 0) return 'Teach Math Facts (On Screen)';
    if (h.indexOf('packets-math-secondary.html') === 0) return 'Grades 6\u201312 Secondary Math Studio';
    return fallback || 'Math Intervention Studio';
  }

  function defaultUnitForDiagCode(code) {
    var c = resolveMathDiagCode(code);
    if (c === 'diag_ratio_scale' || c === 'diag_pct_base' || c === 'diag_ratio_live_reteach') return 'ms_alg_u1';
    if (c === 'diag_slope_inverted_run_rise' || c === 'diag_coord_live_reteach') return 'ms_geo_u1';
    if (c === 'diag_area_perimeter_swap' || c === 'diag_geom_live_reteach') return 'ms_geo_u4';
    if (c === 'diag_one_side_only' || c === 'diag_wrong_inverse' || c === 'diag_eq_inverse' || c === 'diag_distribute_second_term' || c === 'diag_inequality_flip_sign') return 'ms_alg_u5';
    if (c === 'diag_sign_error' || c === 'diag_order_ops_ltr' || c === 'diag_frac_add_den' || c === 'diag_decimal_place') return 'ms_rat_u1';
    if (c === 'diag_median_unsorted' || c === 'diag_data_measure' || c === 'diag_data_live_reteach') return 'ms_geo_u8';
    return '';
  }

  function buildSingleLearnerMathGrowth(rawSessions, learnerName) {
    var list = Array.isArray(rawSessions) ? rawSessions : [];
    var indexed = [];
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!isMathLongitudinalSession(s)) continue;
      var dateStr = (s && typeof s.date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s.date.trim()))
        ? s.date.trim().slice(0, 10)
        : (s && s.start ? dayText(s.start) : '');
      var startMs = Number(s && s.start) || (dateStr ? Date.parse(dateStr + 'T00:00:00Z') : 0) || 0;
      indexed.push({ s: s, date: dateStr, start: startMs, idx: i });
    }
    indexed.sort(function (a, b) {
      if (a.date && b.date && a.date !== b.date) return a.date.localeCompare(b.date);
      if (a.start !== b.start) return a.start - b.start;
      return a.idx - b.idx;
    });

    var cleanLearner = String(learnerName || (indexed[0] && indexed[0].s && indexed[0].s.learner) || NO_NAME).trim() || NO_NAME;
    if (!indexed.length) {
      return {
        hasData: false,
        learner: cleanLearner,
        sessionCount: 0,
        dateStart: '',
        dateEnd: '',
        firstPct: null,
        latestPct: null,
        deltaPct: 0,
        firstRate: null,
        latestRate: null,
        deltaRate: null,
        rateUnit: '',
        sessions: [],
        resolved: [],
        improving: [],
        persistent: [],
        misconceptions: [],
        unitsSeen: [],
        recommendedNext: null,
        summaryLine: '',
      };
    }

    var mi = typeof root !== 'undefined' && root && root.AlloPacketMathInstruction;
    var unitsSeenMap = Object.create(null);
    var snapshots = indexed.map(function (entry) {
      var s = entry.s;
      var items = Array.isArray(s.items) ? s.items : [];
      var scoredItems = items.filter(function (it) { return it && !it.practice && (it.attempted !== false); });
      var primaryAct = String(s.activity || (scoredItems[0] && scoredItems[0].activity) || (items[0] && items[0].activity) || 'math_practice');
      var correct = 0;
      var total = 0;
      if (scoredItems.length) {
        total = scoredItems.length;
        scoredItems.forEach(function (it) {
          if (it.correct === true) correct += 1;
        });
      } else if (s.stated && isFinite(Number(s.stated.itemsAttempted)) && Number(s.stated.itemsAttempted) > 0) {
        total = Number(s.stated.itemsAttempted);
        correct = Math.max(0, Number(s.stated.itemsCorrect) || 0);
      } else if (isFinite(Number(s.total)) && Number(s.total) > 0) {
        total = Number(s.total);
        correct = Math.max(0, Number(s.correct) || 0);
      }
      var pct = total > 0
        ? Math.round((correct * 100) / total)
        : (isFinite(Number(s.pct)) ? Math.round(Number(s.pct)) : null);
      var rate = (s.stated && s.stated.score != null && isFinite(Number(s.stated.score)))
        ? Number(s.stated.score)
        : (s.rate != null && isFinite(Number(s.rate)) ? Number(s.rate) : null);
      var rateUnit = String((s.stated && s.stated.unit) || s.rateUnit || '');
      var diags = collectSessionMathDiags(s);
      var sessionUnits = [];
      var seenSessionUnit = Object.create(null);
      var maybeAddUnit = function (u) {
        if (!u || seenSessionUnit[u]) return;
        seenSessionUnit[u] = true;
        unitsSeenMap[u] = true;
        sessionUnits.push(u);
      };
      maybeAddUnit(extractSecondaryMathUnit(null, s));
      items.forEach(function (it) { maybeAddUnit(extractSecondaryMathUnit(it, s)); });
      var title = String(s.title || s.packetId || primaryAct);
      return {
        date: entry.date || DATE_NOT_SAVED,
        start: entry.start,
        activity: primaryAct,
        label: title,
        correct: correct,
        total: total,
        pct: pct,
        rate: rate,
        rateUnit: rateUnit,
        diags: diags,
        units: sessionUnits,
      };
    });

    var pctSnaps = snapshots.filter(function (sn) { return sn.pct != null; });
    var firstPct = pctSnaps.length ? pctSnaps[0].pct : null;
    var latestPct = pctSnaps.length ? pctSnaps[pctSnaps.length - 1].pct : null;
    var deltaPct = (pctSnaps.length >= 2 && firstPct != null && latestPct != null) ? (latestPct - firstPct) : 0;

    var rateSnaps = snapshots.filter(function (sn) { return sn.rate != null; });
    var firstRate = rateSnaps.length ? rateSnaps[0].rate : null;
    var latestRate = rateSnaps.length ? rateSnaps[rateSnaps.length - 1].rate : null;
    var deltaRate = (rateSnaps.length >= 2 && firstRate != null && latestRate != null)
      ? Math.round((latestRate - firstRate) * 100) / 100
      : null;
    var rateUnit = rateSnaps.length ? (rateSnaps[rateSnaps.length - 1].rateUnit || rateSnaps[0].rateUnit || '') : '';

    var allDiagCodes = Object.create(null);
    snapshots.forEach(function (sn) {
      Object.keys(sn.diags).forEach(function (code) { allDiagCodes[code] = true; });
    });

    var resolved = [];
    var improving = [];
    var persistent = [];
    var nSess = snapshots.length;

    Object.keys(allDiagCodes).sort().forEach(function (code) {
      var countsSeq = snapshots.map(function (sn) { return sn.diags[code] || 0; });
      var ratesSeq = snapshots.map(function (sn, idx) {
        return sn.total > 0 ? (countsSeq[idx] / sn.total) : countsSeq[idx];
      });
      var totalCount = 0;
      var sessionsPresent = 0;
      var firstIdx = -1;
      var lastIdx = -1;
      var sampleActivity = '';
      for (var k = 0; k < nSess; k++) {
        if (countsSeq[k] > 0) {
          if (firstIdx < 0) firstIdx = k;
          lastIdx = k;
          totalCount += countsSeq[k];
          sessionsPresent += 1;
          sampleActivity = snapshots[k].activity;
        }
      }
      var firstCount = firstIdx >= 0 ? countsSeq[firstIdx] : 0;
      var recentCount = countsSeq[nSess - 1] || 0;
      var earlierAvg = firstCount;
      var earlierRate = firstIdx >= 0 ? ratesSeq[firstIdx] : 0;
      var recentRate = ratesSeq[nSess - 1] || 0;
      if (firstIdx >= 0 && firstIdx < nSess - 1) {
        var eSum = 0;
        var eRateSum = 0;
        var eLen = (nSess - 1) - firstIdx;
        for (var e = firstIdx; e < nSess - 1; e++) {
          eSum += countsSeq[e];
          eRateSum += ratesSeq[e];
        }
        earlierAvg = Math.round((eSum / eLen) * 100) / 100;
        earlierRate = Math.round((eRateSum / eLen) * 1000) / 1000;
      }
      recentRate = Math.round(recentRate * 1000) / 1000;

      var status = 'persistent';
      if (nSess >= 2 && lastIdx < nSess - 1 && recentCount === 0) {
        status = 'resolved';
      } else if (nSess >= 2 && firstIdx < nSess - 1 && recentCount > 0 && recentCount < earlierAvg && recentRate <= earlierRate) {
        status = 'improving';
      }

      var coach = (mi && typeof mi.resolveDiagCoaching === 'function') ? mi.resolveDiagCoaching(code) : null;
      var studioHref = mathDiagStudioHref(code, sampleActivity);
      if (!studioHref && coach && coach.studioHref) studioHref = coach.studioHref;
      var studioLabel = (coach && coach.studioHref && studioHref.split('#')[0] === coach.studioHref.split('#')[0] && coach.studioLabel)
        ? coach.studioLabel
        : studioLabelForHref(studioHref, coach && coach.studioLabel);
      var item = {
        code: code,
        label: resolveMathDiagLabel(code),
        status: status,
        firstDate: firstIdx >= 0 ? snapshots[firstIdx].date : '',
        lastDate: lastIdx >= 0 ? snapshots[lastIdx].date : '',
        totalCount: totalCount,
        firstCount: firstCount,
        recentCount: recentCount,
        sessionsPresent: sessionsPresent,
        earlierAvg: earlierAvg,
        earlierRate: earlierRate,
        recentRate: recentRate,
        studioHref: studioHref,
        studioLabel: studioLabel,
        coaching: coach || null,
        recommendedUnit: defaultUnitForDiagCode(code),
      };
      if (status === 'resolved') resolved.push(item);
      else if (status === 'improving') improving.push(item);
      else persistent.push(item);
    });

    var sortMisc = function (a, b) {
      return (b.recentCount - a.recentCount) || (b.totalCount - a.totalCount) || a.code.localeCompare(b.code);
    };
    persistent.sort(sortMisc);
    improving.sort(sortMisc);
    resolved.sort(sortMisc);
    var misconceptions = persistent.concat(improving, resolved);
    var unitsSeen = Object.keys(unitsSeenMap).sort();
    var primaryNext = persistent[0] || improving[0] || null;
    var recommendedNext = primaryNext
      ? {
        code: primaryNext.code,
        label: primaryNext.label,
        status: primaryNext.status,
        studioHref: primaryNext.studioHref,
        studioLabel: primaryNext.studioLabel,
        unitId: primaryNext.recommendedUnit || unitsSeen[unitsSeen.length - 1] || '',
        coaching: primaryNext.coaching,
      }
      : {
        code: '',
        label: 'Continue grade-level progression',
        status: 'on_track',
        studioHref: 'packets-math-secondary.html#from=results',
        studioLabel: 'Grades 6\u201312 Secondary Math Studio',
        unitId: unitsSeen[unitsSeen.length - 1] || '',
        coaching: null,
      };

    var dateStart = snapshots[0].date || '';
    var dateEnd = snapshots[nSess - 1].date || '';
    var accBit = (firstPct != null && latestPct != null)
      ? (pctSnaps.length >= 2
        ? ('accuracy ' + firstPct + '% \u2192 ' + latestPct + '% (' + (deltaPct >= 0 ? '+' : '') + deltaPct + ' pts)')
        : ('accuracy ' + latestPct + '%'))
      : '';
    var statusBits = [];
    if (resolved.length) statusBits.push(resolved.length + ' resolved');
    if (improving.length) statusBits.push(improving.length + ' improving');
    if (persistent.length) statusBits.push(persistent.length + ' persistent');
    var summaryLine = nSess + ' math session' + (nSess === 1 ? '' : 's')
      + (dateStart && dateEnd && dateStart !== dateEnd ? (' (' + dateStart + ' to ' + dateEnd + ')') : (dateStart ? (' (' + dateStart + ')') : ''))
      + (accBit ? (': ' + accBit) : '')
      + (statusBits.length ? (' \u00b7 ' + statusBits.join(', ') + ' misconception' + ((resolved.length + improving.length + persistent.length) === 1 ? '' : 's') + '.') : '.');

    return {
      hasData: true,
      learner: cleanLearner,
      sessionCount: nSess,
      dateStart: dateStart,
      dateEnd: dateEnd,
      firstPct: firstPct,
      latestPct: latestPct,
      deltaPct: deltaPct,
      firstRate: firstRate,
      latestRate: latestRate,
      deltaRate: deltaRate,
      rateUnit: rateUnit,
      sessions: snapshots,
      resolved: resolved,
      improving: improving,
      persistent: persistent,
      misconceptions: misconceptions,
      unitsSeen: unitsSeen,
      recommendedNext: recommendedNext,
      summaryLine: summaryLine,
    };
  }

  function buildLongitudinalMathGrowth(sessionsOrLearners, learnerLabel) {
    var input = sessionsOrLearners;
    var forcedLabel = typeof learnerLabel === 'string' && learnerLabel.trim() ? learnerLabel.trim() : '';
    var learnerBuckets = null;

    if (input && !Array.isArray(input) && typeof input === 'object') {
      if (Array.isArray(input.learners)) {
        learnerBuckets = input.learners;
      } else if (Array.isArray(input.sessions)) {
        var singleObj = buildSingleLearnerMathGrowth(input.sessions, forcedLabel || input.learner || input.label || '');
        singleObj.learners = singleObj.hasData ? [singleObj] : [];
        singleObj.studentCount = singleObj.hasData ? 1 : 0;
        return singleObj;
      }
    } else if (Array.isArray(input)) {
      if (input.length && input[0] && typeof input[0] === 'object' && Array.isArray(input[0].sessions)) {
        learnerBuckets = input;
      } else if (forcedLabel) {
        var singleForced = buildSingleLearnerMathGrowth(input, forcedLabel);
        singleForced.learners = singleForced.hasData ? [singleForced] : [];
        singleForced.studentCount = singleForced.hasData ? 1 : 0;
        return singleForced;
      } else {
        var byKey = Object.create(null);
        var order = [];
        input.forEach(function (s) {
          if (!s || typeof s !== 'object') return;
          var nm = String(s.learner || '').trim() || NO_NAME;
          var k = labelKey(nm) || '__default__';
          if (!byKey[k]) {
            byKey[k] = { label: nm, sessions: [] };
            order.push(k);
          }
          byKey[k].sessions.push(s);
        });
        if (order.length <= 1) {
          var only = order.length ? byKey[order[0]] : { label: NO_NAME, sessions: [] };
          var singleRes = buildSingleLearnerMathGrowth(only.sessions, only.label);
          singleRes.learners = singleRes.hasData ? [singleRes] : [];
          singleRes.studentCount = singleRes.hasData ? 1 : 0;
          return singleRes;
        }
        learnerBuckets = order.map(function (k) { return byKey[k]; });
      }
    }

    if (!Array.isArray(learnerBuckets) || !learnerBuckets.length) {
      var empty = buildSingleLearnerMathGrowth([], forcedLabel || NO_NAME);
      empty.learners = [];
      empty.studentCount = 0;
      return empty;
    }

    var built = learnerBuckets.map(function (b) {
      return buildSingleLearnerMathGrowth(b && b.sessions, (b && (b.label || b.learner)) || '');
    }).filter(function (r) { return r && r.hasData; });

    if (!built.length) {
      var none = buildSingleLearnerMathGrowth([], forcedLabel || NO_NAME);
      none.learners = [];
      none.studentCount = 0;
      return none;
    }
    if (built.length === 1) {
      var one = built[0];
      one.learners = [one];
      one.studentCount = 1;
      return one;
    }

    var totalSessions = built.reduce(function (s, r) { return s + r.sessionCount; }, 0);
    var firstVals = built.map(function (r) { return r.firstPct; }).filter(function (v) { return v != null; });
    var latestVals = built.map(function (r) { return r.latestPct; }).filter(function (v) { return v != null; });
    var avg = function (arr) { return arr.length ? Math.round(arr.reduce(function (a, b) { return a + b; }, 0) / arr.length) : null; };
    var firstPct = avg(firstVals);
    var latestPct = avg(latestVals);
    var deltaPct = (firstPct != null && latestPct != null) ? (latestPct - firstPct) : 0;
    var allResolved = [];
    var allImproving = [];
    var allPersistent = [];
    built.forEach(function (r) {
      r.resolved.forEach(function (m) { allResolved.push(Object.assign({ learner: r.learner }, m)); });
      r.improving.forEach(function (m) { allImproving.push(Object.assign({ learner: r.learner }, m)); });
      r.persistent.forEach(function (m) { allPersistent.push(Object.assign({ learner: r.learner }, m)); });
    });
    return {
      hasData: true,
      learner: '',
      studentCount: built.length,
      sessionCount: totalSessions,
      firstPct: firstPct,
      latestPct: latestPct,
      deltaPct: deltaPct,
      resolved: allResolved,
      improving: allImproving,
      persistent: allPersistent,
      misconceptions: allPersistent.concat(allImproving, allResolved),
      learners: built,
      summaryLine: built.length + ' students (' + totalSessions + ' math sessions): avg accuracy '
        + (firstPct != null ? (firstPct + '% \u2192 ' + latestPct + '% (' + (deltaPct >= 0 ? '+' : '') + deltaPct + ' pts)') : 'tracked')
        + ' \u00b7 ' + allResolved.length + ' resolved, ' + allImproving.length + ' improving, ' + allPersistent.length + ' persistent.',
    };
  }

  function extractSupportTag(supportsStr, prefix) {
    var re = new RegExp('(?:^|;)\\s*' + prefix + ':([^;\\s]{1,48})(?:;|$)', 'i');
    var m = re.exec(String(supportsStr || ''));
    return m ? m[1].trim() : '';
  }

  function extractSessionTabFocus(session) {
    var leaves = 0;
    var hiddenS = 0;
    if (session && Array.isArray(session.items)) {
      for (var i = 0; i < session.items.length; i++) {
        var sup = String((session.items[i] && session.items[i].supports) || '');
        var lv = extractSupportTag(sup, 'tab_leaves');
        var hs = extractSupportTag(sup, 'hidden_s');
        if (lv && isFinite(Number(lv))) leaves = Math.max(leaves, Math.max(0, Math.round(Number(lv))));
        if (hs && isFinite(Number(hs))) hiddenS = Math.max(hiddenS, Math.max(0, Math.round(Number(hs))));
      }
    }
    if (session && session.score && Number.isFinite(Number(session.score.hiddenS))) {
      hiddenS = Math.max(hiddenS, Math.max(0, Math.round(Number(session.score.hiddenS))));
    }
    return { tabLeaves: leaves, hiddenS: hiddenS };
  }

  function flattenSessionsForQuizAnalytics(input) {
    var out = [];
    if (!Array.isArray(input)) return out;
    input.forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;
      if (Array.isArray(entry.sessions)) {
        var label = String(entry.label || entry.learner || NO_NAME);
        entry.sessions.forEach(function (s) {
          if (s && typeof s === 'object') out.push({ learner: label, session: s });
        });
      } else if (entry.session && typeof entry.session === 'object') {
        out.push({ learner: String(entry.learner || entry.session.learner || NO_NAME), session: entry.session });
      } else if (Array.isArray(entry.items)) {
        out.push({ learner: String(entry.learner || NO_NAME), session: entry });
      }
    });
    return out;
  }

  function quizItemAnalysisReport(input) {
    var pairs = flattenSessionsForQuizAnalytics(input);
    var itemMap = Object.create(null);
    var itemOrder = [];
    var stdMap = Object.create(null);
    var stdOrder = [];
    var studentSet = Object.create(null);
    var focusAlerts = [];

    pairs.forEach(function (pair) {
      var s = pair.session;
      if (!s || !Array.isArray(s.items) || !s.items.length) return;
      var quizRows = s.items.filter(function (it) { return it && it.activity === 'exit_ticket'; });
      if (!quizRows.length) return;
      var studentKey = labelKey(pair.learner) || pair.learner;
      studentSet[studentKey] = pair.learner;
      var focus = extractSessionTabFocus(s);
      if (focus.tabLeaves > 0 || focus.hiddenS > 0) {
        focusAlerts.push({
          learner: pair.learner,
          title: s.title || s.packetId || 'Quiz',
          date: s.date || '',
          tabLeaves: focus.tabLeaves,
          hiddenS: focus.hiddenS
        });
      }
      quizRows.forEach(function (it, idx) {
        var std = extractSupportTag(it.supports, 'std');
        var key = String(it.word || it.itemId || ('item-' + (it.n || idx + 1))).trim();
        var rec = itemMap[key];
        if (!rec) {
          rec = itemMap[key] = {
            n: it.n || (idx + 1),
            prompt: text(it.word || ('Question ' + (it.n || idx + 1)), 220),
            target: text(it.target || '', 120),
            standard: std,
            scored: !it.practice,
            attempted: 0,
            correct: 0,
            firstTry: 0,
            choices: Object.create(null),
            choiceOrder: []
          };
          itemOrder.push(rec);
        } else if (!rec.standard && std) {
          rec.standard = std;
        }
        var resp = (Array.isArray(it.responses) && it.responses.length) ? String(it.responses[it.responses.length - 1] || '').trim() : '';
        if (it.attempted || resp) {
          rec.attempted += 1;
          if (!it.practice && it.correct) rec.correct += 1;
          if (!it.practice && it.firstTry) rec.firstTry += 1;
          if (resp) {
            if (!own(rec.choices, resp)) {
              rec.choices[resp] = { response: resp, count: 0, isCorrect: !it.practice && (it.correct === true || (!!rec.target && resp === rec.target)) };
              rec.choiceOrder.push(resp);
            }
            rec.choices[resp].count += 1;
          }
        }
        if (std && !it.practice && (it.attempted || resp)) {
          var sRec = stdMap[std];
          if (!sRec) {
            sRec = stdMap[std] = { standard: std, items: Object.create(null), attempted: 0, correct: 0, byStudent: Object.create(null) };
            stdOrder.push(sRec);
          }
          sRec.items[key] = true;
          sRec.attempted += 1;
          if (it.correct) sRec.correct += 1;
          if (!sRec.byStudent[studentKey]) sRec.byStudent[studentKey] = { attempted: 0, correct: 0 };
          sRec.byStudent[studentKey].attempted += 1;
          if (it.correct) sRec.byStudent[studentKey].correct += 1;
        }
      });
    });

    var items = itemOrder.map(function (rec) {
      var pValue = (rec.scored && rec.attempted > 0) ? Math.round((rec.correct / rec.attempted) * 100) / 100 : null;
      var pctCorrect = (rec.scored && rec.attempted > 0) ? Math.round((rec.correct / rec.attempted) * 100) : null;
      var distractors = rec.choiceOrder.map(function (k) {
        var c = rec.choices[k];
        return {
          response: c.response,
          count: c.count,
          pct: rec.attempted > 0 ? Math.round((c.count / rec.attempted) * 100) : 0,
          isCorrect: !!c.isCorrect
        };
      }).sort(function (a, b) { return b.count - a.count || a.response.localeCompare(b.response); });
      var topDistractor = distractors.find(function (d) { return !d.isCorrect; }) || null;
      return {
        n: rec.n,
        prompt: rec.prompt,
        target: rec.target,
        standard: rec.standard,
        scored: rec.scored,
        attempted: rec.attempted,
        correct: rec.correct,
        firstTry: rec.firstTry,
        pValue: pValue,
        pctCorrect: pctCorrect,
        distractors: distractors,
        topDistractor: topDistractor
      };
    });

    var byStandard = stdOrder.map(function (sRec) {
      var masteryPct = sRec.attempted > 0 ? Math.round((sRec.correct / sRec.attempted) * 100) : null;
      var stuKeys = Object.keys(sRec.byStudent);
      var studentsMastered = stuKeys.filter(function (sk) {
        var st = sRec.byStudent[sk];
        return st.attempted > 0 && (st.correct / st.attempted) >= 0.8;
      }).length;
      var masteryBand = masteryPct == null ? 'Unscored' : masteryPct >= 80 ? 'Mastery' : masteryPct >= 60 ? 'Approaching' : 'Reteach';
      return {
        standard: sRec.standard,
        itemCount: Object.keys(sRec.items).length,
        attempted: sRec.attempted,
        correct: sRec.correct,
        masteryPct: masteryPct,
        studentsMastered: studentsMastered,
        studentsTotal: stuKeys.length,
        masteryBand: masteryBand
      };
    }).sort(function (a, b) { return (a.masteryPct == null ? 999 : a.masteryPct) - (b.masteryPct == null ? 999 : b.masteryPct); });

    return {
      hasData: items.length > 0,
      studentCount: Object.keys(studentSet).length,
      sessionCount: pairs.filter(function (p) { return p.session && Array.isArray(p.session.items) && p.session.items.some(function (it) { return it && it.activity === 'exit_ticket'; }); }).length,
      items: items,
      byStandard: byStandard,
      focusAlerts: focusAlerts
    };
  }

  // An assisted typing drill is useful practice, but is not a speed measurement.
  function gradebookSessions(input) {
    return flattenSessionsForQuizAnalytics(input).filter(function (pair) {
      var metrics = pair.session && pair.session.typingMetrics;
      return !metrics || (metrics.metricComparable !== false && metrics.measurementComparable !== false);
    });
  }

  function infiniteCampusGradebookCsv(input, opts) {
    var o = opts || {};
    var pairs = gradebookSessions(input);
    var stdSet = Object.create(null);
    var stdCols = [];
    if (o.includeStandardCols !== false) {
      pairs.forEach(function (pair) {
        var s = pair.session;
        if (!s || !Array.isArray(s.items)) return;
        s.items.forEach(function (it) {
          var std = extractSupportTag(it && it.supports, 'std');
          if (std && !stdSet[std]) {
            stdSet[std] = true;
            stdCols.push(std);
          }
        });
      });
      stdCols.sort();
    }

    var header = [
      'Student Code',
      'Assignment',
      'Points Earned',
      'Points Possible',
      'Percentage',
      'Mastery Level',
      'Standards Covered',
      'Completion Date',
      'Tab Leaves (Check Mode)',
      'Supports / Notes'
    ].concat(stdCols.map(function (st) { return 'STD ' + st + ' (%)'; }));

    var lines = [header.map(csvCell).join(',')];
    pairs.forEach(function (pair) {
      var s = pair.session;
      if (!s) return;
      var earned = s.summary ? Number(s.summary.correct || 0) : 0;
      var possible = s.summary ? Number(s.summary.given || s.summary.attempted || 0) : 0;
      if (!possible && Array.isArray(s.items) && s.items.length) {
        var cEarned = 0, cPossible = 0;
        s.items.forEach(function (it) {
          if (!it || it.practice) return;
          cPossible += 1;
          if (it.correct) cEarned += 1;
        });
        earned = cEarned;
        possible = cPossible;
      }
      if (o.pointsPossible && Number(o.pointsPossible) > 0 && possible > 0) {
        earned = Math.round((earned / possible) * Number(o.pointsPossible) * 100) / 100;
        possible = Number(o.pointsPossible);
      }
      var pct = possible > 0 ? Math.round((earned / possible) * 100) : '';
      var band = pct === '' ? 'Review' : pct >= 80 ? 'Mastery' : pct >= 60 ? 'Approaching' : 'Reteach';
      var perStd = Object.create(null);
      var rowStds = [];
      (s.items || []).forEach(function (it) {
        var std = extractSupportTag(it && it.supports, 'std');
        if (!std) return;
        if (!perStd[std]) {
          perStd[std] = { attempted: 0, correct: 0 };
          rowStds.push(std);
        }
        if (!it.practice && it.attempted) {
          perStd[std].attempted += 1;
          if (it.correct) perStd[std].correct += 1;
        }
      });
      var focus = extractSessionTabFocus(s);
      var noteParts = [];
      if (s.mode === 'check' || s.mode === 'probe') noteParts.push('Check mode');
      if (focus.hiddenS > 0) noteParts.push('Hidden ' + focus.hiddenS + 's');
      if (s.flags && s.flags.length) noteParts.push(s.flags.join('; '));
      var assignment = o.assignmentName || s.title || s.measureName || s.packetId || 'AlloFlow Assessment';
      var dateOut = s.date || (s.finishedLocal ? String(s.finishedLocal).slice(0, 10) : '') || (s.startedLocal ? String(s.startedLocal).slice(0, 10) : '');
      var row = [
        pair.learner || s.learner || NO_NAME,
        assignment,
        possible > 0 ? earned : '',
        possible > 0 ? possible : '',
        pct !== '' ? (pct + '%') : '',
        band,
        rowStds.join('; '),
        dateOut,
        focus.tabLeaves > 0 ? String(focus.tabLeaves) : '0',
        noteParts.join(' · ')
      ].concat(stdCols.map(function (st) {
        var bucket = perStd[st];
        if (!bucket || !bucket.attempted) return '';
        return Math.round((bucket.correct / bucket.attempted) * 100) + '%';
      }));
      lines.push(row.map(csvCell).join(','));
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function lmsGradebookCsv(input, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var format = String(o.format || 'infinite_campus').toLowerCase();
    if (format === 'infinite_campus') return infiniteCampusGradebookCsv(input, o);
    var pairs = gradebookSessions(input);
    var customPoints = (o.pointsPossible && Number(o.pointsPossible) > 0) ? Number(o.pointsPossible) : 0;
    var assignOrder = [];
    var assignMax = Object.create(null);
    var studentOrder = [];
    var studentScores = Object.create(null);

    pairs.forEach(function (pair) {
      var s = pair.session;
      if (!s) return;
      var code = String(pair.learner || s.learner || NO_NAME).trim() || NO_NAME;
      if (!own(studentScores, code)) {
        studentScores[code] = Object.create(null);
        studentOrder.push(code);
      }
      var title = o.assignmentName || s.title || s.measureName || s.packetId || 'AlloFlow Activity';
      var earned = null;
      var possible = 0;
      if (s.typingMetrics && typeof s.typingMetrics === 'object') {
        var w = Number(s.typingMetrics.wpm) || 0;
        var a = s.typingMetrics.accuracyPct != null ? Number(s.typingMetrics.accuracyPct) : (s.typingMetrics.accuracy != null ? Number(s.typingMetrics.accuracy) : 0);
        possible = customPoints || 100;
        var rawScore = (w >= 30 && a >= 94) ? 100 : (w >= 20 && a >= 90) ? 90 : (w >= 12 && a >= 84) ? 80 : 70;
        earned = Math.round((rawScore / 100) * possible * 100) / 100;
      } else if (s.summary && Number(s.summary.given || s.summary.attempted) > 0) {
        earned = Number(s.summary.correct || 0);
        possible = Number(s.summary.given || s.summary.attempted || 0);
      } else if (Array.isArray(s.items) && s.items.length) {
        var cE = 0, cP = 0;
        s.items.forEach(function (it) {
          if (!it || it.practice) return;
          cP += 1;
          if (it.correct) cE += 1;
        });
        earned = cE;
        possible = cP;
      }
      if (possible <= 0) return;
      if (customPoints > 0) {
        earned = Math.round((earned / possible) * customPoints * 100) / 100;
        possible = customPoints;
      }
      if (!own(assignMax, title)) {
        assignMax[title] = possible;
        assignOrder.push(title);
      } else if (possible > assignMax[title]) {
        assignMax[title] = possible;
      }
      var prev = studentScores[code][title];
      if (prev === undefined || earned > prev) studentScores[code][title] = earned;
    });

    var lines = [];
    if (format === 'canvas') {
      var canvasHeader = ['Student', 'ID', 'SIS User ID', 'SIS Login ID', 'Section'].concat(assignOrder);
      var canvasPtsRow = ['Points Possible', '', '', '', ''].concat(assignOrder.map(function (a) { return String(assignMax[a]); }));
      lines.push(canvasHeader.map(csvCell).join(','));
      lines.push(canvasPtsRow.map(csvCell).join(','));
      studentOrder.forEach(function (code) {
        var row = [code, '', code, '', ''].concat(assignOrder.map(function (a) {
          return own(studentScores[code], a) ? String(studentScores[code][a]) : '';
        }));
        lines.push(row.map(csvCell).join(','));
      });
    } else if (format === 'synergy') {
      var synHeader = ['Student Perm ID', 'Student Name'].concat(assignOrder.map(function (a) { return a + ' (' + assignMax[a] + ' pts)'; }));
      lines.push(synHeader.map(csvCell).join(','));
      studentOrder.forEach(function (code) {
        var row = [code, code].concat(assignOrder.map(function (a) {
          return own(studentScores[code], a) ? String(studentScores[code][a]) : 'M';
        }));
        lines.push(row.map(csvCell).join(','));
      });
    } else if (format === 'schoology') {
      var schHeader = ['Unique User ID', 'First Name', 'Last Name'].concat(assignOrder);
      var schPtsRow = ['Points Possible', '', ''].concat(assignOrder.map(function (a) { return String(assignMax[a]); }));
      lines.push(schHeader.map(csvCell).join(','));
      lines.push(schPtsRow.map(csvCell).join(','));
      studentOrder.forEach(function (code) {
        var row = [code, code, ''].concat(assignOrder.map(function (a) {
          return own(studentScores[code], a) ? String(studentScores[code][a]) : '';
        }));
        lines.push(row.map(csvCell).join(','));
      });
    } else {
      // google_classroom pivoted spreadsheet format
      var gcHeader = ['Student Code'].concat(assignOrder.map(function (a) { return a + ' (/' + assignMax[a] + ')'; }));
      var gcPtsRow = ['Points Possible'].concat(assignOrder.map(function (a) { return String(assignMax[a]); }));
      lines.push(gcHeader.map(csvCell).join(','));
      lines.push(gcPtsRow.map(csvCell).join(','));
      studentOrder.forEach(function (code) {
        var row = [code].concat(assignOrder.map(function (a) {
          return own(studentScores[code], a) ? String(studentScores[code][a]) : '';
        }));
        lines.push(row.map(csvCell).join(','));
      });
    }
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function typingGradebookCsv(rows, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var format = String(o.format || 'canvas').toLowerCase();
    var assignment = String(o.assignmentName || 'Typing Practice').trim() || 'Typing Practice';
    var list = Array.isArray(rows) ? rows : [];
    var scoreFor = function (st) {
      var w = Number(st && st.bestWpm) || 0;
      var a = (st && st.avgAccuracy != null) ? Number(st.avgAccuracy) : 0;
      if (w >= 30 && a >= 94) return { band: 'Exceeding', score: 100 };
      if (w >= 20 && a >= 90) return { band: 'On Track', score: 90 };
      if (w >= 12 && a >= 84) return { band: 'Approaching', score: 80 };
      return { band: 'Developing', score: 70 };
    };
    var lines = [];
    if (format === 'canvas') {
      lines.push(['Student', 'ID', 'SIS User ID', 'SIS Login ID', 'Section', assignment + ' (Score)', assignment + ' (Best WPM)', assignment + ' (Avg Accuracy %)'].map(csvCell).join(','));
      lines.push(['Points Possible', '', '', '', '', '100', '', '100'].map(csvCell).join(','));
      list.forEach(function (r) {
        var code = String(r.student || NO_NAME);
        var g = scoreFor(r);
        lines.push([code, '', code, '', '', String(g.score), String(r.bestWpm || 0), r.avgAccuracy != null ? String(r.avgAccuracy) : ''].map(csvCell).join(','));
      });
    } else if (format === 'synergy') {
      lines.push(['Student Perm ID', 'Student Name', assignment + ' (100 pts)', 'Best WPM', 'Avg Accuracy %', 'Mastery Band'].map(csvCell).join(','));
      list.forEach(function (r) {
        var code = String(r.student || NO_NAME);
        var g = scoreFor(r);
        lines.push([code, code, String(g.score), String(r.bestWpm || 0), r.avgAccuracy != null ? String(r.avgAccuracy) : '', g.band].map(csvCell).join(','));
      });
    } else if (format === 'schoology') {
      lines.push(['Unique User ID', 'First Name', 'Last Name', assignment, 'Best WPM', 'Avg Accuracy %'].map(csvCell).join(','));
      lines.push(['Points Possible', '', '', '100', '', '100'].map(csvCell).join(','));
      list.forEach(function (r) {
        var code = String(r.student || NO_NAME);
        var g = scoreFor(r);
        lines.push([code, code, '', String(g.score), String(r.bestWpm || 0), r.avgAccuracy != null ? String(r.avgAccuracy) : ''].map(csvCell).join(','));
      });
    } else if (format === 'google_classroom') {
      lines.push(['Student Code', assignment + ' (/100)', 'Best WPM', 'Latest WPM', 'Avg Accuracy %', 'Mastery Tier', 'Sessions'].map(csvCell).join(','));
      lines.push(['Points Possible', '100', '', '', '100', '', ''].map(csvCell).join(','));
      list.forEach(function (r) {
        var code = String(r.student || NO_NAME);
        var g = scoreFor(r);
        lines.push([code, String(g.score), String(r.bestWpm || 0), String(r.latestWpm || 0), r.avgAccuracy != null ? String(r.avgAccuracy) : '', r.tierLabel || '', String(r.sessions || 0)].map(csvCell).join(','));
      });
    } else {
      // infinite_campus
      lines.push(['Student Code', 'Assignment', 'Points Earned', 'Points Possible', 'Percentage', 'Mastery Band', 'Best WPM', 'Avg Accuracy %', 'Sessions', 'Slowest Keys'].map(csvCell).join(','));
      list.forEach(function (r) {
        var code = String(r.student || NO_NAME);
        var g = scoreFor(r);
        var slowTxt = Array.isArray(r.slowKeys) && r.slowKeys.length ? r.slowKeys.map(function (sk) { return String(sk.key || '').toUpperCase() + '(' + sk.medianMs + 'ms)'; }).join(' ') : '';
        lines.push([code, assignment, String(g.score), '100', String(g.score) + '%', g.band, String(r.bestWpm || 0), r.avgAccuracy != null ? String(r.avgAccuracy) : '', String(r.sessions || 0), slowTxt].map(csvCell).join(','));
      });
    }
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  // ---------------------------------------------------------------------------
  // Class Results Mastery Heatmap (Student x Standard / Activity / Question)
  // Pure, pseudonym-only computation for Red / Yellow / Green / Gray bands,
  // Top Reteach Targets, Small-Group Reteach Roster, and formula-guarded exports.
  // ---------------------------------------------------------------------------
  var HEATMAP_BANDS = {
    green: { key: 'green', label: 'Mastery', symbol: '\u2713', minPct: 80, maxPct: 100 },
    yellow: { key: 'yellow', label: 'Approaching', symbol: '\u25D0', minPct: 60, maxPct: 79 },
    red: { key: 'red', label: 'Reteach', symbol: '\u2715', minPct: 0, maxPct: 59 },
    gray: { key: 'gray', label: 'Not yet observed', symbol: '\u2014', minPct: null, maxPct: null },
  };

  function heatmapBandFor(pct) {
    if (pct === null || pct === undefined || pct === '' || !isFinite(Number(pct))) return HEATMAP_BANDS.gray;
    var n = Math.round(Number(pct));
    if (n >= 80) return HEATMAP_BANDS.green;
    if (n >= 60) return HEATMAP_BANDS.yellow;
    return HEATMAP_BANDS.red;
  }

  function heatmapCleanStd(raw) {
    var code = text(raw, 60).toUpperCase().replace(/[^A-Z0-9._:-]/g, '');
    var lower = code.toLowerCase();
    if (!code || (code in {}) || (lower in {}) || lower === '__proto__' || lower === 'prototype' || lower === 'constructor') return '';
    return code;
  }

  function extractStandardTags(it) {
    var out = [];
    var seen = Object.create(null);
    var push = function (raw) {
      var code = heatmapCleanStd(raw);
      if (code && !seen[code] && out.length < 8) {
        seen[code] = true;
        out.push(code);
      }
    };
    if (!it || typeof it !== 'object') return out;
    if (typeof it.standard === 'string') push(it.standard);
    if (Array.isArray(it.standards)) it.standards.forEach(push);
    if (typeof it.supports === 'string' && it.supports) {
      var re = /(?:^|[;,])\s*std:([a-z0-9._:-]+)(?=\s*(?:[;,]|$))/gi;
      var m;
      while ((m = re.exec(it.supports)) !== null) push(m[1]);
    } else if (it.supports && typeof it.supports === 'object' && !Array.isArray(it.supports)) {
      if (typeof it.supports.std === 'string') push(it.supports.std);
      else if (Array.isArray(it.supports.std)) it.supports.std.forEach(push);
      if (typeof it.supports.standard === 'string') push(it.supports.standard);
    }
    return out;
  }

  function heatmapFormulaGuard(value, maxLen) {
    var clean = text(value, maxLen || 120);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(clean)) return "'" + clean;
    return clean;
  }

  function heatmapStudentCode(raw) {
    var code = text(raw, 60);
    return code || NO_NAME;
  }

  function buildClassResultsHeatmap(rows, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var requestedMode = String(opts.mode || 'auto').toLowerCase();
    if (requestedMode !== 'standard' && requestedMode !== 'activity' && requestedMode !== 'question') requestedMode = 'auto';
    var reteachOnly = opts.reteachOnly === true;
    var metric = String(opts.metric || 'auto').toLowerCase();
    var standardLabels = (opts.standardLabels && typeof opts.standardLabels === 'object') ? opts.standardLabels : null;

    var studentMap = Object.create(null);
    var studentList = [];
    var ensureStudent = function (rawCode, explicitKey) {
      var code = heatmapStudentCode(rawCode);
      var key = explicitKey ? text(explicitKey, 64) : labelKey(code);
      if (!key || (key in {})) key = '__unnamed__';
      var st = studentMap[key];
      if (!st) {
        st = studentMap[key] = { key: key, code: code, items: [] };
        studentList.push(st);
      } else if (st.code === NO_NAME && code !== NO_NAME) {
        st.code = code;
      }
      return st;
    };

    var pushSessionItems = function (st, session) {
      if (!session || typeof session !== 'object') return;
      var sMode = session.mode === 'probe' ? 'probe' : 'practice';
      var sPacketId = text(session.packetId, 60);
      var sTitle = text(session.title, 80);
      var sMeasure = text(session.measure, 48);
      var sMeasureName = text(session.measureName, 64);
      var items = Array.isArray(session.items) ? session.items : [];
      items.forEach(function (it, idx) {
        if (!it || typeof it !== 'object') return;
        if (it.practice === true || it.scored === false || it.attempted === false) return;
        if (it.part === 'teaching' || it.activity === 'pathway_cer_write' || it.activity === 'pathway_oral_wcpm' || it.activity === 'read_along') return;
        var isRight = it.correct === true || it.correct === 1 || it.correct === '1';
        var itemRight;
        if (metric === 'firsttry') itemRight = isRight && it.firstTry !== false;
        else if (metric === 'correct') itemRight = isRight;
        else itemRight = (sMode !== 'probe' && Number(it.tries) > 1) ? (isRight && it.firstTry === true) : isRight;
        st.items.push({
          n: whole(it.n, 9999) || (idx + 1),
          itemId: text(it.itemId, 60),
          activity: activityId(it.activity),
          activityTitle: text(it.activityTitle, 60),
          word: text(it.word, 120),
          standards: extractStandardTags(it),
          right: itemRight,
          sessionMode: sMode,
          packetId: sPacketId,
          title: sTitle,
          measure: sMeasure,
          measureName: sMeasureName,
        });
      });
    };

    var inputList = Array.isArray(rows) ? rows : (rows && Array.isArray(rows.learners) ? rows.learners : []);
    inputList.forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;
      if (Array.isArray(entry.sessions)) {
        var stL = ensureStudent(entry.label || entry.learner || entry.studentCode, entry.key);
        entry.sessions.forEach(function (s) { pushSessionItems(stL, s); });
      } else if (entry.session && typeof entry.session === 'object') {
        var stPair = ensureStudent(entry.learner || entry.studentCode || entry.session.learner, '');
        pushSessionItems(stPair, entry.session);
      } else if (Array.isArray(entry.items)) {
        var stS = ensureStudent(entry.learner || entry.studentCode, '');
        pushSessionItems(stS, entry);
      } else {
        var stRow = ensureStudent(entry.learner || entry.studentCode || entry.code, '');
        pushSessionItems(stRow, {
          mode: isCheckMode(text(entry.mode, 16).toLowerCase()) ? 'probe' : 'practice',
          packetId: entry.packetId || entry.packet_id || '',
          title: entry.title || '',
          measure: entry.measure || '',
          measureName: entry.measureName || entry.measure_name || '',
          items: [entry],
        });
      }
    });

    studentList.sort(function (a, b) {
      var al = a.code.toLowerCase(), bl = b.code.toLowerCase();
      return al < bl ? -1 : al > bl ? 1 : 0;
    });

    var hasStandards = false;
    var hasActivities = false;
    var hasQuestions = false;
    studentList.forEach(function (st) {
      st.items.forEach(function (it) {
        hasActivities = true;
        hasQuestions = true;
        if (it.standards.length) hasStandards = true;
      });
    });

    var resolvedMode = requestedMode === 'auto' ? (hasStandards ? 'standard' : 'activity') : requestedMode;

    var colMap = Object.create(null);
    var colList = [];
    var MAX_HEATMAP_COLS = resolvedMode === 'question' ? 60 : 80;
    var ensureCol = function (id, label, description, kind) {
      if (!id || (id in {})) return null;
      var col = colMap[id];
      if (!col) {
        if (colList.length >= MAX_HEATMAP_COLS) return null;
        col = colMap[id] = {
          id: id,
          label: text(label, 52) || id,
          description: text(description, 140),
          kind: kind,
        };
        colList.push(col);
      } else if (!col.description && description) {
        col.description = text(description, 140);
      }
      return col;
    };

    var cellStats = Object.create(null);
    studentList.forEach(function (st) {
      var byCol = cellStats[st.key] = Object.create(null);
      var recordCell = function (col, right) {
        if (!col) return;
        var bucket = byCol[col.id];
        if (!bucket) bucket = byCol[col.id] = { correct: 0, total: 0 };
        bucket.total++;
        if (right) bucket.correct++;
      };
      st.items.forEach(function (it) {
        if (resolvedMode === 'standard') {
          it.standards.forEach(function (code) {
            var desc = standardLabels && own(standardLabels, code) ? String(standardLabels[code]) : '';
            var col = ensureCol(code, code, desc, 'standard');
            recordCell(col, it.right);
          });
        } else if (resolvedMode === 'question') {
          var qPrefix = idOf(it.packetId, 28) || idOf(it.activity, 24) || 'item';
          var qKey = qPrefix + ':' + (idOf(it.itemId, 36) || ('q' + it.n));
          var qShort = it.word ? text(it.word, 22) : '';
          var qLabel = 'Q' + it.n + (qShort ? ' \u00b7 ' + qShort : '');
          var qDesc = (it.word ? it.word : ('Item ' + it.n)) + (it.standards.length ? ' (' + it.standards.join(', ') + ')' : '');
          var qCol = ensureCol(qKey, qLabel, qDesc, 'question');
          recordCell(qCol, it.right);
        } else {
          var isCheckOrQuiz = it.sessionMode === 'probe' || it.activity === 'compiled_quiz' || it.activity === 'exit_ticket';
          var actKey, actLbl, actDesc;
          if (isCheckOrQuiz) {
            actKey = 'check:' + (idOf(it.packetId, 44) || idOf(it.measure, 36) || it.activity || 'check');
            actLbl = it.title || it.measureName || activityName(it.activity, it.activityTitle);
            actDesc = it.measureName && it.measureName !== actLbl ? it.measureName : '';
          } else {
            actKey = 'act:' + (it.activity || 'unknown');
            actLbl = activityName(it.activity, it.activityTitle);
            actDesc = it.title && it.title !== actLbl ? it.title : '';
          }
          var aCol = ensureCol(actKey, actLbl, actDesc, 'activity');
          recordCell(aCol, it.right);
        }
      });
    });

    if (resolvedMode === 'standard') {
      colList.sort(function (a, b) { return a.label < b.label ? -1 : a.label > b.label ? 1 : 0; });
    }

    var fullColumns = colList.map(function (col) {
      var observed = 0, mastery = 0, approaching = 0, reteach = 0, notObs = 0;
      var totalCorrect = 0, totalItems = 0;
      var reteachStudents = [], approachingStudents = [];
      studentList.forEach(function (st) {
        var bucket = cellStats[st.key] && cellStats[st.key][col.id];
        if (!bucket || !bucket.total) {
          notObs++;
          return;
        }
        observed++;
        totalCorrect += bucket.correct;
        totalItems += bucket.total;
        var pct = Math.round((bucket.correct / bucket.total) * 100);
        var band = heatmapBandFor(pct);
        if (band.key === 'green') mastery++;
        else if (band.key === 'yellow') { approaching++; approachingStudents.push(st.code); }
        else { reteach++; reteachStudents.push(st.code); }
      });
      var classMasteryPct = observed > 0 ? Math.round((mastery / observed) * 100) : null;
      var itemAccuracyPct = totalItems > 0 ? Math.round((totalCorrect / totalItems) * 100) : null;
      var colBand = heatmapBandFor(classMasteryPct);
      return {
        id: col.id,
        label: col.label,
        description: col.description,
        kind: col.kind,
        observedStudents: observed,
        masteryCount: mastery,
        approachingCount: approaching,
        reteachCount: reteach,
        notObservedCount: notObs,
        correct: totalCorrect,
        total: totalItems,
        classMasteryPct: classMasteryPct,
        itemAccuracyPct: itemAccuracyPct,
        band: colBand.key,
        symbol: colBand.symbol,
        bandLabel: colBand.label,
        needsReteach: reteach > 0 || approaching > 0,
        _reteachStudents: reteachStudents,
        _approachingStudents: approachingStudents,
      };
    });

    var fullRows = studentList.map(function (st) {
      var observedCount = 0, masteryCount = 0, approachingCount = 0, reteachCount = 0;
      var rowCorrect = 0, rowTotal = 0;
      var cells = fullColumns.map(function (col) {
        var bucket = cellStats[st.key] && cellStats[st.key][col.id];
        var total = bucket ? bucket.total : 0;
        var right = bucket ? bucket.correct : 0;
        var pct = total > 0 ? Math.round((right / total) * 100) : null;
        var band = heatmapBandFor(pct);
        if (total > 0) {
          observedCount++;
          rowCorrect += right;
          rowTotal += total;
          if (band.key === 'green') masteryCount++;
          else if (band.key === 'yellow') approachingCount++;
          else reteachCount++;
        }
        var ariaLabel = total > 0
          ? (st.code + ' on ' + col.label + ': ' + pct + '%, ' + right + ' of ' + total + ' right, ' + band.label)
          : (st.code + ' on ' + col.label + ': Not yet observed');
        return {
          columnId: col.id,
          columnLabel: col.label,
          correct: right,
          total: total,
          pct: pct,
          band: band.key,
          symbol: band.symbol,
          bandLabel: band.label,
          ariaLabel: ariaLabel,
        };
      });
      var overallPct = rowTotal > 0 ? Math.round((rowCorrect / rowTotal) * 100) : null;
      var overallBand = heatmapBandFor(overallPct);
      return {
        studentKey: st.key,
        studentCode: st.code,
        observedCount: observedCount,
        masteryCount: masteryCount,
        approachingCount: approachingCount,
        reteachCount: reteachCount,
        overallPct: overallPct,
        overallBand: overallBand.key,
        overallSymbol: overallBand.symbol,
        overallBandLabel: overallBand.label,
        needsReteach: reteachCount > 0 || approachingCount > 0,
        cells: cells,
      };
    });

    var topReteachTargets = fullColumns
      .filter(function (c) { return c.needsReteach; })
      .sort(function (a, b) {
        if (b.reteachCount !== a.reteachCount) return b.reteachCount - a.reteachCount;
        var am = a.classMasteryPct == null ? 999 : a.classMasteryPct;
        var bm = b.classMasteryPct == null ? 999 : b.classMasteryPct;
        if (am !== bm) return am - bm;
        var ai = a.itemAccuracyPct == null ? 999 : a.itemAccuracyPct;
        var bi = b.itemAccuracyPct == null ? 999 : b.itemAccuracyPct;
        if (ai !== bi) return ai - bi;
        return a.label < b.label ? -1 : a.label > b.label ? 1 : 0;
      })
      .map(function (c) {
        var tgtBand = c.reteachCount > 0 ? HEATMAP_BANDS.red : HEATMAP_BANDS.yellow;
        return {
          id: c.id,
          label: c.label,
          description: c.description,
          classMasteryPct: c.classMasteryPct,
          itemAccuracyPct: c.itemAccuracyPct,
          observedStudents: c.observedStudents,
          reteachCount: c.reteachCount,
          approachingCount: c.approachingCount,
          masteryCount: c.masteryCount,
          reteachStudents: c._reteachStudents.slice(),
          approachingStudents: c._approachingStudents.slice(),
          priorityStudents: c._reteachStudents.concat(c._approachingStudents),
          band: tgtBand.key,
          symbol: tgtBand.symbol,
          bandLabel: tgtBand.label,
        };
      });

    var reteachRoster = topReteachTargets.map(function (t) {
      return {
        targetId: t.id,
        targetLabel: t.label,
        description: t.description,
        classMasteryPct: t.classMasteryPct,
        reteachStudents: t.reteachStudents.slice(),
        approachingStudents: t.approachingStudents.slice(),
        allStudents: t.priorityStudents.slice(),
        studentCount: t.priorityStudents.length,
      };
    });

    var cleanColumns = fullColumns.map(function (c) {
      return {
        id: c.id,
        label: c.label,
        description: c.description,
        kind: c.kind,
        observedStudents: c.observedStudents,
        masteryCount: c.masteryCount,
        approachingCount: c.approachingCount,
        reteachCount: c.reteachCount,
        notObservedCount: c.notObservedCount,
        correct: c.correct,
        total: c.total,
        classMasteryPct: c.classMasteryPct,
        itemAccuracyPct: c.itemAccuracyPct,
        band: c.band,
        symbol: c.symbol,
        bandLabel: c.bandLabel,
        needsReteach: c.needsReteach,
      };
    });

    var visibleColumns = cleanColumns;
    var visibleRows = fullRows;
    if (reteachOnly) {
      var keepColIdx = [];
      cleanColumns.forEach(function (c, idx) { if (c.needsReteach) keepColIdx.push(idx); });
      visibleColumns = keepColIdx.map(function (idx) { return cleanColumns[idx]; });
      visibleRows = fullRows
        .filter(function (r) { return r.needsReteach; })
        .map(function (r) {
          return {
            studentKey: r.studentKey,
            studentCode: r.studentCode,
            observedCount: r.observedCount,
            masteryCount: r.masteryCount,
            approachingCount: r.approachingCount,
            reteachCount: r.reteachCount,
            overallPct: r.overallPct,
            overallBand: r.overallBand,
            overallSymbol: r.overallSymbol,
            overallBandLabel: r.overallBandLabel,
            needsReteach: r.needsReteach,
            cells: keepColIdx.map(function (idx) { return r.cells[idx]; }),
          };
        });
    }

    var modeNoun = resolvedMode === 'standard' ? 'standard' : (resolvedMode === 'question' ? 'question' : 'activity or check');
    var modePlural = resolvedMode === 'standard' ? 'standards' : (resolvedMode === 'question' ? 'questions' : 'activities and checks');
    var summaryLine = fullColumns.length && fullRows.length
      ? (fullRows.length + ' student' + (fullRows.length === 1 ? '' : 's') + ' across ' + fullColumns.length + ' ' + (fullColumns.length === 1 ? modeNoun : modePlural)
        + (topReteachTargets.length
          ? ('; ' + topReteachTargets.length + ' ' + (topReteachTargets.length === 1 ? 'target' : 'targets') + ' with students below 80%.')
          : '; all observed targets are at 80% or higher.'))
      : '';

    return {
      hasData: fullRows.length > 0 && fullColumns.length > 0,
      hasStandards: hasStandards,
      hasActivities: hasActivities,
      hasQuestions: hasQuestions,
      mode: resolvedMode,
      requestedMode: requestedMode,
      reteachOnly: reteachOnly,
      totalStudents: fullRows.length,
      totalColumns: fullColumns.length,
      bands: HEATMAP_BANDS,
      columns: visibleColumns,
      rows: visibleRows,
      topReteachTargets: topReteachTargets,
      reteachRoster: reteachRoster,
      summaryLine: summaryLine,
      disclaimer: 'Classroom mastery snapshot from loaded offline files only (pseudonym codes only). Confirm flexible reteach groups with teacher judgment.',
    };
  }

  function classResultsHeatmapReteachText(heatmap) {
    if (!heatmap || !Array.isArray(heatmap.reteachRoster)) return '';
    var lines = ['Small-Group Reteach Roster (pseudonym codes only)'];
    if (heatmap.summaryLine) lines.push(heatmapFormulaGuard(heatmap.summaryLine, 200));
    if (!heatmap.reteachRoster.length) {
      lines.push('All observed targets are at 80% or higher in these loaded files.');
      return lines.join('\n');
    }
    heatmap.reteachRoster.forEach(function (grp, idx) {
      var title = heatmapFormulaGuard(grp.targetLabel, 80) + (grp.description ? (' (' + heatmapFormulaGuard(grp.description, 100) + ')') : '');
      var pctPart = grp.classMasteryPct != null ? ('Class mastery: ' + grp.classMasteryPct + '%') : 'Not yet observed';
      lines.push((idx + 1) + '. ' + title + ' — ' + pctPart);
      if (grp.reteachStudents.length) {
        lines.push('   Reteach (<60%): ' + grp.reteachStudents.map(function (c) { return heatmapFormulaGuard(c, 60); }).join(', '));
      }
      if (grp.approachingStudents.length) {
        lines.push('   Approaching (60-79%): ' + grp.approachingStudents.map(function (c) { return heatmapFormulaGuard(c, 60); }).join(', '));
      }
    });
    return lines.join('\n');
  }

  function classResultsHeatmapReteachCsv(heatmap) {
    var header = ['Target', 'Description', 'Class Mastery %', 'Reteach (<60%)', 'Approaching (60-79%)', 'All Priority Students'];
    var lines = [header.map(csvCell).join(',')];
    var roster = (heatmap && Array.isArray(heatmap.reteachRoster)) ? heatmap.reteachRoster : [];
    roster.forEach(function (grp) {
      var guardList = function (list) {
        return (list || []).map(function (c) { return heatmapFormulaGuard(c, 60); }).join('; ');
      };
      lines.push([
        text(grp.targetLabel, 80),
        text(grp.description, 140),
        grp.classMasteryPct != null ? String(grp.classMasteryPct) : '',
        guardList(grp.reteachStudents),
        guardList(grp.approachingStudents),
        guardList(grp.allStudents),
      ].map(csvCell).join(','));
    });
    return String.fromCharCode(0xFEFF) + lines.join('\r\n') + '\r\n';
  }


  function buildReteachTargetForStandard(stdCode) {
    var code = text(stdCode, 80);
    if (!code) {
      return {
        href: './packets-quiz-export.html',
        label: 'Build Reteach Quiz',
        quizHref: './packets-quiz-export.html',
      };
    }
    var encoded = encodeURIComponent(code);
    var quizHref = './packets-quiz-export.html#std=' + encoded;
    var upper = code.toUpperCase();
    var core = upper
      .replace(/^CCSS\.MATH\.CONTENT\./, '')
      .replace(/^CCSS\.MATH\./, '')
      .replace(/^CCSS\.ELA-LITERACY\./, '')
      .replace(/^CCSS\.ELA\./, '')
      .replace(/^NGSS\./, '');

    if (/^NGSS\./.test(upper)) {
      return { href: './packets-stem-lab.html#std=' + encoded, label: 'Launch STEM Investigation', quizHref: quizHref };
    }
    if (/^CCSS\.MATH(?:\.|$)/.test(upper) || /^(?:SAT|PSAT|ACT)[.\-_ ]?MATH\b/.test(upper)) {
      return { href: './packets-math-pathway.html#std=' + encoded, label: 'Launch Math Reteach', quizHref: quizHref };
    }
    if (/^CCSS\.ELA(?:\.|-|$)/.test(upper)) {
      return { href: './packets-pathway.html#std=' + encoded, label: 'Launch Reading Reteach', quizHref: quizHref };
    }
    if (/^(?:MS|HS)-(?:PS|LS|ESS|ETS)(?:\d|$)/.test(core) ||
        /^(?:MS|HS)-/.test(core) ||
        /^(?:K|[1-5])-(?:PS|LS|ESS|ETS)(?:\d|$)/.test(core) ||
        /^(?:PS|LS|ESS|ETS)\d/.test(core)) {
      return { href: './packets-stem-lab.html#std=' + encoded, label: 'Launch STEM Investigation', quizHref: quizHref };
    }
    if (/^(?:K|[1-8])\.(?:CC|OA|NBT|NF|MD|G|RP|NS|EE|F|SP)(?:[.\-]|$)/.test(core) ||
        /^HS\.?[NAFGSC](?:[.\-]|$)/.test(core) ||
        /^MATH(?:[.\-_:]|$)/.test(core)) {
      return { href: './packets-math-pathway.html#std=' + encoded, label: 'Launch Math Reteach', quizHref: quizHref };
    }
    if (/^(?:RL|RI|RF|SL|RH|RST|WHST)(?:[.\-\s]|$)/.test(core) ||
        /^[LW]\.(?:[A-Z0-9]|$)/.test(core) ||
        /^[LW]-(?:K|\d)/.test(core) ||
        /^(?:ELA|READING|LITERACY|PHONICS|SAT-RW|SAT-ELA)(?:[.\-_:\s]|$)/.test(core)) {
      return { href: './packets-pathway.html#std=' + encoded, label: 'Launch Reading Reteach', quizHref: quizHref };
    }
    return { href: quizHref, label: 'Build Reteach Quiz', quizHref: quizHref };
  }

  function classifyReadingStrand(item) {
    var tgt = String((item && (item.target || item.missedSound || item.activity || '')) || '').toLowerCase();
    if (/gram|syntax|clause|sentence|modifier|parallel|punct|sva|transition|cohesion|colon|semicolon|hedging|concise/.test(tgt)) return 'grammar';
    if (/comp|main_idea|inference|evidence|purpose|argument|cross_text|story|capstone|passage|summary|fluency/.test(tgt)) return 'comprehension';
    return 'wordStudy';
  }

  function isReadingPathwaySession(s) {
    if (!s || typeof s !== 'object') return false;
    var pid = String(s.packetId || '').toLowerCase();
    var title = String(s.title || '').toLowerCase();
    if (s.domain === 'math' || pid.indexOf('math-pathway') >= 0) return false;
    if (pid.indexOf('guided-pathway') === 0 || pid === 'guided-reading-pathway') return true;
    if (title.indexOf('guided reading pathway') >= 0) return true;
    if (s.pathwayStep && s.domain !== 'math') return true;
    if (Array.isArray(s.items) && s.items.some(function (it) { return it && (it.activity === 'pathway_step' || it.activity === 'pathway_needs_teacher'); })) return true;
    return false;
  }

  function buildReadingActionPlan(sessions, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var defaultGoalMin = Math.max(15, Math.min(120, Math.round(Number(opts.weeklyGoalMin) || 45)));
    var list = Array.isArray(sessions) ? sessions.filter(isReadingPathwaySession) : [];
    if (!list.length) {
      return {
        hasReadingPathway: false,
        totalLearners: 0,
        needsInstructionCount: 0,
        lowUsageCount: 0,
        onTrackCount: 0,
        rows: []
      };
    }

    var byLearner = Object.create(null);
    list.forEach(function (s) {
      var name = text(s.learner || NO_NAME, 60) || NO_NAME;
      var key = labelKey(name) || name.toLowerCase();
      if (!byLearner[key]) {
        byLearner[key] = {
          learner: name,
          currentStep: 1,
          activeS: 0,
          weeklyGoalMin: defaultGoalMin,
          strands: {
            wordStudy: { attempted: 0, right: 0 },
            grammar: { attempted: 0, right: 0 },
            comprehension: { attempted: 0, right: 0 }
          },
          needsMap: Object.create(null),
          needsInstruction: []
        };
      }
      var rec = byLearner[key];
      var stepNum = Math.round(Number(s.pathwayStep || 0));
      if (stepNum > rec.currentStep) rec.currentStep = Math.min(16, stepNum);
      var sec = Number(s.activeS != null ? s.activeS : (s.durationS != null ? s.durationS : 0));
      if (Number.isFinite(sec) && sec > 0) rec.activeS += sec;
      if (s.weeklyGoalMin && s.weeklyGoalMin >= 15 && s.weeklyGoalMin <= 120) {
        rec.weeklyGoalMin = Math.round(s.weeklyGoalMin);
      }
      var items = Array.isArray(s.items) ? s.items : [];
      items.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        if (it.activity === 'pathway_needs_teacher' || it.teachKind === 'needs_teacher') {
          var ntStep = Math.max(1, Math.min(16, Math.round(Number(it.step) || rec.currentStep)));
          var rawCode = String(it.target || it.missedSound || it.word || 'skill').replace(/^step_\d+:/i, '');
          var dedup = ntStep + ':' + rawCode.toLowerCase();
          if (!rec.needsMap[dedup]) {
            rec.needsMap[dedup] = true;
            rec.needsInstruction.push({
              step: ntStep,
              skillCode: rawCode,
              word: text(it.word || ('Step ' + ntStep), 60),
              label: 'Step ' + ntStep + ' · ' + rawCode.replace(/_/g, ' ')
            });
          }
          return;
        }
        if (it.scored === false || it.practice) return;
        var stKey = classifyReadingStrand(it);
        rec.strands[stKey].attempted += 1;
        if (it.correct) rec.strands[stKey].right += 1;
      });
      var sessAlerts = Array.isArray(s.needsTeacherAlerts) ? s.needsTeacherAlerts : [];
      sessAlerts.forEach(function (al) {
        if (!al || typeof al !== 'object' || al.resolved) return;
        var ntStep = Math.max(1, Math.min(16, Math.round(Number(al.step) || rec.currentStep)));
        var rawCode = String(al.skillCode || al.target || al.strand || al.word || 'skill').replace(/^step_\d+:/i, '');
        var dedup = ntStep + ':' + rawCode.toLowerCase();
        if (!rec.needsMap[dedup]) {
          rec.needsMap[dedup] = true;
          rec.needsInstruction.push({
            step: ntStep,
            skillCode: rawCode,
            word: text(al.word || al.skillName || ('Step ' + ntStep), 60),
            label: 'Step ' + ntStep + ' · ' + rawCode.replace(/_/g, ' ')
          });
        }
      });
    });

    var priorityRank = { needs_instruction: 0, zero_usage: 1, low_usage: 2, on_track: 3 };
    var rows = Object.keys(byLearner).map(function (k) {
      var rec = byLearner[k];
      var weeklyMinutes = Math.round(rec.activeS / 60);
      var usagePct = rec.weeklyGoalMin > 0 ? Math.round((weeklyMinutes / rec.weeklyGoalMin) * 100) : 0;
      var usageBand = weeklyMinutes <= 0 ? 'zero_usage' : (usagePct >= 80 ? 'on_track' : 'low_usage');
      var priority = rec.needsInstruction.length ? 'needs_instruction' : usageBand;
      var fmtStrand = function (st) {
        return {
          attempted: st.attempted,
          right: st.right,
          pct: st.attempted ? Math.round((st.right / st.attempted) * 100) : null
        };
      };
      var focusStep = rec.needsInstruction.length ? rec.needsInstruction[0].step : rec.currentStep;
      return {
        learner: rec.learner,
        currentStep: rec.currentStep,
        weeklyMinutes: weeklyMinutes,
        weeklyGoalMin: rec.weeklyGoalMin,
        usagePct: usagePct,
        usageBand: usageBand,
        priority: priority,
        strands: {
          wordStudy: fmtStrand(rec.strands.wordStudy),
          grammar: fmtStrand(rec.strands.grammar),
          comprehension: fmtStrand(rec.strands.comprehension)
        },
        needsInstruction: rec.needsInstruction,
        miniLessonHref: 'packets-pathway.html#step=' + focusStep + '&minilesson=1'
      };
    }).sort(function (a, b) {
      var pr = priorityRank[a.priority] - priorityRank[b.priority];
      if (pr !== 0) return pr;
      if (b.needsInstruction.length !== a.needsInstruction.length) return b.needsInstruction.length - a.needsInstruction.length;
      if (a.weeklyMinutes !== b.weeklyMinutes) return a.weeklyMinutes - b.weeklyMinutes;
      return a.learner.localeCompare(b.learner);
    });

    var needsInstructionCount = rows.filter(function (r) { return r.needsInstruction.length > 0; }).length;
    var lowUsageCount = rows.filter(function (r) { return r.usageBand !== 'on_track'; }).length;
    var onTrackCount = rows.filter(function (r) { return r.priority === 'on_track'; }).length;

    return {
      hasReadingPathway: true,
      totalLearners: rows.length,
      needsInstructionCount: needsInstructionCount,
      lowUsageCount: lowUsageCount,
      onTrackCount: onTrackCount,
      rows: rows
    };
  }

  var api = {
    VERSION: VERSION, FORMAT: FORMAT, BUNDLE_KIND: BUNDLE_KIND, BUNDLE_VERSION: BUNDLE_VERSION, MAX_BYTES: MAX_BYTES, MAX_FILES: MAX_FILES, MAX_ITEMS: MAX_ITEMS,
    MAX_TEACHER_BYTES: MAX_TEACHER_BYTES, byteLength: byteLength,
    MAX_SESSIONS: MAX_SESSIONS, MIN_GROUP: MIN_GROUP, MIN_GROUP_HALF: MIN_GROUP_HALF, NO_NAME: NO_NAME, COLUMNS: COLUMNS.slice(), PROBE_COLUMNS: PROBE_COLUMNS.slice(), SUMMARY_COLUMNS: SUMMARY_COLUMNS.slice(),
    STRANDS: STRANDS.map(function (row) { return row.slice(); }), OTHER_STRAND: OTHER_STRAND.slice(), ACTIVITIES: ACTIVITIES, MEASURES: MEASURES, UNITS: UNITS,
    MATH_STRANDS: MATH_STRANDS.map(function (row) { return row.slice(); }), MATH_ACTIVITIES: MATH_ACTIVITIES,
    VOCAB_STRANDS: VOCAB_STRANDS.map(function (row) { return row.slice(); }), VOCAB_ACTIVITIES: VOCAB_ACTIVITIES, VOCAB_MEASURES: VOCAB_MEASURES,
    SYMBOL_STRANDS: SYMBOL_STRANDS.map(function (row) { return row.slice(); }), SYMBOL_ACTIVITIES: SYMBOL_ACTIVITIES, SYMBOL_MEASURES: SYMBOL_MEASURES,
    READ_ALONG_STRANDS: READ_ALONG_STRANDS.map(function (row) { return row.slice(); }), READ_ALONG_ACTIVITIES: READ_ALONG_ACTIVITIES,
    EXTENDED_STRANDS: EXTENDED_STRANDS.map(function (row) { return row.slice(); }), EXTENDED_ACTIVITIES: EXTENDED_ACTIVITIES, EXTENDED_MEASURES: EXTENDED_MEASURES, EXTENDED_MEASURE_UNITS: EXTENDED_MEASURE_UNITS, EXTENDED_UNITS: EXTENDED_UNITS,
    MEASURE_UNITS: MEASURE_UNITS, REASONS: REASONS,
    HEATMAP_BANDS: HEATMAP_BANDS, heatmapBandFor: heatmapBandFor, extractStandardTags: extractStandardTags,
    buildReteachTargetForStandard: buildReteachTargetForStandard,
    buildClassResultsHeatmap: buildClassResultsHeatmap, classResultsHeatmapReteachText: classResultsHeatmapReteachText, classResultsHeatmapReteachCsv: classResultsHeatmapReteachCsv,
    buildReadingActionPlan: buildReadingActionPlan,
    read: read, refuse: refuse, parseCsv: parseCsv, readCsv: readCsv, readJson: readJson, finish: finish, fnv1a: fnv1a, sha256: sha256, stamp: stamp, sheetStamp: sheetStamp, csvCell: csvCell,
    labelKey: labelKey, looksAlike: looksAlike, pairKey: pairKey, middle: middle, addUp: addUp, learnerSeries: learnerSeries, wrongAnswers: wrongAnswers, checkMissedItems: checkMissedItems,
    sameAnswerOf: sameAnswerOf, mazeCeilingOf: mazeCeilingOf, helpNeededReport: helpNeededReport, helpNeededCsv: helpNeededCsv, HELP_LEVEL_NAMES: HELP_LEVEL_NAMES,
    DYNAMIC_DISCLAIMER: DYNAMIC_DISCLAIMER, dynamicResponsivenessReport: dynamicResponsivenessReport, cleanAdultRatings: cleanAdultRatings,
    dynamicMakerLink: dynamicMakerLink, soundBridgeOf: soundBridgeOf, followupKindLabel: followupKindLabel, soundKey: soundKey, HELP_MODE_NAMES: HELP_MODE_NAMES, HELP_FORMAT_NAMES: HELP_FORMAT_NAMES,
    dynamicTeachingCsv: dynamicTeachingCsv, adultRatingLines: adultRatingLines, DATE_NOT_SAVED: DATE_NOT_SAVED,
    readAlongComprehensionReport: readAlongComprehensionReport, readAlongComprehensionCsv: readAlongComprehensionCsv, readAlongComprehensionGuide: readAlongComprehensionGuide, groupHelpNeededReport: groupHelpNeededReport, groupHelpNeededCsv: groupHelpNeededCsv, openMarkKey: openMarkKey, cleanOpenMarks: cleanOpenMarks,
    MATH_DIAG_LABELS: MATH_DIAG_LABELS, MATH_DIAG_ALIASES: MATH_DIAG_ALIASES, resolveMathDiagCode: resolveMathDiagCode, resolveMathDiagLabel: resolveMathDiagLabel, mathDiagStudioHref: mathDiagStudioHref, mathTeachingReport: mathTeachingReport, mathTeachingCsv: mathTeachingCsv, classifyMathCheckErrors: classifyMathCheckErrors, mathCheckPatternMeta: mathCheckPatternMeta,
    mathPlacementReport: mathPlacementReport, mathPlacementCsv: mathPlacementCsv, groupMathPlacementReport: groupMathPlacementReport, groupMathPlacementCsv: groupMathPlacementCsv,
    secondaryMathReport: secondaryMathReport, secondaryMathCsv: secondaryMathCsv, groupSecondaryMathReport: groupSecondaryMathReport, groupSecondaryMathCsv: groupSecondaryMathCsv,
    buildLongitudinalMathGrowth: buildLongitudinalMathGrowth,
    mathFamilyMasteryReport: mathFamilyMasteryReport, groupMathFamilyMasteryReport: groupMathFamilyMasteryReport,
    mathFamilyMasteryCsv: mathFamilyMasteryCsv, mathFamilyFocusOfflineQuizHref: mathFamilyFocusOfflineQuizHref,
    literacySkillMasteryReport: literacySkillMasteryReport, groupLiteracySkillMasteryReport: groupLiteracySkillMasteryReport,
    literacySkillMasteryCsv: literacySkillMasteryCsv, literacySkillFocusOfflineQuizHref: literacySkillFocusOfflineQuizHref,
    masteryMatrixBriefHtml: masteryMatrixBriefHtml,
    masteryFocusWeekPlanObject: masteryFocusWeekPlanObject, masteryFocusWeekPlanJson: masteryFocusWeekPlanJson, masteryFocusWeekPlanHref: masteryFocusWeekPlanHref,
    masteryFocusLessonBlockHref: masteryFocusLessonBlockHref,
    stalledSkillStepBackReport: stalledSkillStepBackReport, stalledSkillStepBackText: stalledSkillStepBackText,
    learnerFamilyMasteryNoteHtml: learnerFamilyMasteryNoteHtml, groupFamilyMasteryNotesHtml: groupFamilyMasteryNotesHtml,
    flexibleSmallGroupsReport: flexibleSmallGroupsReport, flexibleSmallGroupsCsv: flexibleSmallGroupsCsv,
    flexibleSmallGroupsHtml: flexibleSmallGroupsHtml, flexibleSmallGroupsWeekPlanObject: flexibleSmallGroupsWeekPlanObject,
    flexibleSmallGroupsWeekPlanJson: flexibleSmallGroupsWeekPlanJson, flexibleSmallGroupsWeekPlanHref: flexibleSmallGroupsWeekPlanHref, flexibleSmallGroupsText: flexibleSmallGroupsText,
    groupGrowthCelebrationReport: groupGrowthCelebrationReport, groupGrowthCelebrationCsv: groupGrowthCelebrationCsv,
    groupGrowthCelebrationText: groupGrowthCelebrationText, mtssMeetingBinderHtml: mtssMeetingBinderHtml,
    learnerMtssProgressHtml: learnerMtssProgressHtml, groupStudentMtssBriefsHtml: groupStudentMtssBriefsHtml,
    groupMathTeachingReport: groupMathTeachingReport, groupMathTeachingCsv: groupMathTeachingCsv,
    vocabTeachingReport: vocabTeachingReport, quickNamingRehearsalReport: quickNamingRehearsalReport, groupQuickNamingRehearsalReport: groupQuickNamingRehearsalReport, groupQuickNamingRehearsalCsv: groupQuickNamingRehearsalCsv, smallGroupDiHuddleReport: smallGroupDiHuddleReport, smallGroupDiHuddleText: smallGroupDiHuddleText, smallGroupDiHuddleHtml: smallGroupDiHuddleHtml, smallGroupDiHuddleCsv: smallGroupDiHuddleCsv, smallGroupWeekPlanObject: smallGroupWeekPlanObject, smallGroupWeekPlanJson: smallGroupWeekPlanJson, smallGroupLessonBlockHref: smallGroupLessonBlockHref, smallGroupOfflineQuizLines: smallGroupOfflineQuizLines, smallGroupOfflineQuizHref: smallGroupOfflineQuizHref, persistenceBriefHtml: persistenceBriefHtml, persistenceBriefText: persistenceBriefText,
    vocabTeachingResponsiveness: vocabTeachingResponsiveness, vocabTeachingCsv: vocabTeachingCsv,
    groupVocabTeachingReport: groupVocabTeachingReport, groupVocabTeachingCsv: groupVocabTeachingCsv,
    literacyScaffoldReport: literacyScaffoldReport, literacyScaffoldCsv: literacyScaffoldCsv,
    groupLiteracyScaffoldReport: groupLiteracyScaffoldReport, groupLiteracyScaffoldCsv: groupLiteracyScaffoldCsv,
    comprehensionDiReport: comprehensionDiReport, comprehensionDiCsv: comprehensionDiCsv,
    groupComprehensionDiReport: groupComprehensionDiReport, groupComprehensionDiCsv: groupComprehensionDiCsv,
    secondaryPlacement: secondaryPlacement, storyTrailReport: storyTrailReport, buildStoryTrailReteachDraft: buildStoryTrailReteachDraft, buildStoryTrailSkillGroups: buildStoryTrailSkillGroups, buildStoryTrailMasteryMatrix: buildStoryTrailMasteryMatrix, exportStoryTrailMatrixCsv: exportStoryTrailMatrixCsv, buildStoryTrailTrendSummary: buildStoryTrailTrendSummary, buildPrintableStoryTrailReportHtml: buildPrintableStoryTrailReportHtml, buildPrintableRotationPlanHtml: buildPrintableRotationPlanHtml, buildPrintableCertificateHtml: buildPrintableCertificateHtml, buildProgressNoteDrafts: buildProgressNoteDrafts, buildPrintableCaregiverNoteHtml: buildPrintableCaregiverNoteHtml, buildPrintableUdlSupportsLogHtml: buildPrintableUdlSupportsLogHtml, buildPrintableClassOverviewHtml: buildPrintableClassOverviewHtml, buildPrintableConferenceSheetHtml: buildPrintableConferenceSheetHtml, filterStoryTrailSessions: filterStoryTrailSessions, buildStoryTrailSummaryCsv: buildStoryTrailSummaryCsv, buildSkillGrowthComparison: buildSkillGrowthComparison, buildReteachMiniLessonHtml: buildReteachMiniLessonHtml, buildExecutiveBriefHtml: buildExecutiveBriefHtml, buildPrintableProgressTrackerHtml: buildPrintableProgressTrackerHtml, buildCohortTrendSheetHtml: buildCohortTrendSheetHtml, buildHomePracticeMenuHtml: buildHomePracticeMenuHtml, buildRecommendedNextSteps: buildRecommendedNextSteps,
    readingNotices: readingNotices,
    secondaryLiteracyReport: secondaryLiteracyReport, secondaryLiteracyNoteText: secondaryLiteracyNoteText, secondaryLiteracyProfileHtml: secondaryLiteracyProfileHtml,
    groupSecondaryLiteracyReport: groupSecondaryLiteracyReport, groupSecondaryLiteracyCsv: groupSecondaryLiteracyCsv, groupSecondaryLiteracyBriefText: groupSecondaryLiteracyBriefText, groupSecondaryLiteracyPrintHtml: groupSecondaryLiteracyPrintHtml,
    summaryCsv: summaryCsv, quizItemAnalysisReport: quizItemAnalysisReport, infiniteCampusGradebookCsv: infiniteCampusGradebookCsv, lmsGradebookCsv: lmsGradebookCsv, typingGradebookCsv: typingGradebookCsv, makeBundle: makeBundle, readBundle: readBundle, cleanSession: cleanSession, unpackZip: unpackZip,
    dayText: dayText, cleanGoalDates: cleanGoalDates, cleanPaper: cleanPaper,
  };
  if (root) root.AlloPacketResults = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
