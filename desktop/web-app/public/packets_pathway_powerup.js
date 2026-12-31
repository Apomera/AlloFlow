// Unified Secondary PowerUp Track (Steps 11-16) & Calm Pure-DOM SVG World Scenes (Steps 1-16).
// Plain UMD script (window.AlloReadingPathwayPowerUp / module.exports).
// Zero AI, zero network, pure DOM SVG nodes only, American English.
// Gives AlloFlow a continuous K-12 Guided Reading Pathway (Steps 1-10 Foundational Core +
// Steps 11-16 Secondary PowerUp rotating across Word Study, Academic Syntax & Comprehension).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-reading-pathway-powerup/1';

  function hashSeed(str) {
    var s = String(str || 'pu');
    var h = 2166136261;
    for (var i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function shuffle(list, seedStr) {
    var arr = Array.isArray(list) ? list.slice() : [];
    var s = hashSeed(seedStr);
    for (var i = arr.length - 1; i > 0; i -= 1) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      var j = s % (i + 1);
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  // Each teaching example is followed by a different instance of the same skill.
  // Entries contain the prompt, new context, correct choice and a plausible alternative.
  var TRANSFER_CHECKS = {
    pu_prefix_re: ['What did the editor do?', 'The editor reread the draft.', 'Read it again', 'Read it aloud'],
    pu_prefix_dis: ['Which action does disconnect describe?', 'Disconnect the cable before moving the screen.', 'Break the connection', 'Make a stronger connection'],
    pu_complete_clause: ['Which line is a complete sentence?', 'A field report', 'The team measured the current.', 'While the team measured the current.'],
    pu_clause_boundary: ['Where would a reader pause between ideas?', 'When the bell rang the players returned.', 'When the bell rang / the players returned.', 'When the bell / rang the players returned.'],
    pu_main_idea: ['What do the details show?', 'Awnings shade windows. Trees also keep direct sunlight off the glass. Both can lower room temperatures.', 'Shade helps rooms stay cool.', 'Windows help trees grow.'],
    pu_context_vocab: ['What does scarce mean here?', 'Water was scarce, so each walker received only half a cup.', 'In short supply', 'Cold to the touch'],
    pu_root_tract: ['How does tract help explain the verb?', 'Magnets attract iron filings.', 'They pull the filings toward them.', 'They break the filings apart.'],
    pu_root_port: ['What does the root port tell you?', 'The field kit is portable.', 'It can be carried.', 'It can be repaired.'],
    pu_sva_prep: ['Choose the verb that agrees with the subject.', 'The color of these leaves ___ in autumn.', 'changes', 'change'],
    pu_transition_contrast: ['Which word signals the change in direction?', 'The climb was short. ___, it was very steep.', 'However', 'Therefore'],
    pu_evidence_match: ['Which finding supports the claim that the ramp saved time?', 'The team compared deliveries before and after installing the ramp.', 'Deliveries took four fewer minutes on average.', 'The new ramp is six feet long.'],
    pu_vocab_precise: ['Which plan is feasible?', 'The class has $20 and one afternoon.', 'A $15 activity that takes one hour', 'A $10 project that takes three days'],
    pu_greek_chron: ['What does a chronometer measure?', 'chron + meter', 'Time', 'Distance'],
    pu_greek_geo_bio: ['Which topic belongs in a biology lesson?', 'Use the meaning of bio.', 'How cells grow', 'How rocks form'],
    pu_subordinate_cause: ['Which connector introduces the cause?', 'The path closed ___ a tree blocked the trail.', 'because', 'although'],
    pu_modifier_clarity: ['Who should come right after the opening phrase?', 'Carrying two suitcases, ___', 'Luis boarded the train.', 'the train arrived for Luis.'],
    pu_inference: ['What can you infer?', 'Kai set out two bowls, opened a bag of kibble and called two names. Paws raced down the hall.', 'Kai was feeding pets.', 'Kai was washing dishes.'],
    pu_vocab_resilient: ['Which example shows resilience?', 'Two gardens experienced the same frost.', 'New shoots emerged a week later.', 'The plants never grew back.'],
    pu_suffix_tion_ity: ['What does the ending turn stable into?', 'stable becomes stability', 'A noun that names a quality', 'A verb that names an action'],
    pu_vocab_significant: ['Which change matters for the goal?', 'The clinic wanted to cut a 40-minute wait in half.', 'A decrease of 22 minutes', 'A decrease of 2 seconds'],
    pu_cohesion_concession: ['Which transition acknowledges an unexpected result?', 'The trial was brief. ___, it revealed a useful pattern.', 'Even so', 'For example'],
    pu_parallelism: ['Which ending keeps the same grammatical pattern?', 'The crew checked the ropes, packed the tools, and ___', 'secured the gate.', 'was securing the gate.'],
    pu_author_purpose: ['Why did the author write these directions?', 'Place the sensor in shade. Wait two minutes before recording the temperature.', 'To explain how to take a reading', 'To persuade readers to buy a sensor'],
    pu_vocab_interpret: ['Which statement interprets the data?', 'Daily visits went from 20 to 40 after the library opened earlier.', 'Visits doubled after the schedule changed.', 'The table lists days and visits.'],
    pu_multi_morpheme: ['What does the word mean?', 'ir + replace + able', 'Cannot be replaced', 'Has been replaced twice'],
    pu_vocab_corroborate: ['Which source corroborates the account?', 'A hiker reported a rockslide at noon.', 'A trail camera recorded falling rocks at noon.', 'A friend repeated the hiker’s story.'],
    pu_semicolon_conj_adv: ['Which join works between these complete thoughts?', 'The test ended ___ the team kept taking notes.', '; however,', ', however,'],
    pu_concise_academic: ['Which revision keeps the meaning with fewer words?', 'The samples were frozen due to the fact that heat could damage them.', 'The samples were frozen because heat could damage them.', 'The samples were frozen after heat damaged them.'],
    pu_eval_argument: ['Which comparison best tests the claim?', 'Mulch helps soil retain moisture.', 'Measure moisture in matched plots with and without mulch.', 'Ask gardeners which mulch looks best.'],
    pu_vocab_empirical: ['Which evidence comes from observation?', 'A researcher studies owl activity.', 'A log of calls recorded each night', 'A prediction about next winter'],
    pu_greek_syn: ['What does syn suggest in synchronize?', 'Two musicians synchronize their rhythms.', 'They play in time together.', 'They play one after the other.'],
    pu_vocab_implication: ['What is one likely implication?', 'The last train will leave an hour earlier.', 'Late workers may need another ride.', 'Every train will travel faster.'],
    pu_colon_elaboration: ['Which punctuation introduces the explanation?', 'The team reached one conclusion ___ the bridge needs repairs.', 'A colon', 'A comma'],
    pu_hedging_precision: ['Which claim fits the limits of this sample?', 'Eight volunteers tried a new map. Six reached the park faster.', 'The map may help some walkers.', 'The map shortens every trip.'],
    pu_cross_text: ['Which conclusion uses both sources?', 'A survey found riders wanted later buses. A budget report showed the city could fund only one extra trip.', 'One later trip could meet some demand within budget.', 'Both sources recommend ending evening service.'],
    pu_vocab_criteria: ['Which list gives criteria for judging a design?', 'A team is choosing a rain shelter.', 'Cost, capacity and wind resistance', 'Names of the three designers'],
  };

  function makeMc(cfg) {
    var choices = shuffle([cfg.correct].concat(cfg.distractors.slice(0, 3)), cfg.id + ':mc');
    // Six fixed anchors per step. Across each pair of steps, every position
    // is correct three times. The order stays fixed for narration and retries.
    var kind = cfg.id.split('_');
    var offset = ['morph', 'gram', 'comp'].indexOf(kind[1]) * 2 + Number(kind[2]) - 1;
    var first = cfg.step % 2 ? 0 : 2;
    var slot = shuffle([0, 1, 2, 3, first, first + 1], 'reading-' + cfg.step)[offset];
    choices.splice(slot, 0, choices.splice(choices.indexOf(cfg.correct), 1)[0]);
    var gPair = shuffle([cfg.correct, cfg.distractors[0]], cfg.id + ':g');
    var check = TRANSFER_CHECKS[cfg.skillCode];
    var pair = shuffle(check.slice(2), cfg.id + ':check');
    return {
      id: cfg.id,
      source: cfg.source || 'powerup_core',
      itemType: cfg.itemType || 'mc',
      step: cfg.step,
      strand: cfg.strand,
      skillCode: cfg.skillCode,
      skillName: cfg.skillName,
      targetWord: cfg.targetWord || '',
      prompt: cfg.prompt,
      stimulus: cfg.stimulus,
      sentenceBefore: cfg.sentenceBefore || '',
      sentenceAfter: cfg.sentenceAfter || '',
      choices: choices,
      answer: choices.indexOf(cfg.correct),
      guidedChoices: gPair,
      guidedAnswer: gPair.indexOf(cfg.correct),
      visualCue: cfg.visualCue,
      guidedHint: cfg.guidedHint,
      microLesson: {
        ruleTitle: cfg.ruleTitle,
        ruleBody: cfg.ruleBody,
        workedExamples: [{ word: cfg.targetWord || cfg.correct, breakdown: cfg.visualCue, cue: cfg.guidedHint }],
        checkPrompt: check[0],
        checkStimulus: check[1],
        checkChoices: pair,
        checkAnswer: pair.indexOf(check[2]),
      },
    };
  }

  // ==================== 1. SECONDARY POWERUP MILESTONES (STEPS 11-16) ====================
  var POWERUP_MILESTONES = [
    {
      step: 11,
      track: 'bridge',
      name: 'Reading Bridge I',
      worldTitle: 'Word Study & Clause Bridge',
      focus: 'High-utility prefixes/suffixes, complete sentences vs fragments, and explicit central-idea evidence.',
      diStudioHref: 'packets-morphology-teach.html',
      diStudioLabel: 'Launch 5-min Morphology DI Script',
      diCue: 'Peel prefixes (re-, dis-, pre-, un-) and verify every clause has a clear subject and verb.',
      skillBuilderWords: ['reconstruct', 'disagree', 'preview', 'unreliable', 'transport', 'predict'],
    },
    {
      step: 12,
      track: 'bridge',
      name: 'Reading Bridge II',
      worldTitle: 'Latin Roots & Text Evidence',
      focus: 'Latin roots (rupt, struct, tract, port), subject-verb agreement across phrases, and text evidence.',
      diStudioHref: 'packets-sentence-teach.html',
      diStudioLabel: 'Launch 5-min Academic Syntax DI Script',
      diCue: 'Match the core subject to its verb by mentally crossing out prepositional phrases between them.',
      skillBuilderWords: ['disrupt', 'structure', 'extract', 'portable', 'contract', 'export'],
    },
    {
      step: 13,
      track: 'builder',
      name: 'Reading Builder I',
      worldTitle: 'Greek Roots & Complex Sentences',
      focus: 'Greek combining forms (bio, geo, chron, graph), subordinating conjunctions, and inference.',
      diStudioHref: 'packets-morphology-teach.html',
      diStudioLabel: 'Launch 5-min Greek Morpheme DI Script',
      diCue: 'Link each Greek root to its meaning and check how subordinating clauses show cause or contrast.',
      skillBuilderWords: ['biography', 'geology', 'chronology', 'autograph', 'thermometer', 'microscope'],
    },
    {
      step: 14,
      track: 'builder',
      name: 'Reading Builder II',
      worldTitle: 'Academic Vocabulary & Author Craft',
      focus: 'Domain-general Tier-2 vocabulary, transition cohesion, and analyzing author purpose and tone.',
      diStudioHref: 'packets-vocab-teach.html',
      diStudioLabel: 'Teach academic vocabulary',
      diCue: 'Name the logical bridge a transition creates (contrast, cause, addition, concession).',
      skillBuilderWords: ['consequently', 'nevertheless', 'justify', 'interpret', 'establish', 'significant'],
    },
    {
      step: 15,
      track: 'stretch',
      name: 'Reading Stretch I',
      worldTitle: 'Disciplinary Morphemes & Argument',
      focus: 'Multi-morpheme academic words, parallel structure and modifiers, and evaluating claims vs evidence.',
      diStudioHref: 'packets-sentence-teach.html',
      diStudioLabel: 'Launch 5-min Argument & Syntax DI Script',
      diCue: 'Test whether a claim is backed by specific data or just restated opinion.',
      skillBuilderWords: ['substantiate', 'contradictory', 'unprecedented', 'methodology', 'empirical', 'corroborate'],
    },
    {
      step: 16,
      track: 'stretch',
      name: 'Reading Stretch II',
      worldTitle: 'Cross-Text Synthesis & Academic Fluency',
      focus: 'Synthesizing multiple sources, nuanced rhetorical grammar, and disciplined academic reading fluency.',
      diStudioHref: 'packets-comprehension.html',
      diStudioLabel: 'Practice reading comprehension',
      diCue: 'Compare where two sources agree, where their scope differs, and which evidence is strongest.',
      skillBuilderWords: ['synthesis', 'perspective', 'implication', 'criteria', 'hypothesis', 'distinction'],
    },
  ];

  // ==================== 2. 36 CURATED POWERUP ANCHOR ITEMS (6/STEP ACROSS WORD STUDY, SYNTAX, COMP) ====================
  var POWERUP_ITEMS = [
    // Step 11 (Bridge I)
    makeMc({ id: 'pu11_morph_1', step: 11, strand: 'structural', skillCode: 'pu_prefix_re', skillName: 'Prefix re- + Latin root', targetWord: 'reconstruct',
      prompt: 'What does it mean to RECONSTRUCT a damaged wall?', stimulus: 're- + con- + struct',
      correct: 'build again', distractors: ['take apart', 'build for the first time', 'move together'],
      visualCue: '[re = again] + [struct = build]', guidedHint: 're- means again and struct means build.', ruleTitle: 'Peel Prefixes & Roots', ruleBody: 'Prefix re- (again) + root struct (build) = build again.' }),
    makeMc({ id: 'pu11_morph_2', step: 11, strand: 'vocabulary', skillCode: 'pu_prefix_dis', skillName: 'Prefix dis- meaning', targetWord: 'disrupt',
      prompt: 'In "Heavy snow may DISRUPT morning bus routes," what does DISRUPT mean?', stimulus: 'Dispatchers prepared a second route.',
      correct: 'interrupt the usual service', distractors: ['restore the usual service', 'follow the posted schedule', 'speed up departures'],
      visualCue: '[dis = apart] + [rupt = break]', guidedHint: 'Root rupt means break, as in erupt or interrupt.', ruleTitle: 'Latin Root RUPT', ruleBody: 'Root rupt (break) with prefix dis- means break apart or interrupt.' }),
    makeMc({ id: 'pu11_gram_1', step: 11, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_complete_clause', skillName: 'Complete Sentence vs Fragment', targetWord: 'collects',
      prompt: 'Choose the verb that turns this fragment into a complete sentence.', stimulus: 'Every Tuesday morning, the harbor lab _____ water samples.',
      sentenceBefore: 'Every Tuesday morning, the harbor lab ', sentenceAfter: ' water samples.',
      correct: 'collects', distractors: ['collecting', 'to collect', 'collected by'],
      visualCue: 'Subject (lab) + finite verb (collects)', guidedHint: 'A complete clause needs a main verb matching singular subject "lab".', ruleTitle: 'Complete Clauses Need a Main Verb', ruleBody: 'Singular subject "lab" pairs with finite verb "collects".' }),
    makeMc({ id: 'pu11_gram_2', step: 11, strand: 'fluency', skillCode: 'pu_clause_boundary', skillName: 'Academic Clause Fluency', targetWord: 'Although',
      prompt: 'Which sentence punctuates the introductory dependent clause cleanly?', stimulus: 'Clause fluency check',
      correct: 'Although the fog thickened, the ferry stayed on schedule.', distractors: ['Although the fog thickened. The ferry stayed on schedule.', 'Although, the fog thickened the ferry stayed on schedule.', 'Although the fog thickened the ferry, stayed on schedule.'],
      visualCue: '[Dependent clause], [Independent clause].', guidedHint: 'Place a comma right after an opening dependent clause.', ruleTitle: 'Comma After Opening Dependent Clauses', ruleBody: 'When a sentence starts with Although/Because/While, place a comma before the main clause.' }),
    makeMc({ id: 'pu11_comp_1', step: 11, strand: 'comprehension', skillCode: 'pu_main_idea', skillName: 'Central Idea', targetWord: 'insulation',
      prompt: 'What is the central idea of this short excerpt?', stimulus: 'Adding weather-stripping around older classroom windows cuts winter drafts in half. Schools save heating fuel while keeping desks comfortable on freezing mornings.',
      correct: 'Sealing windows saves fuel and improves comfort.', distractors: ['Replacing windows is the only way to cut drafts.', 'Moving desks saves the most heating fuel.', 'Schools should keep windows open in winter.'],
      visualCue: 'Combine both sentences: lower fuel + higher comfort.', guidedHint: 'Look for the idea that covers ALL sentences, not just one detail.', ruleTitle: 'Central Idea Covers the Whole Excerpt', ruleBody: 'A central idea unites the key cause and result across sentences.' }),
    makeMc({ id: 'pu11_comp_2', step: 11, strand: 'vocabulary', skillCode: 'pu_context_vocab', skillName: 'Context Clues', targetWord: 'conserve',
      prompt: 'In "Motion sensors help schools CONSERVE electricity after hours," CONSERVE means:', stimulus: 'Motion sensors switch empty hallway lights off automatically.',
      correct: 'avoid wasting', distractors: ['use more of', 'produce extra', 'measure exactly'],
      visualCue: 'Turning off empty lights -> saving power.', guidedHint: 'Look at what motion sensors actually do in empty hallways.', ruleTitle: 'Use Cause-Effect Context Clues', ruleBody: 'Switching off unused lights explains conserving (saving) energy.' }),

    // Step 12 (Bridge II)
    makeMc({ id: 'pu12_morph_1', step: 12, strand: 'structural', skillCode: 'pu_root_tract', skillName: 'Latin root tract (pull)', targetWord: 'extract',
      prompt: 'Use the parts of EXTRACT. What will the technician do?', stimulus: 'A technician will extract a sample from the tube.',
      correct: 'pull something out', distractors: ['draw something closer', 'push an object in', 'hold two parts together'],
      visualCue: '[ex = out] + [tract = pull]', guidedHint: 'Think of tractor (pulls) and exit (out).', ruleTitle: 'Root TRACT = Pull or Draw', ruleBody: 'Prefix ex- (out) + tract (pull) means draw out.' }),
    makeMc({ id: 'pu12_morph_2', step: 12, strand: 'vocabulary', skillCode: 'pu_root_port', skillName: 'Latin root port (carry)', targetWord: 'export',
      prompt: 'Which word means "carry goods OUT of a region to sell elsewhere"?', stimulus: 'Local farms ___ apples to other countries.',
      correct: 'export', distractors: ['import', 'support', 'report'],
      visualCue: '[ex = out] + [port = carry]', guidedHint: 'Contrast im- (into) vs ex- (out).', ruleTitle: 'Prefix Changes Root Direction', ruleBody: 'Import carries in; export carries out.' }),
    makeMc({ id: 'pu12_gram_1', step: 12, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_sva_prep', skillName: 'Subject-Verb Agreement Across Phrases', targetWord: 'shows',
      prompt: 'Choose the verb that agrees with the true subject.', stimulus: 'The stack of lab notebooks _____ three weeks of tide readings.',
      sentenceBefore: 'The stack of lab notebooks ', sentenceAfter: ' three weeks of tide readings.',
      correct: 'shows', distractors: ['show', 'are showing', 'were showing'],
      visualCue: 'True subject: [stack] (singular), NOT notebooks.', guidedHint: 'Mentally cross out "of lab notebooks" — "The stack shows".', ruleTitle: 'Ignore Prepositional Phrases Between Subject & Verb', ruleBody: 'The verb agrees with "stack" (singular), not the plural noun inside "of lab notebooks".' }),
    makeMc({ id: 'pu12_gram_2', step: 12, strand: 'fluency', skillCode: 'pu_transition_contrast', skillName: 'Contrast Transitions', targetWord: 'however',
      prompt: 'Which transition accurately signals a CONTRAST between two facts?', stimulus: 'Solar panels cost money up front; _____, they reduce electric bills for decades.',
      correct: 'however', distractors: ['therefore', 'for example', 'similarly'],
      visualCue: 'Up-front cost vs long-term savings = contrast.', guidedHint: 'Up-front cost and long-term savings pull in opposite directions.', ruleTitle: 'Match Transitions to Logic', ruleBody: 'Use however/nevertheless for contrast; therefore for cause-and-effect.' }),
    makeMc({ id: 'pu12_comp_1', step: 12, strand: 'comprehension', skillCode: 'pu_evidence_match', skillName: 'Text Evidence Selection', targetWord: 'evidence',
      prompt: 'Which detail directly supports the claim that rain gardens help city rivers?', stimulus: 'Claim: Rain gardens protect urban waterways.',
      correct: 'Garden roots filter oil from rain runoff.', distractors: ['Garden paths connect riverside parks.', 'Crews plant native grasses in garden beds.', 'Garden signs explain the local river system.'],
      visualCue: 'Filter runoff before storm drains -> protects rivers.', guidedHint: 'Choose the fact that proves environmental water protection, not appearance.', ruleTitle: 'Strong Evidence Directly Proves the Claim', ruleBody: 'Evidence must connect logically to the exact claim.' }),
    makeMc({ id: 'pu12_comp_2', step: 12, strand: 'vocabulary', skillCode: 'pu_vocab_precise', skillName: 'Precision Academic Vocabulary', targetWord: 'feasible',
      prompt: 'In "Engineers checked whether a bike lane was FEASIBLE on the narrow bridge," FEASIBLE means:', stimulus: 'They measured the width and checked the budget before deciding.',
      correct: 'possible in practice', distractors: ['already funded', 'required by local rules', 'popular with cyclists'],
      visualCue: 'Space + budget check -> practical/possible.', guidedHint: 'Engineers test whether a design can actually work.', ruleTitle: 'Check Word Role in Academic Sentences', ruleBody: 'Feasible means achievable and practical under real constraints.' }),

    // Step 13 (Builder I)
    makeMc({ id: 'pu13_morph_1', step: 13, strand: 'structural', skillCode: 'pu_greek_chron', skillName: 'Greek root chron (time)', targetWord: 'chronological',
      prompt: 'What does presenting historical events in CHRONOLOGICAL order mean?', stimulus: 'A museum guide is arranging records of several events.',
      correct: 'in order of time', distractors: ['by the importance of each event', 'in groups by place', 'by the length of each account'],
      visualCue: '[chron = time]', guidedHint: 'Chron appears in chronicle and synchronize (same time).', ruleTitle: 'Greek Root CHRON = Time', ruleBody: 'Chronological order follows time from first event to last.' }),
    makeMc({ id: 'pu13_morph_2', step: 13, strand: 'vocabulary', skillCode: 'pu_greek_geo_bio', skillName: 'Greek Combining Forms', targetWord: 'biodegradable',
      prompt: 'What do the word parts tell you about a BIODEGRADABLE cup?', stimulus: 'The label describes what happens to it after disposal.',
      correct: 'can be broken down by living things', distractors: ['is made from a single living plant', 'must be washed after every use', 'will stay intact in any setting'],
      visualCue: '[bio = life] + [degrade = break down] + [-able]', guidedHint: 'Combine life + break down + able to be.', ruleTitle: 'Decode Science Words with Greek Parts', ruleBody: 'Greek combining forms unlock dozens of STEM terms at once.' }),
    makeMc({ id: 'pu13_gram_1', step: 13, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_subordinate_cause', skillName: 'Subordinating Conjunctions', targetWord: 'Because',
      prompt: 'Choose the conjunction that shows CAUSE and EFFECT clearly.', stimulus: '_____ tidal marshes absorb wave energy, coastal roads flood less during storms.',
      sentenceBefore: '', sentenceAfter: ' tidal marshes absorb wave energy, coastal roads flood less during storms.',
      correct: 'Because', distractors: ['Unless', 'Although', 'Whereas'],
      visualCue: 'Cause (absorb energy) -> Effect (less flooding).', guidedHint: 'Marsh absorption directly causes reduced road flooding.', ruleTitle: 'Subordinating Conjunctions Signal Relationships', ruleBody: 'Because signals cause; although/whereas signal contrast.' }),
    makeMc({ id: 'pu13_gram_2', step: 13, strand: 'fluency', skillCode: 'pu_modifier_clarity', skillName: 'Clear Modifiers', targetWord: 'walking',
      prompt: 'Which revision eliminates the dangling modifier?', stimulus: 'Original: Walking past the pier, the lighthouse beacon flashed brightly.',
      correct: 'Walking past the pier, we saw the light flash.', distractors: ['Walking past the pier, the light caught our eyes.', 'Walking past the pier, a bright flash startled us.', 'Walking past the pier, the fog lifted.'],
      visualCue: 'The person walking MUST come right after the comma.', guidedHint: 'A lighthouse cannot walk — put "our class" right after the comma.', ruleTitle: 'Place the True Subject After an Opening Phrase', ruleBody: 'Make sure the noun right after the comma is the one performing the opening action.' }),
    makeMc({ id: 'pu13_comp_1', step: 13, strand: 'comprehension', skillCode: 'pu_inference', skillName: 'Evidence-Based Inference', targetWord: 'inference',
      prompt: 'What can a reader reasonably infer from this observation?', stimulus: 'After the library extended hours to 8 p.m., evening study rooms filled and library visitors requested later bus service.',
      correct: 'The later hours may have met a need.', distractors: ['The bus schedule changed for the library.', 'All riders reserved study rooms.', 'No one visited during the daytime.'],
      visualCue: 'Later hours -> +28% evening bus riders & 2x reservations.', guidedHint: 'Stick strictly to what the data directly implies.', ruleTitle: 'Ground Every Inference in Text Clues', ruleBody: 'Valid inferences bridge explicit facts without inventing unsupported claims.' }),
    makeMc({ id: 'pu13_comp_2', step: 13, strand: 'vocabulary', skillCode: 'pu_vocab_resilient', skillName: 'Tier-2 Vocabulary (Resilient)', targetWord: 'resilient',
      prompt: 'In "Native dune grass creates a RESILIENT shoreline after winter storms," RESILIENT means:', stimulus: 'Within weeks of a storm, grass grows back and traps sand again.',
      correct: 'able to recover after damage', distractors: ['able to prevent every storm', 'unlikely to change in any conditions', 'easily washed away by waves'],
      visualCue: 'Recovers rapidly after storm surges -> resilient.', guidedHint: 'Notice the phrase "recovers rapidly" in the context sentence.', ruleTitle: 'Verify Shades of Meaning in Context', ruleBody: 'Resilient emphasizes bouncing back and adapting, not being unbreakable.' }),

    // Step 14 (Builder II)
    makeMc({ id: 'pu14_morph_1', step: 14, strand: 'structural', skillCode: 'pu_suffix_tion_ity', skillName: 'Nominalization Suffixes', targetWord: 'clarification',
      prompt: 'Adding suffix -ATION to CLARIFY changes the verb into a noun meaning:', stimulus: 'clarify (verb) -> clarification (noun)',
      correct: 'the act of making something clear', distractors: ['a person who asks for more details', 'the quality of being confusing', 'a reason to withhold an explanation'],
      visualCue: 'verb + -ation -> noun (process/result)', guidedHint: 'Think of explain -> explanation and inform -> information.', ruleTitle: 'Derivational Suffixes Shift Part of Speech', ruleBody: '-ation / -tion turns action verbs into abstract academic nouns.' }),
    makeMc({ id: 'pu14_morph_2', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_significant', skillName: 'Academic Register (Significant)', targetWord: 'significant',
      prompt: 'In this note, what does the writer mean by SIGNIFICANT?', stimulus: 'The drop was significant enough to freeze the water in the pipes.',
      correct: 'important in this setting', distractors: ['equal to the typical change', 'too small to affect the test', 'caused by an error'],
      visualCue: 'sign (mark) + -ificant -> notable / meaningful.', guidedHint: 'In academic writing, significant means notable and meaningful.', ruleTitle: 'Academic Meaning of SIGNIFICANT', ruleBody: 'In research and essays, significant means meaningful and worth noting.' }),
    makeMc({ id: 'pu14_gram_1', step: 14, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_cohesion_concession', skillName: 'Concessive Cohesion', targetWord: 'Nevertheless',
      prompt: 'Select the transition that acknowledges a challenge before stating a positive outcome.', stimulus: 'The survey took three extra weeks to translate into six languages. _____, family participation reached an all-time high.',
      sentenceBefore: 'The survey took three extra weeks to translate into six languages. ', sentenceAfter: ', family participation reached an all-time high.',
      correct: 'Nevertheless', distractors: ['Consequently', 'Specifically', 'Furthermore'],
      visualCue: 'Extra time (challenge) -> record participation (positive contrast).', guidedHint: 'Nevertheless means "even so / in spite of that".', ruleTitle: 'Concessive Transitions Bridge Tension', ruleBody: 'Nevertheless and Nonetheless concede an obstacle while highlighting a contrasting result.' }),
    makeMc({ id: 'pu14_gram_2', step: 14, strand: 'fluency', skillCode: 'pu_parallelism', skillName: 'Parallel Academic Fluency', targetWord: 'analyzing',
      prompt: 'Which sentence uses clean parallel structure?', stimulus: 'Parallelism fluency check',
      correct: 'The lab team excels at measuring rainfall, graphing trends, and comparing sites.', distractors: ['The lab team excels at measuring rainfall, to graph trends, and site comparisons.', 'The lab team excels at measuring rainfall, graphed trends, and comparing sites.', 'The lab team excels at to measure rainfall, graphing trends, and compare sites.'],
      visualCue: 'measuring (-ing), graphing (-ing), comparing (-ing)', guidedHint: 'Match the grammatical form of every item in a list.', ruleTitle: 'Keep Series Items Parallel', ruleBody: 'Matching -ing gerunds (measuring, graphing, comparing) makes academic prose smooth.' }),
    makeMc({ id: 'pu14_comp_1', step: 14, strand: 'comprehension', skillCode: 'pu_author_purpose', skillName: 'Author Craft & Purpose', targetWord: 'objective',
      prompt: 'Why does the author cite both costs and benefits of electric school buses?', stimulus: 'While electric buses require higher initial charging infrastructure, districts report lower routine maintenance and quieter rides along residential streets.',
      correct: 'To weigh tradeoffs in switching buses', distractors: ['To explain how charging stations operate', 'To argue that fuel costs are rising', 'To describe a change to the school route'],
      visualCue: 'Initial cost + lower maintenance = balanced analysis.', guidedHint: 'Notice how both sides are presented calmly with concrete facts.', ruleTitle: 'Analyze Author Craft & Tone', ruleBody: 'Including trade-offs alongside benefits builds credibility and balanced reasoning.' }),
    makeMc({ id: 'pu14_comp_2', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_interpret', skillName: 'Tier-2 Vocabulary (Interpret)', targetWord: 'interpret',
      prompt: 'When a prompt asks you to INTERPRET a graph, you must:', stimulus: 'Weekly ridership rose as the fare decreased.',
      correct: 'explain a pattern in the data', distractors: ['list the labels on both axes', 'copy each point into a table', 'repeat the title word for word'],
      visualCue: 'Interpret = make meaning from evidence.', guidedHint: 'Interpreting goes beyond copying numbers to explaining what they show.', ruleTitle: 'Command Verbs in Academic Prompts', ruleBody: 'Interpret means explain the significance and pattern behind evidence.' }),

    // Step 15 (Stretch I)
    makeMc({ id: 'pu15_morph_1', step: 15, strand: 'structural', skillCode: 'pu_multi_morpheme', skillName: 'Multi-Morpheme Analysis', targetWord: 'unprecedented',
      prompt: 'What does UNPRECEDENTED mean in the report?', stimulus: 'The town recorded an unprecedented number of visitors.',
      correct: 'never known before', distractors: ['regularly repeated', 'able to be predicted', 'recorded in advance'],
      visualCue: '[not] + [gone before]', guidedHint: 'Pre- (before) + ced (go) = went before; un- flips it to never before.', ruleTitle: 'Stack Morphemes Left to Right', ruleBody: 'Prefix un- negates precedent (something that came before).' }),
    makeMc({ id: 'pu15_morph_2', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_corroborate', skillName: 'Disciplinary Vocabulary (Corroborate)', targetWord: 'corroborate',
      prompt: 'In "Tree-ring widths CORROBORATE the 1816 drought recorded in farm diaries," CORROBORATE means:', stimulus: 'The rings were unusually thin that year.',
      correct: 'support with separate evidence', distractors: ['replace with a newer account', 'raise doubts about the facts', 'repeat the exact same wording'],
      visualCue: 'cor- (together) + robor (strength) = strengthen together.', guidedHint: 'Tree rings and farm diaries agree on the same historical drought.', ruleTitle: 'History & Science Term: CORROBORATE', ruleBody: 'Independent lines of evidence corroborate each other when they confirm the same finding.' }),
    makeMc({ id: 'pu15_gram_1', step: 15, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_semicolon_conj_adv', skillName: 'Semicolons & Conjunctive Adverbs', targetWord: '; consequently,',
      prompt: 'Choose the punctuation that joins two independent clauses cleanly.', stimulus: 'The culvert widened tidal flow_____ marsh salinity returned to historic levels.',
      sentenceBefore: 'The culvert widened tidal flow', sentenceAfter: ' marsh salinity returned to historic levels.',
      correct: '; consequently,', distractors: [', consequently,', ' consequently ', '; consequently'],
      visualCue: 'Clause 1 ; consequently, Clause 2', guidedHint: 'A comma alone before "consequently" creates a comma splice.', ruleTitle: 'Use Semicolon + Conjunctive Adverb + Comma', ruleBody: 'Join two complete clauses with "; consequently," or start a new sentence.' }),
    makeMc({ id: 'pu15_gram_2', step: 15, strand: 'fluency', skillCode: 'pu_concise_academic', skillName: 'Concise Academic Syntax', targetWord: 'concise',
      prompt: 'Which sentence expresses the claim most concisely without losing precision?', stimulus: 'The claim is about finding reading gaps early through phonics screening, before the gaps grow.',
      correct: 'Early phonics screening reveals reading gaps before they widen.', distractors: ['Screening reveals gaps.', 'Phonics screening can identify some reading gaps.', 'Early screening for phonics is a way to find reading gaps before they widen.'],
      visualCue: 'Strong subject + active verb (identifies) + direct object.', guidedHint: 'Eliminate wordy fillers like "it is the case that" and "is a thing that".', ruleTitle: 'Active Verbs Create Fluent Academic Prose', ruleBody: 'Replace padded phrases with one clear subject and active verb.' }),
    makeMc({ id: 'pu15_comp_1', step: 15, strand: 'comprehension', skillCode: 'pu_eval_argument', skillName: 'Evaluating Evidence Quality', targetWord: 'empirical',
      prompt: 'Which piece of evidence is strongest for testing a school compost program?', stimulus: 'Goal: Measure whether cafeteria composting lowers landfill trash.',
      correct: 'Compare daily waste weights before and after the change.', distractors: ['Count students who use compost bins during a single week.', 'Ask cafeteria staff whether they prefer the new containers.', 'Measure the volume of compost at the end of the first term.'],
      visualCue: 'Before-and-after weights = direct empirical measurement.', guidedHint: 'Look for direct, measurable before/after evidence tied to landfill trash.', ruleTitle: 'Evaluate Evidence Relevance & Rigor', ruleBody: 'Direct before-and-after measurement outweighs anecdotes or unrelated facts.' }),
    makeMc({ id: 'pu15_comp_2', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_empirical', skillName: 'Disciplinary Vocabulary (Empirical)', targetWord: 'empirical',
      prompt: 'An EMPIRICAL claim is one grounded in:', stimulus: 'The author backed the claim with results from three field trials.',
      correct: 'observations and measurements', distractors: ['an appeal to shared values', 'an assumption about the outcome', 'a prediction with no tests'],
      visualCue: 'Empirical = tested against real observation.', guidedHint: 'Scientists and auditors rely on observable, verifiable data.', ruleTitle: 'Key Research Term: EMPIRICAL', ruleBody: 'Empirical conclusions rest on direct observation or experiment.' }),

    // Step 16 (Stretch II)
    makeMc({ id: 'pu16_morph_1', step: 16, strand: 'structural', skillCode: 'pu_greek_syn', skillName: 'Greek syn- (together) + thesis (put)', targetWord: 'synthesis',
      prompt: 'Using Greek SYN- (together) + THESIS (placing), what is a research SYNTHESIS?', stimulus: 'syn- (together) + thesis (place/put)',
      correct: 'an account integrating several sources', distractors: ['a list of sources arranged by publication date', 'a detailed summary of one article', 'a verbatim collection of separate quotations'],
      visualCue: '[syn = together] + [thesis = place]', guidedHint: 'Photosynthesis puts light + water + CO2 together; reading synthesis integrates sources.', ruleTitle: 'Greek Prefix SYN- / SYM- = Together', ruleBody: 'Synthesis weaves separate findings into one coherent understanding.' }),
    makeMc({ id: 'pu16_morph_2', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_implication', skillName: 'Tier-2 Vocabulary (Implication)', targetWord: 'implication',
      prompt: 'When an analyst examines the IMPLICATIONS of a policy change, they ask:', stimulus: 'The policy would move the school start time by half an hour.',
      correct: 'What could happen as a result?', distractors: ['Who wrote the first proposal?', 'How is the new policy worded?', 'When did the last policy end?'],
      visualCue: 'Implication = what follows logically as a consequence.', guidedHint: 'Think of imply -> what something leads to or suggests.', ruleTitle: 'Nuanced Academic Term: IMPLICATION', ruleBody: 'Implications are the logical consequences or takeaways of a finding or policy.' }),
    makeMc({ id: 'pu16_gram_1', step: 16, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_colon_elaboration', skillName: 'Colons for Academic Elaboration', targetWord: 'one clear principle:',
      prompt: 'Choose the phrasing that uses a colon correctly after a complete clause.', stimulus: 'The district data policy rests on _____ student records never leave district-owned servers.',
      sentenceBefore: 'The district data policy rests on ', sentenceAfter: ' student records never leave district-owned servers.',
      correct: 'one principle:', distractors: ['one principle,', 'one principle;', 'one: principle'],
      visualCue: 'Complete clause before the colon -> explanation after.', guidedHint: 'What comes BEFORE a colon must stand as a complete independent clause.', ruleTitle: 'Complete Clause Before a Colon', ruleBody: 'Never place a colon directly after "including" or "such as"; finish the clause first.' }),
    makeMc({ id: 'pu16_gram_2', step: 16, strand: 'fluency', skillCode: 'pu_hedging_precision', skillName: 'Calibrated Academic Claims', targetWord: 'suggest',
      prompt: 'Which claim uses honest, calibrated scientific wording for a single-semester pilot?', stimulus: 'Three classes tried daily practice. Reading accuracy increased in those classes. No other classes were studied.',
      correct: 'Accuracy rose in the pilot classes this term.', distractors: ['Daily practice makes every class read with perfect accuracy.', 'All readers need exactly this amount of practice.', 'The pilot proved these gains will last.'],
      visualCue: 'Calibrated verb (suggest) + clear scope (participating classes).', guidedHint: 'Strong academic writers match the strength of their claim to the scope of their evidence.', ruleTitle: 'Calibrate Claims to Scope of Evidence', ruleBody: 'Honest academic writing states exact scope and avoids sweeping overclaims.' }),
    makeMc({ id: 'pu16_comp_1', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text', skillName: 'Cross-Text Synthesis', targetWord: 'synthesis',
      prompt: 'How do Source A and Source B fit together?', stimulus: 'Source A: Coastal kelp farms absorb dissolved carbon and shelter juvenile fish. Source B: Maine kelp harvesters note that storms can damage shallow lines unless anchored in deeper coves.',
      correct: 'A gives benefits. B describes a design challenge.', distractors: ['A and B disagree about the effects on young fish.', 'Both reports compare deep and shallow sites.', 'B rules out the benefits described in A.'],
      visualCue: 'Source A (benefit) + Source B (practical constraint) = complementary.', guidedHint: 'Notice Source B does not contradict the benefits — it adds a real-world engineering condition.', ruleTitle: 'Synthesize Complementary Perspectives', ruleBody: 'Identify how each source contributes a distinct angle (benefit, limit, or mechanism).' }),
    makeMc({ id: 'pu16_comp_2', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_criteria', skillName: 'Tier-2 Vocabulary (Criteria)', targetWord: 'criteria',
      prompt: 'Before selecting reading materials, a committee sets clear CRITERIA. Criteria are:', stimulus: 'The committee agrees to use accuracy, readability and relevance.',
      correct: 'standards for judging options', distractors: ['examples of earlier decisions', 'preferences of one reviewer', 'results of a final vote'],
      visualCue: 'Criterion (singular) -> criteria (plural) = standards.', guidedHint: 'Rubrics list the criteria used to evaluate quality.', ruleTitle: 'Academic Plural: CRITERION / CRITERIA', ruleBody: 'Criteria are the transparent standards used to make informed judgments.' }),
  ];

  // These short classroom stories are fictional. Each form pairs an
  // interpretation with a separate request to locate supporting evidence.
  // Two short tasks at each secondary step. Keep evidence about the skill
  // sampled rather than using a punctuation choice as a fluency measure.
  var POWERUP_PLACEMENT_ITEMS = [
    { id: 'pl_11a', step: 11, strand: 'structural', area: 'word_study',
      stimulus: 'Heavy rain may disrupt the ferry service.',
      prompt: 'What does disrupt mean here?',
      choices: ['interrupt regular service', 'restore the usual timetable', 'speed up the ferry crossing', 'announce a revised schedule'], answer: 0 },
    { id: 'pl_11b', step: 11, strand: 'structural', area: 'grammar',
      stimulus: 'While the tide rose rapidly, ___',
      prompt: 'Which ending makes a complete sentence?',
      choices: ['the crew tying up the boats.', 'the crew tied up the boats.', 'with the boats tied together.', 'tying the boats to the pier.'], answer: 1 },
    { id: 'pl_12a', step: 12, strand: 'structural', area: 'grammar',
      stimulus: 'The crate of tiles ___ beside the kiln.',
      prompt: 'Which verb agrees with the subject?',
      choices: ['rest', 'were resting', 'rests', 'have rested'], answer: 2 },
    { id: 'pl_12b', step: 12, strand: 'comprehension', area: 'comprehension',
      stimulus: 'Only the library stayed open after six. When the study group arrived at seven, the gym and café were dark.',
      prompt: 'Where could the group meet indoors at seven?',
      choices: ['In the café', 'In the gym', 'In either the gym or café', 'In the library'], answer: 3 },
    { id: 'pl_13a', step: 13, strand: 'structural', area: 'word_study',
      stimulus: 'A geothermal plant supplies heat to the town. Geo means earth and therm means heat.',
      prompt: 'Where does this plant get the heat?',
      choices: ['From coal stored in a boiler room', 'From sunlight on a rooftop panel', 'From below the ground', 'From air above a paved road'], answer: 2 },
    { id: 'pl_13b', step: 13, strand: 'comprehension', area: 'comprehension',
      stimulus: 'Morning bike counts rose after covered racks opened at the station. Bus service also changed that week.',
      prompt: 'Which conclusion does this note support?',
      choices: ['More riders cycled, but the cause is uncertain.', 'The new racks alone caused the increase in cycling.', 'The bus changes caused more people to ride bicycles.', 'Riders stopped using the bus after the racks opened.'], answer: 0 },
    { id: 'pl_14a', step: 14, strand: 'structural', area: 'grammar',
      stimulus: 'Checking the tide chart, ___',
      prompt: 'Which ending makes the person doing the checking clear?',
      choices: ['the ferry left the harbor early.', 'departure was set for early morning.', 'the harbor appeared to be calm.', 'the captain chose an earlier sailing.'], answer: 3 },
    { id: 'pl_14b', step: 14, strand: 'vocabulary', area: 'word_study',
      stimulus: 'A profile calls the engineer frugal because she repairs switches instead of discarding them.',
      prompt: 'How would replacing frugal with stingy affect the tone?',
      choices: ['It would praise her repair skills.', 'It would criticize her thrift.', 'It would emphasize her generosity.', 'It would soften the criticism of her.'], answer: 1 },
    { id: 'pl_15a', step: 15, strand: 'structural', area: 'grammar',
      stimulus: 'The marsh flooded ___ the boardwalk remained open.',
      prompt: 'Which choice correctly joins the two complete thoughts?',
      choices: [', however,', ' however ', ', yet', ' despite'], answer: 2 },
    { id: 'pl_15b', step: 15, strand: 'vocabulary', area: 'word_study',
      stimulus: 'A bilingual museum guide revised an autobiography for young readers.',
      prompt: 'Which fact does the structure of autobiography tell you?',
      choices: ['It describes two people working together.', 'Its author tells their own life story.', 'Its author writes a history of the museum.', 'It presents the same account in two languages.'], answer: 1 },
    { id: 'pl_16a', step: 16, strand: 'comprehension', area: 'comprehension',
      stimulus: 'Volunteers at one school logged less food waste in April than in March. The school installed a share table in April and held fewer lunches.',
      prompt: 'Which claim respects the limits of these data?',
      choices: ['The table caused the entire reduction in waste.', 'Fewer lunches caused the entire reduction in waste.', 'A share table will reduce food waste at every school.', 'Waste fell, but the two changes are hard to separate.'], answer: 3 },
    { id: 'pl_16b', step: 16, strand: 'comprehension', area: 'comprehension',
      stimulus: 'One report says a canopy can shade a bus stop immediately. A second says trees shade a wider area once they mature.',
      prompt: 'Which plan draws on both reports?',
      choices: ['Install a canopy while new trees grow.', 'Wait for mature trees before adding a canopy.', 'Use a canopy to make the trees grow faster.', 'Plant new trees for immediate shade at the stop.'], answer: 0 },
  ];

  function getPlacementItemsForStep(step) {
    return POWERUP_PLACEMENT_ITEMS.filter(function (q) { return q.step === Number(step); });
  }

  function story(step, form, title, sentences, question, choices, evidence, index) {
    return {
      step: step, form: form, title: title, sentences: sentences, passage: sentences.join(' '),
      questions: [
        { kind: 'mc', prompt: question, choices: choices, answer: 0 },
        { kind: 'evidence_click', prompt: evidence, evidenceIndex: index }
      ]
    };
  }

  var POWERUP_CAPSTONES = {
    11: story(11, 'A', 'Rebuilding the Urban Tree Canopy', [
      'At Pine Street School, Jae compared two sections of sidewalk at noon.',
      'Pavement under the oaks felt cool, and puddles near the tree beds drained faster after a shower.',
      'The class planted three more trees and took turns watering them during the dry summer.'
    ], 'Which two observations explain the class’s decision to plant more trees?',
    ['Cooler pavement and faster drainage', 'Drier weather and a longer growing season', 'Deeper puddles and a cooler breeze'],
    'Choose the sentence that describes how students cared for the new trees.', 2),
    12: story(12, 'A', 'A Trap That Can Open', [
      'In her model lobster trap, Inez cut an opening wide enough for small lobsters to crawl out.',
      'A cotton thread held a second panel shut until the thread broke down in water.',
      'If a trap was lost at sea, the panel could eventually swing open and release the remaining catch.'
    ], 'What problem was the cotton thread meant to solve?',
    ['A lost trap could keep animals inside.', 'Small lobsters needed a larger entrance.', 'A loose panel might close before the trap filled.'],
    'Choose the sentence that explains how small lobsters could escape right away.', 0),
    13: story(13, 'A', 'Reading History Inside Ice Cores', [
      'Each year of snowfall added a layer above the older snow in the class model of an ice core.',
      'Lena drew a stripe of dark ash midway up the model and placed a recent storm near the top.',
      'A separate lake sediment record showed ash from the same eruption, giving her team a second way to date that layer.'
    ], 'Why did Lena place the recent storm near the top?',
    ['New snow collected over older layers.', 'Ash floated upward after each storm.', 'Lake records listed new events first.'],
    'Choose the sentence that describes a second source of evidence.', 2),
    14: story(14, 'A', 'Listening Across Languages', [
      'When our class recorded a bilingual radio play, we disagreed about how two names sounded.',
      'We asked each speaker to say their own name slowly, then at the pace they used in conversation.',
      'Comparing those recordings helped the cast hear differences that a spelling guide alone had missed.'
    ], 'What does the narrator want readers to learn?',
    ['Recordings can clarify sounds that spelling leaves unclear.', 'A spelling guide alone can settle how to say each name.', 'Each actor should read at the same pace in a radio play.'],
    'Choose the sentence that explains how the cast collected its examples.', 1),
    15: story(15, 'A', 'Evaluating School Solar Microgrids', [
      'A student team studied electricity bills before and after its school installed solar panels.',
      'The first annual bill fell by twelve percent, but the building had also closed for six weeks of renovations.',
      'The team requested bills from a year with a comparable number of school days before estimating the savings from solar power.'
    ], 'Which claim can the team defend with its current records?',
    ['The bill fell, but the reason is still unclear.', 'The panels cut the bill by exactly twelve percent.', 'The closure explains the whole reduction.'],
    'Choose the sentence that proposes a fairer comparison.', 2),
    16: story(16, 'A', 'Two Views of a Transit Change', [
      'Riverton’s bus logs showed that more riders boarded at the market after a new crossing opened.',
      'In interviews, several riders said the crossing made the stop easier to reach, while others cited a new evening route.',
      'The transit board had introduced the evening service during the same week as the crossing.'
    ], 'What conclusion takes account of both the logs and the interviews?',
    ['Ridership rose, and two changes may have contributed.', 'The crossing alone accounts for the increase in riders.', 'The interviews establish which change attracted more riders.'],
    'Choose the sentence that establishes the timing of the two changes.', 2)
  };

  var MORE_STORIES = {
    11: [
      story(11, 'B', 'The Cart with One Bad Wheel', [
        'Every time the library cart turned, its back wheel squeaked and jammed.',
        'Dev turned the cart over and unwound a long piece of yarn from the axle.',
        'On the next trip the full cart rolled around the corner without a sound.'
      ], 'What probably caused the problem with the wheel?',
      ['Yarn wrapped around the axle.', 'A heavy stack of books tipped over.', 'Dev carried too few books.'],
      'Choose the sentence that shows the repair worked.', 2),
      story(11, 'C', 'Practice After Dark', [
        'When the field lights failed, our coach moved practice to the gym.',
        'The gym floor was too small for a full game, so we practiced short passes in pairs.',
        'On Saturday, I spotted a teammate close by and passed just before a defender reached me.'
      ], 'Which detail connects the practice session to Saturday’s game?',
      ['The player used a short pass under pressure.', 'The defender switched on the field lights.', 'The whole team played a full game in the gym.'],
      'Choose the sentence that explains why the team changed locations.', 0)
    ],
    12: [
      story(12, 'B', 'A Window for the Stage Crew', [
        'Behind the curtain, Ana could hear the music but could not see the dancers.',
        'She cut a small viewing slot in a spare panel and covered it with dark mesh.',
        'During rehearsal, she watched the final jump through the slot and lowered the backdrop on cue.'
      ], 'What did the new panel allow Ana to do?',
      ['Time a scene change to the final jump', 'Make the music louder on stage', 'Replace the moving backdrop with a curtain'],
      'Choose the sentence that describes the original obstacle.', 0),
      story(12, 'C', 'A Second Life for Banners', [
        'A shop gave our sewing club a stack of old street banners.',
        'To test the fabric, we made two bags and filled both with heavy library books.',
        'Only the bag with an extra row of stitches held together, so we reinforced every seam on the next batch.'
      ], 'What does “reinforced” mean in this report?',
      ['Made stronger', 'Took apart', 'Measured again'],
      'Choose the sentence that describes what the club did to compare the bags.', 1)
    ],
    13: [
      story(13, 'B', 'The Photograph in the Clock Shop', [
        'An undated photograph showed a clock shop with a newly painted sign.',
        'An invoice placed the sign’s installation in May, and a July newspaper described the shop’s demolition.',
        'Both documents came from the same year, although neither mentioned the photograph.'
      ], 'What can a historian infer from the two records?',
      ['The photo likely dates from May through July.', 'The shop had already been demolished before May.', 'The photo appeared in the newspaper on the day it was taken.'],
      'Choose the sentence that sets both limits on the date.', 1),
      story(13, 'C', 'Finding the Lost Stream', [
        'An old map traced a stream through a field that is now a parking lot.',
        'Residents recalled a footbridge, but they disagreed about its location.',
        'A road crew then uncovered a stone channel along the route shown on the map.'
      ], 'How does the crew’s discovery affect the map’s credibility?',
      ['It supplies physical evidence for the mapped route.', 'It proves each resident remembered the exact same spot.', 'It dates the construction of the footbridge.'],
      'Choose the sentence that explains why interviews alone left a question open.', 1)
    ],
    14: [
      story(14, 'B', 'Whose Name Goes on the Map?', [
        'The editor wanted to print only the official name of each city park.',
        'Our neighborhood library files included another name for the riverside park, one the rowing club had used for decades.',
        'We printed both names and added a short note about where each one came from.'
      ], 'Which editorial principle does the narrator’s decision illustrate?',
      ['Explain the origins of different local names.', 'Use local names in place of official records.', 'Use only official names on printed maps.'],
      'Choose the sentence that gives evidence for the alternative name.', 1),
      story(14, 'C', 'One More Empty Chair', [
        'At each rehearsal, the director left an empty chair in the front row.',
        '“That is for someone who has never heard the story,” she reminded us whenever our jokes depended on private memories.',
        'By opening night, even my little brother could explain why the missing key mattered.'
      ], 'What does the empty chair represent?',
      ['A reminder to think about new listeners', 'A seat saved for a particular member of the cast', 'A warning that ticket sales were slow'],
      'Choose the sentence that suggests the revisions helped a new listener.', 2)
    ],
    15: [
      story(15, 'B', 'Who Answered the Survey?', [
        'To decide whether the library should open earlier, the council surveyed people waiting outside before opening time.',
        'Ninety of the hundred respondents favored the change.',
        'The student newspaper proposed collecting responses at midday and in the evening as well.'
      ], 'Why should the council be cautious about applying the result to all visitors?',
      ['The sample favored people already arriving early.', 'The number of supporters was lower than the number opposed.', 'The newspaper had already surveyed every evening visitor.'],
      'Choose the sentence that identifies how the sample was selected.', 0),
      story(15, 'C', 'The Jacket Trial', [
        'The outdoor club compared two jacket fabrics by pouring equal amounts of water over each sample.',
        'One fabric remained dry underneath, but the team had tested only a single piece of each material.',
        'Before placing a large order, the club repeated the trial with samples from four different batches.'
      ], 'What did testing several batches help the club evaluate?',
      ['Whether the first result held across several batches', 'Which company offered the best price for a large order', 'Whether the jackets were comfortable on a hike'],
      'Choose the sentence that describes the controlled amount in the first trial.', 0)
    ],
    16: [
      story(16, 'B', 'An Apparent Contradiction', [
        'The ticket office reported twice as many museum visits this spring as last spring.',
        'The membership desk reported almost no change in the number of different visitors.',
        'A spring pass introduced in March allowed each holder to enter again without buying a new ticket.'
      ], 'How could both reports be accurate?',
      ['Many of the same people may have returned more often.', 'Both offices counted only first-time visitors.', 'The membership desk must have left out half the visitors.'],
      'Choose the sentence that identifies the measure the membership desk used.', 1),
      story(16, 'C', 'The View from the Back Row', [
        'Our sound meter recorded nearly identical volume levels at the front and back of the auditorium.',
        'In the audience survey, however, people near the rear doors reported missing parts of the dialogue.',
        'A rehearsal log noted that a passing train had rattled those doors during two quiet scenes.'
      ], 'Which conclusion respects the limits of all three sources?',
      ['Similar volume levels can mask brief losses of clarity.', 'The meter readings show every line was clear in the rear.', 'The survey proves trains caused every missed word.'],
      'Choose the sentence that offers a possible explanation for the survey responses.', 2)
    ]
  };

  // ==================== 4. LIVE POWERUP MULTI-BANK ADAPTER (STEPS 11-16) ====================
  function generatePowerUpItemsForStep(step, options) {
    var s = Math.round(Number(step) || 11);
    if (s < 11 || s > 16) return [];
    var opts = options || {};
    var out = POWERUP_ITEMS.filter(function (it) { return it.step === s; });
    var deep = root && root.AlloReadingPathwayDeepBanks;
    var gen = root && root.AlloReadingPathwayGenerators;
    if (!deep && typeof require === 'function') { try { deep = require('./packets_pathway_deep_banks.js'); } catch (_) {} }
    if (!gen && typeof require === 'function') { try { gen = require('./packets_pathway_generators.js'); } catch (_) {} }
    if (deep && deep.getReadingPairs) out = out.concat(deep.getReadingPairs(s));

    // Map Steps 11-12 -> bridge, 13-14 -> builder, 15-16 -> stretch across existing Grammar, Morphology & Comp banks
    var mappedGramStep = s <= 12 ? 8 : (s <= 14 ? 9 : 10);
    var mappedCompStep = s <= 12 ? 8 : (s <= 14 ? 9 : 10);
    var morphZone = s <= 12 ? 'bridge' : (s <= 14 ? 'builder' : 'advanced');

    if (gen && opts.morphBank) {
      gen.generateFromMorphologyBank(opts.morphBank, 10, { seed: String(opts.seed || 'pu') + ':s' + s, limit: 12, zone: morphZone }).forEach(function (it) {
        out.push(Object.assign({}, it, { id: 'pu_s' + s + '_' + it.id, step: s }));
      });
    }
    if (deep && opts.grammarBank) {
      deep.generateFromGrammarBank(opts.grammarBank, mappedGramStep, { seed: String(opts.seed || 'pu') + ':g' + s, limit: 12 }).forEach(function (it) {
        out.push(Object.assign({}, it, { id: 'pu_s' + s + '_' + it.id, step: s }));
      });
    }
    if (deep && opts.compBank) {
      deep.generateFromCompBank(opts.compBank, mappedCompStep, { seed: String(opts.seed || 'pu') + ':c' + s, limit: 10 }).forEach(function (it) {
        out.push(Object.assign({}, it, { id: 'pu_s' + s + '_' + it.id, step: s }));
      });
    }
    return out;
  }

  // ==================== 5. CALM PURE-DOM SVG STORYBOOK WORLD SCENES (STEPS 1-16) ====================
  var WORLD_PALETTES = {
    1: { title: 'Listening Meadow', sky: '#e0f2fe', hill1: '#86efac', hill2: '#22c55e', accent: '#f59e0b' },
    2: { title: 'Sound Brook', sky: '#dbeafe', hill1: '#6ee7b7', hill2: '#059669', accent: '#0284c7' },
    3: { title: 'Short-Vowel Cottage', sky: '#fef3c7', hill1: '#a7f3d0', hill2: '#16a34a', accent: '#ea580c' },
    4: { title: 'Digraph Lanterns', sky: '#e0e7ff', hill1: '#99f6e4', hill2: '#0f766e', accent: '#f59e0b' },
    5: { title: 'Blend Pine Trail', sky: '#dcfce7', hill1: '#6ee7b7', hill2: '#15803d', accent: '#0369a1' },
    6: { title: 'Silent-e Lake', sky: '#cffafe', hill1: '#93c5fd', hill2: '#1d4ed8', accent: '#f59e0b' },
    7: { title: 'Vowel-Team Harbor', sky: '#e0f2fe', hill1: '#7dd3fc', hill2: '#0369a1', accent: '#ea580c' },
    8: { title: 'Pattern Lighthouse', sky: '#ede9fe', hill1: '#c4b5fd', hill2: '#4338ca', accent: '#f59e0b' },
    9: { title: 'Syllable Observatory', sky: '#e0e7ff', hill1: '#a5b4fc', hill2: '#3730a3', accent: '#10b981' },
    10: { title: 'Word-Parts Summit', sky: '#fef9c3', hill1: '#86efac', hill2: '#0f766e', accent: '#4338ca' },
  };

  function buildWorldSceneSvg(doc, step, unitsDone, totalUnits, isCardsSkin) {
    if (!doc || typeof doc.createElementNS !== 'function') return null;
    var s = Math.max(1, Math.min(16, Math.round(Number(step) || 1)));
    var done = Math.max(0, Math.min(totalUnits || 5, Number(unitsDone) || 0));
    var total = Math.max(1, Number(totalUnits) || 5);
    var ns = 'http://www.w3.org/2000/svg';
    var mk = function (tag, attrs, text) {
      var n = doc.createElementNS(ns, tag);
      if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      if (text != null) n.textContent = String(text);
      return n;
    };

    // Mature PowerUp / Cards skin constellation bar (Steps 11-16 or Cards skin)
    if (s >= 11 || isCardsSkin) {
      var svgC = mk('svg', { viewBox: '0 0 560 74', class: 'pw-world-svg', role: 'img', 'aria-label': 'Step ' + s + ' unit progress: ' + done + ' of ' + total + ' units complete' });
      svgC.appendChild(mk('rect', { x: 0, y: 0, width: 560, height: 74, rx: 12, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 1.5 }));
      svgC.appendChild(mk('line', { x1: 56, y1: 36, x2: 504, y2: 36, stroke: '#cbd5e1', 'stroke-width': 3 }));
      // Highlight current active unit ring (next unlit lantern)
      for (var i = 0; i < total; i += 1) {
        var cx = 56 + Math.round((448 / Math.max(1, total - 1)) * i);
        var lit = i < done;
        var active = i === done && done < total;
        if (active) {
          svgC.appendChild(mk('circle', { cx: cx, cy: 36, r: 20, fill: '#e0e7ff', opacity: 0.9 }));
        }
        svgC.appendChild(mk('circle', { cx: cx, cy: 36, r: 15, fill: lit ? '#3730a3' : '#ffffff', stroke: lit || active ? '#3730a3' : '#94a3b8', 'stroke-width': active ? 3 : 2.5 }));
        svgC.appendChild(mk('text', { x: cx, y: 41, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 'bold', fill: lit ? '#ffffff' : (active ? '#3730a3' : '#475569') }, lit ? '✓' : String(i + 1)));
      }
      return svgC;
    }

    // Calm Illustrated Storybook Nature World with 5 glowing lanterns (Steps 1-10 in Cottage skin)
    var pal = WORLD_PALETTES[s] || WORLD_PALETTES[1];
    var svg = mk('svg', { viewBox: '0 0 560 112', class: 'pw-world-svg', role: 'img', 'aria-label': pal.title + ' — ' + done + ' of ' + total + ' unit lanterns lit' });
    svg.appendChild(mk('rect', { x: 0, y: 0, width: 560, height: 112, rx: 14, fill: pal.sky }));
    svg.appendChild(mk('circle', { cx: 492, cy: 28, r: 16, fill: '#f59e0b', opacity: 0.85 }));
    svg.appendChild(mk('ellipse', { cx: 160, cy: 112, rx: 220, ry: 52, fill: pal.hill1 }));
    svg.appendChild(mk('ellipse', { cx: 420, cy: 118, rx: 230, ry: 54, fill: pal.hill2 }));
    svg.appendChild(mk('path', { d: 'M 46 72 Q 280 56 514 72', fill: 'none', stroke: '#0f766e', opacity: 0.45, 'stroke-width': 3, 'stroke-dasharray': '7 5' }));
    for (var u = 0; u < total; u += 1) {
      var lx = 68 + Math.round((424 / Math.max(1, total - 1)) * u);
      var ly = 64 - (u % 2 === 0 ? 4 : -4);
      var isLit = u < done;
      var isActive = u === done && done < total;
      if (isLit || isActive) {
        svg.appendChild(mk('circle', { cx: lx, cy: ly, r: 20, fill: isLit ? '#fef08a' : '#ffffff', opacity: isLit ? 0.7 : 0.65 }));
      }
      svg.appendChild(mk('circle', { cx: lx, cy: ly, r: 13, fill: isLit ? pal.accent : '#ffffff', stroke: isLit ? '#92400e' : (isActive ? '#3730a3' : '#475569'), 'stroke-width': isActive ? 3 : 2 }));
      svg.appendChild(mk('text', { x: lx, y: ly + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: isLit ? '#ffffff' : (isActive ? '#3730a3' : '#334155') }, isLit ? '★' : String(u + 1)));
    }
    svg.appendChild(mk('text', { x: 16, y: 24, 'font-size': 13, 'font-weight': 'bold', fill: '#0f172a' }, 'Step ' + s + ' · ' + pal.title));
    return svg;
  }

  function getPowerUpMilestone(step) {
    var s = Math.round(Number(step) || 11);
    for (var i = 0; i < POWERUP_MILESTONES.length; i += 1) {
      if (POWERUP_MILESTONES[i].step === s) return POWERUP_MILESTONES[i];
    }
    return null;
  }

  function getPowerUpCapstone(step) {
    var s = Math.round(Number(step) || 11);
    return POWERUP_CAPSTONES[s] || null;
  }

  function getPowerUpCapstones(step) {
    var first = getPowerUpCapstone(step);
    return first ? [first].concat(MORE_STORIES[first.step] || []) : [];
  }

  // ==================== 6. HIGH SCHOOL HI-LO PASSAGES (30 TEEN/YOUNG-ADULT ARTICLES × 3 POWERUP STRANDS = 90 ITEMS) ====================
  // High-interest, accessible secondary articles spanning Maine & real-world adolescent interests.
  // Each passage pairs Word Study (Latin/Greek morphology), Grammar & Sentence Combining, and
  // Evidence-Based Comprehension with deterministic 3-step error-branching scaffolding.
  function makeHiLoStrand(cfg) {
    var choices = shuffle([cfg.correct].concat(cfg.distractors.slice(0, 3)), cfg.id + ':mc');
    var guidedPair = shuffle([cfg.correct, cfg.distractors[0]], cfg.id + ':g');
    var checkPair = shuffle([cfg.checkCorrect, cfg.checkDistractor], cfg.id + ':ck');
    var out = {
      id: cfg.id,
      source: 'powerup_hilo',
      itemType: cfg.itemType || 'mc',
      step: cfg.step,
      strand: cfg.strand,
      powerUpStrand: cfg.powerUpStrand,
      skillCode: cfg.skillCode,
      skillName: cfg.skillName,
      standardTag: cfg.standardTag,
      targetWord: cfg.targetWord || '',
      prompt: cfg.prompt,
      stimulus: cfg.stimulus,
      choices: choices,
      answer: choices.indexOf(cfg.correct),
      guidedChoices: guidedPair,
      guidedAnswer: guidedPair.indexOf(cfg.correct),
      visualCue: cfg.visualCue,
      guidedHint: cfg.guidedHint,
      scaffolding: {
        step1Standard: {
          mode: 'standard',
          prompt: cfg.prompt,
          choices: choices,
          answer: choices.indexOf(cfg.correct),
        },
        step2GuidedSupport: {
          mode: 'guided_support',
          visualCue: cfg.visualCue,
          hint: cfg.guidedHint,
          choices: guidedPair,
          answer: guidedPair.indexOf(cfg.correct),
        },
        step3DirectInstruction: {
          mode: 'direct_instruction',
          ruleTitle: cfg.ruleTitle,
          ruleBody: cfg.ruleBody,
          clue: cfg.diClue || cfg.guidedHint,
          workedExample: {
            target: cfg.targetWord || cfg.correct,
            breakdown: cfg.visualCue,
            explanation: cfg.ruleBody,
          },
          masteryCheck: {
            prompt: cfg.checkPrompt,
            stimulus: cfg.checkStimulus,
            choices: checkPair,
            answer: checkPair.indexOf(cfg.checkCorrect),
          },
        },
      },
      microLesson: {
        ruleTitle: cfg.ruleTitle,
        ruleBody: cfg.ruleBody,
        workedExamples: [{ word: cfg.targetWord || cfg.correct, breakdown: cfg.visualCue, cue: cfg.diClue || cfg.guidedHint }],
        checkPrompt: cfg.checkPrompt,
        checkStimulus: cfg.checkStimulus,
        checkChoices: checkPair,
        checkAnswer: checkPair.indexOf(cfg.checkCorrect),
      },
    };
    if (cfg.morphemes) out.morphemes = cfg.morphemes;
    if (cfg.baseSentences) out.baseSentences = cfg.baseSentences;
    if (cfg.chunks) {
      out.chunks = cfg.chunks;
      out.expectedOrder = cfg.chunks.slice();
      out.shuffledChunks = shuffle(cfg.chunks.concat(cfg.distractorChunk ? [cfg.distractorChunk] : []), cfg.id + ':chunks');
    }
    if (cfg.distractorChunk) out.distractorChunk = cfg.distractorChunk;
    if (cfg.combinedModel) out.combinedModel = cfg.combinedModel;
    if (typeof cfg.evidenceSentenceIndex === 'number') out.evidenceSentenceIndex = cfg.evidenceSentenceIndex;
    if (cfg.evidencePrompt) out.evidencePrompt = cfg.evidencePrompt;
    return out;
  }

  function buildHiLoPassage(def) {
    var passageText = def.sentences.join(' ');
    var wordCount = passageText.split(/\s+/).filter(Boolean).length;
    return {
      id: def.id,
      step: def.step,
      track: def.track,
      topic: def.topic,
      title: def.title,
      interestBand: 'High School / Secondary',
      readabilityBand: 'Accessible Hi-Lo',
      wordCount: wordCount,
      standardTags: [def.wordStudy.standardTag, def.grammar.standardTag, def.comprehension.standardTag],
      sentences: def.sentences,
      passage: passageText,
      wordStudy: makeHiLoStrand(Object.assign({ step: def.step, strand: 'structural', powerUpStrand: 'word_study' }, def.wordStudy)),
      grammar: makeHiLoStrand(Object.assign({ step: def.step, strand: 'structural', powerUpStrand: 'grammar' }, def.grammar)),
      comprehension: makeHiLoStrand(Object.assign({ step: def.step, strand: 'comprehension', powerUpStrand: 'comprehension' }, def.comprehension)),
    };
  }

  var HILO_PASSAGES = [
    // 1. Maine Marine Trades & Boatbuilding (Step 11 · Bridge I)
    buildHiLoPassage({
      id: 'hilo_marine_trades',
      step: 11,
      track: 'bridge',
      topic: 'Maine Marine Trades & Boatbuilding',
      title: 'Steam-Bending Cedar on the Bath Waterfront',
      sentences: [
        'At dawn in a Maine boatshop, apprentices slide white-cedar ribs into a cedar steam box until the wood turns pliable.',
        'Working fast before the timber cools, two builders clamp each rib tightly along the hull mold and fasten it with bronze rivets.',
        'Every measurement counts because an uneven frame weakens the boat against winter swells in Casco Bay.',
        'Graduates of coastal marine-trades apprenticeships move into paid shipyard roles building lobster boats, fiberglass hulls, and hybrid electric ferries.'
      ],
      wordStudy: {
        id: 'hilo_01_ws',
        skillCode: 'pu_prefix_re',
        skillName: 'Prefix re- + Latin Root (Marine Trades)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'reinforce',
        morphemes: [
          { part: 're-', role: 'prefix', meaning: 'again or back' },
          { part: 'in-', role: 'prefix', meaning: 'into or make' },
          { part: 'force', role: 'root', meaning: 'strength' }
        ],
        prompt: 'A boatbuilder must REINFORCE the transom before mounting a heavy outboard motor. Using its word parts, what does REINFORCE mean?',
        stimulus: 're- (again) + in- (make) + force (strength)',
        correct: 'add extra strength to a structure',
        distractors: ['strip old paint off a surface', 'measure the length of a wooden beam', 'replace bronze rivets with light glue'],
        visualCue: '[re- = again] + [in- = make] + [force = strength]',
        guidedHint: 'Combine the root force (strength) with re- (again) to see what happens to the hull.',
        ruleTitle: 'Break Academic Words into Prefix + Root',
        ruleBody: 'Prefixes shift the direction or intensity of a Latin root. Re- + in- + force literally means put strength back into something.',
        diClue: 'Ask: What does the root force mean? Add re- to build strength again.',
        checkPrompt: 'What does it mean to REBUILD a damaged skiff?',
        checkStimulus: 're- + build',
        checkCorrect: 'construct it again',
        checkDistractor: 'sell it to a new owner',
      },
      grammar: {
        id: 'hilo_01_gr',
        skillCode: 'pu_clause_boundary',
        skillName: 'Sentence Combining with Subordinating Clauses',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'Before',
        baseSentences: [
          'The cedar timber cools quickly.',
          'Apprentices clamp each rib tightly to the hull mold.'
        ],
        chunks: ['Before the cedar timber cools,', 'apprentices clamp each rib', 'tightly to the hull mold.'],
        distractorChunk: 'because cooling makes wood soft',
        combinedModel: 'Before the cedar timber cools, apprentices clamp each rib tightly to the hull mold.',
        prompt: 'Which combined sentence connects the two boatshop ideas cleanly with an opening time clause?',
        stimulus: 'Base 1: The cedar timber cools quickly. Base 2: Apprentices clamp each rib tightly to the hull mold.',
        correct: 'Before the cedar timber cools, apprentices clamp each rib tightly to the hull mold.',
        distractors: [
          'Before the cedar timber cools. Apprentices clamp each rib tightly to the hull mold.',
          'Before, the cedar timber cools apprentices clamp each rib tightly to the hull mold.',
          'The cedar timber cools before, apprentices clamp each rib tightly to the hull mold.'
        ],
        visualCue: '[Dependent time clause], [Complete main clause].',
        guidedHint: 'Start with the time clause "Before the cedar timber cools," and place a comma before the main clause.',
        ruleTitle: 'Combine Clauses with a Comma After an Opening Dependent Clause',
        ruleBody: 'When a dependent clause begins a sentence (Before..., When..., Although...), a single comma separates it from the main clause.',
        diClue: 'Check both halves: the second half must stand on its own as a complete sentence.',
        checkPrompt: 'Which combined sentence is punctuated accurately?',
        checkStimulus: 'While the steam box heated / the crew sorted bronze rivets.',
        checkCorrect: 'While the steam box heated, the crew sorted bronze rivets.',
        checkDistractor: 'While the steam box heated. The crew sorted bronze rivets.',
      },
      comprehension: {
        id: 'hilo_01_cp',
        skillCode: 'pu_main_idea',
        skillName: 'Evidence-Based Inference (Marine Trades)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'precision',
        prompt: 'Why must apprentices work rapidly right after pulling cedar ribs out of the steam box?',
        stimulus: 'Refer to the passage "Steam-Bending Cedar on the Bath Waterfront."',
        correct: 'The wood loses its flexibility as it cools, making tight shaping harder.',
        distractors: [
          'Bronze rivets rust immediately if exposed to steam in the shop.',
          'Shipyard supervisors prohibit measuring wood after sunrise.',
          'Hybrid electric ferries do not use curved hull frames.'
        ],
        evidenceSentenceIndex: 1,
        evidencePrompt: 'Select the sentence showing why speed matters right after steaming.',
        visualCue: 'Sentence 1 (turns pliable) + Sentence 2 (working fast before timber cools).',
        guidedHint: 'Link "turns pliable" in Sentence 1 with "before the timber cools" in Sentence 2.',
        ruleTitle: 'Connect Cause Across Adjacent Sentences',
        ruleBody: 'When a writer explains a step in a trade, link the material property in one sentence to the action in the next.',
        diClue: 'Reread Sentences 1 and 2 together to see what changes when the cedar cools.',
        checkPrompt: 'Which detail explains why uneven measurements matter on a Maine boat?',
        checkStimulus: 'Sentence 3: Every measurement counts because an uneven frame weakens the boat against winter swells in Casco Bay.',
        checkCorrect: 'Winter waves in Casco Bay put heavy stress on the hull frame.',
        checkDistractor: 'Uneven frames take too much paint to finish.',
      },
    }),

    // 2. Sports Analytics & Expected Goals (Step 11 · Bridge I)
    buildHiLoPassage({
      id: 'hilo_sports_analytics',
      step: 11,
      track: 'bridge',
      topic: 'Sports Analytics & Expected Goals',
      title: 'Reading the Pitch with Expected Goals (xG)',
      sentences: [
        'A soccer team can take eighteen shots in a match and still walk off the field with zero goals.',
        'Sports analysts track expected goals, or xG, by measuring shot distance, angle to the posts, and defender pressure on every attempt.',
        'A close tap-in from six yards might carry a 0.65 xG value, while a rushed strike from thirty yards carries just 0.03.',
        'Coaches use xG charts after matches to judge whether their offense created high-percentage chances rather than relying only on final scorelines.'
      ],
      wordStudy: {
        id: 'hilo_02_ws',
        skillCode: 'pu_prefix_dis',
        skillName: 'Prefix dis- + Root Analysis (Sports Analytics)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'disproportionate',
        morphemes: [
          { part: 'dis-', role: 'prefix', meaning: 'not or opposite' },
          { part: 'proportion', role: 'root', meaning: 'balanced share or ratio' },
          { part: '-ate', role: 'suffix', meaning: 'having the quality of' }
        ],
        prompt: 'If one striker takes a DISPROPORTIONATE share of low-angle shots, what does DISPROPORTIONATE mean?',
        stimulus: 'dis- (not) + proportion (balanced share) + -ate',
        correct: 'out of balance compared to the rest of the group',
        distractors: ['divided into equal parts across all players', 'measured accurately with a tracking camera', 'scheduled for the second half of the match'],
        visualCue: '[dis- = not] + [proportion = balanced ratio] + [-ate]',
        guidedHint: 'Proportion means a balanced share; prefix dis- reverses that meaning.',
        ruleTitle: 'Use Prefix dis- to Spot Reversals',
        ruleBody: 'Attaching dis- to a root signals "not," "apart," or the opposite of the base concept.',
        diClue: 'Start with proportion (balanced ratio), then flip it with dis-.',
        checkPrompt: 'What does DISADVANTAGE mean during a match?',
        checkStimulus: 'dis- + advantage',
        checkCorrect: 'an unfavorable condition that makes winning harder',
        checkDistractor: 'an extra rule that rewards aggressive play',
      },
      grammar: {
        id: 'hilo_02_gr',
        skillCode: 'pu_complete_clause',
        skillName: 'Complete Clause & Contrast Combining',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'while',
        baseSentences: [
          'A close shot from six yards carries a 0.65 xG value.',
          'A rushed shot from thirty yards carries only 0.03.'
        ],
        chunks: ['A close shot carries 0.65 xG,', 'while a rushed strike', 'from thirty yards carries 0.03.'],
        distractorChunk: 'carrying no value at all',
        combinedModel: 'A close shot carries 0.65 xG, while a rushed strike from thirty yards carries 0.03.',
        prompt: 'Which combined sentence clearly contrasts the two shot values without creating a fragment?',
        stimulus: 'Combine: Close shot = 0.65 xG. Rushed 30-yard strike = 0.03 xG.',
        correct: 'A close shot carries 0.65 xG, while a rushed strike from thirty yards carries 0.03.',
        distractors: [
          'A close shot carrying 0.65 xG, while a rushed strike from thirty yards 0.03.',
          'While a close shot carries 0.65 xG. A rushed strike from thirty yards carries 0.03.',
          'A close shot carries 0.65 xG because a rushed strike from thirty yards carries 0.03.'
        ],
        visualCue: '[Complete clause 1], while [complete clause 2].',
        guidedHint: 'Both sides of "while" need a clear subject and main verb.',
        ruleTitle: 'Pair Two Complete Clauses with a Contrast Connector',
        ruleBody: 'Use "while" or "whereas" to contrast two full clauses, verifying each clause has its own subject and verb.',
        diClue: 'Check for a finite verb ("carries") on both sides of the comma.',
        checkPrompt: 'Which sentence is complete and contrasts two stats cleanly?',
        checkStimulus: 'Combine: Shots rose / goals stayed flat.',
        checkCorrect: 'Shot volume rose in October, whereas goals stayed flat.',
        checkDistractor: 'Shot volume rising in October, whereas goals staying flat.',
      },
      comprehension: {
        id: 'hilo_02_cp',
        skillCode: 'pu_context_vocab',
        skillName: 'Data-Driven Inference (Sports Analytics)',
        standardTag: 'std:CCSS.ELA.RI.9-10.2',
        targetWord: 'quality',
        prompt: 'What central insight does expected goals (xG) give coaches that raw shot totals hide?',
        stimulus: 'Refer to the passage "Reading the Pitch with Expected Goals (xG)."',
        correct: 'It distinguishes high-probability scoring chances from low-percentage long shots.',
        distractors: [
          'It replaces the scoreboard when a match ends in a tie.',
          'It counts only goals scored during the final ten minutes.',
          'It removes defenders from the penalty box during practice.'
        ],
        evidenceSentenceIndex: 3,
        evidencePrompt: 'Select the sentence that explains how coaches apply xG charts after matches.',
        visualCue: '18 shots with 0 goals -> xG measures shot distance, angle, and pressure.',
        guidedHint: 'Compare Sentence 1 (18 shots, 0 goals) with Sentence 2 and Sentence 4.',
        ruleTitle: 'Synthesize Problem and Tool Across a Passage',
        ruleBody: 'Notice the limitation named in the opening sentence, then look for the metric that solves it.',
        diClue: 'Sentence 1 shows raw shot counts can mislead; Sentence 4 explains what xG reveals instead.',
        checkPrompt: 'A team had 20 shots totaling 0.50 xG. What can an analyst infer?',
        checkStimulus: 'Average xG per shot = 0.025.',
        checkCorrect: 'Most shots came from difficult distances or tight angles.',
        checkDistractor: 'The team created many open tap-ins near the goal.',
      },
    }),

    // 3. Beatmaking & Audio Engineering (Step 12 · Bridge II)
    buildHiLoPassage({
      id: 'hilo_beatmaking_audio',
      step: 12,
      track: 'bridge',
      topic: 'Beatmaking & Audio Engineering',
      title: 'Carving Space in a Mix with EQ and Sidechain',
      sentences: [
        'When a producer stacks an 808 bass line under a punchy kick drum, both tracks fight for the exact same low-frequency room.',
        'Instead of cranking the master volume into distortion, audio engineers use equalization (EQ) to trim muddy lows from synths and vocals.',
        'Next, they route the kick into a sidechain compressor so the bass ducks for a split second each time the kick hits.',
        'That disciplined spacing lets every instrument cut through clearly on tiny earbuds as well as club speakers.'
      ],
      wordStudy: {
        id: 'hilo_03_ws',
        skillCode: 'pu_root_tract',
        skillName: 'Latin Root tract / compress (Audio Engineering)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'subtractive',
        morphemes: [
          { part: 'sub-', role: 'prefix', meaning: 'under or away from' },
          { part: 'tract', role: 'root', meaning: 'pull or draw' },
          { part: '-ive', role: 'suffix', meaning: 'tending to perform an action' }
        ],
        prompt: 'Engineers call cutting muddy frequencies SUBTRACTIVE EQ. Based on its roots, what does SUBTRACTIVE mean?',
        stimulus: 'sub- (away) + tract (pull/draw) + -ive (adjective)',
        correct: 'removing or pulling away unneeded parts',
        distractors: ['boosting every frequency to maximum volume', 'repeating a drum loop four times', 'recording live drums in a large hallway'],
        visualCue: '[sub- = away] + [tract = pull] + [-ive = describing]',
        guidedHint: 'Root tract means pull (as in tractor or extract); sub- means away from.',
        ruleTitle: 'Recognize Latin Root TRACT (Pull / Draw)',
        ruleBody: 'Tract appears in extract (pull out), contract (pull together), and subtractive (pulling away).',
        diClue: 'Think of subtracting numbers: you pull frequencies away to clean up the mix.',
        checkPrompt: 'What does EXTRACT mean when sampling a snare hit from an old record?',
        checkStimulus: 'ex- (out) + tract (pull)',
        checkCorrect: 'pull that specific sound out of the recording',
        checkDistractor: 'blend three tracks together into one file',
      },
      grammar: {
        id: 'hilo_03_gr',
        skillCode: 'pu_sva_prep',
        skillName: 'Subject-Verb Agreement Across Prepositional Phrases',
        standardTag: 'std:CCSS.ELA.L.9-10.1',
        targetWord: 'keeps',
        baseSentences: [
          'The balance of low frequencies between the kick and bass is delicate.',
          'This balance keeps the whole beat crisp on headphones.'
        ],
        chunks: ['The balance of low frequencies', 'between the kick and bass', 'keeps the beat crisp on earbuds.'],
        distractorChunk: 'keep the beat crisp on earbuds.',
        combinedModel: 'The balance of low frequencies between the kick and bass keeps the beat crisp on earbuds.',
        prompt: 'Choose the sentence where the main verb agrees with the true subject across the prepositional phrases.',
        stimulus: 'True subject: The balance (singular) + phrases: of low frequencies between the kick and bass',
        correct: 'The balance of low frequencies between the kick and bass keeps the beat crisp on earbuds.',
        distractors: [
          'The balance of low frequencies between the kick and bass keep the beat crisp on earbuds.',
          'The balance of low frequencies between the kick and bass are keeping the beat crisp.',
          'The balance of low frequencies between the kick and bass were crisp on earbuds.'
        ],
        visualCue: 'Subject [balance] (singular) -> verb [keeps] (singular).',
        guidedHint: 'Mentally cross out "of low frequencies between the kick and bass" -> "The balance keeps".',
        ruleTitle: 'Match the Verb to the Core Subject, Not Nearby Plurals',
        ruleBody: 'Nouns inside "of..." or "between..." phrases never control the verb. Find the head noun before the first preposition.',
        diClue: 'Test it stripped down: "The balance keeps" vs. "The balance keep."',
        checkPrompt: 'Select the accurate verb for this studio sentence.',
        checkStimulus: 'A row of glowing faders ___ the engineer track every channel.',
        checkCorrect: 'helps',
        checkDistractor: 'help',
      },
      comprehension: {
        id: 'hilo_03_cp',
        skillCode: 'pu_evidence_match',
        skillName: 'Technical Cause & Evidence (Audio Engineering)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'sidechain',
        prompt: 'Why do engineers route the kick drum into a sidechain compressor on the 808 bass?',
        stimulus: 'Refer to the passage "Carving Space in a Mix with EQ and Sidechain."',
        correct: 'So the bass briefly lowers in volume whenever the kick strikes, preventing frequency clash.',
        distractors: [
          'To push the master volume higher until the speakers distort.',
          'To mute the vocals whenever the bass plays a low note.',
          'To slow down the tempo of the song on portable earbuds.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence that explains exactly what a sidechain compressor does.',
        visualCue: 'Kick hits -> bass ducks for a split second -> clear separation.',
        guidedHint: 'Look at Sentence 3 for what happens to the bass each time the kick hits.',
        ruleTitle: 'Locate Mechanism Details in Technical Text',
        ruleBody: 'When a question asks "Why does X do Y?", find the sentence naming the tool and trace its stated effect.',
        diClue: 'Reread Sentence 3: "so the bass ducks for a split second each time the kick hits."',
        checkPrompt: 'What happens when a producer simply turns up master volume to fix a muddy mix?',
        checkStimulus: 'Sentence 2: Instead of cranking the master volume into distortion...',
        checkCorrect: 'The track clips into distortion instead of becoming clearer.',
        checkDistractor: 'The low frequencies automatically separate from the vocals.',
      },
    }),

    // 4. Youth Civic Rights & Student Press (Step 12 · Bridge II)
    buildHiLoPassage({
      id: 'hilo_youth_civic_press',
      step: 12,
      track: 'bridge',
      topic: 'Youth Civic Rights & Student Press',
      title: 'Why Student Journalists Keep Public Meetings Accountable',
      sentences: [
        'In 1969, the Supreme Court ruled in Tinker v. Des Moines that students do not shed their constitutional speech rights at the schoolhouse gate.',
        'Later rulings gave school officials wider review over school-sponsored papers, yet seventeen states have passed New Voices laws to restore stronger student press protections.',
        'At local high schools, student reporters regularly attend school board budget hearings, inspect public spending tables, and interview bus drivers and cafeteria crews.',
        'When teens document how proposed cuts affect electives or transit routes, families gain concrete facts before final budget votes.'
      ],
      wordStudy: {
        id: 'hilo_04_ws',
        skillCode: 'pu_root_port',
        skillName: 'Latin Root port (Carry) in Journalism',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'reporter',
        morphemes: [
          { part: 're-', role: 'prefix', meaning: 'back' },
          { part: 'port', role: 'root', meaning: 'carry' },
          { part: '-er', role: 'suffix', meaning: 'person who does' }
        ],
        prompt: 'Using its Latin parts, what does the word REPORTER literally describe?',
        stimulus: 're- (back) + port (carry) + -er (person)',
        correct: 'a person who carries verified news back to the public',
        distractors: ['a person who blocks entry to a public hearing', 'a person who edits laws inside a courtroom', 'a person who pays for newspaper printing'],
        visualCue: '[re- = back] + [port = carry] + [-er = person]',
        guidedHint: 'Root port means carry (as in portable and transport).',
        ruleTitle: 'Decode Everyday Academic Words with Latin Root PORT',
        ruleBody: 'Port (carry) links report (carry back), transport (carry across), and support (carry from underneath).',
        diClue: 'Put the three pieces together: carry + back + person.',
        checkPrompt: 'What does TRANSPORT mean in a city transit report?',
        checkStimulus: 'trans- (across) + port (carry)',
        checkCorrect: 'carry riders or goods from one place to another',
        checkDistractor: 'publish a list of bus schedules',
      },
      grammar: {
        id: 'hilo_04_gr',
        skillCode: 'pu_transition_contrast',
        skillName: 'Contrast Transitions in Civic Arguments',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'however',
        baseSentences: [
          'Later court rulings expanded administrative review of school papers.',
          'Seventeen states passed New Voices laws to strengthen student press rights.'
        ],
        chunks: ['Later rulings expanded school review;', 'however, seventeen states passed', 'New Voices laws for student journalists.'],
        distractorChunk: 'therefore, student newspapers closed permanently.',
        combinedModel: 'Later rulings expanded school review; however, seventeen states passed New Voices laws for student journalists.',
        prompt: 'Which combined sentence uses an accurate contrast transition between the two historical developments?',
        stimulus: 'Idea 1: Wider administrative review. Idea 2: State laws restoring stronger student press protections.',
        correct: 'Later rulings expanded school review; however, seventeen states passed New Voices laws for student journalists.',
        distractors: [
          'Later rulings expanded school review; therefore, seventeen states passed New Voices laws for student journalists.',
          'Later rulings expanded school review; for example, seventeen states passed New Voices laws for student journalists.',
          'Later rulings expanded school review; similarly, seventeen states passed New Voices laws for student journalists.'
        ],
        visualCue: 'More restriction <-> Stronger state protection = CONTRAST (however).',
        guidedHint: 'Notice the two clauses pull in opposite directions — choose the contrast word.',
        ruleTitle: 'Choose Transitions That Match Logical Direction',
        ruleBody: 'Use however/yet for opposing turns; use therefore for direct cause-and-effect.',
        diClue: 'Ask: Did the second action follow in the same direction, or push back against the first?',
        checkPrompt: 'Pick the transition that shows contrast.',
        checkStimulus: 'The budget packet was 90 pages long; ___, the student editors read every line.',
        checkCorrect: 'however',
        checkDistractor: 'consequently',
      },
      comprehension: {
        id: 'hilo_04_cp',
        skillCode: 'pu_vocab_precise',
        skillName: 'Civic Impact Inference (Student Press)',
        standardTag: 'std:CCSS.ELA.RI.9-10.2',
        targetWord: 'accountable',
        prompt: 'According to the passage, how does student reporting help families during a school budget season?',
        stimulus: 'Refer to the passage "Why Student Journalists Keep Public Meetings Accountable."',
        correct: 'It supplies concrete local details about proposed cuts before officials cast final votes.',
        distractors: [
          'It allows high school editors to veto district tax proposals directly.',
          'It replaces public school board hearings with online polls.',
          'It focuses exclusively on sports schedules rather than district budgets.'
        ],
        evidenceSentenceIndex: 3,
        evidencePrompt: 'Select the sentence explaining what families gain from teen reporting.',
        visualCue: 'Attend hearings + inspect tables -> concrete facts before votes.',
        guidedHint: 'Read Sentence 4 carefully for the outcome right before final budget votes.',
        ruleTitle: 'Trace Real-World Impact Statements',
        ruleBody: 'Authors often save the civic impact or takeaway for the concluding sentence of a short informational text.',
        diClue: 'Sentence 4 links student documentation directly to informed family participation.',
        checkPrompt: 'What do New Voices laws aim to do?',
        checkStimulus: 'Sentence 2: seventeen states have passed New Voices laws to restore stronger student press protections.',
        checkCorrect: 'Protect student journalists from routine prior censorship.',
        checkDistractor: 'Require every student to join the school newspaper.',
      },
    }),

    // 5. AI & Deepfake Detection (Step 13 · Builder I)
    buildHiLoPassage({
      id: 'hilo_ai_deepfakes',
      step: 13,
      track: 'builder',
      topic: 'AI & Deepfake Detection',
      title: 'Spotting Synthetic Media Before You Share',
      sentences: [
        'Modern generative video models can clone a politician’s voice or place a celebrity into a street interview that never occurred.',
        'Digital forensic researchers inspect subtle visual cues such as mismatched ear shapes, flickering jewelry edges, and unnatural lighting reflections across the eyes.',
        'Because generators improve every season, visual inspection alone is no longer enough to verify a viral clip.',
        'Journalists now pair technical checks with lateral reading: opening new tabs to trace the original source, date, and independent newsroom confirmation before reposting.'
      ],
      wordStudy: {
        id: 'hilo_05_ws',
        skillCode: 'pu_greek_chron',
        skillName: 'Greek Combining Forms (AI & Media Literacy)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'synchronize',
        morphemes: [
          { part: 'syn-', role: 'prefix', meaning: 'together or same' },
          { part: 'chron', role: 'root', meaning: 'time' },
          { part: '-ize', role: 'suffix', meaning: 'cause to become' }
        ],
        prompt: 'In deepfake videos, lip movements sometimes fail to SYNCHRONIZE with the cloned audio track. What does SYNCHRONIZE mean?',
        stimulus: 'syn- (together) + chron (time) + -ize (make)',
        correct: 'occur at the exact same moment in time',
        distractors: ['increase brightness on a dark screen', 'translate speech into another dialect', 'delete old metadata from a camera file'],
        visualCue: '[syn- = together] + [chron = time] + [-ize = make]',
        guidedHint: 'Greek root chron means time (as in chronological and chronic).',
        ruleTitle: 'Use Greek Root CHRON (Time) for Tech & Science Terms',
        ruleBody: 'Whenever you see chron, think time. Syn- + chron + -ize means aligning two events in time.',
        diClue: 'Audio and lip motion must match in time (chron) together (syn-).',
        checkPrompt: 'What does ASYNCHRONOUS learning mean?',
        checkStimulus: 'a- (not) + syn- (together) + chron (time)',
        checkCorrect: 'happening on flexible schedules rather than at the exact same time',
        checkDistractor: 'lasting longer than one hour without a break',
      },
      grammar: {
        id: 'hilo_05_gr',
        skillCode: 'pu_subordinate_cause',
        skillName: 'Cause-Effect Subordinating Clauses',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'Because',
        baseSentences: [
          'Video generators improve every season.',
          'Visual inspection alone cannot verify every viral clip.'
        ],
        chunks: ['Because video generators improve rapidly,', 'visual inspection alone', 'cannot verify every viral clip.'],
        distractorChunk: 'unless cameras stop recording shadows.',
        combinedModel: 'Because video generators improve rapidly, visual inspection alone cannot verify every viral clip.',
        prompt: 'Which combined sentence clearly expresses the cause-and-effect link between improving AI tools and verification habits?',
        stimulus: 'Cause: Video generators improve rapidly. Effect: Visual inspection alone cannot verify every viral clip.',
        correct: 'Because video generators improve rapidly, visual inspection alone cannot verify every viral clip.',
        distractors: [
          'Although video generators improve rapidly, visual inspection alone cannot verify every viral clip.',
          'Unless video generators improve rapidly, visual inspection alone cannot verify every viral clip.',
          'Video generators improve rapidly, whereas visual inspection alone cannot verify every viral clip.'
        ],
        visualCue: 'Because [cause], [effect].',
        guidedHint: 'Choose the subordinating conjunction that explains WHY visual inspection is not enough.',
        ruleTitle: 'Select Precise Subordinating Conjunctions for Logic',
        ruleBody: 'Because introduces a cause; although/whereas introduce contrast; unless introduces a negative condition.',
        diClue: 'Ask: Does rapid AI improvement CAUSE the limit of visual inspection? Yes -> Because.',
        checkPrompt: 'Which conjunction fits this cause-and-effect sentence?',
        checkStimulus: '___ the clip lacked an original source link, the editors held the story.',
        checkCorrect: 'Because',
        checkDistractor: 'Although',
      },
      comprehension: {
        id: 'hilo_05_cp',
        skillCode: 'pu_inference',
        skillName: 'Evidence-Based Inference (Deepfake Verification)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'lateral',
        prompt: 'What can a reader infer about relying solely on zoomed-in visual glitches to detect deepfakes?',
        stimulus: 'Refer to the passage "Spotting Synthetic Media Before You Share."',
        correct: 'It will miss newer fakes unless paired with checking independent sources.',
        distractors: [
          'It catches every fabricated video as long as viewers check lighting.',
          'It works better than contacting the original newsroom.',
          'It is useful only for still photographs rather than video clips.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence explaining why visual cues alone fall short.',
        visualCue: 'Sentence 3 (generators improve) -> Sentence 4 (pair with lateral reading).',
        guidedHint: 'Look at Sentence 3 to see why visual checks alone are no longer sufficient.',
        ruleTitle: 'Infer Limitations from Turning-Point Sentences',
        ruleBody: 'Words like "no longer enough" signal a shift from a partial strategy to a stronger method.',
        diClue: 'Sentence 3 explains the weakness; Sentence 4 names the essential second step (lateral reading).',
        checkPrompt: 'What is the core habit of lateral reading?',
        checkStimulus: 'Sentence 4: opening new tabs to trace the original source, date, and independent newsroom confirmation.',
        checkCorrect: 'Leaving the post to cross-check its source across independent outlets.',
        checkDistractor: 'Reading the comment section below the viral clip first.',
      },
    }),

    // 6. Forensic DNA Cold Cases (Step 13 · Builder I)
    buildHiLoPassage({
      id: 'hilo_forensic_dna',
      step: 13,
      track: 'builder',
      topic: 'Forensic DNA Cold Cases',
      title: 'How Tiny Trace Samples Reopen Decades-Old Cases',
      sentences: [
        'For thirty years, a sealed paper envelope in an evidence locker held a postage stamp from an unsolved 1994 burglary.',
        'Early laboratories needed visible blood drops to build a DNA profile, but modern polymerase chain reaction (PCR) can copy microscopic traces of saliva millions of times.',
        'Even after a lab produces a genetic profile, analysts must verify chain-of-custody logs and rule out contamination from lab technicians or bystanders.',
        'Forensic DNA has helped both identify suspects in cold cases and exonerate people who were wrongly convicted decades ago.'
      ],
      wordStudy: {
        id: 'hilo_06_ws',
        skillCode: 'pu_greek_geo_bio',
        skillName: 'Greek Combining Forms (Biology & Forensics)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'microscopic',
        morphemes: [
          { part: 'micro-', role: 'prefix', meaning: 'extremely small' },
          { part: 'scop', role: 'root', meaning: 'look or examine' },
          { part: '-ic', role: 'suffix', meaning: 'relating to' }
        ],
        prompt: 'PCR copies MICROSCOPIC traces of saliva. Using Greek word parts, what does MICROSCOPIC mean?',
        stimulus: 'micro- (tiny) + scop (look/see) + -ic (adjective)',
        correct: 'too small to be seen clearly without magnifying optics',
        distractors: ['preserved inside a glass bottle for decades', 'collected from more than three witnesses', 'damaged by heat during transport'],
        visualCue: '[micro- = tiny] + [scop = see/look] + [-ic]',
        guidedHint: 'Combine micro- (very small) with scop (look, as in telescope and microscope).',
        ruleTitle: 'Unlock STEM Vocabulary with Greek Roots',
        ruleBody: 'Greek roots like micro (small), bio (life), and scop (see) combine cleanly across biology and lab reports.',
        diClue: 'If you need a micro-scope to see it, the sample is microscopic.',
        checkPrompt: 'What does BIOLOGICAL evidence come from?',
        checkStimulus: 'bio- (life) + logy (study) + -ical',
        checkCorrect: 'living organisms, such as skin cells, hair roots, or saliva',
        checkDistractor: 'manufactured metal tools or glass shards',
      },
      grammar: {
        id: 'hilo_06_gr',
        skillCode: 'pu_modifier_clarity',
        skillName: 'Eliminating Dangling Modifiers in Technical Prose',
        standardTag: 'std:CCSS.ELA.L.9-10.1',
        targetWord: 'examining',
        baseSentences: [
          'The lab analysts examined the custody log.',
          'They confirmed the envelope had never been opened improperly.'
        ],
        chunks: ['Examining the custody log,', 'the lab analysts confirmed', 'the envelope stayed intact.'],
        distractorChunk: 'the envelope confirmed it stayed intact.',
        combinedModel: 'Examining the custody log, the lab analysts confirmed the envelope stayed intact.',
        prompt: 'Which revision eliminates the dangling modifier by placing the true doer right after the comma?',
        stimulus: 'Draft: Examining the custody log, the sealed envelope was confirmed intact.',
        correct: 'Examining the custody log, the lab analysts confirmed the envelope stayed intact.',
        distractors: [
          'Examining the custody log, the envelope confirmed it stayed intact.',
          'Examining the custody log, the evidence locker remained sealed.',
          'Examining the custody log, three decades had passed since 1994.'
        ],
        visualCue: '[Opening -ing phrase], [person doing the action]...',
        guidedHint: 'An envelope cannot examine a log — put "the lab analysts" directly after the comma.',
        ruleTitle: 'Place the True Subject Immediately After an Opening Phrase',
        ruleBody: 'When a sentence opens with an -ing phrase (Examining..., Testing...), the noun right after the comma must be the one doing that action.',
        diClue: 'Ask: Who is examining the log? Put those people right after the comma.',
        checkPrompt: 'Which opening avoids a dangling modifier?',
        checkStimulus: 'Reviewing the DNA chart, ___',
        checkCorrect: 'the scientist spotted a contamination warning.',
        checkDistractor: 'a contamination warning appeared on the screen.',
      },
      comprehension: {
        id: 'hilo_06_cp',
        skillCode: 'pu_vocab_resilient',
        skillName: 'Balanced Evidence Inference (Forensic DNA)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'exonerate',
        prompt: 'Why must analysts check chain-of-custody logs even after PCR generates a clear DNA profile?',
        stimulus: 'Refer to the passage "How Tiny Trace Samples Reopen Decades-Old Cases."',
        correct: 'A profile is only meaningful if the sample was uncontaminated and tracked accurately.',
        distractors: [
          'Paper envelopes erase DNA signatures after ten years.',
          'PCR works only when a bystander signs the evidence locker.',
          'Older laboratories did not keep records of postage stamps.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence showing what analysts must verify after generating a profile.',
        visualCue: 'Sentence 3: verify custody logs + rule out contamination.',
        guidedHint: 'Read Sentence 3 for the two verification checks required after PCR.',
        ruleTitle: 'Notice Safeguards and Conditions in Science Reporting',
        ruleBody: 'Strong scientific articles state both what a technology can do and what controls keep conclusions accurate.',
        diClue: 'Look for "Even after..." in Sentence 3 to find the required verification step.',
        checkPrompt: 'In Sentence 4, what does EXONERATE mean?',
        checkStimulus: 'exonerate people who were wrongly convicted decades ago.',
        checkCorrect: 'clear someone of blame or wrongful conviction',
        checkDistractor: 'delay a courtroom trial for extra testing',
      },
    }),

    // 7. First Paycheck & Financial Independence (Step 14 · Builder II)
    buildHiLoPassage({
      id: 'hilo_first_paycheck',
      step: 14,
      track: 'builder',
      topic: 'First Paycheck & Financial Independence',
      title: 'Decoding Your First Pay Stub: Gross vs. Net Pay',
      sentences: [
        'Seeing your first paycheck can surprise you when twenty hours at $16 an hour does not equal $320 in your checking account.',
        'Gross pay is the total wage earned before deductions, while net pay — your take-home amount — reflects withholdings for federal income tax, FICA payroll taxes, and Medicare.',
        'Reviewing every pay stub helps workers catch payroll errors early and compare their hourly rate against the hours logged on their timecard.',
        'Setting up an automatic split that routes even ten percent of net pay into a separate savings account builds an emergency cushion without relying on willpower each Friday.'
      ],
      wordStudy: {
        id: 'hilo_07_ws',
        skillCode: 'pu_suffix_tion_ity',
        skillName: 'Nominalization Suffix -tion (Personal Finance)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'deduction',
        morphemes: [
          { part: 'de-', role: 'prefix', meaning: 'down or away' },
          { part: 'duct', role: 'root', meaning: 'lead or draw' },
          { part: '-ion', role: 'suffix', meaning: 'act or amount of' }
        ],
        prompt: 'Turning the verb DEDUCT into the noun DEDUCTION names:',
        stimulus: 'de- (away) + duct (draw) + -ion (noun suffix)',
        correct: 'an amount subtracted from gross wages before take-home pay',
        distractors: ['a bonus added for working overtime hours', 'a person who approves employee timecards', 'a bank fee charged for opening a savings account'],
        visualCue: 'deduct (verb) + -ion -> deduction (noun: amount taken away)',
        guidedHint: 'Suffix -ion / -tion turns action verbs (deduct, deposit) into nouns naming the result.',
        ruleTitle: 'Derivational Suffixes Shift Verbs into Academic Nouns',
        ruleBody: 'Adding -ion / -tion to a Latin verb root creates a noun naming the process or the resulting amount.',
        diClue: 'Deduct means take away; a deduction is the specific amount taken away.',
        checkPrompt: 'What does adding -ation to CALCULATE form?',
        checkStimulus: 'calculate (verb) -> calculation (noun)',
        checkCorrect: 'a noun naming the act or result of computing numbers',
        checkDistractor: 'an adjective describing a fast computer',
      },
      grammar: {
        id: 'hilo_07_gr',
        skillCode: 'pu_parallelism',
        skillName: 'Parallel Structure in Action Advice',
        standardTag: 'std:CCSS.ELA.L.9-10.1.A',
        targetWord: 'tracking',
        baseSentences: [
          'New workers build financial habits by checking pay stubs.',
          'They also track hours and automate small savings transfers.'
        ],
        chunks: ['New workers build habits by', 'checking pay stubs,', 'tracking weekly hours,', 'and automating small savings.'],
        distractorChunk: 'and to automate small savings.',
        combinedModel: 'New workers build habits by checking pay stubs, tracking weekly hours, and automating small savings.',
        prompt: 'Which sentence maintains clean parallel grammatical form across all three financial habits?',
        stimulus: 'Match all three verb forms in the series.',
        correct: 'New workers build habits by checking pay stubs, tracking weekly hours, and automating small savings.',
        distractors: [
          'New workers build habits by checking pay stubs, tracking weekly hours, and to automate small savings.',
          'New workers build habits by checking pay stubs, tracked weekly hours, and automating small savings.',
          'New workers build habits by check pay stubs, tracking weekly hours, and automated savings.'
        ],
        visualCue: 'checking (-ing), tracking (-ing), automating (-ing)',
        guidedHint: 'Every item in the list after "by" should share the same -ing gerund form.',
        ruleTitle: 'Keep Listed Actions in Matching Grammatical Form',
        ruleBody: 'Parallel structure pairs identical verb forms (checking, tracking, automating) so multi-step advice reads smoothly.',
        diClue: 'Check the ending of all three verbs: -ing, -ing, -ing.',
        checkPrompt: 'Select the parallel ending for this budget tip.',
        checkStimulus: 'Review your rate, verify your hours, and ___',
        checkCorrect: 'save a copy of every pay stub.',
        checkDistractor: 'saving a copy of every pay stub.',
      },
      comprehension: {
        id: 'hilo_07_cp',
        skillCode: 'pu_vocab_significant',
        skillName: 'Practical Inference (First Paycheck)',
        standardTag: 'std:CCSS.ELA.RI.9-10.2',
        targetWord: 'net',
        prompt: 'Why does the author recommend an automatic ten-percent savings split instead of deciding each payday?',
        stimulus: 'Refer to the passage "Decoding Your First Pay Stub: Gross vs. Net Pay."',
        correct: 'Automating the transfer builds savings steadily without depending on weekly willpower.',
        distractors: [
          'Banks prohibit manual transfers from teen checking accounts.',
          'Automatic splits eliminate federal income tax withholdings.',
          'Employers double every dollar placed in a separate account.'
        ],
        evidenceSentenceIndex: 3,
        evidencePrompt: 'Select the sentence explaining why automatic transfers help build savings.',
        visualCue: 'Sentence 4: automatic split -> emergency cushion without relying on willpower.',
        guidedHint: 'Look at the final clause of Sentence 4.',
        ruleTitle: 'Identify the Author’s Rationale Behind a Recommendation',
        ruleBody: 'When a practical guide suggests a habit, look right after the habit for the stated mechanism ("without relying on...").',
        diClue: 'Sentence 4 contrasts an automatic split with relying on Friday willpower.',
        checkPrompt: 'Why is net pay smaller than gross pay?',
        checkStimulus: 'Sentence 2: net pay reflects withholdings for federal income tax, FICA payroll taxes, and Medicare.',
        checkCorrect: 'Required tax and benefit withholdings are deducted first.',
        checkDistractor: 'Employers subtract ten percent for uniform rentals.',
      },
    }),

    // 8. Emergency Medicine & EMT Careers (Step 14 · Builder II)
    buildHiLoPassage({
      id: 'hilo_emt_careers',
      step: 14,
      track: 'builder',
      topic: 'Emergency Medicine & EMT Careers',
      title: 'Inside the First Five Minutes of an EMT Call',
      sentences: [
        'When an ambulance arrives at a winter fender-bender, emergency medical technicians do not rush blindly toward the vehicle.',
        'First, they scan the roadway for traffic hazards, downed lines, and icy pavement so the crew can deliver care without creating a second patient.',
        'Next, they run a rapid primary assessment — checking airway, breathing, and circulation — while speaking in a calm, steady voice that lowers a patient’s panic.',
        'Many Maine high school seniors earn their basic EMT license through regional career-and-technical programs, opening direct paths into paramedicine, nursing, and hospital emergency departments.'
      ],
      wordStudy: {
        id: 'hilo_08_ws',
        skillCode: 'pu_vocab_interpret',
        skillName: 'Academic Root & Medical Vocabulary (EMT)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'circulation',
        morphemes: [
          { part: 'circul', role: 'root', meaning: 'ring or move in a loop' },
          { part: '-ation', role: 'suffix', meaning: 'process or state of' }
        ],
        prompt: 'In an EMT primary assessment, CIRCULATION refers to:',
        stimulus: 'circul (loop/circle) + -ation (process)',
        correct: 'the continuous flow of blood pumped through the body',
        distractors: ['the speed limit posted along an icy highway', 'the radio channel used by town dispatchers', 'the folding stretcher stored inside the ambulance'],
        visualCue: '[circul = loop/circle] + [-ation = ongoing process]',
        guidedHint: 'Think of circle (loop) + -ation (process): blood traveling in a loop.',
        ruleTitle: 'Connect Everyday Roots to Medical Terminology',
        ruleBody: 'Medical terms frequently use familiar Latin roots: circul (circle/loop) + -ation names blood flow through vessels.',
        diClue: 'Circle -> circulate -> circulation (the body’s continuous blood loop).',
        checkPrompt: 'What does ASSESS mean in "primary assessment"?',
        checkStimulus: 'assess (evaluate) -> assessment (structured evaluation)',
        checkCorrect: 'evaluate a patient’s condition systematically',
        checkDistractor: 'transport a patient without checking vital signs',
      },
      grammar: {
        id: 'hilo_08_gr',
        skillCode: 'pu_cohesion_concession',
        skillName: 'Concessive & Sequence Combining',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'Nevertheless',
        baseSentences: [
          'Emergency calls feel urgent and chaotic on arrival.',
          'EMTs pause for ten seconds to scan the scene before stepping in.'
        ],
        chunks: ['Emergency calls feel urgent;', 'nevertheless, EMTs scan the scene', 'before stepping toward a vehicle.'],
        distractorChunk: 'specifically, EMTs skip checking icy roads.',
        combinedModel: 'Emergency calls feel urgent; nevertheless, EMTs scan the scene before stepping toward a vehicle.',
        prompt: 'Choose the combined sentence that concedes urgency while highlighting disciplined EMT procedure.',
        stimulus: 'Concession: Calls feel urgent. Outcome: EMTs still pause to scan the scene first.',
        correct: 'Emergency calls feel urgent; nevertheless, EMTs scan the scene before stepping toward a vehicle.',
        distractors: [
          'Emergency calls feel urgent; consequently, EMTs skip scanning the roadway.',
          'Emergency calls feel urgent; furthermore, EMTs ignore icy pavement.',
          'Emergency calls feel urgent, nevertheless EMTs scan the scene.'
        ],
        visualCue: 'Urgency (pressure) ; nevertheless, [disciplined pause].',
        guidedHint: 'Use "; nevertheless," to show an unexpected, disciplined action despite urgency.',
        ruleTitle: 'Use Concessive Transitions to Show Nuance',
        ruleBody: 'Nevertheless and nonetheless acknowledge a pressure or obstacle before introducing a contrasting action.',
        diClue: 'Notice the semicolon before nevertheless and the comma directly after it.',
        checkPrompt: 'Choose the concessive transition for this EMT shift log.',
        checkStimulus: 'Sleet slowed traffic along Route 1. ___, the crew reached the clinic within seven minutes.',
        checkCorrect: 'Nevertheless',
        checkDistractor: 'For instance',
      },
      comprehension: {
        id: 'hilo_08_cp',
        skillCode: 'pu_author_purpose',
        skillName: 'Author Craft & Sequence Purpose (EMT Careers)',
        standardTag: 'std:CCSS.ELA.RI.9-10.6',
        targetWord: 'disciplined',
        prompt: 'Why does the author begin by contrasting what EMTs do NOT do ("rush blindly") with their first step on scene?',
        stimulus: 'Refer to the passage "Inside the First Five Minutes of an EMT Call."',
        correct: 'To show that disciplined scene awareness is essential before hands-on treatment begins.',
        distractors: [
          'To argue that ambulances arrive too slowly during winter storms.',
          'To suggest that high school EMT students only observe from the sidewalk.',
          'To prove that talking calmly replaces checking breathing.'
        ],
        evidenceSentenceIndex: 1,
        evidencePrompt: 'Select the sentence explaining why EMTs scan the roadway first.',
        visualCue: 'Do not rush blindly -> scan hazards -> prevent creating a second patient.',
        guidedHint: 'Look at Sentence 2 to see the concrete risk EMTs prevent by scanning first.',
        ruleTitle: 'Analyze Why Authors Contrast Myths with Reality',
        ruleBody: 'Writers often open by correcting a movie stereotype ("rushing blindly") to emphasize real professional discipline.',
        diClue: 'Sentence 1 sets up the contrast; Sentence 2 explains the life-preserving reason.',
        checkPrompt: 'What dual role does a calm voice play during an EMT primary assessment?',
        checkStimulus: 'Sentence 3: speaking in a calm, steady voice that lowers a patient’s panic.',
        checkCorrect: 'It reassures the patient while the EMT checks vital signs.',
        checkDistractor: 'It lets the EMT skip checking airway and breathing.',
      },
    }),

    // 9. Casco Bay Fisheries & Climate Science (Step 15 · Stretch I)
    buildHiLoPassage({
      id: 'hilo_casco_bay_climate',
      step: 15,
      track: 'stretch',
      topic: 'Casco Bay Fisheries & Climate Science',
      title: 'Warming Waters and New Harvests in Casco Bay',
      sentences: [
        'Over the past two decades, oceanographic buoys in the Gulf of Maine have recorded faster surface warming than most comparable coastal basins.',
        'As cooler bottom water shifts northeast, some Casco Bay lobstermen haul longer lines farther offshore while observing black sea bass and blue crabs once rare near Portland.',
        'At the same time, winter kelp farmers string seeded lines across sheltered coves, harvesting nutrient-rich sea vegetables that absorb dissolved carbon and buffer local acidity.',
        'Marine scientists and working waterfront families increasingly share daily buoy logs so adaptation plans rest on empirical measurements rather than guesswork.'
      ],
      wordStudy: {
        id: 'hilo_09_ws',
        skillCode: 'pu_vocab_empirical',
        skillName: 'Disciplinary Vocabulary & Multi-Morpheme Analysis (Climate)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'oceanographic',
        morphemes: [
          { part: 'ocean', role: 'root', meaning: 'sea' },
          { part: 'graph', role: 'root', meaning: 'record or map' },
          { part: '-ic', role: 'suffix', meaning: 'relating to' }
        ],
        prompt: 'What does OCEANOGRAPHIC mean in "oceanographic buoys recorded faster surface warming"?',
        stimulus: 'ocean (sea) + graph (map/record) + -ic (relating to)',
        correct: 'relating to the scientific measurement and mapping of ocean conditions',
        distractors: ['designed solely for recreational sailboat races', 'published in a historical novel about fishing', 'powered by diesel generators along a pier'],
        visualCue: '[ocean = sea] + [graph = record/map] + [-ic]',
        guidedHint: 'Greek root graph means write, record, or map (as in geography and seismograph).',
        ruleTitle: 'Stack Scientific Roots to Decode Disciplinary Terms',
        ruleBody: 'Ocean + graph (record/study) + -ic describes instruments or research that measure and map ocean systems.',
        diClue: 'Buoys record ocean temperature data -> oceanographic instruments.',
        checkPrompt: 'What makes a coastal adaptation plan EMPIRICAL?',
        checkStimulus: 'Sentence 4: empirical measurements rather than guesswork.',
        checkCorrect: 'It is grounded in direct buoy observations and recorded measurements.',
        checkDistractor: 'It is based on rumors shared on social media.',
      },
      grammar: {
        id: 'hilo_09_gr',
        skillCode: 'pu_semicolon_conj_adv',
        skillName: 'Semicolons & Conjunctive Adverbs in Science Prose',
        standardTag: 'std:CCSS.ELA.L.9-10.2.A',
        targetWord: '; consequently,',
        baseSentences: [
          'Gulf of Maine surface waters have warmed rapidly.',
          'Waterfront crews are diversifying into winter kelp aquaculture.'
        ],
        chunks: ['Gulf waters have warmed rapidly;', 'consequently, waterfront crews', 'are diversifying into winter kelp farming.'],
        distractorChunk: ', consequently waterfront crews',
        combinedModel: 'Gulf waters have warmed rapidly; consequently, waterfront crews are diversifying into winter kelp farming.',
        prompt: 'Choose the punctuation and syntax that cleanly joins these two independent science clauses.',
        stimulus: 'Clause 1: Gulf waters have warmed rapidly. Clause 2: Waterfront crews are diversifying into winter kelp farming.',
        correct: 'Gulf waters have warmed rapidly; consequently, waterfront crews are diversifying into winter kelp farming.',
        distractors: [
          'Gulf waters have warmed rapidly, consequently, waterfront crews are diversifying into winter kelp farming.',
          'Gulf waters have warmed rapidly consequently waterfront crews are diversifying into winter kelp farming.',
          'Gulf waters have warmed rapidly; consequently waterfront crews are diversifying into winter kelp farming.'
        ],
        visualCue: '[Independent Clause 1]; consequently, [Independent Clause 2].',
        guidedHint: 'Joining two complete sentences with "consequently" requires a semicolon before it and a comma after it.',
        ruleTitle: 'Avoid Comma Splices with Semicolon + Conjunctive Adverb + Comma',
        ruleBody: 'Words like consequently, however, and moreover cannot glue two full clauses with a comma alone. Use "; consequently,".',
        diClue: 'Check for the exact pattern: semicolon + transition word + comma.',
        checkPrompt: 'Pick the clean join between two independent clauses.',
        checkStimulus: 'Kelp absorbs dissolved carbon ___ nearby shellfish beds face lower acidity.',
        checkCorrect: '; therefore,',
        checkDistractor: ', therefore,',
      },
      comprehension: {
        id: 'hilo_09_cp',
        skillCode: 'pu_eval_argument',
        skillName: 'Evaluating Evidence & Collaboration (Casco Bay)',
        standardTag: 'std:CCSS.ELA.RI.9-10.8',
        targetWord: 'adaptation',
        prompt: 'How does the passage characterize the relationship between marine scientists and Casco Bay working waterfronts?',
        stimulus: 'Refer to the passage "Warming Waters and New Harvests in Casco Bay."',
        correct: 'Collaborative — both groups exchange buoy data and field observations to guide adaptation.',
        distractors: [
          'Opposing — scientists want to close all Casco Bay coves to fishing.',
          'Unrelated — kelp farmers avoid sharing harvest logs with researchers.',
          'Temporary — buoy monitoring ended once black sea bass appeared.'
        ],
        evidenceSentenceIndex: 3,
        evidencePrompt: 'Select the sentence showing how scientists and waterfront families work together.',
        visualCue: 'Sentence 4: share daily buoy logs -> empirical adaptation plans.',
        guidedHint: 'Focus on Sentence 4 to see who shares data and why.',
        ruleTitle: 'Distinguish Nuanced Collaboration from Conflict in Informational Text',
        ruleBody: 'Check verbs like "share," "adapt," and "buffer" to evaluate the tone and relationships described by the author.',
        diClue: 'Sentence 4 explicitly pairs marine scientists with waterfront families sharing daily logs.',
        checkPrompt: 'Which ecological benefit of winter kelp lines does Sentence 3 identify?',
        checkStimulus: 'Sentence 3: harvesting nutrient-rich sea vegetables that absorb dissolved carbon and buffer local acidity.',
        checkCorrect: 'Kelp absorbs dissolved carbon and helps reduce local water acidity.',
        checkDistractor: 'Kelp raises surface water temperatures during winter storms.',
      },
    }),

    // 10. Streetwear Design & Small Business (Step 15 · Stretch I)
    buildHiLoPassage({
      id: 'hilo_streetwear_business',
      step: 15,
      track: 'stretch',
      topic: 'Streetwear Design & Small Business',
      title: 'Unit Economics Behind a Limited-Run Hoodie Drop',
      sentences: [
        'Launching a youth streetwear label starts with artwork, yet staying open depends on unit economics before a single screen is burned.',
        'Suppose a designer orders fifty heavyweight blank hoodies at $22 each, pays $6 per garment for local two-color screen printing, and spends $100 on woven neck tags and shipping mailers.',
        'Dividing total upfront costs ($1,500) by fifty hoodies sets the break-even cost at $30 per piece, meaning a $54 retail price yields a $24 gross margin only if the run sells out.',
        'Smart indie founders test demand with a pre-order window rather than guessing sizes, avoiding boxes of unsold inventory stacked in a bedroom closet.'
      ],
      wordStudy: {
        id: 'hilo_10_ws',
        skillCode: 'pu_multi_morpheme',
        skillName: 'Multi-Morpheme Analysis (Entrepreneurship)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'unsold',
        morphemes: [
          { part: 'pre-', role: 'prefix', meaning: 'before' },
          { part: 'order', role: 'root', meaning: 'request or arrange' }
        ],
        prompt: 'Why is a PRE-ORDER model especially valuable for a student-run apparel brand?',
        stimulus: 'pre- (before) + order (customer request)',
        correct: 'Customers commit before production, confirming exact size counts before spending cash.',
        distractors: ['Printers donate blank hoodies when orders arrive early.', 'Retail stores buy every leftover shirt at double price.', 'Designers skip sewing neck tags onto shirts.'],
        visualCue: '[pre- = before] + [order = purchase request]',
        guidedHint: 'Prefix pre- means before — collecting orders BEFORE paying the print shop.',
        ruleTitle: 'Use Prefixes to Unpack Business Models',
        ruleBody: 'Pre- (before) in pre-order explains timing: revenue and size data arrive before manufacturing begins.',
        diClue: 'Connect pre-order in Sentence 4 to avoiding boxes of unsold inventory.',
        checkPrompt: 'What does OVERPRODUCTION mean in apparel manufacturing?',
        checkStimulus: 'over- (too much) + produc (make) + -tion',
        checkCorrect: 'making more units than customers actually buy',
        checkDistractor: 'printing a graphic across both sleeves of a hoodie',
      },
      grammar: {
        id: 'hilo_10_gr',
        skillCode: 'pu_concise_academic',
        skillName: 'Concise Active Syntax in Business Writing',
        standardTag: 'std:CCSS.ELA.L.9-10.3',
        targetWord: 'reveals',
        baseSentences: [
          'A pre-order window tests real customer demand.',
          'It prevents founders from sitting on boxes of unsold hoodies.'
        ],
        chunks: ['A pre-order window measures', 'exact size demand', 'and prevents costly unsold inventory.'],
        distractorChunk: 'is a thing that is able to measure',
        combinedModel: 'A pre-order window measures exact size demand and prevents costly unsold inventory.',
        prompt: 'Which revision communicates the business advantage most concisely without losing precision?',
        stimulus: 'Wordy draft: It is the case that a pre-order window is a method that founders use to measure exact size demand and prevent costly unsold inventory.',
        correct: 'A pre-order window measures exact size demand and prevents costly unsold inventory.',
        distractors: [
          'It is a fact that a pre-order window is something that can measure exact size demand and also prevent costly unsold inventory.',
          'Windows prevent inventory.',
          'A pre-order window is for the purpose of being able to measure exact size demand.'
        ],
        visualCue: 'Direct subject [A pre-order window] + active verbs [measures ... and prevents].',
        guidedHint: 'Cut empty fillers like "It is the case that" and "is a method that" while keeping the exact meaning.',
        ruleTitle: 'Replace Padded Phrases with Active Verbs',
        ruleBody: 'Strong academic and business prose puts the real actor in the subject slot and uses crisp active verbs.',
        diClue: 'Keep both exact facts (size demand + unsold inventory) in the fewest clean words.',
        checkPrompt: 'Which sentence is concise AND preserves full precision?',
        checkStimulus: 'Wordy: Due to the fact that total costs reached $1,500, each hoodie needed to earn $30 to break even.',
        checkCorrect: 'Because total costs reached $1,500, each hoodie needed $30 to break even.',
        checkDistractor: 'Hoodies cost $30.',
      },
      comprehension: {
        id: 'hilo_10_cp',
        skillCode: 'pu_vocab_corroborate',
        skillName: 'Quantitative Reasoning & Evidence (Small Business)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'margin',
        prompt: 'Why does Sentence 3 caution that the $24 gross margin holds "only if the run sells out"?',
        stimulus: 'Refer to the passage "Unit Economics Behind a Limited-Run Hoodie Drop."',
        correct: 'Unsold hoodies still had to be paid for upfront, cutting into the cash earned by the pieces that did sell.',
        distractors: [
          'Screen printers charge an extra $24 penalty on the final hoodie.',
          'Customers pay $30 instead of $54 after the first ten hoodies sell.',
          'Shipping mailers cannot be reused for a second design.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence that calculates break-even cost and notes the sell-out condition.',
        visualCue: '$1,500 upfront cost is fixed -> every unsold piece reduces total profit.',
        guidedHint: 'All $1,500 was already spent upfront; if only 25 hoodies sell at $54 ($1,350), total revenue is below $1,500.',
        ruleTitle: 'Examine Qualifying Clauses ("only if...") in Claims',
        ruleBody: 'Qualifying phrases like "only if" or "assuming" reveal the hidden condition required for a number or claim to hold true.',
        diClue: 'Check Sentence 3: $1,500 upfront cost must be covered across actual units sold.',
        checkPrompt: 'If a founder sells only 20 of the 50 hoodies at $54 each ($1,080 revenue vs $1,500 cost), what happened?',
        checkStimulus: 'Revenue ($1,080) - Upfront cost ($1,500) = -$420.',
        checkCorrect: 'The drop lost $420 despite a healthy per-item retail markup.',
        checkDistractor: 'The drop earned $480 in pure profit.',
      },
    }),

    // 11. Skatepark Physics & Concrete Engineering (Step 16 · Stretch II)
    buildHiLoPassage({
      id: 'hilo_skatepark_physics',
      step: 16,
      track: 'stretch',
      topic: 'Skatepark Physics & Concrete Engineering',
      title: 'Pumping a Bowl: Angular Momentum Meets Shotcrete',
      sentences: [
        'Skaters gain speed across a concrete bowl without pushing a single foot on the ground by pumping — crouching low on the flat bottom and extending their legs smoothly through the curved transition.',
        'Raising their center of mass along a curved radius shortens the effective arc and converts muscular work into extra kinetic energy, the same principle that accelerates a child on a playground swing.',
        'Behind that smooth ride sits serious civil engineering: builders spray high-density shotcrete over steel rebar cages, hand-trowel transitions to millimeter tolerances, and cut expansion joints so Maine freeze-thaw cycles do not heave the slab.',
        'A poorly finished transition with a sudden kink wastes momentum and throws riders off balance, proving that skatepark craft merges physics with concrete engineering.'
      ],
      wordStudy: {
        id: 'hilo_11_ws',
        skillCode: 'pu_greek_syn',
        skillName: 'Greek Physics & Engineering Roots (Skatepark)',
        standardTag: 'std:CCSS.ELA.L.11-12.4.B',
        targetWord: 'kinetic',
        morphemes: [
          { part: 'kine', role: 'root', meaning: 'motion or movement' },
          { part: '-tic', role: 'suffix', meaning: 'relating to' }
        ],
        prompt: 'Pumping converts muscular work into extra KINETIC energy. Using Greek root kine, what does KINETIC mean?',
        stimulus: 'kine (motion) + -tic (relating to)',
        correct: 'relating to motion and moving speed',
        distractors: ['stored chemically inside wet concrete', 'caused by friction against rough asphalt', 'measured only when a skateboard stops completely'],
        visualCue: '[kine = motion] + [-tic = relating to]',
        guidedHint: 'Greek root kine (motion) also appears in cinema (moving pictures) and kinesiology.',
        ruleTitle: 'Decode Physics Terms via Greek Roots',
        ruleBody: 'Root kine (motion) identifies movement energy — kinetic energy increases as a skater speeds up.',
        diClue: 'Muscular work turns into motion speed -> kinetic energy.',
        checkPrompt: 'What does KINESIOLOGY study?',
        checkStimulus: 'kine (motion) + -logy (study of)',
        checkCorrect: 'the scientific study of human body movement',
        checkDistractor: 'the chemical composition of steel rebar',
      },
      grammar: {
        id: 'hilo_11_gr',
        skillCode: 'pu_colon_elaboration',
        skillName: 'Colons for Technical Elaboration',
        standardTag: 'std:CCSS.ELA.L.11-12.2',
        targetWord: 'one core principle:',
        baseSentences: [
          'Concrete skatepark crews follow one core principle.',
          'Every curved transition must stay smooth through winter freeze-thaw cycles.'
        ],
        chunks: ['Skatepark builders follow one core principle:', 'every curved transition must stay smooth', 'through Maine freeze-thaw cycles.'],
        distractorChunk: 'Skatepark builders follow: every curved transition',
        combinedModel: 'Skatepark builders follow one core principle: every curved transition must stay smooth through Maine freeze-thaw cycles.',
        prompt: 'Which combined sentence uses a colon accurately after a complete independent clause?',
        stimulus: 'Rule: A complete clause must precede a colon introducing an explanation.',
        correct: 'Skatepark builders follow one core principle: every curved transition must stay smooth through Maine freeze-thaw cycles.',
        distractors: [
          'Skatepark builders follow: every curved transition must stay smooth through Maine freeze-thaw cycles.',
          'Skatepark builders such as: concrete finishers cut expansion joints.',
          'Skatepark builders follow one core principle, every curved transition must stay smooth.'
        ],
        visualCue: '[Complete independent clause]: [specific explanation].',
        guidedHint: 'Test the text BEFORE the colon — can it stand alone as a full sentence?',
        ruleTitle: 'Place a Colon Only After a Complete Independent Clause',
        ruleBody: 'Use a colon to announce an explanation or list only when the words before the colon form a complete thought.',
        diClue: '"Skatepark builders follow one core principle" is complete; "Skatepark builders follow" is not.',
        checkPrompt: 'Which sentence uses a colon accurately?',
        checkStimulus: 'Explain why builders cut expansion joints.',
        checkCorrect: 'Expansion joints serve one clear purpose: they relieve winter slab pressure.',
        checkDistractor: 'Expansion joints are cut for: relieving winter slab pressure.',
      },
      comprehension: {
        id: 'hilo_11_cp',
        skillCode: 'pu_vocab_implication',
        skillName: 'Cross-Concept Synthesis (Physics & Civil Engineering)',
        standardTag: 'std:CCSS.ELA.RI.11-12.3',
        targetWord: 'tolerance',
        prompt: 'Why does the passage link millimeter troweling and expansion joints directly to a skater’s momentum?',
        stimulus: 'Refer to the passage "Pumping a Bowl: Angular Momentum Meets Shotcrete."',
        correct: 'Small concrete kinks or frost heaves disrupt the smooth curve needed to pump speed cleanly.',
        distractors: [
          'Expansion joints are used as pedals to launch riders into the air.',
          'Steel rebar cages make skateboards heavier during winter.',
          'Skaters cannot pump unless concrete is still wet.'
        ],
        evidenceSentenceIndex: 3,
        evidencePrompt: 'Select the sentence that connects concrete finish quality directly to rider momentum.',
        visualCue: 'Smooth curve -> efficient pumping; sudden kink -> wastes momentum & balance.',
        guidedHint: 'Read Sentence 4 to see how construction precision affects riding physics.',
        ruleTitle: 'Synthesize How Two Disciplines Interact in One System',
        ruleBody: 'Advanced informational texts show how two fields (physics + engineering) constrain each other in real designs.',
        diClue: 'Sentence 4 ties concrete finish directly back to momentum and balance.',
        checkPrompt: 'Why do Maine builders cut expansion joints into skatepark slabs?',
        checkStimulus: 'Sentence 3: cut expansion joints so Maine freeze-thaw cycles do not heave the slab.',
        checkCorrect: 'To prevent freezing and thawing ground movement from cracking or buckling the concrete.',
        checkDistractor: 'To reduce the amount of steel rebar inside the walls.',
      },
    }),

    // 12. Multilingual Careers & Interpreting (Step 16 · Stretch II)
    buildHiLoPassage({
      id: 'hilo_multilingual_interpreting',
      step: 16,
      track: 'stretch',
      topic: 'Multilingual Careers & Interpreting',
      title: 'Why Bilingual Fluency Is a High-Demand Career Asset',
      sentences: [
        'In Portland’s hospitals, courthouses, and city offices, residents speak more than sixty home languages including Spanish, French, Somali, Arabic, Portuguese, Lingala, and Khmer.',
        'Trained medical and legal interpreters do far more than swap dictionary definitions: they preserve register, tone, and exact dosage or rights phrasing under time pressure.',
        'While translation apps handle simple street signs well, clinic audits show automated tools still misread idioms and regional dialects during complex diagnostic conversations.',
        'High school students who maintain their heritage language alongside academic English can earn Maine’s Seal of Biliteracy and step into growing careers in healthcare, diplomacy, community journalism, and software localization.'
      ],
      wordStudy: {
        id: 'hilo_12_ws',
        skillCode: 'pu_vocab_criteria',
        skillName: 'Latin Roots & Precision Vocabulary (Multilingual Careers)',
        standardTag: 'std:CCSS.ELA.L.11-12.4.B',
        targetWord: 'biliteracy',
        morphemes: [
          { part: 'bi-', role: 'prefix', meaning: 'two' },
          { part: 'liter', role: 'root', meaning: 'letter or reading/writing' },
          { part: '-acy', role: 'suffix', meaning: 'state or skill of' }
        ],
        prompt: 'What does BILITERACY signify in "Maine’s Seal of Biliteracy"?',
        stimulus: 'bi- (two) + liter (letters/reading/writing) + -acy (state/skill)',
        correct: 'strong reading, writing, and communication ability in two or more languages',
        distractors: ['the ability to memorize two books in English', 'a software app that translates street signs automatically', 'a license to open an independent bookstore'],
        visualCue: '[bi- = two] + [liter = reading/writing] + [-acy = state of]',
        guidedHint: 'Compare bilingual (two tongues/spoken) with biliterate (reading and writing in two languages).',
        ruleTitle: 'Distinguish Precision Roots (lingu vs. liter)',
        ruleBody: 'Bi- means two; liter refers to written letters and literacy, so biliteracy honors full reading and writing command in two languages.',
        diClue: 'Connect liter to literature and literacy, then double it with bi-.',
        checkPrompt: 'What does LOCALIZATION mean in software careers?',
        checkStimulus: 'local (specific place/community) + -iz(e) + -ation',
        checkCorrect: 'adapting software text, dates, and cultural idioms for a specific language community',
        checkDistractor: 'installing a server rack inside a basement office',
      },
      grammar: {
        id: 'hilo_12_gr',
        skillCode: 'pu_hedging_precision',
        skillName: 'Calibrated Academic Claims & Evidence Scope',
        standardTag: 'std:CCSS.ELA.L.11-12.3',
        targetWord: 'suggest',
        baseSentences: [
          'Translation apps handle simple street signs well.',
          'Clinic audits show automated tools still misread idioms during complex medical conversations.'
        ],
        chunks: ['While translation apps handle simple signs,', 'clinic audits show they still misread', 'idioms in complex medical talks.'],
        distractorChunk: 'translation apps never work on any text.',
        combinedModel: 'While translation apps handle simple signs, clinic audits show they still misread idioms in complex medical talks.',
        prompt: 'Which claim calibrates its scope honestly to match the evidence in the passage?',
        stimulus: 'Evidence: Apps handle simple signs well; clinic audits show idiom errors in complex medical conversations.',
        correct: 'While translation apps handle simple signs, clinic audits show they still misread idioms in complex medical talks.',
        distractors: [
          'Translation apps are completely useless in every everyday situation.',
          'Automated tools have already replaced all hospital and courtroom interpreters.',
          'Every medical conversation in Portland uses only simple dictionary definitions.'
        ],
        visualCue: 'Calibrated scope: [where tool works] + [where evidence shows limits].',
        guidedHint: 'Avoid sweeping extremes like "completely useless" or "replaced all" — match the exact audit evidence.',
        ruleTitle: 'Calibrate Claims to Match Evidence Scope',
        ruleBody: 'Persuasive academic writing concedes where a tool works while citing specific evidence for its limits.',
        diClue: 'Sentence 3 pairs a strength ("simple street signs") with a documented limit ("complex diagnostic conversations").',
        checkPrompt: 'Which statement is accurately calibrated?',
        checkStimulus: 'Audit finding: Automated speech tools missed 18% of regional medical idioms.',
        checkCorrect: 'The audit indicates that human interpreters remain vital for complex clinical talks.',
        checkDistractor: 'The audit proves automated tools fail on every single word.',
      },
      comprehension: {
        id: 'hilo_12_cp',
        skillCode: 'pu_cross_text',
        skillName: 'Cross-Detail Synthesis (Multilingual Careers)',
        standardTag: 'std:CCSS.ELA.RI.11-12.7',
        targetWord: 'register',
        prompt: 'How do Sentences 2 and 3 work together to explain why human interpreters remain in high demand?',
        stimulus: 'Refer to the passage "Why Bilingual Fluency Is a High-Demand Career Asset."',
        correct: 'Sentence 2 defines the nuanced human skill required, and Sentence 3 shows where automated apps fall short of it.',
        distractors: [
          'Sentence 2 and Sentence 3 disagree about whether Portland has sixty languages.',
          'Sentence 3 proves that dictionary definitions are enough for medical dosage instructions.',
          'Both sentences argue that high school students should stop studying heritage languages.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence that documents the limits of automated translation apps in clinics.',
        visualCue: 'Sentence 2 (register, tone, exact phrasing) + Sentence 3 (apps misread idioms).',
        guidedHint: 'Notice how Sentence 3 supplies clinic audit evidence backing the distinction made in Sentence 2.',
        ruleTitle: 'Synthesize Definition and Evidence Across Sentences',
        ruleBody: 'Look for how one sentence establishes criteria (what skilled work demands) and the next tests an alternative against those criteria.',
        diClue: 'Sentence 2 sets the bar (register, tone, exact dosage); Sentence 3 tests apps against that bar.',
        checkPrompt: 'What academic credential can Maine high school students earn by maintaining their heritage language?',
        checkStimulus: 'Sentence 4: earn Maine’s Seal of Biliteracy.',
        checkCorrect: 'Maine’s Seal of Biliteracy',
        checkDistractor: 'A software hardware license',
      },
    }),

    // 13. Robotics & Embedded Coding (Step 11 · Bridge I)
    buildHiLoPassage({
      id: 'hilo_robotics_coding',
      step: 11,
      track: 'bridge',
      topic: 'Robotics & Embedded Coding',
      title: 'Debugging a Warehouse Rover with Sensor Thresholds',
      sentences: [
        'During an after-school robotics meet in Lewiston, a student crew watched their wheeled rover veer off the black tape line every time ceiling lights flickered.',
        'Rather than rewriting the whole drive script, the programmers printed live readings from the optical floor sensor onto a small laptop graph.',
        'The trace revealed that bright glare raised the dark-tape reading just high enough to cross the fixed cutoff value inside their steering loop.',
        'By recalibrating the threshold at the start of each match using a five-second scan of both floor and tape, the rover tracked every turn cleanly across the gym.'
      ],
      wordStudy: {
        id: 'hilo_13_ws',
        skillCode: 'pu_prefix_re',
        skillName: 'Prefix re- + Technical Root (Robotics)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'recalibrate',
        morphemes: [
          { part: 're-', role: 'prefix', meaning: 'again' },
          { part: 'calibr', role: 'root', meaning: 'measure or adjust precision' },
          { part: '-ate', role: 'suffix', meaning: 'make or perform action' }
        ],
        prompt: 'The team chose to RECALIBRATE the sensor before each match. Using its parts, what does RECALIBRATE mean?',
        stimulus: 're- (again) + calibr (adjust scale) + -ate (verb)',
        correct: 'adjust a measurement setting again for current conditions',
        distractors: ['disconnect the battery pack permanently', 'replace rubber wheels with metal gears', 'delete all previous match records'],
        visualCue: '[re- = again] + [calibr = tune scale] + [-ate = verb]',
        guidedHint: 'Prefix re- means again; calibrating tunes an instrument to match real readings.',
        ruleTitle: 'Use Prefix re- on Technical Action Verbs',
        ruleBody: 'Adding re- to a technical verb signals repeating an adjustment or setup step when conditions shift.',
        diClue: 'The lights changed in the gym, so the team had to tune the sensor scale again.',
        checkPrompt: 'What does REPROGRAM a motor controller mean?',
        checkStimulus: 're- + program',
        checkCorrect: 'write or load updated instructions into it again',
        checkDistractor: 'unplug its power wires for storage',
      },
      grammar: {
        id: 'hilo_13_gr',
        skillCode: 'pu_clause_boundary',
        skillName: 'Introductory Clause Punctuation (Coding)',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'When',
        baseSentences: [
          'Overhead gym lights flickered during the trial.',
          'The floor sensor misread the dark tape line.'
        ],
        chunks: ['When overhead gym lights flickered,', 'the floor sensor misread', 'the dark tape line.'],
        distractorChunk: 'misreading the dark tape line',
        combinedModel: 'When overhead gym lights flickered, the floor sensor misread the dark tape line.',
        prompt: 'Which combined sentence punctuates the opening dependent clause cleanly?',
        stimulus: 'Combine: Overhead gym lights flickered. The floor sensor misread the dark tape line.',
        correct: 'When overhead gym lights flickered, the floor sensor misread the dark tape line.',
        distractors: [
          'When overhead gym lights flickered. The floor sensor misread the dark tape line.',
          'When, overhead gym lights flickered the floor sensor misread the dark tape line.',
          'Overhead gym lights flickered when, the floor sensor misread the dark tape line.'
        ],
        visualCue: '[When + clause], [main independent clause].',
        guidedHint: 'Place a single comma right after the opening "When..." clause.',
        ruleTitle: 'Separate Opening Time Clauses with One Comma',
        ruleBody: 'An introductory dependent clause starting with When, Before, or After ends with a comma before the main subject.',
        diClue: 'Read aloud and hear the natural pause after "flickered."',
        checkPrompt: 'Pick the sentence with clean clause punctuation.',
        checkStimulus: 'After the five-second scan finished / the rover followed every curve.',
        checkCorrect: 'After the five-second scan finished, the rover followed every curve.',
        checkDistractor: 'After the five-second scan finished. The rover followed every curve.',
      },
      comprehension: {
        id: 'hilo_13_cp',
        skillCode: 'pu_main_idea',
        skillName: 'Diagnostic Problem-Solving (Robotics)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'threshold',
        prompt: 'What evidence showed the programmers that lighting glare — not a broken drive script — caused the steering error?',
        stimulus: 'Refer to "Debugging a Warehouse Rover with Sensor Thresholds."',
        correct: 'Live sensor graphs showed glare pushing the tape reading above the fixed cutoff value.',
        distractors: [
          'The rover wheels slipped on wet paint near the bleachers.',
          'The laptop battery ran empty before the match began.',
          'The team removed the optical sensor completely.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence showing what the live laptop trace revealed.',
        visualCue: 'Sentence 3: glare raised dark-tape reading past fixed cutoff.',
        guidedHint: 'Check Sentence 3 for what the plotted sensor trace actually proved.',
        ruleTitle: 'Match Root Causes to Recorded Evidence',
        ruleBody: 'In technical narratives, the diagnostic clue appears right where measurements explain the symptom.',
        diClue: 'Sentence 3 links glare directly to crossing the fixed cutoff value.',
        checkPrompt: 'Why did the five-second scan at match start fix the problem?',
        checkStimulus: 'Sentence 4: recalibrating the threshold using a scan of both floor and tape.',
        checkCorrect: 'It tuned the cutoff value to each gym’s actual lighting conditions.',
        checkDistractor: 'It slowed the rover down to half speed.',
      },
    }),

    // 14. Culinary Arts & Kitchen Operations (Step 11 · Bridge I)
    buildHiLoPassage({
      id: 'hilo_culinary_arts',
      step: 11,
      track: 'bridge',
      topic: 'Culinary Arts & Kitchen Operations',
      title: 'Managing Prep Lines and Food Costs in a Commercial Kitchen',
      sentences: [
        'Before a busy neighborhood cafe unlocks its doors at seven, line cooks follow a prep list measuring every vegetable, broth pot, and portion scoop.',
        'In culinary school, students call this organized setup mise en place, meaning every ingredient is washed, diced, and stationed within arm’s reach.',
        'Portion scales matter just as much as knife skills because adding two extra ounces of cheese to every sandwich can quietly erase a kitchen’s weekly profit.',
        'Teens who master station timing, inventory rotation, and flavor balance step directly into restaurant kitchens, bakery apprenticeships, and hospitality management tracks.'
      ],
      wordStudy: {
        id: 'hilo_14_ws',
        skillCode: 'pu_prefix_dis',
        skillName: 'Prefix dis- & Precision Prefixes (Culinary Arts)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'discard',
        morphemes: [
          { part: 'dis-', role: 'prefix', meaning: 'away or apart' },
          { part: 'card', role: 'root', meaning: 'throw or set aside' }
        ],
        prompt: 'Good inventory rotation helps kitchens avoid having to DISCARD spoiled produce. What does DISCARD mean?',
        stimulus: 'dis- (away) + card (set aside)',
        correct: 'throw away items that can no longer be used',
        distractors: ['chill fresh herbs inside a walk-in cooler', 'slice carrots into matching strips', 'double the amount of spices in a soup'],
        visualCue: '[dis- = away] + [card = set aside]',
        guidedHint: 'Prefix dis- signals moving away or parting with something.',
        ruleTitle: 'Track Prefix dis- as Away or Opposite',
        ruleBody: 'Dis- signals separation or removal in words like discard (throw away) and dismiss (send away).',
        diClue: 'Rotating older produce to the front prevents having to throw spoiled ingredients away.',
        checkPrompt: 'What does DISORGANIZED mean on a dinner prep line?',
        checkStimulus: 'dis- (not/apart) + organized',
        checkCorrect: 'lacking clear order or arrangement',
        checkDistractor: 'cleaned and labeled ahead of schedule',
      },
      grammar: {
        id: 'hilo_14_gr',
        skillCode: 'pu_complete_clause',
        skillName: 'Complete Clause vs Fragment (Kitchen Operations)',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'weighs',
        baseSentences: [
          'Every morning before seven, the prep cook weighs sandwich portions.',
          'Consistent portions protect both flavor balance and weekly budgets.'
        ],
        chunks: ['Before the cafe opens,', 'the prep cook weighs', 'every sandwich portion carefully.'],
        distractorChunk: 'weighing every sandwich portion carefully',
        combinedModel: 'Before the cafe opens, the prep cook weighs every sandwich portion carefully.',
        prompt: 'Which line is a complete sentence with a clear subject and finite main verb?',
        stimulus: 'Check for a finite main verb matching the singular subject "prep cook."',
        correct: 'Before the cafe opens, the prep cook weighs every sandwich portion carefully.',
        distractors: [
          'Before the cafe opens, the prep cook weighing every sandwich portion carefully.',
          'Weighing every sandwich portion carefully before the cafe opens.',
          'Before the cafe opens and weighs every sandwich portion.'
        ],
        visualCue: 'Subject [prep cook] + finite verb [weighs].',
        guidedHint: 'An -ing word alone ("weighing") without a helper verb cannot serve as the main verb.',
        ruleTitle: 'Every Complete Clause Requires a Finite Verb',
        ruleBody: 'Replace lone -ing participles with a tense-carrying verb (weighs, weighed) to complete the clause.',
        diClue: 'Test the core clause: "The prep cook weighs portions."',
        checkPrompt: 'Select the complete sentence.',
        checkStimulus: 'Kitchen prep check',
        checkCorrect: 'Inventory rotation keeps older ingredients near the front.',
        checkDistractor: 'Rotating older ingredients near the front of the shelf.',
      },
      comprehension: {
        id: 'hilo_14_cp',
        skillCode: 'pu_context_vocab',
        skillName: 'Central Idea & Operational Logic (Culinary)',
        standardTag: 'std:CCSS.ELA.RI.9-10.2',
        targetWord: 'portion',
        prompt: 'Why does the passage state that portion scales matter just as much as knife skills in a commercial kitchen?',
        stimulus: 'Refer to "Managing Prep Lines and Food Costs in a Commercial Kitchen."',
        correct: 'Small repeated over-portions quietly wipe out weekly operating profit.',
        distractors: [
          'Portion scales sharpen dull chef knives automatically.',
          'Cafes forbid cooks from tasting soups before opening.',
          'Scales are required only in hotel bakeries.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence explaining how portion size affects kitchen finances.',
        visualCue: 'Sentence 3: two extra ounces per sandwich -> erases weekly profit.',
        guidedHint: 'Look at Sentence 3 to see what two extra ounces per order adds up to.',
        ruleTitle: 'Link Everyday Actions to Financial Outcomes',
        ruleBody: 'Look for cause-and-effect bridges ("because...") that explain why a practical habit matters.',
        diClue: 'Sentence 3 connects extra ounces directly to weekly profit.',
        checkPrompt: 'What does mise en place mean in Sentence 2?',
        checkStimulus: 'Sentence 2: every ingredient is washed, diced, and stationed within arm’s reach.',
        checkCorrect: 'Having every ingredient prepped and placed in order before service starts',
        checkDistractor: 'Closing the dining room early on weekdays',
      },
    }),

    // 15. Urban Ecology & Pollinator Corridors (Step 11 · Bridge I)
    buildHiLoPassage({
      id: 'hilo_urban_ecology',
      step: 11,
      track: 'bridge',
      topic: 'Urban Ecology & Pollinator Corridors',
      title: 'Turning Unused Rail Strips into Native Pollinator Trails',
      sentences: [
        'Narrow strips of gravel beside retired city rail spurs often sit empty for decades, collecting litter and invasive weeds.',
        'Across southern Maine, youth conservation crews are converting those forgotten corridors into linked meadows of native goldenrod, bergamot, and milkweed.',
        'Because bumblebees and monarch butterflies struggle to cross miles of unbroken pavement, connected floral pockets act like stepping stones between larger parks.',
        'Annual sweep-net counts conducted by local biology classes show native bee diversity doubling within two summers after mowing shifts to once each late autumn.'
      ],
      wordStudy: {
        id: 'hilo_15_ws',
        skillCode: 'pu_context_vocab',
        skillName: 'Prefix con- / Corridor Context (Urban Ecology)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'convert',
        morphemes: [
          { part: 'con-', role: 'prefix', meaning: 'together or completely' },
          { part: 'vert', role: 'root', meaning: 'turn or change' }
        ],
        prompt: 'Crews are CONVERTING gravel strips into linked meadows. Using its Latin parts, what does CONVERT mean?',
        stimulus: 'con- (completely) + vert (turn)',
        correct: 'transform something from one form or use into another',
        distractors: ['cover a path with thick gray asphalt', 'fence off an area so nothing can grow', 'measure the length of an old train track'],
        visualCue: '[con- = completely] + [vert = turn]',
        guidedHint: 'Root vert means turn (as in invert, reverse, and vertical).',
        ruleTitle: 'Recognize Latin Root VERT / VERS (Turn)',
        ruleBody: 'Vert means turn; converting turns a space from one function into a new one.',
        diClue: 'Turning unused gravel strips into blooming meadows is a conversion.',
        checkPrompt: 'What does DIVERSITY refer to in Sentence 4?',
        checkStimulus: 'di- (apart/many) + vers (turned) + -ity',
        checkCorrect: 'the variety of different native bee species present',
        checkDistractor: 'the weight of a single metal sweep net',
      },
      grammar: {
        id: 'hilo_15_gr',
        skillCode: 'pu_clause_boundary',
        skillName: 'Cause Clause Combining (Urban Ecology)',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'Because',
        baseSentences: [
          'Pollinators struggle to cross miles of unbroken pavement.',
          'Linked flower strips serve as stepping stones between parks.'
        ],
        chunks: ['Because pollinators struggle across unbroken pavement,', 'linked flower strips serve', 'as stepping stones between parks.'],
        distractorChunk: 'struggling across miles of pavement',
        combinedModel: 'Because pollinators struggle across unbroken pavement, linked flower strips serve as stepping stones between parks.',
        prompt: 'Which combined sentence clearly links the urban obstacle to the corridor solution?',
        stimulus: 'Cause: Pollinators struggle across pavement. Effect: Flower strips act as stepping stones.',
        correct: 'Because pollinators struggle across unbroken pavement, linked flower strips serve as stepping stones between parks.',
        distractors: [
          'Because pollinators struggle across unbroken pavement. Linked flower strips serve as stepping stones between parks.',
          'Pollinators struggle across unbroken pavement, because linked flower strips serve as stepping stones.',
          'Because, pollinators struggle across unbroken pavement linked flower strips serve as stepping stones.'
        ],
        visualCue: 'Because [reason], [resulting benefit].',
        guidedHint: 'Open with "Because..." and place one comma right before the main clause.',
        ruleTitle: 'Connect Cause and Solution with Clean Subordination',
        ruleBody: 'Avoid splitting a "Because..." clause off with a period — join it with a comma to its main clause.',
        diClue: 'Verify the second half ("linked flower strips serve...") stands cleanly on its own.',
        checkPrompt: 'Pick the complete, properly punctuated sentence.',
        checkStimulus: 'Mowing shifted to late autumn / bee species doubled.',
        checkCorrect: 'After mowing shifted to late autumn, native bee species doubled.',
        checkDistractor: 'After mowing shifted to late autumn. Native bee species doubled.',
      },
      comprehension: {
        id: 'hilo_15_cp',
        skillCode: 'pu_main_idea',
        skillName: 'Analogy & Ecological Evidence (Urban Ecology)',
        standardTag: 'std:CCSS.ELA.RI.9-10.2',
        targetWord: 'corridor',
        prompt: 'Why does the author compare planted rail strips to "stepping stones"?',
        stimulus: 'Refer to "Turning Unused Rail Strips into Native Pollinator Trails."',
        correct: 'They let bees and butterflies move across paved neighborhoods from one green habitat to another.',
        distractors: [
          'They are built from flat granite blocks imported from quarries.',
          'They keep pedestrians from crossing active railroad tracks.',
          'They require daily mowing throughout July and August.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence explaining how floral pockets help pollinators cross paved cities.',
        visualCue: 'Sentence 3: struggle across unbroken pavement -> floral pockets act like stepping stones.',
        guidedHint: 'Read Sentence 3 to see what lies between the larger parks.',
        ruleTitle: 'Interpret Concrete Analogies in Science Writing',
        ruleBody: 'When a writer uses a comparison ("act like..."), link it back to the exact problem named in the same sentence.',
        diClue: 'Stepping stones bridge a barrier — here, unbroken city pavement.',
        checkPrompt: 'What measurable result did biology classes document after mowing changed?',
        checkStimulus: 'Sentence 4: native bee diversity doubling within two summers.',
        checkCorrect: 'The variety of native bee species doubled within two summers.',
        checkDistractor: 'All invasive weeds vanished overnight without planting.',
      },
    }),

    // 16. Portland Community Journalism (Step 12 · Bridge II)
    buildHiLoPassage({
      id: 'hilo_portland_journalism',
      step: 12,
      track: 'bridge',
      topic: 'Portland Community Journalism',
      title: 'Fact-Checking Housing Data for a Neighborhood Dispatch',
      sentences: [
        'When a viral post claimed rents in East Bayside had tripled in one year, two teen interns at a Portland community newsroom decided to verify the numbers firsthand.',
        'Instead of quoting social-media screenshots, they downloaded municipal assessment tables, checked five years of rental listings, and called three neighborhood housing counselors.',
        'Their spreadsheet showed average two-bedroom rents had climbed thirty-eight percent over four years — a steep strain on working families, yet far different from the viral rumor.',
        'Publishing the verified chart alongside resident interviews earned correction notices from two blogs and gave city councilors reliable figures for their housing debate.'
      ],
      wordStudy: {
        id: 'hilo_16_ws',
        skillCode: 'pu_root_port',
        skillName: 'Latin Root ver / port (Community Journalism)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'verify',
        morphemes: [
          { part: 'ver', role: 'root', meaning: 'true or real' },
          { part: '-ify', role: 'suffix', meaning: 'make or prove' }
        ],
        prompt: 'The interns set out to VERIFY the viral housing claim. Based on its roots, what does VERIFY mean?',
        stimulus: 'ver (true) + -ify (make/confirm)',
        correct: 'check against primary records to confirm whether a claim is true',
        distractors: ['repost a rumor quickly to gain followers', 'hide public budget tables from readers', 'rewrite an interview without asking permission'],
        visualCue: '[ver = true] + [-ify = establish/prove]',
        guidedHint: 'Latin root ver (true) appears in verdict, very, and verify.',
        ruleTitle: 'Decode Evidence Verbs via Latin Root VER',
        ruleBody: 'Root ver signals truth; suffix -ify turns roots into action verbs (clarify, verify, simplify).',
        diClue: 'Checking original city tables and listings proves what is actually true.',
        checkPrompt: 'What does a VERIFIED chart mean in Sentence 4?',
        checkStimulus: 'ver (true) + -ified',
        checkCorrect: 'a chart whose numbers were checked against reliable original sources',
        checkDistractor: 'a chart copied directly from an anonymous comment',
      },
      grammar: {
        id: 'hilo_16_gr',
        skillCode: 'pu_sva_prep',
        skillName: 'Subject-Verb Agreement in Reporting Prose',
        standardTag: 'std:CCSS.ELA.L.9-10.1',
        targetWord: 'shows',
        baseSentences: [
          'The spreadsheet of five years of rental listings is complete.',
          'It shows a thirty-eight percent rent rise over four years.'
        ],
        chunks: ['The spreadsheet of rental listings', 'from five consecutive years', 'shows a thirty-eight percent rise.'],
        distractorChunk: 'show a thirty-eight percent rise.',
        combinedModel: 'The spreadsheet of rental listings from five consecutive years shows a thirty-eight percent rise.',
        prompt: 'Choose the sentence where the main verb agrees with the singular head noun across prepositional phrases.',
        stimulus: 'True subject: The spreadsheet (singular). Prepositional phrases: of rental listings from five consecutive years.',
        correct: 'The spreadsheet of rental listings from five consecutive years shows a thirty-eight percent rise.',
        distractors: [
          'The spreadsheet of rental listings from five consecutive years show a thirty-eight percent rise.',
          'The spreadsheet of rental listings from five consecutive years are showing a rise.',
          'The spreadsheet of rental listings from five consecutive years were showing a rise.'
        ],
        visualCue: 'Subject [spreadsheet] (singular) -> verb [shows] (singular).',
        guidedHint: 'Mentally cross out "of rental listings from five consecutive years" -> "The spreadsheet shows."',
        ruleTitle: 'Locate the Core Subject Before Prepositional Phrases',
        ruleBody: 'Plural words like "listings" and "years" inside prepositional phrases never dictate the verb.',
        diClue: 'Strip the sentence to its core: "The spreadsheet shows."',
        checkPrompt: 'Pick the matching verb for this newsroom sentence.',
        checkStimulus: 'A folder of city assessment tables ___ on the editor’s desk.',
        checkCorrect: 'sits',
        checkDistractor: 'sit',
      },
      comprehension: {
        id: 'hilo_16_cp',
        skillCode: 'pu_evidence_match',
        skillName: 'Evaluating Primary Sources (Journalism)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'firsthand',
        prompt: 'Why did the interns’ published report persuade two blogs to issue corrections?',
        stimulus: 'Refer to "Fact-Checking Housing Data for a Neighborhood Dispatch."',
        correct: 'It documented primary municipal tables, multi-year listings, and direct counselor interviews rather than repeating rumors.',
        distractors: [
          'It argued that neighborhood rents had dropped to zero.',
          'It relied strictly on anonymous screenshots from social media.',
          'It asked the city council to ban neighborhood blogs.'
        ],
        evidenceSentenceIndex: 1,
        evidencePrompt: 'Select the sentence detailing the primary sources the interns checked.',
        visualCue: 'Sentence 2: municipal tables + five years of listings + housing counselors.',
        guidedHint: 'Look at Sentence 2 for the exact verification steps they completed.',
        ruleTitle: 'Distinguish Primary Records from Secondhand Claims',
        ruleBody: 'Credible reporting pairs original public data with direct interviews of knowledgeable people.',
        diClue: 'Sentence 2 contrasts primary verification against quoting screenshots.',
        checkPrompt: 'Did the interns conclude that rent increases were minor?',
        checkStimulus: 'Sentence 3: climbed thirty-eight percent over four years — a steep strain on working families.',
        checkCorrect: 'No — the increase was a steep strain, even though lower than the viral claim.',
        checkDistractor: 'Yes — they reported that rents stayed completely unchanged.',
      },
    }),

    // 17. Sports Biomechanics & Injury Prevention (Step 12 · Bridge II)
    buildHiLoPassage({
      id: 'hilo_sports_biomechanics',
      step: 12,
      track: 'bridge',
      topic: 'Sports Biomechanics & Injury Prevention',
      title: 'How Landing Mechanics Protect Knees on Hardwood Courts',
      sentences: [
        'Every time a basketball or volleyball player drops from a rebound jump, their leg joints absorb forces equal to several times their body weight.',
        'Slow-motion court video reveals that landing with stiff, straight legs or knees collapsing inward places sharp twisting torque on the anterior cruciate ligament (ACL).',
        'Athletic trainers teach a quiet-landing drill: bend the hips and knees together like coiled springs, keep toes aligned with kneecaps, and roll softly from balls of feet to heels.',
        'Teams that spend ten minutes warming up with balance hops and hip-strength work cut non-contact knee injuries dramatically while gaining quicker first-step explosiveness.'
      ],
      wordStudy: {
        id: 'hilo_17_ws',
        skillCode: 'pu_root_tract',
        skillName: 'Latin Root tract / bio-mech (Sports Biomechanics)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'contract',
        morphemes: [
          { part: 'con-', role: 'prefix', meaning: 'together' },
          { part: 'tract', role: 'root', meaning: 'pull or draw' }
        ],
        prompt: 'Hip muscles CONTRACT to stabilize the knee during a jump landing. Using its roots, what does CONTRACT mean?',
        stimulus: 'con- (together) + tract (pull)',
        correct: 'pull tighter and shorten to generate stabilizing force',
        distractors: ['stretch completely loose without tension', 'break apart under heavy pressure', 'rotate backward away from the joint'],
        visualCue: '[con- = together] + [tract = pull]',
        guidedHint: 'Combine con- (together) with tract (pull, as in extract and tractor).',
        ruleTitle: 'Connect Root TRACT Across Science & Sports',
        ruleBody: 'When muscle fibers contract, they pull together to control joints and absorb impact.',
        diClue: 'Pulling together = tightening to keep the knee aligned.',
        checkPrompt: 'What does BIOMECHANICS combine?',
        checkStimulus: 'bio- (living body) + mechanics (forces & motion)',
        checkCorrect: 'the study of mechanical forces acting on living bodies in motion',
        checkDistractor: 'the history of wooden gymnasium floors',
      },
      grammar: {
        id: 'hilo_17_gr',
        skillCode: 'pu_transition_contrast',
        skillName: 'Contrast Transitions in Technical Coaching',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'however',
        baseSentences: [
          'Stiff-legged landings send sharp twisting force into the knee joint.',
          'Bending hips and knees together absorbs impact smoothly like springs.'
        ],
        chunks: ['Stiff landings strain the knee;', 'however, bending hips and knees', 'absorbs impact smoothly like springs.'],
        distractorChunk: 'therefore, players should jump less often.',
        combinedModel: 'Stiff landings strain the knee; however, bending hips and knees absorbs impact smoothly like springs.',
        prompt: 'Which combined sentence signals the clear contrast between risky and effective landing form?',
        stimulus: 'Contrast: Stiff landings strain knees vs. bent hips/knees absorb impact smoothly.',
        correct: 'Stiff landings strain the knee; however, bending hips and knees absorbs impact smoothly like springs.',
        distractors: [
          'Stiff landings strain the knee; therefore, bending hips and knees absorbs impact smoothly like springs.',
          'Stiff landings strain the knee; similarly, bending hips and knees absorbs impact smoothly like springs.',
          'Stiff landings strain the knee; for example, bending hips and knees absorbs impact smoothly like springs.'
        ],
        visualCue: 'Risky landing <-> Effective landing = CONTRAST (; however,).',
        guidedHint: 'Pick the transition that marks an opposite movement pattern.',
        ruleTitle: 'Signal Opposing Techniques with Contrast Transitions',
        ruleBody: 'Use "; however," when contrasting an ineffective habit with a stronger physical technique.',
        diClue: 'Stiff legs vs. coiled springs are direct opposites -> however.',
        checkPrompt: 'Choose the contrast transition.',
        checkStimulus: 'The warm-up takes only ten minutes; ___, it lowers knee strain all season.',
        checkCorrect: 'however',
        checkDistractor: 'consequently',
      },
      comprehension: {
        id: 'hilo_17_cp',
        skillCode: 'pu_vocab_precise',
        skillName: 'Mechanism & Dual Benefit (Biomechanics)',
        standardTag: 'std:CCSS.ELA.RI.9-10.2',
        targetWord: 'torque',
        prompt: 'According to the passage, what dual benefit do teams gain from a ten-minute landing and hip-strength warm-up?',
        stimulus: 'Refer to "How Landing Mechanics Protect Knees on Hardwood Courts."',
        correct: 'Fewer non-contact knee injuries plus faster first-step explosiveness.',
        distractors: [
          'Higher basketball rims and lighter volleyballs.',
          'Eliminating the need for rebound jumps during games.',
          'Shorter practices with zero conditioning drills.'
        ],
        evidenceSentenceIndex: 3,
        evidencePrompt: 'Select the sentence naming both outcomes of the ten-minute warm-up.',
        visualCue: 'Sentence 4: cut knee injuries + quicker first-step explosiveness.',
        guidedHint: 'Read Sentence 4 carefully for the phrase connected by "while gaining..."',
        ruleTitle: 'Identify Paired Outcomes Connected by "while"',
        ruleBody: 'Authors often highlight dual benefits in a concluding sentence using "while gaining" or "as well as."',
        diClue: 'Sentence 4 lists injury reduction AND quicker first-step speed.',
        checkPrompt: 'Why do trainers call the landing technique a "quiet-landing drill"?',
        checkStimulus: 'Sentence 3: bend hips and knees like coiled springs and roll softly from balls of feet to heels.',
        checkCorrect: 'Soft, quiet footsteps show leg muscles are absorbing force instead of slamming joints.',
        checkDistractor: 'Referees penalize loud sneakers during warm-ups.',
      },
    }),

    // 18. Clean-Energy Electrical Trades (Step 12 · Bridge II)
    buildHiLoPassage({
      id: 'hilo_electric_trades',
      step: 12,
      track: 'bridge',
      topic: 'Clean-Energy Electrical Trades',
      title: 'Sizing Heat Pumps and Solar Inverters for Maine Homes',
      sentences: [
        'As thousands of Maine households replace oil furnaces with cold-climate heat pumps, licensed electricians are in urgent demand from York to Presque Isle.',
        'Before mounting a single outdoor compressor, an apprentice calculates the home’s total electrical load so the main breaker panel can carry heating, appliances, and an electric vehicle charger without tripping.',
        'Modern inverters convert direct current from rooftop solar panels into alternating current matching household outlets while automatically disconnecting during grid outages to protect lineworkers.',
        'High school students entering electrical career pathways log paid apprenticeship hours right after graduation and earn strong wages without taking on four-year college loans.'
      ],
      wordStudy: {
        id: 'hilo_18_ws',
        skillCode: 'pu_root_port',
        skillName: 'Prefix in- / Root vert (Electrical Trades)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'inverter',
        morphemes: [
          { part: 'in-', role: 'prefix', meaning: 'into or opposite direction' },
          { part: 'vert', role: 'root', meaning: 'turn or switch' },
          { part: '-er', role: 'suffix', meaning: 'device that performs an action' }
        ],
        prompt: 'What does an INVERTER do inside a home solar installation?',
        stimulus: 'in- + vert (turn/switch) + -er (device)',
        correct: 'a device that switches direct solar current into household alternating current',
        distractors: ['a wooden frame that holds solar glass on a roof', 'a heater that melts snow off driveway gravel', 'a copper pipe carrying warm water to radiators'],
        visualCue: '[in- + vert = turn/change] + [-er = device]',
        guidedHint: 'Suffix -er often names a machine or tool (compressor, charger, inverter).',
        ruleTitle: 'Use Suffix -er to Identify Functional Devices',
        ruleBody: 'Pairing action roots (compress, invert, charge) with -er names the tool performing that job.',
        diClue: 'Sentence 3 explains the inverter turns DC power into AC power.',
        checkPrompt: 'What does DISCONNECTING during an outage mean in Sentence 3?',
        checkStimulus: 'dis- (apart) + connect (join)',
        checkCorrect: 'breaking the electrical link so solar power does not feed live grid wires',
        checkDistractor: 'sending extra electricity into utility poles',
      },
      grammar: {
        id: 'hilo_18_gr',
        skillCode: 'pu_sva_prep',
        skillName: 'Subject-Verb Agreement with Technical Nouns',
        standardTag: 'std:CCSS.ELA.L.9-10.1',
        targetWord: 'calculates',
        baseSentences: [
          'The crew of electrical apprentices checks every breaker.',
          'The crew calculates total load before installing the heat pump.'
        ],
        chunks: ['The crew of electrical apprentices', 'calculates total panel load', 'before mounting the heat pump.'],
        distractorChunk: 'calculate total panel load',
        combinedModel: 'The crew of electrical apprentices calculates total panel load before mounting the heat pump.',
        prompt: 'Choose the sentence with accurate subject-verb agreement.',
        stimulus: 'True subject: The crew (singular collective unit). Phrase: of electrical apprentices.',
        correct: 'The crew of electrical apprentices calculates total panel load before mounting the heat pump.',
        distractors: [
          'The crew of electrical apprentices calculate total panel load before mounting the heat pump.',
          'The crew of electrical apprentices are calculating total panel load before mounting.',
          'The crew of electrical apprentices were calculating total panel load.'
        ],
        visualCue: 'Subject [crew] (singular unit) -> verb [calculates].',
        guidedHint: 'Cross out "of electrical apprentices" -> "The crew calculates."',
        ruleTitle: 'Match Collective Subject Units to Singular Verbs',
        ruleBody: 'Ignore plural nouns inside "of..." phrases; match the verb to the singular head noun ("crew").',
        diClue: '"The crew calculates" matches; "apprentices" is inside the prepositional phrase.',
        checkPrompt: 'Select the matching verb.',
        checkStimulus: 'The panel of circuit breakers ___ every room in the house.',
        checkCorrect: 'controls',
        checkDistractor: 'control',
      },
      comprehension: {
        id: 'hilo_18_cp',
        skillCode: 'pu_evidence_match',
        skillName: 'Technical Purpose & Career Evidence (Electrical)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'load',
        prompt: 'Why must an electrical apprentice calculate a home’s total load before mounting a heat pump?',
        stimulus: 'Refer to "Sizing Heat Pumps and Solar Inverters for Maine Homes."',
        correct: 'To verify the main breaker panel can handle the heat pump alongside existing appliances without tripping.',
        distractors: [
          'To measure the exact height of the roof shingles.',
          'To replace household outlets with direct current batteries.',
          'To avoid registering for a paid apprenticeship.'
        ],
        evidenceSentenceIndex: 1,
        evidencePrompt: 'Select the sentence explaining why load calculations happen before installation.',
        visualCue: 'Sentence 2: main breaker panel carries heating + appliances + charger without tripping.',
        guidedHint: 'Look at Sentence 2 right after "so the main breaker panel..."',
        ruleTitle: 'Identify Preconditions in Technical Workflows',
        ruleBody: 'Sentences opening with "Before..." explain the prerequisite step that prevents downstream failures.',
        diClue: 'Sentence 2 links load calculation directly to keeping the panel from tripping.',
        checkPrompt: 'Why do solar inverters shut off automatically during a grid outage?',
        checkStimulus: 'Sentence 3: automatically disconnecting during grid outages to protect lineworkers.',
        checkCorrect: 'To protect utility lineworkers repairing downed wires from unexpected live power.',
        checkDistractor: 'To prevent rooftop glass from overheating in winter.',
      },
    }),

    // 19. Personal Finance & Credit Literacy (Step 13 · Builder I)
    buildHiLoPassage({
      id: 'hilo_credit_budgeting',
      step: 13,
      track: 'builder',
      topic: 'Personal Finance & Credit Literacy',
      title: 'How Compound Interest Works Against — or For — Young Adults',
      sentences: [
        'At eighteen, many young adults receive pre-approved credit card offers advertising low monthly minimum payments and quick cash rewards.',
        'Paying only the minimum balance on a $1,000 repair bill at twenty-four percent annual interest causes unpaid interest to pile onto the principal every billing cycle, turning a single charge into years of debt.',
        'Yet the exact same mathematical engine — compounding — works powerfully in reverse when someone starts contributing even fifty dollars a month to a low-fee index fund or high-yield savings account.',
        'Understanding annual percentage rate (APR) and paying full statement balances on time lets young earners build strong credit histories for apartment leases without paying avoidable interest.'
      ],
      wordStudy: {
        id: 'hilo_19_ws',
        skillCode: 'pu_greek_chron',
        skillName: 'Latin Roots annu / cycle (Personal Finance)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'annual',
        morphemes: [
          { part: 'annu', role: 'root', meaning: 'year' },
          { part: '-al', role: 'suffix', meaning: 'relating to' }
        ],
        prompt: 'What does the word ANNUAL signify in Annual Percentage Rate (APR)?',
        stimulus: 'annu (year) + -al (relating to)',
        correct: 'calculated over the span of a full year',
        distractors: ['charged only once during a lifetime', 'waived automatically on student accounts', 'measured across a single business day'],
        visualCue: '[annu = year] + [-al = relating to]',
        guidedHint: 'Latin root annu / enn (year) appears in anniversary and perennial.',
        ruleTitle: 'Connect Root ANNU (Year) to Financial Terms',
        ruleBody: 'Annual percentage rate tells borrowers the yearly cost of carrying unpaid credit balances.',
        diClue: 'An anniversary happens once a year; annual interest is measured per year.',
        checkPrompt: 'What does COMPOUNDING mean in financial accounts?',
        checkStimulus: 'com- (together) + pound (place/add)',
        checkCorrect: 'earning or owing interest on both the original amount and previously accumulated interest',
        checkDistractor: 'splitting one bank statement into two separate envelopes',
      },
      grammar: {
        id: 'hilo_19_gr',
        skillCode: 'pu_subordinate_cause',
        skillName: 'Subordinating Cause-Effect Clauses (Finance)',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'Because',
        baseSentences: [
          'Unpaid credit card interest compounds every billing cycle.',
          'Paying only the minimum stretches a small balance into years of debt.'
        ],
        chunks: ['Because unpaid interest compounds monthly,', 'paying only the minimum', 'stretches a balance into years of debt.'],
        distractorChunk: 'unless interest disappears after one month.',
        combinedModel: 'Because unpaid interest compounds monthly, paying only the minimum stretches a balance into years of debt.',
        prompt: 'Choose the combined sentence that states the exact financial cause and effect.',
        stimulus: 'Cause: Unpaid interest compounds monthly. Effect: Minimum payments stretch debt for years.',
        correct: 'Because unpaid interest compounds monthly, paying only the minimum stretches a balance into years of debt.',
        distractors: [
          'Although unpaid interest compounds monthly, paying only the minimum stretches a balance into years of debt.',
          'Unless unpaid interest compounds monthly, paying only the minimum stretches a balance into years of debt.',
          'Whereas unpaid interest compounds monthly, paying only the minimum stretches a balance into years of debt.'
        ],
        visualCue: 'Because [compounding cause], [multi-year debt effect].',
        guidedHint: 'Choose the subordinating word that signals direct causation rather than contrast.',
        ruleTitle: 'Match Subordinating Conjunctions to Mathematical Logic',
        ruleBody: 'Because introduces the cause behind a financial outcome; although/whereas introduce contrast.',
        diClue: 'Does monthly compounding CAUSE debt to stretch out? Yes -> Because.',
        checkPrompt: 'Pick the logical connector.',
        checkStimulus: '___ she paid the full statement balance on time, she owed zero interest.',
        checkCorrect: 'Because',
        checkDistractor: 'Although',
      },
      comprehension: {
        id: 'hilo_19_cp',
        skillCode: 'pu_inference',
        skillName: 'Comparative Inference (Personal Finance)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'compounding',
        prompt: 'Why does the passage describe compounding as working "in reverse" inside savings or index accounts?',
        stimulus: 'Refer to "How Compound Interest Works Against — or For — Young Adults."',
        correct: 'Instead of growing debt you owe a lender, interest builds extra earnings on top of your own savings over time.',
        distractors: [
          'Savings accounts subtract twenty-four percent from deposits every year.',
          'Banks charge higher fees when balances stay above fifty dollars.',
          'Index funds pay off apartment leases automatically without rent.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence contrasting how compounding benefits savers.',
        visualCue: 'Sentence 2 (interest piles onto debt) <-> Sentence 3 (compounding works in reverse for savings).',
        guidedHint: 'Compare Sentence 2 and Sentence 3 to see who benefits from interest on interest.',
        ruleTitle: 'Track Structural Pivots Signaled by "Yet"',
        ruleBody: 'When a writer opens a sentence with "Yet," look for how the same principle flips from a risk into an advantage.',
        diClue: 'Sentence 3 shifts compounding from credit debt to long-term personal savings.',
        checkPrompt: 'How can a young worker build credit without paying credit card interest?',
        checkStimulus: 'Sentence 4: paying full statement balances on time.',
        checkCorrect: 'Pay the full statement balance before the due date each billing cycle.',
        checkDistractor: 'Open five cards and pay only the minimum due.',
      },
    }),

    // 20. Allied Health & Physical Therapy Careers (Step 13 · Builder I)
    buildHiLoPassage({
      id: 'hilo_health_careers',
      step: 13,
      track: 'builder',
      topic: 'Allied Health & Physical Therapy Careers',
      title: 'Guiding Recovery After a Tendon Tear in Outpatient Rehab',
      sentences: [
        'Surgery repairs a torn Achilles tendon, yet regaining the strength to climb stairs or sprint again depends heavily on months of structured physical therapy.',
        'At an outpatient clinic in Portland, physical therapist assistants measure ankle flexion with clear plastic goniometers before guiding each patient through graded resistance bands.',
        'Progressing too fast risks re-tearing healing collagen fibers, while staying completely immobile stiffens the joint and weakens calf muscles.',
        'Because Maine’s clinics serve both active teens and older residents, two-year allied-health degrees in physical therapy assisting, sonography, and respiratory care lead straight into steady hospital and clinic careers.'
      ],
      wordStudy: {
        id: 'hilo_20_ws',
        skillCode: 'pu_greek_geo_bio',
        skillName: 'Greek Combining Forms (Allied Health)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'goniometer',
        morphemes: [
          { part: 'gonio', role: 'root', meaning: 'angle' },
          { part: 'meter', role: 'root', meaning: 'measure' }
        ],
        prompt: 'Clinicians measure ankle flexion with a GONIOMETER. Using Greek root meter, what is a GONIOMETER?',
        stimulus: 'gonio (angle) + meter (measure)',
        correct: 'an instrument used to measure joint angles accurately',
        distractors: ['an elastic band stretched around a patient’s foot', 'a surgical stitch holding tendons closed', 'a computer chart listing clinic appointment times'],
        visualCue: '[gonio = angle] + [meter = measure]',
        guidedHint: 'Greek root meter means measure (as in thermometer, perimeter, and chronometer).',
        ruleTitle: 'Decode Clinical Instruments with Greek Root METER',
        ruleBody: 'Seeing -meter at the end of a medical or science noun reliably signals a measuring instrument.',
        diClue: 'Sentence 2 mentions measuring ankle flexion (bending angle) with a goniometer.',
        checkPrompt: 'What does SONOGRAPHY literally refer to in Sentence 4?',
        checkStimulus: 'sono (sound) + graph (write/image) + -y',
        checkCorrect: 'creating internal body images using sound waves',
        checkDistractor: 'mixing prescription medicine in a pharmacy',
      },
      grammar: {
        id: 'hilo_20_gr',
        skillCode: 'pu_modifier_clarity',
        skillName: 'Clear Opening Modifiers (Clinical Notes)',
        standardTag: 'std:CCSS.ELA.L.9-10.1',
        targetWord: 'measuring',
        baseSentences: [
          'The therapist assistant measured the patient’s ankle range.',
          'She logged a ten-degree improvement in the rehab chart.'
        ],
        chunks: ['Measuring the ankle angle carefully,', 'the therapist assistant logged', 'a ten-degree gain in the chart.'],
        distractorChunk: 'the rehab chart logged a ten-degree gain.',
        combinedModel: 'Measuring the ankle angle carefully, the therapist assistant logged a ten-degree gain in the chart.',
        prompt: 'Which revision places the true actor immediately after the opening phrase to prevent a dangling modifier?',
        stimulus: 'Draft: Measuring the ankle angle carefully, a ten-degree gain was logged.',
        correct: 'Measuring the ankle angle carefully, the therapist assistant logged a ten-degree gain in the chart.',
        distractors: [
          'Measuring the ankle angle carefully, the rehab chart showed a ten-degree gain.',
          'Measuring the ankle angle carefully, a clear plastic goniometer rested on the mat.',
          'Measuring the ankle angle carefully, ten degrees improved since last week.'
        ],
        visualCue: '[Measuring...], [person doing the measuring]...',
        guidedHint: 'A chart or goniometer cannot measure by itself — place "the therapist assistant" right after the comma.',
        ruleTitle: 'Follow Opening -ing Phrases with the True Subject',
        ruleBody: 'Check the first noun after the comma to confirm it is actually performing the opening action.',
        diClue: 'Who is measuring? The therapist assistant.',
        checkPrompt: 'Pick the sentence with no dangling modifier.',
        checkStimulus: 'Adjusting the resistance band, ___',
        checkCorrect: 'the clinician coached steady calf raises.',
        checkDistractor: 'steady calf raises strengthened the tendon.',
      },
      comprehension: {
        id: 'hilo_20_cp',
        skillCode: 'pu_vocab_resilient',
        skillName: 'Balancing Competing Risks (Allied Health)',
        standardTag: 'std:CCSS.ELA.RI.9-10.1',
        targetWord: 'graded',
        prompt: 'Why must physical therapy clinics balance exercise intensity carefully during tendon recovery?',
        stimulus: 'Refer to "Guiding Recovery After a Tendon Tear in Outpatient Rehab."',
        correct: 'Moving too fast can re-tear healing tissue, whereas total rest weakens muscles and stiffens the joint.',
        distractors: [
          'Plastic goniometers break if used more than once a week.',
          'Surgery alone restores full sprinting speed within two days.',
          'Resistance bands work only for elbow injuries.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence contrasting the risks of rushing versus staying immobile.',
        visualCue: 'Sentence 3: too fast -> re-tear; completely immobile -> stiff joint & weak calf.',
        guidedHint: 'Read Sentence 3 for both extremes that physical therapy avoids.',
        ruleTitle: 'Recognize Trade-Offs Between Two Extremes',
        ruleBody: 'Clinical texts often define skilled care as finding the controlled middle path between two opposite risks.',
        diClue: 'Sentence 3 explicitly balances "progressing too fast" against "staying completely immobile."',
        checkPrompt: 'What does "graded resistance bands" mean in Sentence 2?',
        checkStimulus: 'graded (step-by-step levels) resistance bands',
        checkCorrect: 'bands arranged in gradual strength levels as healing progresses',
        checkDistractor: 'bands scored with letter marks on an exam',
      },
    }),

    // 21. Maine Civic History & Public Libraries (Step 13 · Builder I)
    buildHiLoPassage({
      id: 'hilo_civic_history',
      step: 13,
      track: 'builder',
      topic: 'Maine Civic History & Public Libraries',
      title: 'How Mill-Town Workers Built Free Evening Reading Rooms',
      sentences: [
        'In the late 1800s, textile and paper mills along the Androscoggin and Kennebec rivers drew thousands of immigrant families from Quebec, Ireland, Finland, and Eastern Europe.',
        'Because twelve-hour factory shifts left almost no daylight for formal schooling, mill workers pooled small weekly dues to stock evening reading rooms with newspapers, trade manuals, and translated novels.',
        'Over time, town voters recognized that open access to technical books and civic news strengthened the whole community, converting several subscription halls into tax-supported public libraries.',
        'Today those brick libraries still anchor Maine downtowns, offering free Wi-Fi hotspots, English conversation tables, and local historical archives to every resident regardless of income.'
      ],
      wordStudy: {
        id: 'hilo_21_ws',
        skillCode: 'pu_greek_chron',
        skillName: 'Prefix sub- / Root scrib (Civic History)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'subscription',
        morphemes: [
          { part: 'sub-', role: 'prefix', meaning: 'under' },
          { part: 'script', role: 'root', meaning: 'write' },
          { part: '-ion', role: 'suffix', meaning: 'act or agreement' }
        ],
        prompt: 'Early reading halls operated as SUBSCRIPTION halls before towns funded free public libraries. What does SUBSCRIPTION mean here?',
        stimulus: 'sub- (under) + script (write) + -ion (noun)',
        correct: 'an arrangement where members signed up and paid dues for access',
        distractors: ['a ban preventing mill workers from reading after dark', 'a government decree closing textile factories', 'a private railroad carrying books to Boston'],
        visualCue: '[sub- = under] + [script = write/sign name] + [-ion]',
        guidedHint: 'Latin root scrib/script means write (as in manuscript, describe, and inscription).',
        ruleTitle: 'Unlock Historical Terms with Root SCRIB / SCRIPT',
        ruleBody: 'Subscribing originally meant signing your name underneath a funding pledge to share costs.',
        diClue: 'Sentence 2 notes workers "pooled small weekly dues" to stock the early reading rooms.',
        checkPrompt: 'What does ARCHIVES refer to in Sentence 4?',
        checkStimulus: 'local historical archives in brick libraries',
        checkCorrect: 'preserved collections of historical records, photos, and local documents',
        checkDistractor: 'temporary displays of weekly grocery coupons',
      },
      grammar: {
        id: 'hilo_21_gr',
        skillCode: 'pu_subordinate_cause',
        skillName: 'Subordinating Cause Clauses in Historical Writing',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'Because',
        baseSentences: [
          'Twelve-hour factory shifts left mill workers with no daytime schooling.',
          'Workers pooled weekly dues to open evening reading rooms.'
        ],
        chunks: ['Because twelve-hour shifts prevented daytime classes,', 'mill workers pooled weekly dues', 'to open evening reading rooms.'],
        distractorChunk: 'although nobody owned a single book.',
        combinedModel: 'Because twelve-hour shifts prevented daytime classes, mill workers pooled weekly dues to open evening reading rooms.',
        prompt: 'Which combined sentence expresses the historical cause-and-effect link cleanly?',
        stimulus: 'Cause: Twelve-hour shifts left no daytime schooling. Effect: Workers funded evening reading rooms.',
        correct: 'Because twelve-hour shifts prevented daytime classes, mill workers pooled weekly dues to open evening reading rooms.',
        distractors: [
          'Unless twelve-hour shifts prevented daytime classes, mill workers pooled weekly dues to open evening reading rooms.',
          'Whereas twelve-hour shifts prevented daytime classes, mill workers pooled weekly dues to open evening reading rooms.',
          'Because twelve-hour shifts prevented daytime classes. Mill workers pooled weekly dues to open evening reading rooms.'
        ],
        visualCue: 'Because [historical constraint], [community action].',
        guidedHint: 'Select the sentence that pairs "Because" with a comma before the main clause.',
        ruleTitle: 'Express Historical Motivation with Subordination',
        ruleBody: 'Opening with "Because [condition], [action]" explains why historical groups took collective action.',
        diClue: 'Long workdays caused the need for evening access -> Because + comma.',
        checkPrompt: 'Which sentence joins historical cause and effect cleanly?',
        checkStimulus: 'Voters saw civic value / towns funded public libraries.',
        checkCorrect: 'Because voters saw broad civic value, towns funded public libraries.',
        checkDistractor: 'Unless voters saw broad civic value, towns funded public libraries.',
      },
      comprehension: {
        id: 'hilo_21_cp',
        skillCode: 'pu_inference',
        skillName: 'Continuity Across Time (Civic History)',
        standardTag: 'std:CCSS.ELA.RI.9-10.3',
        targetWord: 'civic',
        prompt: 'How does the passage connect the 1800s mill reading rooms to modern Maine public libraries?',
        stimulus: 'Refer to "How Mill-Town Workers Built Free Evening Reading Rooms."',
        correct: 'Both adapt to local residents’ practical needs — shifting from trade manuals to Wi-Fi hotspots and language tables while staying open to everyone.',
        distractors: [
          'Modern libraries still require factory workers to pay weekly membership dues.',
          'Both closed permanently once river mills moved away.',
          'Modern libraries carry only novels written before 1900.'
        ],
        evidenceSentenceIndex: 3,
        evidencePrompt: 'Select the sentence showing how Maine’s public libraries continue serving diverse residents today.',
        visualCue: 'Sentence 2 (trade manuals, translated novels) -> Sentence 4 (Wi-Fi, conversation tables, archives).',
        guidedHint: 'Compare the services listed in Sentence 2 with the modern services in Sentence 4.',
        ruleTitle: 'Trace Continuity and Evolution in Historical Texts',
        ruleBody: 'Notice how historical articles link past goals to present-day examples in the closing paragraph.',
        diClue: 'Sentence 4 shows the same inclusive mission carried into modern tools.',
        checkPrompt: 'Why did towns convert worker subscription halls into tax-supported libraries?',
        checkStimulus: 'Sentence 3: voters recognized that open access to technical books and civic news strengthened the whole community.',
        checkCorrect: 'Voters saw that open learning access benefited the entire town, not just paying members.',
        checkDistractor: 'Mill owners banned workers from paying weekly dues.',
      },
    }),

    // 22. Music Production & Acoustic Design (Step 14 · Builder II)
    buildHiLoPassage({
      id: 'hilo_music_production',
      step: 14,
      track: 'builder',
      topic: 'Music Production & Acoustic Design',
      title: 'Treating a Bedroom Studio for Clean Vocal Takes',
      sentences: [
        'Many new songwriters assume buying an expensive condenser microphone will instantly give their vocals a polished studio finish.',
        'Yet inside a bare bedroom with parallel drywall walls, sound waves bounce rapidly back and forth, creating harsh metallic flutter echo that even top microphones capture faithfully.',
        'Acoustic treatment differs sharply from soundproofing: dense mineral-wool panels absorb reflections inside the room so vocals sound focused, whereas blocking street noise requires heavy mass and sealed doors.',
        'By hanging thick absorption panels at first-reflection points and placing a pop filter four inches from the capsule, teen producers record crisp tracks in ordinary spaces.'
      ],
      wordStudy: {
        id: 'hilo_22_ws',
        skillCode: 'pu_suffix_tion_ity',
        skillName: 'Nominalization Suffixes -tion / -ment (Acoustics)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'absorption',
        morphemes: [
          { part: 'ab-', role: 'prefix', meaning: 'away or in' },
          { part: 'sorb', role: 'root', meaning: 'soak up or take in' },
          { part: '-tion', role: 'suffix', meaning: 'process or act of' }
        ],
        prompt: 'Turning the verb ABSORB into the noun ABSORPTION names:',
        stimulus: 'absorb (verb) -> absorption (noun)',
        correct: 'the process of soaking up bouncing sound energy',
        distractors: ['a microphone stand that folds into a backpack', 'the act of amplifying volume through speakers', 'a musical scale played on a synthesizer'],
        visualCue: 'absorb (verb) + -tion -> absorption (noun: soaking up energy)',
        guidedHint: 'Suffix -tion shifts an action verb into an abstract noun naming the process.',
        ruleTitle: 'Recognize Verb-to-Noun Nominalization (-tion)',
        ruleBody: 'Academic and engineering prose converts verbs (reflect, absorb) into process nouns (reflection, absorption).',
        diClue: 'Sentence 3 says panels absorb reflections; Sentence 4 calls them absorption panels.',
        checkPrompt: 'What does REFLECTION name in acoustic design?',
        checkStimulus: 're- (back) + flect (bend) + -ion (noun)',
        checkCorrect: 'sound waves bouncing back off hard surfaces into the microphone',
        checkDistractor: 'closing a window before recording drums',
      },
      grammar: {
        id: 'hilo_22_gr',
        skillCode: 'pu_parallelism',
        skillName: 'Parallel Structure in Studio Workflows',
        standardTag: 'std:CCSS.ELA.L.9-10.1.A',
        targetWord: 'placing',
        baseSentences: [
          'Producers improve home vocals by hanging absorption panels.',
          'They also place a pop filter cleanly and adjust mic distance.'
        ],
        chunks: ['Producers sharpen vocals by', 'hanging dense panels,', 'placing a pop filter,', 'and adjusting mic distance.'],
        distractorChunk: 'and to adjust mic distance.',
        combinedModel: 'Producers sharpen vocals by hanging dense panels, placing a pop filter, and adjusting mic distance.',
        prompt: 'Which sentence keeps all three studio steps in matching parallel form?',
        stimulus: 'Keep all items after "by" in identical -ing gerund form.',
        correct: 'Producers sharpen vocals by hanging dense panels, placing a pop filter, and adjusting mic distance.',
        distractors: [
          'Producers sharpen vocals by hanging dense panels, placing a pop filter, and to adjust mic distance.',
          'Producers sharpen vocals by hang dense panels, placing a pop filter, and adjusted mic distance.',
          'Producers sharpen vocals by hanging dense panels, a pop filter placement, and adjusting mic distance.'
        ],
        visualCue: 'hanging (-ing), placing (-ing), adjusting (-ing)',
        guidedHint: 'Check all three verbs after "by" — every one should end in -ing.',
        ruleTitle: 'Maintain Parallel Gerunds in Step-by-Step Lists',
        ruleBody: 'Matching grammatical endings (hanging, placing, adjusting) keeps procedural writing smooth and clear.',
        diClue: 'Three -ing phrases = clean parallel structure.',
        checkPrompt: 'Select the parallel sentence ending.',
        checkStimulus: 'Before recording, check cable gain, mute fans, and ___',
        checkCorrect: 'test vocal levels.',
        checkDistractor: 'testing vocal levels.',
      },
      comprehension: {
        id: 'hilo_22_cp',
        skillCode: 'pu_author_purpose',
        skillName: 'Clarifying Technical Distinctions (Acoustics)',
        standardTag: 'std:CCSS.ELA.RI.9-10.6',
        targetWord: 'reflections',
        prompt: 'Why does the author distinguish acoustic treatment from soundproofing in Sentence 3?',
        stimulus: 'Refer to "Treating a Bedroom Studio for Clean Vocal Takes."',
        correct: 'To clarify that panels tame inside room echo rather than blocking outside street traffic.',
        distractors: [
          'To prove that condenser microphones do not work inside bedrooms.',
          'To convince songwriters to knock down parallel drywall walls.',
          'To show that pop filters eliminate siren noise outside.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence contrasting acoustic treatment with soundproofing.',
        visualCue: 'Sentence 3: absorption panels -> inside reflections; heavy mass/seals -> outside noise.',
        guidedHint: 'Read Sentence 3 carefully to see which job each method performs.',
        ruleTitle: 'Notice Author Clarifications Between Confused Concepts',
        ruleBody: 'Writers use explicit contrast ("differs sharply from...") to prevent readers from confusing two related terms.',
        diClue: 'Treatment controls echo inside; soundproofing blocks noise passing through walls.',
        checkPrompt: 'Why can an expensive microphone still produce harsh recordings in an untreated room?',
        checkStimulus: 'Sentence 2: top microphones capture harsh flutter echo faithfully.',
        checkCorrect: 'Sensitive microphones accurately pick up the room’s bouncing echoes along with the singer’s voice.',
        checkDistractor: 'Expensive microphones automatically add metallic echo effects.',
      },
    }),

    // 23. EV Diagnostics & Automotive Tech (Step 14 · Builder II)
    buildHiLoPassage({
      id: 'hilo_automotive_ev',
      step: 14,
      track: 'builder',
      topic: 'EV Diagnostics & Automotive Tech',
      title: 'Tracing Regenerative Braking in Hybrid and Electric Vehicles',
      sentences: [
        'In a traditional gasoline car, pressing the brake pedal squeezes pads against spinning metal rotors, turning forward momentum entirely into wasted heat.',
        'Electric and hybrid vehicles take a smarter approach: lifting off the accelerator reverses the electric drive motor into a generator that slows the wheels while pumping recovered electricity back into the battery pack.',
        'Consequently, brake pads on electric commuter cars often last well over eighty thousand miles, although cold winter mornings can temporarily limit regeneration until the battery warms.',
        'Automotive technicians trained in high-voltage diagnostic scanners, thermal cooling loops, and software logs are among the fastest-growing skilled trades in New England dealerships.'
      ],
      wordStudy: {
        id: 'hilo_23_ws',
        skillCode: 'pu_vocab_significant',
        skillName: 'Prefix re- + Root gener (Automotive Tech)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'regenerative',
        morphemes: [
          { part: 're-', role: 'prefix', meaning: 'back or again' },
          { part: 'gener', role: 'root', meaning: 'produce or create' },
          { part: '-ative', role: 'suffix', meaning: 'tending to' }
        ],
        prompt: 'Using its word parts, what makes braking REGENERATIVE in an electric car?',
        stimulus: 're- (again/back) + gener (produce) + -ative (adjective)',
        correct: 'it produces usable electrical energy again from slowing motion',
        distractors: ['it wears down rubber tires twice as fast', 'it burns extra gasoline while coasting downhill', 'it disconnects the steering wheel during winter'],
        visualCue: '[re- = back/again] + [gener = produce] + [-ative]',
        guidedHint: 'Root gener means produce or create (as in generator and generate).',
        ruleTitle: 'Decode Engineering Adjectives via Latin Root GENER',
        ruleBody: 'Re- + gener + -ative describes a system that generates usable energy back from motion.',
        diClue: 'Sentence 2 explains the motor acts as a generator returning electricity to the battery.',
        checkPrompt: 'What does THERMAL refer to in Sentence 4 ("thermal cooling loops")?',
        checkStimulus: 'therm (heat) + -al',
        checkCorrect: 'managing heat and temperature inside the battery and motor system',
        checkDistractor: 'polishing paint along the outer doors',
      },
      grammar: {
        id: 'hilo_23_gr',
        skillCode: 'pu_cohesion_concession',
        skillName: 'Concessive Cohesion & Result Transitions (EV Tech)',
        standardTag: 'std:CCSS.ELA.L.9-10.1.B',
        targetWord: 'Consequently',
        baseSentences: [
          'The electric motor handles much of the routine slowing.',
          'Brake pads on electric cars often last over eighty thousand miles.'
        ],
        chunks: ['The electric motor handles routine slowing.', 'Consequently, mechanical brake pads', 'often last over eighty thousand miles.'],
        distractorChunk: 'Nevertheless, mechanical brake pads vanish weekly.',
        combinedModel: 'The electric motor handles routine slowing. Consequently, mechanical brake pads often last over eighty thousand miles.',
        prompt: 'Select the transition that accurately signals a direct physical result.',
        stimulus: 'Cause: Electric motor slows the car. Result: Mechanical brake pads wear much more slowly.',
        correct: 'The electric motor handles routine slowing. Consequently, mechanical brake pads often last over eighty thousand miles.',
        distractors: [
          'The electric motor handles routine slowing. Nevertheless, mechanical brake pads often last over eighty thousand miles.',
          'The electric motor handles routine slowing. However, mechanical brake pads often last over eighty thousand miles.',
          'The electric motor handles routine slowing. Conversely, mechanical brake pads often last over eighty thousand miles.'
        ],
        visualCue: 'Less friction on pads -> pads last longer = RESULT (Consequently).',
        guidedHint: 'Ask whether longer pad life contradicts motor braking or results directly from it.',
        ruleTitle: 'Distinguish Result (Consequently) from Concession (Nevertheless)',
        ruleBody: 'Use Consequently when the second sentence is a logical outcome; use Nevertheless when it pushes back against an obstacle.',
        diClue: 'Because the motor slows the car, friction pads do less work -> Consequently.',
        checkPrompt: 'Which transition concedes a winter limitation?',
        checkStimulus: 'Cold air slows battery charging. ___, regeneration resumes once the pack warms.',
        checkCorrect: 'Nevertheless',
        checkDistractor: 'Consequently',
      },
      comprehension: {
        id: 'hilo_23_cp',
        skillCode: 'pu_vocab_interpret',
        skillName: 'Comparing Systems & Conditions (EV Diagnostics)',
        standardTag: 'std:CCSS.ELA.RI.9-10.3',
        targetWord: 'momentum',
        prompt: 'What key difference separates regenerative braking from traditional friction braking?',
        stimulus: 'Refer to "Tracing Regenerative Braking in Hybrid and Electric Vehicles."',
        correct: 'Regenerative braking converts slowing motion back into stored electricity, whereas friction braking sheds that energy as heat.',
        distractors: [
          'Friction braking works only on electric commuter cars.',
          'Regenerative braking eliminates all batteries from hybrid vehicles.',
          'Traditional cars recharge their fuel tanks when coasting.'
        ],
        evidenceSentenceIndex: 1,
        evidencePrompt: 'Select the sentence explaining how electric vehicles recover energy while slowing.',
        visualCue: 'Sentence 1 (wasted heat) <-> Sentence 2 (motor becomes generator -> battery).',
        guidedHint: 'Contrast Sentence 1 (heat) with Sentence 2 (recovered electricity).',
        ruleTitle: 'Contrast Energy Paths Across Technical Descriptions',
        ruleBody: 'When an article compares two systems, track where the energy goes in each version.',
        diClue: 'Sentence 2 explains how the motor reverses into a generator.',
        checkPrompt: 'When might an EV driver notice reduced regenerative braking?',
        checkStimulus: 'Sentence 3: cold winter mornings can temporarily limit regeneration until the battery warms.',
        checkCorrect: 'On cold winter mornings before the battery pack warms up',
        checkDistractor: 'Whenever the vehicle drives on paved highways in July',
      },
    }),

    // 24. Sustainable Forestry & Watershed Health (Step 14 · Builder II)
    buildHiLoPassage({
      id: 'hilo_wildfire_forestry',
      step: 14,
      track: 'builder',
      topic: 'Sustainable Forestry & Watershed Health',
      title: 'Thinning Overgrown Pine Stands to Protect Drinking Water',
      sentences: [
        'More than eighty percent of Maine is covered by working and protected forestland that naturally filters snowmelt and rainfall before it enters municipal drinking-water reservoirs.',
        'When white pine stands grow overly crowded after decades without disturbance, weakened trees drop dense dry needles and dead lower limbs that act as fuel ladders during dry summers.',
        'Licensed foresters plan selective harvests in winter while frozen ground supports machinery without rutting soil or muddying nearby brook trout streams.',
        'Opening small sunlit gaps lets sturdy surviving pines thicken their crowns, slows severe crown fires, and supplies local sawmills with structural lumber.'
      ],
      wordStudy: {
        id: 'hilo_24_ws',
        skillCode: 'pu_vocab_significant',
        skillName: 'Academic Vocabulary & Roots (Forestry)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.A',
        targetWord: 'selective',
        morphemes: [
          { part: 'se-', role: 'prefix', meaning: 'apart' },
          { part: 'lect', role: 'root', meaning: 'choose or pick' },
          { part: '-ive', role: 'suffix', meaning: 'characterized by' }
        ],
        prompt: 'Foresters plan SELECTIVE harvests rather than clearing whole hillsides. What does SELECTIVE mean?',
        stimulus: 'se- (apart) + lect (choose) + -ive',
        correct: 'carefully choosing specific trees to remove while leaving healthy stands intact',
        distractors: ['cutting down every tree regardless of age or species', 'planting only non-native ornamental shrubs', 'closing forest trails during winter months'],
        visualCue: '[se- = apart] + [lect = choose] + [-ive]',
        guidedHint: 'Latin root lect (choose) appears in elect, collect, and selection.',
        ruleTitle: 'Recognize Root LECT (Choose / Gather) in Science & Civics',
        ruleBody: 'Selective management chooses individual targets based on ecological criteria rather than sweeping removal.',
        diClue: 'Sentence 4 shows sturdy surviving pines remain standing to thicken their crowns.',
        checkPrompt: 'What does MUNICIPAL mean in Sentence 1 ("municipal drinking-water reservoirs")?',
        checkStimulus: 'municipal (city/town public service)',
        checkCorrect: 'operated for and serving a local town or city community',
        checkDistractor: 'located strictly outside North America',
      },
      grammar: {
        id: 'hilo_24_gr',
        skillCode: 'pu_cohesion_concession',
        skillName: 'Cohesion & Parallel Benefits (Forestry)',
        standardTag: 'std:CCSS.ELA.L.9-10.1.A',
        targetWord: 'while',
        baseSentences: [
          'Foresters schedule harvests in winter while the ground stays frozen.',
          'Frozen soil supports heavy machinery without muddying trout streams.'
        ],
        chunks: ['Foresters harvest in winter', 'while frozen ground supports machines', 'without muddying nearby trout streams.'],
        distractorChunk: 'muddying nearby trout streams automatically.',
        combinedModel: 'Foresters harvest in winter while frozen ground supports machines without muddying nearby trout streams.',
        prompt: 'Which sentence clearly explains the timing and ecological safeguard together?',
        stimulus: 'Timing: winter while ground is frozen. Safeguard: avoids muddying trout streams.',
        correct: 'Foresters harvest in winter while frozen ground supports machines without muddying nearby trout streams.',
        distractors: [
          'Foresters harvest in winter; however, frozen ground supports machines without muddying nearby trout streams.',
          'Foresters harvest in winter while frozen ground supporting machines without muddying trout streams.',
          'Winter harvesting by foresters while frozen ground supports machines.'
        ],
        visualCue: '[Main clause] while [supporting condition] without [prevented harm].',
        guidedHint: 'Verify the clause after "while" has a finite verb ("supports") and connects logically.',
        ruleTitle: 'Pair Timing Conditions with Clean Finite Verbs',
        ruleBody: 'Every clause introduced by "while" needs its own subject and conjugated verb ("frozen ground supports").',
        diClue: 'Eliminate the fragment ("supporting") and the mismatched contrast ("however").',
        checkPrompt: 'Which verb phrase keeps the three outcomes in Sentence 4 parallel?',
        checkStimulus: 'Small sunlit gaps let pines thicken, slow crown fires, and ___',
        checkCorrect: 'supply local sawmills with lumber.',
        checkDistractor: 'supplying local sawmills with lumber.',
      },
      comprehension: {
        id: 'hilo_24_cp',
        skillCode: 'pu_author_purpose',
        skillName: 'Integrating Ecological & Economic Goals (Forestry)',
        standardTag: 'std:CCSS.ELA.RI.9-10.2',
        targetWord: 'watershed',
        prompt: 'Why do Maine foresters schedule selective pine thinning during winter months?',
        stimulus: 'Refer to "Thinning Overgrown Pine Stands to Protect Drinking Water."',
        correct: 'Frozen soil carries machinery cleanly without cutting deep ruts or washing mud into streams.',
        distractors: [
          'Pine needles only fall during January blizzards.',
          'Local sawmills operate only when temperatures drop below zero.',
          'Brook trout migrate onto dry land in winter.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence explaining why winter timing protects soil and streams.',
        visualCue: 'Sentence 3: frozen ground supports machinery without rutting soil or muddying streams.',
        guidedHint: 'Read Sentence 3 carefully for the exact reason harvests happen over frozen ground.',
        ruleTitle: 'Link Management Timing to Environmental Protection',
        ruleBody: 'Look for specific physical conditions ("while frozen ground...") explaining how crews prevent erosion.',
        diClue: 'Sentence 3 explicitly connects frozen ground to protecting brook trout streams.',
        checkPrompt: 'What hazard do crowded dry needles and dead lower limbs create?',
        checkStimulus: 'Sentence 2: act as fuel ladders during dry summers.',
        checkCorrect: 'They can carry ground flames upward into treetops during dry summers.',
        checkDistractor: 'They block snowmelt from ever reaching reservoirs.',
      },
    }),

    // 25. Coastal Climate Engineering (Step 15 · Stretch I)
    buildHiLoPassage({
      id: 'hilo_climate_engineering',
      step: 15,
      track: 'stretch',
      topic: 'Coastal Climate Engineering',
      title: 'Designing Living Shorelines Against King-Tide Surges',
      sentences: [
        'After back-to-back January storms battered Maine wharves and coastal roads in 2024, municipal engineers re-examined how rigid concrete seawalls respond to rising king tides.',
        'Vertical seawalls deflect wave energy downward, scouring sand from the beach toe until the base undermines and neighboring unprotected lots erode even faster.',
        'In sheltered coves, coastal engineers now pair low granite sills with woven coconut-fiber logs and planted salt-marsh cordgrass; consequently, incoming wave energy dissipates gradually while marsh roots trap fresh sediment.',
        'Although exposed outer headlands still require heavy riprap armor, multi-year elevation surveys indicate that living shorelines rebound after winter swells and restore juvenile fish habitat simultaneously.'
      ],
      wordStudy: {
        id: 'hilo_25_ws',
        skillCode: 'pu_multi_morpheme',
        skillName: 'Multi-Morpheme Analysis (Coastal Engineering)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'dissipate',
        morphemes: [
          { part: 'dis-', role: 'prefix', meaning: 'apart or in all directions' },
          { part: 'sip', role: 'root', meaning: 'scatter or throw' },
          { part: '-ate', role: 'suffix', meaning: 'cause to become' }
        ],
        prompt: 'Living shorelines cause incoming wave energy to DISSIPATE gradually. What does DISSIPATE mean?',
        stimulus: 'dis- (apart) + sip (scatter) + -ate (verb)',
        correct: 'spread out and weaken until the force fades',
        distractors: ['concentrate into one taller breaking wave', 'freeze solid across a shallow cove', 'bounce straight back at double speed'],
        visualCue: '[dis- = scatter apart] + [wave energy -> weakens gradually]',
        guidedHint: 'Contrast rigid walls deflecting force sharply versus marsh grass spreading wave energy apart.',
        ruleTitle: 'Combine Prefix Meaning with Contextual Contrast',
        ruleBody: 'Prefix dis- (apart) paired with "gradually" signals energy dispersing rather than hitting all at once.',
        diClue: 'Sentence 3 contrasts gradual energy dissipation with Sentence 2’s harsh downward scouring.',
        checkPrompt: 'What does UNPROTECTED mean in Sentence 2?',
        checkStimulus: 'un- (not) + pro- (forward) + tect (cover) + -ed',
        checkCorrect: 'lacking a covering barrier against eroding waves',
        checkDistractor: 'rebuilt with woven coconut-fiber logs',
      },
      grammar: {
        id: 'hilo_25_gr',
        skillCode: 'pu_semicolon_conj_adv',
        skillName: 'Semicolons & Conjunctive Adverbs (Climate Engineering)',
        standardTag: 'std:CCSS.ELA.L.9-10.2.A',
        targetWord: '; consequently,',
        baseSentences: [
          'Marsh cordgrass and low sills slow incoming surges.',
          'Wave energy dissipates gradually before reaching road embankments.'
        ],
        chunks: ['Cordgrass and low sills slow surges;', 'consequently, wave energy dissipates', 'before reaching coastal roadbanks.'],
        distractorChunk: ', consequently wave energy dissipates',
        combinedModel: 'Cordgrass and low sills slow surges; consequently, wave energy dissipates before reaching coastal roadbanks.',
        prompt: 'Choose the punctuation that joins these two independent engineering clauses cleanly.',
        stimulus: 'Clause 1: Cordgrass and low sills slow surges. Clause 2: Wave energy dissipates before reaching coastal roadbanks.',
        correct: 'Cordgrass and low sills slow surges; consequently, wave energy dissipates before reaching coastal roadbanks.',
        distractors: [
          'Cordgrass and low sills slow surges, consequently, wave energy dissipates before reaching coastal roadbanks.',
          'Cordgrass and low sills slow surges consequently wave energy dissipates before reaching coastal roadbanks.',
          'Cordgrass and low sills slow surges; consequently wave energy dissipates before reaching coastal roadbanks.'
        ],
        visualCue: '[Independent Clause 1]; consequently, [Independent Clause 2].',
        guidedHint: 'Put a semicolon before "consequently" and a comma right after it.',
        ruleTitle: 'Join Independent Clauses with Semicolon + Conjunctive Adverb + Comma',
        ruleBody: 'Never glue two full clauses with ", consequently," — upgrade the first mark to a semicolon.',
        diClue: 'Check exact punctuation: `; consequently,`.',
        checkPrompt: 'Select the accurate clause join.',
        checkStimulus: 'Vertical walls deflect waves downward ___ sand scours away from the toe.',
        checkCorrect: '; therefore,',
        checkDistractor: ', therefore,',
      },
      comprehension: {
        id: 'hilo_25_cp',
        skillCode: 'pu_eval_argument',
        skillName: 'Evaluating Site Conditions & Evidence (Climate)',
        standardTag: 'std:CCSS.ELA.RI.9-10.8',
        targetWord: 'scouring',
        prompt: 'Why does the passage note that exposed outer headlands still require heavy riprap armor?',
        stimulus: 'Refer to "Designing Living Shorelines Against King-Tide Surges."',
        correct: 'To specify the engineering scope honestly — living shorelines fit sheltered coves, not every high-wave cliff.',
        distractors: [
          'To argue that marsh cordgrass never survives in Maine winters.',
          'To prove that vertical concrete walls never erode nearby beaches.',
          'To claim that elevation surveys have stopped measuring coastal coves.'
        ],
        evidenceSentenceIndex: 3,
        evidencePrompt: 'Select the sentence that balances living-shoreline benefits with site limits.',
        visualCue: 'Sentence 4: Although exposed headlands need armor -> sheltered living shorelines rebound.',
        guidedHint: 'Look at the opening concessive clause of Sentence 4.',
        ruleTitle: 'Evaluate Qualified Engineering Claims',
        ruleBody: 'Credible engineering analyses specify WHERE a solution works best instead of claiming one method fits every site.',
        diClue: 'Sentence 4 explicitly pairs "exposed outer headlands" (armor) with sheltered coves (living shorelines).',
        checkPrompt: 'What unintended side effect can vertical seawalls create?',
        checkStimulus: 'Sentence 2: scouring sand from the beach toe and eroding neighboring lots faster.',
        checkCorrect: 'They redirect wave force downward and sideways, speeding up sand loss nearby.',
        checkDistractor: 'They trap extra salt-marsh sediment in front of the wall.',
      },
    }),

    // 26. Marine Biotech & Oyster Hatcheries (Step 15 · Stretch I)
    buildHiLoPassage({
      id: 'hilo_biotech_aquaculture',
      step: 15,
      track: 'stretch',
      topic: 'Marine Biotech & Oyster Hatcheries',
      title: 'Monitoring Carbonate Chemistry for Shellfish Larvae',
      sentences: [
        'Inside a Damariscotta River shellfish hatchery, millions of microscopic oyster larvae float in warm seawater tanks while building their first paper-thin calcium carbonate shells within forty-eight hours of hatching.',
        'When ocean water absorbs excess atmospheric carbon dioxide, dissolved acidity rises and lowers the supply of carbonate ions larvae need to form sturdy shells.',
        'Hatchery technicians test incoming river water continuously using pH probes and titrators; when acidity spikes after heavy runoff, they buffer intake tanks with small measured doses of sodium carbonate.',
        'Long-term hatchery logs have yielded empirical datasets that help both aquaculture growers and marine chemists pinpoint which coastal estuaries stay most hospitable for young shellfish.'
      ],
      wordStudy: {
        id: 'hilo_26_ws',
        skillCode: 'pu_vocab_empirical',
        skillName: 'Disciplinary Lab Vocabulary (Marine Biotech)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'empirical',
        morphemes: [
          { part: 'empir', role: 'root', meaning: 'experience or observation' },
          { part: '-ical', role: 'suffix', meaning: 'relating to' }
        ],
        prompt: 'Hatchery logs yield EMPIRICAL datasets for marine chemists. What makes a dataset EMPIRICAL?',
        stimulus: 'empir (direct observation/trial) + -ical (adjective)',
        correct: 'it consists of direct sensor measurements and recorded hatchery observations',
        distractors: ['it relies purely on guesses without testing river water', 'it describes ancient legends about coastal rivers', 'it changes randomly to match social-media polls'],
        visualCue: '[empir = observation/experiment] + [-ical]',
        guidedHint: 'Notice Sentence 3 describes continuous pH probes and titrators generating real readings.',
        ruleTitle: 'Anchor Scientific Vocabulary in Lab Actions',
        ruleBody: 'Empirical evidence always traces back to observable measurements recorded during real tests.',
        diClue: 'pH probe logs + titration records = empirical data.',
        checkPrompt: 'What does BUFFER mean as a chemistry verb in Sentence 3?',
        checkStimulus: 'buffer intake tanks with measured doses of sodium carbonate',
        checkCorrect: 'stabilize water chemistry so sudden acidity spikes do not harm larvae',
        checkDistractor: 'freeze seawater into solid blocks for shipping',
      },
      grammar: {
        id: 'hilo_26_gr',
        skillCode: 'pu_concise_academic',
        skillName: 'Concise Scientific Prose (Biotech)',
        standardTag: 'std:CCSS.ELA.L.9-10.3',
        targetWord: 'stabilizes',
        baseSentences: [
          'Adding measured sodium carbonate reduces acidity spikes.',
          'It protects microscopic oyster larvae during their first forty-eight hours.'
        ],
        chunks: ['Measured sodium carbonate stabilizes', 'intake tank chemistry', 'while larvae build their first shells.'],
        distractorChunk: 'is a substance that has the effect of stabilizing',
        combinedModel: 'Measured sodium carbonate stabilizes intake tank chemistry while larvae build their first shells.',
        prompt: 'Which revision expresses the hatchery procedure most concisely without dropping key precision?',
        stimulus: 'Wordy: It is the case that measured sodium carbonate is a substance that stabilizes intake tank chemistry during the time when larvae build their first shells.',
        correct: 'Measured sodium carbonate stabilizes intake tank chemistry while larvae build their first shells.',
        distractors: [
          'It is the case that measured sodium carbonate is able to stabilize intake tank chemistry during the time when larvae build shells.',
          'Carbonate helps shells.',
          'Measured sodium carbonate is for the purpose of stabilizing intake tank chemistry.'
        ],
        visualCue: 'Direct subject [Measured sodium carbonate] + active verb [stabilizes].',
        guidedHint: 'Trim empty fillers ("It is the case that," "during the time when") while keeping all scientific facts.',
        ruleTitle: 'Eliminate Wordy Fillers While Keeping Technical Precision',
        ruleBody: 'Strong science prose pairs an exact subject with one crisp active verb — never over-simplifying away the mechanism.',
        diClue: 'Keep both the chemical agent and the larval shell-building window in clean active prose.',
        checkPrompt: 'Pick the concise, accurate scientific sentence.',
        checkStimulus: 'Wordy: Due to the fact that runoff spikes acidity, technicians monitor pH continuously.',
        checkCorrect: 'Because runoff spikes acidity, technicians monitor pH continuously.',
        checkDistractor: 'Technicians watch water.',
      },
      comprehension: {
        id: 'hilo_26_cp',
        skillCode: 'pu_vocab_corroborate',
        skillName: 'Causal Chain Analysis (Marine Biotech)',
        standardTag: 'std:CCSS.ELA.RI.9-10.3',
        targetWord: 'carbonate',
        prompt: 'Why are the first forty-eight hours after hatching a critical window for oyster larvae in acidic water?',
        stimulus: 'Refer to "Monitoring Carbonate Chemistry for Shellfish Larvae."',
        correct: 'Larvae must build their initial calcium carbonate shells during that window, and higher acidity shrinks the carbonate ion supply.',
        distractors: [
          'Adult oysters refuse to eat algae during the first two days.',
          'River water freezes completely every forty-eight hours.',
          'pH probes stop measuring water after two days.'
        ],
        evidenceSentenceIndex: 1,
        evidencePrompt: 'Select the sentence explaining how rising acidity interferes with shell formation.',
        visualCue: 'Sentence 1 (48h shell building) + Sentence 2 (acidity lowers carbonate ions).',
        guidedHint: 'Connect Sentence 1’s forty-eight-hour window with Sentence 2’s chemical effect.',
        ruleTitle: 'Trace Multi-Step Chemical Cause Chains',
        ruleBody: 'Link Step A (CO2 absorption) -> Step B (lower carbonate ions) -> Step C (difficulty building initial shells).',
        diClue: 'Sentence 2 names the exact chemical shortage caused by rising acidity.',
        checkPrompt: 'Who uses the long-term hatchery logs beyond the hatchery staff?',
        checkStimulus: 'Sentence 4: help both aquaculture growers and marine chemists.',
        checkCorrect: 'Aquaculture growers and marine chemists studying estuary conditions',
        checkDistractor: 'Only deep-sea oil tankers crossing the Pacific',
      },
    }),

    // 27. Transit Planning & Civic Equity (Step 15 · Stretch I)
    buildHiLoPassage({
      id: 'hilo_public_transit_data',
      step: 15,
      track: 'stretch',
      topic: 'Transit Planning & Civic Equity',
      title: 'Using Boarding Sensors to Improve Late-Shift Bus Routes',
      sentences: [
        'For years, regional transit planners adjusted bus timetables using brief paper surveys handed out to midday commuters, inadvertently overlooking hospital aides, warehouse crews, and dishwashers riding after nine at night.',
        'When Greater Portland buses installed infrared doorway counters that log anonymous boarding totals by stop and hour, planners spotted crowded late-evening pickups along outer industrial corridors.',
        'Cross-checking those sensor counts against shift-change schedules corroborated what riders had testified at public hearings: missing one infrequent evening bus could add a forty-five-minute walk in winter sleet.',
        'Reallocating two underused midday runs into high-frequency evening service lifted late-shift ridership thirty-two percent within one quarter without increasing the agency’s overall fuel budget.'
      ],
      wordStudy: {
        id: 'hilo_27_ws',
        skillCode: 'pu_vocab_corroborate',
        skillName: 'Evidence Verb Analysis (Transit Equity)',
        standardTag: 'std:CCSS.ELA.L.9-10.4.B',
        targetWord: 'corroborate',
        morphemes: [
          { part: 'cor-', role: 'prefix', meaning: 'together' },
          { part: 'robor', role: 'root', meaning: 'strength' },
          { part: '-ate', role: 'suffix', meaning: 'make or perform' }
        ],
        prompt: 'Doorway sensor counts CORROBORATED what late-shift riders reported at public hearings. What does CORROBORATE mean?',
        stimulus: 'cor- (together) + robor (strength) + -ate',
        correct: 'confirm and strengthen an account using independent evidence',
        distractors: ['disprove a rider’s testimony completely', 'cancel all evening bus routes permanently', 'print paper surveys in smaller type'],
        visualCue: '[cor- = together] + [robor = strength] -> confirm independently',
        guidedHint: 'Two independent sources — infrared counters and rider testimony — pointed to the exact same crowding.',
        ruleTitle: 'Master Research Verb CORROBORATE',
        ruleBody: 'When quantitative data matches lived testimony from an independent source, the two corroborate each other.',
        diClue: 'Sensors + public hearing accounts agreed on late-evening crowding.',
        checkPrompt: 'What does REALLOCATING two midday runs mean in Sentence 4?',
        checkStimulus: 're- (again) + al- (to) + loc (place) + -ating',
        checkCorrect: 'shifting existing bus resources from low-demand hours to higher-need evening hours',
        checkDistractor: 'scrapping two buses permanently without replacing them',
      },
      grammar: {
        id: 'hilo_27_gr',
        skillCode: 'pu_semicolon_conj_adv',
        skillName: 'Semicolons & Concise Civic Reporting (Transit)',
        standardTag: 'std:CCSS.ELA.L.9-10.2.A',
        targetWord: '; consequently,',
        baseSentences: [
          'Midday paper surveys missed riders finishing late shifts.',
          'Infrared counters revealed heavy boarding demand after nine at night.'
        ],
        chunks: ['Midday paper surveys missed night workers;', 'however, infrared counters revealed', 'heavy boarding demand after nine.'],
        distractorChunk: ', however infrared counters revealed',
        combinedModel: 'Midday paper surveys missed night workers; however, infrared counters revealed heavy boarding demand after nine.',
        prompt: 'Choose the sentence that joins the two independent transit clauses cleanly.',
        stimulus: 'Clause 1: Midday paper surveys missed night workers. Clause 2: Infrared counters revealed heavy demand after nine.',
        correct: 'Midday paper surveys missed night workers; however, infrared counters revealed heavy boarding demand after nine.',
        distractors: [
          'Midday paper surveys missed night workers, however, infrared counters revealed heavy boarding demand after nine.',
          'Midday paper surveys missed night workers however infrared counters revealed heavy boarding demand after nine.',
          'Midday paper surveys missed night workers; however infrared counters revealed heavy boarding demand after nine.'
        ],
        visualCue: '[Clause 1]; however, [Clause 2].',
        guidedHint: 'Look for the exact semicolon + conjunctive adverb + comma sequence.',
        ruleTitle: 'Use Semicolon + Conjunctive Adverb + Comma for Contrast',
        ruleBody: 'Semicolons cleanly separate two complete independent clauses joined by however, therefore, or consequently.',
        diClue: 'Check for `; however,` between the two full thoughts.',
        checkPrompt: 'Pick the clean sentence join.',
        checkStimulus: 'Planners shifted two midday runs to night ___ evening ridership jumped thirty-two percent.',
        checkCorrect: '; consequently,',
        checkDistractor: ', consequently,',
      },
      comprehension: {
        id: 'hilo_27_cp',
        skillCode: 'pu_eval_argument',
        skillName: 'Evaluating Sampling Bias & Policy Impact (Transit)',
        standardTag: 'std:CCSS.ELA.RI.9-10.8',
        targetWord: 'inadvertently',
        prompt: 'Why did earlier midday paper surveys produce a skewed picture of transit demand?',
        stimulus: 'Refer to "Using Boarding Sensors to Improve Late-Shift Bus Routes."',
        correct: 'Surveying only daytime commuters systematically left out night-shift workers riding after 9 p.m.',
        distractors: [
          'Daytime riders refused to ride buses along outer industrial roads.',
          'Infrared doorway sensors recorded passenger names and addresses.',
          'Evening fuel prices were twice as high as midday fuel prices.'
        ],
        evidenceSentenceIndex: 0,
        evidencePrompt: 'Select the sentence explaining why old survey methods missed late-shift riders.',
        visualCue: 'Sentence 1: midday paper surveys -> inadvertently overlooked after-9 p.m. workers.',
        guidedHint: 'Look at Sentence 1 to see WHO was sampled and WHO was overlooked.',
        ruleTitle: 'Spot Sampling Bias in Civic Data',
        ruleBody: 'Whenever data is collected during only one window of time, ask which groups are missing from that sample.',
        diClue: 'Sentence 1 names midday surveys overlooking hospital, warehouse, and kitchen workers.',
        checkPrompt: 'How did the agency raise late-shift ridership without increasing its overall fuel budget?',
        checkStimulus: 'Sentence 4: Reallocating two underused midday runs into high-frequency evening service.',
        checkCorrect: 'By moving two low-demand midday runs into the high-demand evening window.',
        checkDistractor: 'By doubling ticket fares for midday passengers.',
      },
    }),

    // 28. Digital Privacy & Network Defense (Step 16 · Stretch II)
    buildHiLoPassage({
      id: 'hilo_cybersecurity_privacy',
      step: 16,
      track: 'stretch',
      topic: 'Digital Privacy & Network Defense',
      title: 'Why Multi-Factor Keys Outperform Reusable Passwords',
      sentences: [
        'When a single shopping website leaks a database of stolen logins, automated scripts test those exact email-and-password pairs across thousands of banking, school, and social accounts within minutes.',
        'Network researchers call that automated sweep credential stuffing, and it succeeds even against complex strings whenever a person reuses one password across multiple sites.',
        'Defense engineers emphasize one practical principle: pairing unique password-manager phrases with phishing-resistant multi-factor keys stops nearly all automated account takeovers.',
        'Because hardware keys and passkeys verify the exact website domain cryptographically before signing in, a look-alike fake link cannot trick the key into releasing access.'
      ],
      wordStudy: {
        id: 'hilo_28_ws',
        skillCode: 'pu_greek_syn',
        skillName: 'Greek Roots crypt / graph (Network Defense)',
        standardTag: 'std:CCSS.ELA.L.11-12.4.B',
        targetWord: 'cryptographically',
        morphemes: [
          { part: 'crypt', role: 'root', meaning: 'hidden or encoded' },
          { part: 'graph', role: 'root', meaning: 'write or record' },
          { part: '-ically', role: 'suffix', meaning: 'in a manner relating to' }
        ],
        prompt: 'Passkeys verify the website domain CRYPTOGRAPHICALLY. Using Greek roots crypt and graph, what does CRYPTOGRAPHICALLY mean?',
        stimulus: 'crypt (hidden/coded) + graph (write) + -ically (adverb)',
        correct: 'using mathematical secret-code verification that cannot be forged by a look-alike page',
        distractors: ['by printing a paper receipt at the school library', 'by guessing a user’s birthday aloud', 'by reusing one short phrase across every login screen'],
        visualCue: '[crypt = coded/hidden] + [graph = writing] + [-ically]',
        guidedHint: 'Greek root crypt (hidden/code) + graph (write) gives us cryptography (coded mathematical writing).',
        ruleTitle: 'Decode Computing Vocabulary with Greek Roots',
        ruleBody: 'Greek combining forms like crypt (code), graph (write), and syn (together) anchor modern computing terminology.',
        diClue: 'Cryptographic domain checks use math codes to reject look-alike phishing URLs.',
        checkPrompt: 'What does CREDENTIAL refer to in "credential stuffing"?',
        checkStimulus: 'cred (believe/trust) + -ential',
        checkCorrect: 'login details (such as username and password) used to prove identity',
        checkDistractor: 'the physical screen brightness of a laptop',
      },
      grammar: {
        id: 'hilo_28_gr',
        skillCode: 'pu_colon_elaboration',
        skillName: 'Colons for Technical Elaboration (Digital Privacy)',
        standardTag: 'std:CCSS.ELA.L.11-12.2',
        targetWord: 'one practical principle:',
        baseSentences: [
          'Defense engineers emphasize one practical principle.',
          'Unique passphrases paired with multi-factor keys stop automated takeovers.'
        ],
        chunks: ['Defense engineers emphasize one principle:', 'unique passphrases plus multi-factor keys', 'stop automated account takeovers.'],
        distractorChunk: 'Defense engineers emphasize: unique passphrases',
        combinedModel: 'Defense engineers emphasize one principle: unique passphrases plus multi-factor keys stop automated account takeovers.',
        prompt: 'Choose the sentence that places a colon accurately after a complete independent clause.',
        stimulus: 'Rule: Complete clause before colon -> explanation after colon.',
        correct: 'Defense engineers emphasize one principle: unique passphrases plus multi-factor keys stop automated account takeovers.',
        distractors: [
          'Defense engineers emphasize: unique passphrases plus multi-factor keys stop automated account takeovers.',
          'Defense engineers such as: network analysts recommend passkeys.',
          'Defense engineers emphasize one principle, unique passphrases plus multi-factor keys stop automated account takeovers.'
        ],
        visualCue: '[Complete clause]: [specific principle].',
        guidedHint: 'Confirm the words BEFORE the colon form a complete sentence on their own.',
        ruleTitle: 'Complete Independent Clause Before a Colon',
        ruleBody: 'Never split a verb ("emphasize") from its object with a colon; finish the full clause first.',
        diClue: '"Defense engineers emphasize one principle" stands alone; "Defense engineers emphasize" does not.',
        checkPrompt: 'Pick the sentence with clean colon punctuation.',
        checkStimulus: 'Explain why passkeys resist phishing links.',
        checkCorrect: 'Passkeys provide one strong advantage: they verify the exact website domain automatically.',
        checkDistractor: 'Passkeys verify: the exact website domain automatically.',
      },
      comprehension: {
        id: 'hilo_28_cp',
        skillCode: 'pu_vocab_implication',
        skillName: 'Causal Mechanism & Implication (Digital Privacy)',
        standardTag: 'std:CCSS.ELA.RI.11-12.3',
        targetWord: 'phishing',
        prompt: 'Why does reusing even a very complicated password across multiple sites still leave accounts exposed?',
        stimulus: 'Refer to "Why Multi-Factor Keys Outperform Reusable Passwords."',
        correct: 'If any one site leaks its login list, automated scripts replay that exact password across other accounts within minutes.',
        distractors: [
          'Long passwords cannot be typed into modern web browsers.',
          'Hardware keys erase complicated passwords every week.',
          'Shopping websites automatically share passwords with public libraries.'
        ],
        evidenceSentenceIndex: 0,
        evidencePrompt: 'Select the sentence describing how leaked passwords spread across unrelated accounts.',
        visualCue: 'Sentence 1 (one leak -> scripts test pair across thousands of accounts) + Sentence 2 (succeeds against complex reused strings).',
        guidedHint: 'Link Sentence 1’s automated script sweep with Sentence 2’s warning about reuse.',
        ruleTitle: 'Synthesize Mechanism and Risk Implication',
        ruleBody: 'Technical readers connect HOW an attack runs (automated replay) to WHY a common habit (password reuse) fails.',
        diClue: 'Sentence 1 explains the instant cross-site replay after a single breach.',
        checkPrompt: 'Why can’t a fake look-alike link easily trick a hardware passkey?',
        checkStimulus: 'Sentence 4: verify the exact website domain cryptographically before signing in.',
        checkCorrect: 'The key checks the true mathematical website domain before authorizing sign-in.',
        checkDistractor: 'Hardware keys block all web browsers from opening links.',
      },
    }),

    // 29. Mass Timber & Structural Engineering (Step 16 · Stretch II)
    buildHiLoPassage({
      id: 'hilo_architecture_mass_timber',
      step: 16,
      track: 'stretch',
      topic: 'Mass Timber & Structural Engineering',
      title: 'Building Mid-Rise Housing with Cross-Laminated Maine Spruce',
      sentences: [
        'For a century, steel and poured concrete dominated mid-rise apartments even though cement production and blast furnaces account for a large share of global industrial carbon emissions.',
        'Structural engineers are now erecting six- to twelve-story buildings with cross-laminated timber (CLT) — thick engineered panels formed by gluing kiln-dried spruce boards in alternating perpendicular grain layers.',
        'Laboratory furnace tests demonstrate that massive timber beams char slowly on the outside, forming an insulating charcoal layer that preserves inner structural strength for hours rather than buckling suddenly under intense heat.',
        'While building codes still limit timber height and require strict moisture barriers during construction, researchers at the University of Maine suggest regional CLT factories could connect rural foresters directly to urban housing needs.'
      ],
      wordStudy: {
        id: 'hilo_29_ws',
        skillCode: 'pu_vocab_criteria',
        skillName: 'Latin Roots lamin / struct (Mass Timber)',
        standardTag: 'std:CCSS.ELA.L.11-12.4.B',
        targetWord: 'laminated',
        morphemes: [
          { part: 'lamin', role: 'root', meaning: 'thin layer or sheet' },
          { part: '-at(e)', role: 'suffix', meaning: 'make or bond' },
          { part: '-ed', role: 'suffix', meaning: 'formed by' }
        ],
        prompt: 'What does CROSS-LAMINATED describe in engineered timber panels?',
        stimulus: 'cross (alternating angles) + lamin (layers) + -ated',
        correct: 'bonded together from stacked wood layers whose grains alternate perpendicularly',
        distractors: ['carved out of one hollow metal pipe', 'painted with bright yellow stripes after assembly', 'soaked in saltwater until soft enough to bend'],
        visualCue: '[cross = 90-degree alternating] + [lamin = layers]',
        guidedHint: 'Think of laminating a library card (bonding protective layers together).',
        ruleTitle: 'Unpack Compound Engineering Terms by Root',
        ruleBody: 'Cross-laminated directly tells an engineer the geometry: layered sheets oriented at right angles for two-way stiffness.',
        diClue: 'Sentence 2 defines CLT as glued spruce boards in alternating perpendicular grain layers.',
        checkPrompt: 'What does INSULATING mean in Sentence 3 ("an insulating charcoal layer")?',
        checkStimulus: 'insul (island/set apart) + -ating',
        checkCorrect: 'shielding the inner wood core from heat transfer',
        checkDistractor: 'speeding up heat conduction into the center beam',
      },
      grammar: {
        id: 'hilo_29_gr',
        skillCode: 'pu_hedging_precision',
        skillName: 'Calibrated Academic Claims (Structural Engineering)',
        standardTag: 'std:CCSS.ELA.L.11-12.3',
        targetWord: 'suggest',
        baseSentences: [
          'Building codes still enforce height limits and moisture barriers for mass timber.',
          'University of Maine researchers suggest regional CLT factories could link rural forestry to urban housing.'
        ],
        chunks: ['While codes enforce height and moisture limits,', 'University of Maine researchers suggest', 'CLT could link forestry to urban housing.'],
        distractorChunk: 'CLT will replace every steel skyscraper immediately.',
        combinedModel: 'While codes enforce height and moisture limits, University of Maine researchers suggest CLT could link forestry to urban housing.',
        prompt: 'Which academic claim calibrates its scope honestly to the passage evidence?',
        stimulus: 'Evidence: Codes keep height/moisture rules; UMaine researchers note potential regional link.',
        correct: 'While codes enforce height and moisture limits, University of Maine researchers suggest CLT could link forestry to urban housing.',
        distractors: [
          'Mass timber has completely eliminated concrete and steel from every city worldwide.',
          'Furnace tests prove wood buildings can never catch fire under any conditions.',
          'Building codes place zero restrictions on cross-laminated timber construction.'
        ],
        visualCue: 'Calibrated scope: [concede code limits] + [hedged verb: suggest/could].',
        guidedHint: 'Reject sweeping absolutes ("completely eliminated," "never," "zero restrictions") in favor of calibrated evidence.',
        ruleTitle: 'Calibrate Technical Claims with Concessions & Hedging',
        ruleBody: 'Disciplined engineering writing uses verbs like "suggest" and "could" alongside explicit code constraints.',
        diClue: 'Sentence 4 balances code limits with UMaine researchers’ calibrated outlook.',
        checkPrompt: 'Pick the honestly calibrated statement.',
        checkStimulus: 'Furnace data: Thick CLT beams kept core load strength across a 2-hour lab test.',
        checkCorrect: 'Lab furnace tests indicate thick CLT beams retain inner load strength during extended heat exposure.',
        checkDistractor: 'Lab furnace tests prove timber beams are completely indestructible forever.',
      },
      comprehension: {
        id: 'hilo_29_cp',
        skillCode: 'pu_cross_text',
        skillName: 'Synthesizing Counterintuitive Evidence (Engineering)',
        standardTag: 'std:CCSS.ELA.RI.11-12.7',
        targetWord: 'perpendicular',
        prompt: 'What surprising physical behavior explains why thick CLT beams perform well in furnace load tests?',
        stimulus: 'Refer to "Building Mid-Rise Housing with Cross-Laminated Maine Spruce."',
        correct: 'Outer wood chars slowly into an insulating charcoal crust that shields the structural core from heat.',
        distractors: [
          'Glue layers melt immediately and extinguish nearby flames.',
          'Spruce panels contain hidden concrete blocks inside every layer.',
          'Furnace tests are run at freezing winter temperatures.'
        ],
        evidenceSentenceIndex: 2,
        evidencePrompt: 'Select the sentence explaining how charring protects thick timber beams in heat tests.',
        visualCue: 'Sentence 3: outer char -> insulating layer -> preserves inner structural strength.',
        guidedHint: 'Read Sentence 3 carefully for what the outer charcoal layer actually does.',
        ruleTitle: 'Explain Counterintuitive Mechanisms Using Exact Evidence',
        ruleBody: 'When a result challenges everyday intuition (wood surviving furnace load tests), find the exact physical mechanism named.',
        diClue: 'Sentence 3 details the slow-charring insulating barrier protecting the beam core.',
        checkPrompt: 'Why are engineers looking for low-carbon alternatives to steel and concrete in mid-rise apartments?',
        checkStimulus: 'Sentence 1: cement production and blast furnaces account for a large share of global industrial emissions.',
        checkCorrect: 'Manufacturing cement and steel releases substantial industrial carbon emissions.',
        checkDistractor: 'Concrete cannot support buildings taller than two stories.',
      },
    }),

    // 30. Apprenticeships & Career Economics (Step 16 · Stretch II)
    buildHiLoPassage({
      id: 'hilo_labor_economics',
      step: 16,
      track: 'stretch',
      topic: 'Apprenticeships & Career Economics',
      title: 'Comparing Paid Trade Credentials Against Four-Year Tuition Debt',
      sentences: [
        'Choosing a post-high-school path involves far more than comparing starting salaries listed on a brochure: net career earnings depend on tuition debt, years spent out of the workforce, and long-term wage growth.',
        'Registered apprentices in electrical work, marine plumbing, and industrial automation earn rising hourly wages from day one while completing classroom theory at night, often reaching journey-level credentials debt-free by age twenty-two.',
        'Meanwhile, four-year university degrees open doors to engineering, nursing, teaching, and clinical fields whose mid-career earnings can overtake trade wages — especially when students reduce borrowing through community-college transfer credits and public grants.',
        'Labor economists emphasize that comparing both pathways using concrete criteria — total out-of-pocket cost, completion rates, and regional job demand — equips graduates to choose the strongest fit rather than defaulting to guesswork.'
      ],
      wordStudy: {
        id: 'hilo_30_ws',
        skillCode: 'pu_vocab_criteria',
        skillName: 'Academic Plural & Career Vocabulary (Labor Economics)',
        standardTag: 'std:CCSS.ELA.L.11-12.4.B',
        targetWord: 'criteria',
        morphemes: [
          { part: 'crit', role: 'root', meaning: 'judge or decide' },
          { part: '-eria', role: 'suffix', meaning: 'plural standards' }
        ],
        prompt: 'Economists recommend comparing career pathways using concrete CRITERIA. What are CRITERIA?',
        stimulus: 'crit (judge/decide) + -eria (plural standards)',
        correct: 'specific, measurable standards used to weigh options fairly',
        distractors: ['rules requiring every job to pay the exact same salary', 'unpaid internships required before high school graduation', 'rumors posted without cost estimates'],
        visualCue: '[crit = judge] + [-eria = standards for decision-making]',
        guidedHint: 'Look right after the dash in Sentence 4 for the three concrete examples of criteria.',
        ruleTitle: 'Use Greek Root CRIT (Judge / Discern) in Analytical Reading',
        ruleBody: 'Root crit links critical thinking, criterion (one standard), and criteria (multiple standards).',
        diClue: 'Sentence 4 lists total cost, completion rates, and regional demand as the criteria.',
        checkPrompt: 'What does NET career earnings mean in Sentence 1?',
        checkStimulus: 'net earnings after accounting for tuition debt and years out of work',
        checkCorrect: 'what remains after subtracting costs and borrowing from total income',
        checkDistractor: 'the highest single hourly wage printed on an advertisement',
      },
      grammar: {
        id: 'hilo_30_gr',
        skillCode: 'pu_colon_elaboration',
        skillName: 'Balanced Synthesis & Colon Precision (Economics)',
        standardTag: 'std:CCSS.ELA.L.11-12.2',
        targetWord: 'one clear framework:',
        baseSentences: [
          'Labor economists recommend one clear framework.',
          'Graduates should weigh net cost, completion rates, and regional demand together.'
        ],
        chunks: ['Economists recommend one clear framework:', 'weigh net cost, completion rates,', 'and regional demand together.'],
        distractorChunk: 'Economists recommend: weigh net cost',
        combinedModel: 'Economists recommend one clear framework: weigh net cost, completion rates, and regional demand together.',
        prompt: 'Choose the sentence that introduces the three decision criteria cleanly with a colon.',
        stimulus: 'Complete clause before colon -> parallel list of criteria after colon.',
        correct: 'Economists recommend one clear framework: weigh net cost, completion rates, and regional demand together.',
        distractors: [
          'Economists recommend: weigh net cost, completion rates, and regional demand together.',
          'Economists recommend one clear framework, weigh net cost, completion rates, and regional demand together.',
          'Economists recommend such as: net cost, completion rates, and regional demand.'
        ],
        visualCue: '[Complete clause]: [specific framework].',
        guidedHint: 'Make sure the words before the colon stand as a complete independent clause.',
        ruleTitle: 'Introduce Decision Frameworks After a Complete Clause',
        ruleBody: 'A colon cleanly signals elaboration only when preceded by a full subject + verb + object clause.',
        diClue: '"Economists recommend one clear framework" is a complete clause.',
        checkPrompt: 'Which statement honestly matches the balanced evidence in the passage?',
        checkStimulus: 'Both apprenticeships and debt-smart four-year degrees can succeed depending on career goals.',
        checkCorrect: 'Both paid apprenticeships and grant-supported degrees offer strong value when matched to concrete criteria.',
        checkDistractor: 'Four-year degrees never lead to higher mid-career wages than trades.',
      },
      comprehension: {
        id: 'hilo_30_cp',
        skillCode: 'pu_cross_text',
        skillName: 'Synthesizing Trade-Offs Across Pathways (Economics)',
        standardTag: 'std:CCSS.ELA.RI.11-12.7',
        targetWord: 'pathway',
        prompt: 'How do Sentences 2 and 3 work together to present a balanced comparison of post-secondary options?',
        stimulus: 'Refer to "Comparing Paid Trade Credentials Against Four-Year Tuition Debt."',
        correct: 'Sentence 2 shows the early debt-free wage advantage of apprenticeships, while Sentence 3 shows how debt-managed degrees unlock higher mid-career ceilings in licensed fields.',
        distractors: [
          'Sentence 2 and Sentence 3 both argue that teens should avoid community colleges.',
          'Sentence 3 proves that trade apprentices never earn wages until age thirty.',
          'Both sentences conclude that starting brochure salaries are the only factor that matters.'
        ],
        evidenceSentenceIndex: 3,
        evidencePrompt: 'Select the sentence that synthesizes both pathways into concrete decision criteria.',
        visualCue: 'Sentence 2 (paid early, debt-free) + Sentence 3 (mid-career ceiling with low debt) -> Sentence 4 (criteria).',
        guidedHint: 'Read how Sentence 4 pulls Sentences 2 and 3 together instead of declaring one universal winner.',
        ruleTitle: 'Synthesize Complementary Options Without False Binaries',
        ruleBody: 'Strong analytical texts weigh distinct financial timelines rather than claiming one single choice fits every student.',
        diClue: 'Sentence 4 unites both paths under total cost, completion rates, and regional job demand.',
        checkPrompt: 'According to Sentence 3, what helps four-year university students keep borrowing low?',
        checkStimulus: 'Sentence 3: community-college transfer credits and public grants.',
        checkCorrect: 'Combining community-college transfer credits with public grants',
        checkDistractor: 'Skipping all classroom theory courses',
      },
    }),
  ];

  function getHiLoPassages(options) {
    var opts = options || {};
    return HILO_PASSAGES.filter(function (p) {
      if (opts.step && Number(opts.step) !== p.step) return false;
      if (opts.track && String(opts.track) !== p.track) return false;
      if (opts.topic && p.topic.toLowerCase().indexOf(String(opts.topic).toLowerCase()) < 0) return false;
      return true;
    });
  }

  function getHiLoPassageById(id) {
    var target = String(id || '');
    for (var i = 0; i < HILO_PASSAGES.length; i += 1) {
      if (HILO_PASSAGES[i].id === target) return HILO_PASSAGES[i];
    }
    return null;
  }

  function getHiLoItemsForStep(step) {
    var s = Math.round(Number(step) || 11);
    var out = [];
    HILO_PASSAGES.forEach(function (p) {
      if (p.step !== s) return;
      [p.wordStudy, p.grammar, p.comprehension].forEach(function (item) {
        out.push(Object.assign({}, item, { passageId: p.id, passageTitle: p.title, passageTopic: p.topic }));
      });
    });
    return out;
  }

  function evaluateHiLoMorphemes(passageId, selectedParts) {
    var p = getHiLoPassageById(passageId);
    if (!p || !p.wordStudy || !Array.isArray(p.wordStudy.morphemes)) {
      return { ok: false, matched: 0, total: 0, expected: [] };
    }
    var expected = p.wordStudy.morphemes.map(function (m) { return m.part; });
    var got = Array.isArray(selectedParts) ? selectedParts.map(function (x) { return String(x || '').trim(); }) : [];
    var matched = 0;
    expected.forEach(function (part, idx) {
      if (got[idx] && got[idx].toLowerCase() === part.toLowerCase()) matched += 1;
    });
    return {
      ok: got.length === expected.length && matched === expected.length,
      matched: matched,
      total: expected.length,
      expected: expected,
    };
  }

  function evaluateHiLoSyntaxCombine(passageId, orderedChunks) {
    var p = getHiLoPassageById(passageId);
    if (!p || !p.grammar || !Array.isArray(p.grammar.expectedOrder)) {
      return { ok: false, combined: '', expectedModel: '' };
    }
    var exp = p.grammar.expectedOrder;
    var got = Array.isArray(orderedChunks) ? orderedChunks.map(function (x) { return String(x || '').trim(); }) : [];
    var exact = got.length === exp.length && exp.every(function (chunk, idx) { return got[idx] === chunk; });
    return {
      ok: exact,
      combined: got.join(' '),
      expectedModel: p.grammar.combinedModel,
    };
  }

  // ==================== 7. 16 SCRIPTED 5-MINUTE SKILL-GROUP MINI-LESSONS (LEXIA LESSONS PARITY) ====================
  // Each lesson maps 1:1 to Core (Steps 1-10) & Secondary PowerUp (Steps 11-16) skills and exports as a
  // zero-script (script-src 'none', connect-src 'none') printable 1-page HTML lesson card in 1 click.
  var MINI_LESSONS = [
    {
      id: 'ml_01_phonemic_blend_segment',
      order: 1,
      title: 'Phonemic Blending & Segmenting (3–4 Sounds)',
      track: 'core',
      steps: [1, 2],
      strand: 'phonological',
      skillCodes: ['initial_sound', 'final_sound', 'rhyme_match', 'phoneme_blend', 'phoneme_segment', 'medial_vowel'],
      objective: 'Learners orally blend and segment 3- and 4-phoneme spoken words using finger-tapping and sound counters.',
      targetSkillTag: 'std:CCSS.ELA.RF.K.2.D',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Say 4 familiar spoken words (sun, map, fish, clap). Have the group tap one finger per sound with eyes on your mouth, no letters yet.',
        prompt: 'Listen closely: /m/ /a/ /p/. Slide it together — what word?',
        materials: '4 counters or finger-tapping mat per learner (no print required).',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Model stretching continuous sounds (/sss/ /uuu/ /nnn/) without adding a loud "uh" after stops. Push one counter per sound left-to-right.',
        boardModel: '[●] /s/  →  [●] /u/  →  [●] /n/  =  "sun"   |   Contrast stop: /t/ (crisp, not "tuh")',
        thinkAloud: 'Watch my mouth change on each sound. I push one token only when my mouth moves to a new sound.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Lead 3 choral turns pushing counters together: "shop" (/sh/ /o/ /p/), "frog" (/f/ /r/ /o/ /g/), "lamp" (/l/ /a/ /m/ /p/).',
        prompts: [
          'Say "shop." Tap each sound with me: /sh/ – /o/ – /p/. How many sounds? (3)',
          'Say "lamp." Listen right before /p/ — what nasal sound do you hear? (/m/)',
          'Blend my sounds: /f/ /r/ /o/ /g/ -> "frog."'
        ],
        correctiveCue: 'If a learner clips a blend, slow down and hold the continuous sound, then repeat the word together.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Give each learner 1 unseen spoken word to segment aloud with counters: "slip," "nest," or "chin."',
        exitItem: 'Orally segment "nest" into 4 distinct sounds (/n/ /e/ /s/ /t/) and blend /ch/ /i/ /n/ into "chin."',
        answerKey: 'nest = 4 sounds (/n/ /e/ /s/ /t/); /ch/ /i/ /n/ = chin (3 sounds).',
        masteryLookFor: 'Accurate count and crisp consonant release without extra schwa ("uh").',
      },
      scaffolds: {
        multilingual: 'Preview contrastive English vowels (/i/ vs /ee/) with mouth mirrors; honor home-language sound awareness.',
        udlRepresentation: 'Pair spoken cues with tactile counters and visual mouth-position gestures.',
        udlExpression: 'Learners may tap, push tokens, point to 3- vs 4-box strips, or whisper-blend.',
        extension: 'Swap the initial sound orally ("Change /s/ in slip to /f/ -> flip").',
      },
    },
    {
      id: 'ml_02_short_long_vowels_digraphs',
      order: 2,
      title: 'Short/Long Vowel & Digraph Review',
      track: 'core',
      steps: [3, 4],
      strand: 'phonics',
      skillCodes: ['cvc_short_a', 'cvc_short_i', 'cvc_short_o', 'cvc_short_e', 'cvc_short_u', 'digraph_sh_ch', 'digraph_th_wh', 'digraph_sh', 'sort_sh_ch', 'cvc_detail', 'reading_detail'],
      objective: 'Learners decode and contrast short-vowel CVC words and consonant digraphs (sh, ch, th, wh, ck) as single sound units.',
      targetSkillTag: 'std:CCSS.ELA.RF.1.3.A',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Flash 6 grapheme cards (a, i, e, sh, ch, th). Group responds chorally with keyword + crisp sound.',
        prompt: 'Two letters, ONE sound box: show me sh (/sh/) vs ch (/ch/).',
        materials: 'Whiteboard, marker, and 3-box Elkonin grid.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Map "ship" and "chip" in 3 sound boxes so learners see sh and ch each occupy ONE box. Contrast short vowel "cap" vs long "cape."',
        boardModel: '[sh][i][p] (3 sounds, 4 letters)  |  [ch][i][p]  |  Short: [c][a][p] vs Long: [c][a_e][p]',
        thinkAloud: 'Even though s-h has two letters, they team up to make one continuous whisper sound /sh/ inside one box.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Build a live 4-word chain on the board: "shop -> chop -> chip -> chin -> thin." Group reads each swap chorally.',
        prompts: [
          'Underline the digraph first in "thick" and "chat."',
          'Which word has a short /i/ sound: "shin" or "shine"?',
          'Feel your throat on "this" (voice ON) vs "thin" (voice OFF).'
        ],
        correctiveCue: 'Point back to the 1-box underline whenever a learner tries to sound out /s/ + /h/ separately.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Each learner reads 3 fresh contrast pairs aloud or maps 2 dictated words in sound boxes.',
        exitItem: 'Read and box: "shed," "chest," "path." Distinguish "pin" vs "pine."',
        answerKey: 'shed = [sh][e][d]; chest = [ch][e][s][t]; path = [p][a][th]; pin = short /i/, pine = long /i/.',
        masteryLookFor: 'Immediate single-sound digraph decoding and clean short-vs-long vowel distinction.',
      },
      scaffolds: {
        multilingual: 'Spanish L1 watch: explicitly contrast continuous /sh/ (ship) vs stopped /ch/ (chip) and /th/ tongue placement.',
        udlRepresentation: 'Color-code digraphs together in one sound box and display anchor mouth cues.',
        udlExpression: 'Accept oral reading, tile placement, or pointing to matching picture-word cards.',
        extension: 'Sort 6 mixed words into Digraph vs. Short-Vowel CVC columns in 45 seconds.',
      },
    },
    {
      id: 'ml_03_consonant_blends_chains',
      order: 3,
      title: 'Consonant Blends & Word Chaining',
      track: 'core',
      steps: [5],
      strand: 'phonics',
      skillCodes: ['blend_initial', 'blend_final', 'blend_l_r_s', 'blend_detail', 'word_chain_swap'],
      objective: 'Learners decode initial and final consonant blends (bl, cr, st, mp, nd) while keeping every consonant sound distinct.',
      targetSkillTag: 'std:CCSS.ELA.RF.1.3.B',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Say 3 CVC base words ("top," "lip," "ram") and add one initial consonant orally to make blends ("stop," "slip," "cram").',
        prompt: 'In a blend, each letter keeps its OWN sound — tap both!',
        materials: '4-box Elkonin strip or letter tiles.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Contrast digraph [sh][o][p] (3 boxes) against blend [s][t][o][p] (4 boxes). Model tracking every letter left to right without skipping the second consonant.',
        boardModel: 'Blend = 2 sounds: [s][t][o][p]  |  Final blend: [c][a][m][p]  |  Chain: slip -> slap -> clap -> clamp',
        thinkAloud: 'I hear both /s/ and /t/ in stop, so they get two separate boxes.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Tap and read together: "frog," "sled," "desk," "plant." Ask learners which single sound changed in "band -> hand -> sand -> stand."',
        prompts: [
          'Tap the 4 sounds in "desk": /d/ /e/ /s/ /k/.',
          'Which letter sits right before the vowel in "clap"? (/l/)',
          'Read the phrase smoothly: "a crisp tent on damp sand."'
        ],
        correctiveCue: 'If a learner drops the second sound ("sip" for "slip"), touch each consonant box one by one and slide again.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Learners decode 4 unseen blend words and spell 1 dictated final-blend word.',
        exitItem: 'Read: "brim," "crust," "pond," "twist." Spell: "camp."',
        answerKey: 'brim, crust, pond, twist read without omissions; camp spelled c-a-m-p.',
        masteryLookFor: 'Zero dropped consonants in initial or final blends.',
      },
      scaffolds: {
        multilingual: 'Spanish/Vietnamese L1 watch: practice s-blends (stop, sled) without adding a leading /e/ ("estop") and release final consonant clusters cleanly.',
        udlRepresentation: 'Use two distinct dots under each consonant in a blend to show two separate sounds.',
        udlExpression: 'Learners may build words with letter tiles, trace boxes, or read aloud.',
        extension: 'Chain 5 words changing one sound per step starting from "grip."',
      },
    },
    {
      id: 'ml_04_silent_e_vowel_teams',
      order: 4,
      title: 'Silent-e (VCe) & Vowel Team Patterns',
      track: 'core',
      steps: [6, 7],
      strand: 'phonics',
      skillCodes: ['vce_silent_e', 'vce_inference', 'vowel_team_ai_ay', 'vowel_team_ee_ea', 'vowel_team_oa_ow', 'sort_vce'],
      objective: 'Learners flex between closed short vowels and long-vowel VCe / vowel-team spellings (a_e, ai/ay, ee/ea, oa/ow).',
      targetSkillTag: 'std:CCSS.ELA.RF.2.3.B',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Rapid-fire 4 minimal pairs on the board: "tap/tape," "rid/ride," "hop/hope," "cut/cute."',
        prompt: 'Spot the final e BEFORE you read the vowel!',
        materials: 'Whiteboard with two marker colors (vowel pattern vs consonants).',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Draw an arc from final e back to the vowel in "slope." Then box vowel teams as single vowel units: "tr[ai]n," "cl[ea]n," "c[oa]st."',
        boardModel: 'sl[o]p[e] -> long /ō/  |  Middle of syllable: ai, oa, ea (rain, boat)  |  End of syllable: ay, ow (stay, snow)',
        thinkAloud: 'Before I voice the vowel, my eyes jump to the end of the syllable to check for silent e or a vowel team.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Chorally box the vowel spelling, then read: "frame," "braid," "gleam," "float," "tray."',
        prompts: [
          'Why does "tray" use ay instead of ai? (At the end of the base word.)',
          'Compare "plan" and "plane" — which letter changes the vowel?',
          'Read smoothly: "Steam rose over the calm bay."'
        ],
        correctiveCue: 'Cover the final e, read the closed syllable, uncover e, and immediately flex to the long vowel.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Each learner reads 4 mixed words (2 VCe, 2 vowel-team) and explains one vowel choice.',
        exitItem: 'Read: "glide," "drain," "beast," "toast." Pick the spelling for /ā/ at the end of "sway."',
        answerKey: 'All 4 read with long vowels; sway uses ay at the end of a base word.',
        masteryLookFor: 'Self-checks the vowel pattern before guessing.',
      },
      scaffolds: {
        multilingual: 'Highlight tense English long vowels (/ā/, /ē/, /ō/) with clear keyword anchors (cake, rain, boat).',
        udlRepresentation: 'Use consistent visual arcs for VCe and underlined boxes for vowel teams.',
        udlExpression: 'Learners may highlight patterns first, read aloud, or sort cards into VCe vs. Vowel Team.',
        extension: 'Read 2-syllable words containing these patterns ("explain," "sailboat," "complete").',
      },
    },
    {
      id: 'ml_05_r_controlled_diphthongs',
      order: 5,
      title: 'R-Controlled Vowels & Diphthongs',
      track: 'core',
      steps: [8],
      strand: 'phonics',
      skillCodes: ['r_controlled_ar_or', 'r_controlled_er_ir_ur', 'diphthong_oi_oy', 'diphthong_ou_ow', 'soft_c_g'],
      objective: 'Learners decode r-controlled syllables (ar, or, er, ir, ur) and sliding diphthongs (oi/oy, ou/ow) accurately in isolation and sentences.',
      targetSkillTag: 'std:CCSS.ELA.RF.2.3.B',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Choral drill of 5 r-controlled anchors: car (/ar/), fork (/or/), her (/er/), bird (/er/), turn (/er/).',
        prompt: 'When r follows a vowel, they lock together as one sound.',
        materials: 'Index cards or whiteboard.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Box vowel+r together in "harbor" (h[ar]b[or]) and "churn." Then model how diphthongs glide between two mouth shapes in "coin" (oi middle) and "joy" (oy end).',
        boardModel: 'er / ir / ur all say /er/ (fern, first, surf)  |  oi (boil) vs oy (decoy)  |  ou (cloud) vs ow (crowd)',
        thinkAloud: 'I do not read /a/ and /r/ separately in "chart" — the r changes the vowel into /ar/.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Group underlines the vowel team or r-controlled unit before reading: "spark," "north," "twirl," "spoil," "shout."',
        prompts: [
          'What vowel sound do "clerk," "shirt," and "burn" all share? (/er/)',
          'Which pattern belongs at the end of "employ": oi or oy? (oy)',
          'Read the sentence: "Storm clouds swirled over the noisy harbor."'
        ],
        correctiveCue: 'If a learner reads "burn" as "bun" or short /u/, circle ur together and repeat keyword "turn -> burn."',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Learners decode 4 unseen words mixing r-controlled and diphthong spellings.',
        exitItem: 'Read: "march," "sturdy," "moist," "prowl."',
        answerKey: 'march (/ar/), sturdy (/er/), moist (/oi/), prowl (/ow/).',
        masteryLookFor: 'Accurate vowel gliding without dropping the r or flattening diphthongs.',
      },
      scaffolds: {
        multilingual: 'Model the bunched/retroflex American /r/ slowly; contrast /ar/ (cart) vs /or/ (cord) with paired pictures.',
        udlRepresentation: 'Group er/ir/ur under one shared sound header (/er/) to reduce memory load.',
        udlExpression: 'Learners can underline target vowel units before voicing or sort words by sound.',
        extension: 'Decode 2-syllable words: "market," "ointment," "turmoil," "counter."',
      },
    },
    {
      id: 'ml_06_multisyllabic_syllable_types',
      order: 6,
      title: 'Six Syllable Types & Multisyllabic Division',
      track: 'core',
      steps: [9],
      strand: 'structural',
      skillCodes: ['syllable_vccv', 'split_vccv', 'syllable_vcv', 'syllable_cle', 'open_closed_syllables'],
      objective: 'Learners split unfamiliar 2- and 3-syllable words using vowel-spotting and VCCV / VCV flex strategies.',
      targetSkillTag: 'std:CCSS.ELA.RF.3.3.C',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Clap or chin-drop syllables in 4 teen-friendly words: "compass" (2), "turbine" (2), "volunteer" (3), "mechanic" (3).',
        prompt: 'Every syllable needs ONE vowel sound — spot the vowels first.',
        materials: 'Whiteboard or syllable-slash strips.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Demonstrate the 3-step routine: (1) Dot the vowels, (2) Split VCCV between consonants ("con/test"), (3) Flex VCV open first ("ti/ger"), then closed ("cab/in").',
        boardModel: 'VCCV: com/pass (closed + closed)  |  VCV flex: ro/bot (open = long) vs rob/in (closed = short)  |  C-le: sta/ble',
        thinkAloud: 'In "cabin," I try open "ca-bin" first — that does not sound like a real word, so I flex to closed "cab-in."',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Slash and blend 3 words together: "magnet" (mag/net), "pilot" (pi/lot), "metric" (met/ric).',
        prompts: [
          'Dot the two vowels in "magnet." How many consonants sit between them? Split right down the middle.',
          'Try "pilot" open (pi/lot) — does it match a real word? Yes!',
          'Flex "rapid": try ra/pid, then rap/id -> "rapid."'
        ],
        correctiveCue: 'Remind learners: flexing between long and short vowel is a skilled reader’s habit, not a mistake.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Each learner marks vowel dots, slashes, and reads 3 unfamiliar 2-syllable words.',
        exitItem: 'Divide and read: "fabric," "cobalt," "stumble."',
        answerKey: 'fab/ric (closed/closed), co/balt (open/closed), stum/ble (closed/C-le).',
        masteryLookFor: 'Locates vowels before dividing and flexes VCV cleanly to a recognizable word.',
      },
      scaffolds: {
        multilingual: 'Connect English multisyllabic words to cognates when available (metric / métrico, pilot / piloto).',
        udlRepresentation: 'Use consistent slash marks (/) and C/O labels (Closed vs. Open) over each chunk.',
        udlExpression: 'Learners can tap syllable tiles, draw slashes on paper, or read chunk-by-chunk.',
        extension: 'Apply the same routine to 3-syllable words ("atlantic," "momentum," "concrete").',
      },
    },
    {
      id: 'ml_07_multisyllabic_prefix_suffix',
      order: 7,
      title: 'Multisyllabic Prefix & Suffix Decoding',
      track: 'bridge',
      steps: [10, 11],
      strand: 'structural',
      skillCodes: ['prefix_un_re', 'prefix_dis_pre', 'suffix_ful_less', 'pu_prefix_re', 'pu_prefix_dis', 'build_refix', 'pu_suffix_tion_ity', 'pu_multi_morpheme'],
      objective: 'Learners peel high-utility prefixes (re-, dis-, un-, pre-, mis-) and suffixes (-tion, -able, -ment, -ity) to decode and define multisyllabic academic words.',
      targetSkillTag: 'std:CCSS.ELA.RF.4.3.A',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Display 4 affix cards: re- (again), dis- (not/apart), pre- (before), -able (can be). Ask learners for 1 real-world word per card.',
        prompt: 'Peel the outside chunks first so the base word jumps right out.',
        materials: 'Affix cards or colored highlighters (green = prefix, blue = suffix).',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Box prefix and suffix on "unpredictable" and "clarification." Read chunk by chunk, then blend at natural pace and state meaning from the parts.',
        boardModel: '[un-] + [pre-] + dict + [-able]  =  not able to be told before  |  clarify -> clarif + [-ication] (noun)',
        thinkAloud: 'Instead of guessing from the first three letters, I peel un- and -able, spot predict, and put the meaning back together.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Peel, pronounce, and define 3 academic words together: "reconstruct," "disproportionate," "irreplaceable."',
        prompts: [
          'Circle the prefix and suffix in "irreplaceable" (ir- + replace + -able).',
          'How does adding -ation change the verb "clarify"? (Turns it into a noun.)',
          'Read "reconstruct" smoothly and explain what it means in a boatshop.'
        ],
        correctiveCue: 'Cover the affixes with your thumb so the learner decodes the root first, then uncover left-to-right.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Each learner boxes affixes, reads aloud, and defines 1 new stacked word.',
        exitItem: 'Break apart and define: "unprecedented" OR "misinformation."',
        answerKey: 'un- (not) + preced (go before) + -ent + -ed = never seen before; mis- (wrong) + inform + -ation = false information.',
        masteryLookFor: 'Accurate chunk decoding plus a meaning statement anchored in the affixes.',
      },
      scaffolds: {
        multilingual: 'Highlight shared Latinate affixes across Spanish/French/Portuguese (re-, dis-/des-, -ción/-tion).',
        udlRepresentation: 'Color-code prefixes, roots, and suffixes consistently on a visible Morpheme Wall.',
        udlExpression: 'Learners may split cards physically, annotate text, or explain meanings orally.',
        extension: 'Build a 4-word family from one root ("struct": construct, reconstruct, structure, infrastructure).',
      },
    },
    {
      id: 'ml_08_latin_greek_roots',
      order: 8,
      title: 'Latin & Greek Academic Roots',
      track: 'builder',
      steps: [12, 13, 16],
      strand: 'structural',
      skillCodes: ['pu_root_tract', 'pu_root_port', 'pu_greek_chron', 'pu_greek_geo_bio', 'pu_greek_syn'],
      objective: 'Learners unlock unfamiliar STEM and humanities vocabulary using high-leverage Latin (tract, port, rupt, struct) and Greek (bio, geo, chron, syn, graph) roots.',
      targetSkillTag: 'std:CCSS.ELA.L.9-10.4.B',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Write "TRACT = pull" and "CHRON = time" on the board. Challenge the group to name 2 everyday words for each in 45 seconds (tractor, attract, chronological, chronic).',
        prompt: 'One root unlocks ten high school textbook words.',
        materials: 'Root matrix chart or whiteboard.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Model decoding "geothermal" (geo=earth + therm=heat) and "extract" (ex=out + tract=pull). Show how combining two root meanings predicts the dictionary definition.',
        boardModel: 'geo (earth) + therm (heat) = heat from below earth  |  syn (together) + thesis (put) = combining sources together',
        thinkAloud: 'Even if I have never seen "chronometer" before, chron (time) + meter (measure) tells me it measures time.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Decode 3 academic terms together: "biodegradable," "synchronize," "export."',
        prompts: [
          'In "biodegradable," what does bio tell us about who breaks the cup down? (Living things.)',
          'Contrast "import" vs "export" using im- (in), ex- (out), and port (carry).',
          'In "synchronize," combine syn (together) + chron (time).'
        ],
        correctiveCue: 'Link unfamiliar academic words back to a concrete anchor word the student already knows (tractor -> extract).',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Give each learner an unseen root combination to decode and use in a quick oral sentence.',
        exitItem: 'Define "subtractive" (sub + tract + ive) OR "oceanographic" (ocean + graph + ic).',
        answerKey: 'subtractive = pulling/taking away; oceanographic = mapping/recording ocean conditions.',
        masteryLookFor: 'Names the root meaning explicitly to justify the word’s definition.',
      },
      scaffolds: {
        multilingual: 'Leverage multilingual cognates directly: biología, geografía, cronología, transportar, sincronizar.',
        udlRepresentation: 'Pair each root with a simple icon/diagram (arrow pulling for tract, clock for chron).',
        udlExpression: 'Learners may draw a root web, speak their explanation, or match root cards.',
        extension: 'Hunt for 2 Greek or Latin roots inside today’s science or social studies handout.',
      },
    },
    {
      id: 'ml_09_fluency_phrasing_prosody',
      order: 9,
      title: 'Fluency Phrasing, Punctuation & Prosody',
      track: 'core',
      steps: [4, 5, 6, 7, 8, 9, 10, 11, 12],
      strand: 'fluency',
      skillCodes: ['phrase_scoop', 'fluency_phrase', 'pu_clause_boundary', 'oral_wcpm'],
      objective: 'Learners scoop sentences into meaningful syntactic phrases and use commas and clause boundaries to read with natural expression rather than word-by-word.',
      targetSkillTag: 'std:CCSS.ELA.RF.4.4.B',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Read one sentence two ways: robotic word-by-word vs. scooped into 3 natural thought groups. Ask the group which version was easier to understand.',
        prompt: 'Fluent reading is NOT racing — it is grouping words by meaning.',
        materials: '1 short 3-sentence excerpt printed or projected.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Mark slash pauses (/) at natural phrase and clause boundaries, then read aloud with slight pitch dip on commas and full pause on periods.',
        boardModel: 'Although the fog thickened, / the ferry crew / stayed right on schedule.  (3 smooth scoops)',
        thinkAloud: 'I spot the comma after "thickened" ahead of time so my voice pauses right where the idea pivots.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Run 2 echo-reading passes on a 2-sentence Hi-Lo excerpt: teacher models 1 sentence, group echoes matching phrasing and pace.',
        prompts: [
          'Where should we draw our phrase slash in "When the bell rang the players returned"? (After "rang.")',
          'Echo-read together at a calm conversational pace — listen for the comma.',
          'Notice how grouping "along the hull mold" keeps the image clear.'
        ],
        correctiveCue: 'If a learner races past punctuation, tap the desk lightly on commas and model a calm breath.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Learners draw 2 phrase slashes on a fresh sentence and whisper-read or partner-read it smoothly.',
        exitItem: 'Mark phrase breaks and read aloud: "Before the cedar timber cools, apprentices clamp each rib along the hull."',
        answerKey: 'Before the cedar timber cools, / apprentices clamp each rib / along the hull.',
        masteryLookFor: 'Pauses at the clause boundary and reads 3–5 word meaningful phrases without choppy guessing.',
      },
      scaffolds: {
        multilingual: 'Model English stress-timed rhythm gently; never penalize home-language accent — focus strictly on meaning-based phrasing.',
        udlRepresentation: 'Provide lightly penciled phrase arcs beneath lines on the first pass, then fade on pass two.',
        udlExpression: 'Offer partner whisper-reading, choral reading, or optional self-recording playback.',
        extension: 'Transfer phrasing to a 1-minute oral reading check using an informational passage.',
      },
    },
    {
      id: 'ml_10_context_clues_tier2',
      order: 10,
      title: 'Context Clues for Tier-2 Academic Vocabulary',
      track: 'builder',
      steps: [11, 12, 13, 14, 15, 16],
      strand: 'vocabulary',
      skillCodes: ['pu_context_vocab', 'pu_vocab_precise', 'pu_vocab_resilient', 'pu_vocab_significant', 'pu_vocab_interpret', 'pu_vocab_corroborate', 'pu_vocab_empirical', 'pu_vocab_implication', 'pu_vocab_criteria'],
      objective: 'Learners determine the precise meaning of Tier-2 academic words (feasible, resilient, corroborate, criteria) using cause-effect, contrast, and example clues in surrounding sentences.',
      targetSkillTag: 'std:CCSS.ELA.L.9-10.4.A',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Ask: "When you hit an unfamiliar word in an article, what do you check first?" Introduce the 3-step Look-Around routine (Read Before, Read After, Plug In a Synonym).',
        prompt: 'Authors almost always leave logical clues within two sentences of a key term.',
        materials: '2 short Tier-2 context sentences on the board.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Underline signal clues around "feasible" and "resilient." Test a candidate synonym directly inside the sentence to verify grammar and tone.',
        boardModel: 'Clue: "measured the width and checked the budget" -> FEASIBLE = practical / achievable in real life.',
        thinkAloud: 'The clue says dune grass grows back within weeks after a storm. That tells me "resilient" means able to recover — not unbreakable.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Analyze 2 sentences together: "scarce" (only half a cup each) and "corroborate" (tree rings match farm diaries).',
        prompts: [
          'What cause-effect clue explains "scarce" when each walker gets only half a cup? (In short supply.)',
          'In "Tree rings corroborate the 1816 drought in farm diaries," do the two sources agree or clash? (Agree/confirm.)',
          'Plug your synonym back into the sentence — does it sound right?'
        ],
        correctiveCue: 'If a student picks a word with the wrong shade of meaning, compare both options against the exact clue phrase.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Each learner underlines the context clue and defines 1 fresh Tier-2 word in their own words.',
        exitItem: 'Define CONSTRAINED: "Budget limits constrained the committee to funding only one evening bus route."',
        answerKey: 'Clue: "Budget limits ... only one evening bus route" -> constrained means restricted or limited.',
        masteryLookFor: 'Cites a specific surrounding phrase rather than guessing from sound-alike words.',
      },
      scaffolds: {
        multilingual: 'Invite learners to connect Tier-2 terms to home-language academic equivalents (criterios, empírico, resiliente).',
        udlRepresentation: 'Highlight signal words (so, although, such as, for example) with a clear Clue Key.',
        udlExpression: 'Learners may circle clues, pick between 2 synonyms, or give an oral example from daily life.',
        extension: 'Use today’s target word in an original sentence about sports, music, or local news.',
      },
    },
    {
      id: 'ml_11_complete_clauses_sva',
      order: 11,
      title: 'Complete Clauses & Subject-Verb Agreement',
      track: 'bridge',
      steps: [11, 12],
      strand: 'structural',
      skillCodes: ['pu_complete_clause', 'pu_sva_prep', 'syntax_gram_z1_complete'],
      objective: 'Learners distinguish complete independent clauses from fragments and match verbs to the true subject across intervening prepositional phrases.',
      targetSkillTag: 'std:CCSS.ELA.L.9-10.1.B',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Show 2 lines: (A) "While the harbor lab tested samples." (B) "The harbor lab tested samples." Thumbs up for complete sentence, thumbs sideways for fragment.',
        prompt: 'A complete clause has a subject, a main verb, and stands on its own.',
        materials: 'Whiteboard with bracket marks [ ].',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Bracket and cross out prepositional phrases between subject and verb: "The stack [of lab notebooks] shows three weeks of tides."',
        boardModel: 'The stack [of lab notebooks] SHOWS (singular)  |  Fragment fix: "Collecting samples" -> "The crew collects samples."',
        thinkAloud: 'The word "notebooks" sits right next to the verb, but it is trapped inside "of lab notebooks." The true subject is singular "stack."',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Bracket the prepositional phrase and choose the verb together on 2 examples.',
        prompts: [
          '"The color [of these leaves] (changes / change) in October." -> changes.',
          '"A row [of glowing faders] (helps / help) the audio engineer." -> helps.',
          'Fix the fragment: "Because the ferry stayed on schedule."'
        ],
        correctiveCue: 'Have the learner read ONLY the subject + verb aloud ("The color changes") so their ear catches agreement immediately.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Learners bracket the phrase and pick the matching verb on 1 unseen academic sentence.',
        exitItem: 'Choose the verb: "The box of bronze rivets (rests / rest) beside the cedar mold."',
        answerKey: 'Bracket [of bronze rivets]; subject "box" (singular) -> rests.',
        masteryLookFor: 'Correctly isolates the true subject before selecting the verb.',
      },
      scaffolds: {
        multilingual: 'Explicitly highlight English third-person singular -s (stack shows vs. stacks show) with a quick visual T-chart.',
        udlRepresentation: 'Use physical parentheses or strike-through strips to visually hide prepositional phrases.',
        udlExpression: 'Learners may bracket on paper, sort strips, or speak the stripped-down core clause.',
        extension: 'Write one original sentence about a favorite hobby with a prepositional phrase between subject and verb.',
      },
    },
    {
      id: 'ml_12_academic_syntax_clauses',
      order: 12,
      title: 'Academic Syntax, Complex Clauses & Punctuation',
      track: 'builder',
      steps: [13, 14, 15, 16],
      strand: 'structural',
      skillCodes: ['pu_subordinate_cause', 'pu_transition_contrast', 'pu_modifier_clarity', 'pu_cohesion_concession', 'pu_parallelism', 'pu_semicolon_conj_adv', 'pu_concise_academic', 'pu_colon_elaboration', 'pu_hedging_precision', 'build_reason', 'build_despite', 'build_link', 'clause_assemble'],
      objective: 'Learners combine ideas using subordinating conjunctions, semicolons with conjunctive adverbs, colons, and clean modifiers without comma splices.',
      targetSkillTag: 'std:CCSS.ELA.L.9-10.1.B',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Write 3 connectors on the board: BECAUSE (cause), ALTHOUGH (contrast), ; HOWEVER, (two full clauses contrasting). Ask which logic each word signals.',
        prompt: 'Connectors are traffic signs — they tell the reader where your reasoning turns.',
        materials: '3 sentence-strip chunks per pair.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Combine 2 short sentences three ways: (1) Subordination ("Because waters warmed, crews added kelp"), (2) Semicolon + transition ("; consequently,"), (3) Fixing a dangling modifier.',
        boardModel: 'Clause 1 ; however, Clause 2  |  Complete Clause : Explanation  |  Opening -ing phrase, [TRUE DOER]...',
        thinkAloud: 'A comma alone before "however" creates a comma splice. Switching that first comma to a semicolon makes both complete thoughts hold cleanly.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Combine and punctuate 2 sentence pairs aloud as a group.',
        prompts: [
          'Join with contrast: "The trial was short." + "It revealed a clear pattern." -> "; however," or "Although..."',
          'Fix the dangling modifier: "Walking past the pier, the beacon flashed." -> "Walking past the pier, we saw the beacon flash."',
          'Check the colon: Can the words before ":" stand alone as a full sentence?'
        ],
        correctiveCue: 'Cover everything after the semicolon or colon and ask: "Could this left half end with a period?"',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Learners combine 2 short clauses using a semicolon + conjunctive adverb OR a subordinating clause.',
        exitItem: 'Combine cleanly: "The audio mix clipped on earbuds." + "The engineer trimmed the low bass with EQ."',
        answerKey: 'Because the audio mix clipped on earbuds, the engineer trimmed the low bass with EQ. (OR: ...earbuds; consequently, the engineer...)',
        masteryLookFor: 'Accurate logical connector plus clean comma/semicolon placement.',
      },
      scaffolds: {
        multilingual: 'Provide a bilingual 4-box Logic Connector Mat (Cause / Contrast / Concession / Elaboration).',
        udlRepresentation: 'Use movable color-coded clause strips (Blue = Dependent, Slate = Independent, Amber = Punctuation).',
        udlExpression: 'Learners may arrange clause cards physically, dictate the combined sentence, or write it.',
        extension: 'Revise one wordy sentence from a current class essay for concise active syntax.',
      },
    },
    {
      id: 'ml_13_main_idea_evidence',
      order: 13,
      title: 'Main Idea vs. Supporting Evidence',
      track: 'bridge',
      steps: [11, 12],
      strand: 'comprehension',
      skillCodes: ['pu_main_idea', 'pu_evidence_match'],
      objective: 'Learners distinguish an overarching central idea from narrow supporting details and match a claim to direct, relevant text evidence.',
      targetSkillTag: 'std:CCSS.ELA.RI.9-10.2',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Draw an umbrella over 3 raindrops. Ask: "Which part covers all three facts — the umbrella (central idea) or one raindrop (supporting detail)?"',
        prompt: 'A true central idea covers the WHOLE paragraph, not just one interesting fact.',
        materials: '1 short 3-sentence informational excerpt.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Read a 3-sentence excerpt on window weather-stripping aloud. Model crossing out a choice that is "Too Narrow" (only 1 sentence) and one that is "Unsupported," leaving the umbrella statement.',
        boardModel: 'Test every choice: [Covers ALL sentences?] + [Directly backed by text?]  |  Claim <-> Evidence bridge',
        thinkAloud: 'Cutting drafts saves fuel (Sentence 1) AND keeps desks warm (Sentence 2). The central idea must include BOTH benefits.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Evaluate 3 candidate evidence lines for the claim "Rain gardens protect city rivers." Label each Direct Evidence vs. Off-Topic Detail.',
        prompts: [
          'Does "Garden paths connect parks" prove water protection? (No — off-topic.)',
          'Does "Roots filter oil from storm runoff" directly prove water protection? (Yes!)',
          'Sum up our excerpt in one 10-word headline.'
        ],
        correctiveCue: 'Ask: "Does this detail prove the EXACT claim, or just share a topic word?"',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Learners read a 2-sentence excerpt and underline the 1 sentence that directly backs a given claim.',
        exitItem: 'Claim: "Expected goals (xG) improves post-match analysis." Pick the stronger evidence: (A) Soccer matches last 90 minutes. (B) xG distinguishes close tap-ins from rushed 30-yard strikes.',
        answerKey: '(B) directly explains how xG improves shot evaluation.',
        masteryLookFor: 'Eliminates topic-matching distractors and names the logical link to the claim.',
      },
      scaffolds: {
        multilingual: 'Allow learners to draft a 1-sentence gist in their home language first, then map key terms into English.',
        udlRepresentation: 'Provide a visual Claim -> Evidence -> Why It Connects 3-box strip.',
        udlExpression: 'Learners may highlight evidence, speak a 10-word headline, or write a summary.',
        extension: 'Write one claim about a current Hi-Lo passage and underline two supporting phrases.',
      },
    },
    {
      id: 'ml_14_inference_text_clues',
      order: 14,
      title: 'Evidence-Based Inference & Text Clues',
      track: 'builder',
      steps: [12, 13, 14],
      strand: 'comprehension',
      skillCodes: ['pu_inference', 'infer_studio', 'infer_field'],
      objective: 'Learners draw disciplined inferences by combining two explicit text clues without jumping to unsupported assumptions.',
      targetSkillTag: 'std:CCSS.ELA.RI.9-10.1',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Give a 2-line everyday clue: "Evening study rooms filled immediately after the library stayed open until 8 p.m." Ask: "What can we infer — and what would be going too far?"',
        prompt: 'An inference is a short bridge built directly from text clues — never a wild leap.',
        materials: 'Inference equation chart: Clue 1 + Clue 2 = Supported Inference.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Show 2 options for the library example: (A) "Later hours met an unmet need" (supported) vs. (B) "Nobody visited during the day" (overclaim — text never says that).',
        boardModel: 'Text Clue 1 + Text Clue 2 -> Reasonable Inference  |  Red-flag overclaim words: ALL, NEVER, PROVES, ONLY',
        thinkAloud: 'I watch for extreme words like "all" or "no one." Because the text only mentions evening demand, I keep my inference focused on evening demand.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Test 2 inferences from the Deepfake Detection excerpt together.',
        prompts: [
          'Clue: Generators improve every season + visual inspection is no longer enough. What follows?',
          'Reject the overclaim: Does this mean visual cues NEVER catch a fake? (No — just not enough alone.)',
          'Point to the exact sentence that anchors your inference.'
        ],
        correctiveCue: 'Ask: "Put your finger on the exact words in the text that support that conclusion."',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Learners read a 2-sentence scenario and pick the supported inference over an overclaim.',
        exitItem: 'Text: "An invoice placed the clock-shop sign in May, and a July paper reported the shop’s demolition." What can a historian infer about an undated photo showing the new sign?',
        answerKey: 'The photo was most likely taken between May and July of that year.',
        masteryLookFor: 'Combines both date clues accurately without inventing extra facts.',
      },
      scaffolds: {
        multilingual: 'Provide sentence frames: "Because the text states ___, a reader can infer ___."',
        udlRepresentation: 'Highlight the two clue phrases in different colors before generating the inference.',
        udlExpression: 'Learners may point to clue lines, sort Supported vs. Too Far cards, or state their reasoning aloud.',
        extension: 'Write one supported inference and one deliberately flawed overclaim for a partner to spot.',
      },
    },
    {
      id: 'ml_15_author_purpose_counterclaim',
      order: 15,
      title: 'Author’s Purpose, Tone & Counterclaim',
      track: 'builder',
      steps: [14, 15],
      strand: 'comprehension',
      skillCodes: ['pu_author_purpose', 'pu_eval_argument'],
      objective: 'Learners analyze why an author includes trade-offs, tone shifts, and counterclaims to strengthen credibility and shape an argument.',
      targetSkillTag: 'std:CCSS.ELA.RI.9-10.6',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Contrast two words describing the exact same budget habit: "frugal" vs. "stingy." Ask how swapping one word changes the author’s attitude.',
        prompt: 'Authors signal purpose through word choice AND by choosing which side of a trade-off to show.',
        materials: 'Short electric-bus trade-off excerpt.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Read: "While electric buses require higher initial charging infrastructure, districts report lower maintenance and quieter rides." Show how opening with a cost concedes a counterclaim before stating benefits.',
        boardModel: 'Concession ("While...") + Evidence ("lower maintenance") -> Purpose: balanced evaluation, not one-sided hype.',
        thinkAloud: 'If the author only wanted to advertise buses, they would hide charging costs. Naming both costs and benefits builds credibility.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Inspect 2 short excerpts: (1) directions for a temperature sensor (explain how) vs. (2) EMT scene-scanning contrast (correct a misconception).',
        prompts: [
          'Why does an author acknowledge a limitation or counterclaim? (To show balanced reasoning and answer objections.)',
          'Is the tone of the electric-bus excerpt angry, persuasive-balanced, or fictional? (Balanced/analytical.)',
          'Underline the exact phrase that introduces the trade-off ("While...").'
        ],
        correctiveCue: 'Redirect from "what is the topic?" to "WHY did the author include this specific detail or word?"',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Learners read a 2-sentence excerpt and identify the author’s purpose for citing a counterclaim.',
        exitItem: 'Text: "Although translation apps handle simple signs quickly, clinic audits show they still misread idioms in complex medical talks." Why does the author mention what apps do well?',
        answerKey: 'To give a fair, balanced comparison before showing why human interpreters remain necessary for complex clinical care.',
        masteryLookFor: 'Identifies strategic balance/credibility rather than claiming the author contradicts themselves.',
      },
      scaffolds: {
        multilingual: 'Compare connotation pairs visually (+ positive / = neutral / - negative) such as frugal, thrifty, stingy.',
        udlRepresentation: 'Use a 2-column Claim vs. Counterclaim/Trade-off graphic strip.',
        udlExpression: 'Learners may label purpose cards (Explain / Weigh Trade-offs / Persuade) or explain aloud.',
        extension: 'Add a 1-sentence counterclaim starting with "Although..." to a position paragraph.',
      },
    },
    {
      id: 'ml_16_cross_text_synthesis',
      order: 16,
      title: 'Cross-Text Synthesis & Argument Evaluation',
      track: 'stretch',
      steps: [15, 16],
      strand: 'comprehension',
      skillCodes: ['pu_cross_text', 'cross_train', 'cross_seeds', 'pu_eval_argument', 'pu_hedging_precision'],
      objective: 'Learners synthesize findings across two sources — identifying agreement, distinct scope, and missing controls — to draw a calibrated conclusion.',
      targetSkillTag: 'std:CCSS.ELA.RI.11-12.7',
      durationMinutes: 5,
      warmUp: {
        minutes: 1,
        title: '1-Min Warm-Up',
        script: 'Present 2 micro-facts: Source A says a bus-stop canopy gives shade today; Source B says trees shade a wider area in 10 years. Ask: "Do they contradict each other, or fit together?"',
        prompt: 'Synthesis means asking how two sources ADD to each other — not just whether one is right.',
        materials: '2-box Source A / Source B comparison card.',
      },
      iDo: {
        minutes: 2,
        title: '2-Min Explicit Model ("I Do")',
        script: 'Map the Maine Kelp example: Source A = ecological benefits (absorbs carbon, shelters fish); Source B = engineering constraint (anchor lines in deeper coves against storms). Show how together they inform a realistic plan.',
        boardModel: 'Source A (Benefit) + Source B (Constraint) -> Synthesized Plan: Grow kelp anchored in deeper sheltered coves.',
        thinkAloud: 'Source B does not cancel Source A. Instead, it tells planners HOW to design kelp farms so the benefits last through winter storms.',
      },
      weDo: {
        minutes: 1,
        title: '1-Min Guided Practice ("We Do")',
        script: 'Evaluate a confounded claim together: "Electricity bills dropped 12% after solar panels were installed, but the school also closed for 6 weeks."',
        prompts: [
          'Why can’t the team credit solar panels for the full 12% drop yet? (Two variables changed at once.)',
          'What fairer comparison should the team request? (A year with matching school days.)',
          'How do two sources fit when one tracks ridership and another tracks budget limits?'
        ],
        correctiveCue: 'Prompt with 3 relationship choices: Agree / Contradict / Add a Practical Condition.',
      },
      youDo: {
        minutes: 1,
        title: '1-Min Quick Check ("You Do")',
        script: 'Learners write or speak a 1-sentence synthesis uniting two short sources.',
        exitItem: 'Source A: Riders want later evening buses. Source B: The city budget can fund only one extra evening trip. Write a synthesized takeaway.',
        answerKey: 'Adding one targeted later bus trip can address part of rider demand while staying within the city’s budget.',
        masteryLookFor: 'Integrates specific constraints from BOTH Source A and Source B without ignoring either.',
      },
      scaffolds: {
        multilingual: 'Provide synthesis frames: "Source A shows ___, while Source B adds the condition that ___; together, they suggest ___."',
        udlRepresentation: 'Use a side-by-side Venn/Bridge visual mapping Source A + Source B -> Combined Takeaway.',
        udlExpression: 'Learners may choose from 3 synthesized plans, dictate their synthesis, or annotate both sources.',
        extension: 'Audit a real school or community proposal for missing baseline comparisons.',
      },
    },
  ];

  function getMiniLessons(options) {
    var opts = options || {};
    return MINI_LESSONS.filter(function (ml) {
      if (opts.step && ml.steps.indexOf(Number(opts.step)) < 0) return false;
      if (opts.strand && ml.strand !== String(opts.strand)) return false;
      if (opts.track && ml.track !== String(opts.track)) return false;
      return true;
    });
  }

  function getMiniLessonById(id) {
    var target = String(id || '');
    for (var i = 0; i < MINI_LESSONS.length; i += 1) {
      if (MINI_LESSONS[i].id === target) return MINI_LESSONS[i];
    }
    return null;
  }

  function findMiniLessonForSkill(skillCode, step, strand) {
    var code = String(skillCode || '').trim();
    var stepNum = Number(step) || 0;
    var str = String(strand || '').trim();
    var i;
    if (code) {
      for (i = 0; i < MINI_LESSONS.length; i += 1) {
        if (MINI_LESSONS[i].skillCodes.indexOf(code) >= 0) return MINI_LESSONS[i];
      }
    }
    if (stepNum && str) {
      for (i = 0; i < MINI_LESSONS.length; i += 1) {
        if (MINI_LESSONS[i].steps.indexOf(stepNum) >= 0 && MINI_LESSONS[i].strand === str) return MINI_LESSONS[i];
      }
    }
    if (stepNum) {
      for (i = 0; i < MINI_LESSONS.length; i += 1) {
        if (MINI_LESSONS[i].steps.indexOf(stepNum) >= 0) return MINI_LESSONS[i];
      }
    }
    if (str) {
      for (i = 0; i < MINI_LESSONS.length; i += 1) {
        if (MINI_LESSONS[i].strand === str) return MINI_LESSONS[i];
      }
    }
    return MINI_LESSONS[0];
  }

  function matchMiniLessonsForProfile(profile) {
    var reasonsById = Object.create(null);
    var priorityById = Object.create(null);

    function flag(lesson, priority, reason) {
      if (!lesson) return;
      if (!reasonsById[lesson.id]) reasonsById[lesson.id] = [];
      if (reason && reasonsById[lesson.id].indexOf(reason) < 0) reasonsById[lesson.id].push(reason);
      if (!priorityById[lesson.id] || priority > priorityById[lesson.id]) priorityById[lesson.id] = priority;
    }

    if (profile && typeof profile === 'object') {
      // Priority 3: Active teacher alerts (2 failed micro-lesson cycles -> stalled skill)
      if (Array.isArray(profile.needsTeacherQueue)) {
        profile.needsTeacherQueue.forEach(function (al) {
          if (!al) return;
          var ml = findMiniLessonForSkill(al.skillCode, al.step, al.strand);
          flag(ml, 3, 'Stalled skill alert: Step ' + (al.step || '?') + ' · ' + (al.skillName || al.skillCode || 'Check-in needed'));
        });
      }
      // Priority 2: Repeated skill cycles (>= 1 cycle) or repeated misses in attempt history
      if (profile.skillCycles && typeof profile.skillCycles === 'object') {
        Object.keys(profile.skillCycles).forEach(function (key) {
          var cycles = Number(profile.skillCycles[key]) || 0;
          if (cycles < 1) return;
          var parts = key.split(':');
          var st = Number(String(parts[0] || '').replace(/^step/i, '')) || 0;
          var sc = parts.slice(1).join(':');
          var ml = findMiniLessonForSkill(sc, st, '');
          flag(ml, cycles >= 2 ? 3 : 2, 'Needs reinforcement (' + cycles + ' lesson ' + (cycles === 1 ? 'cycle' : 'cycles') + ' on ' + sc + ')');
        });
      }
      if (Array.isArray(profile.attemptHistory)) {
        var missCounts = Object.create(null);
        profile.attemptHistory.forEach(function (h) {
          if (!h || h.practice || h.correct) return;
          var k = (h.step || '') + '|' + (h.skillCode || '') + '|' + (h.strand || '');
          missCounts[k] = (missCounts[k] || 0) + 1;
        });
        Object.keys(missCounts).forEach(function (k) {
          if (missCounts[k] < 2) return;
          var parts = k.split('|');
          var ml = findMiniLessonForSkill(parts[1], Number(parts[0]) || 0, parts[2]);
          flag(ml, 2, 'Repeated misses (' + missCounts[k] + ') on ' + (parts[1] || ('Step ' + parts[0])));
        });
      }
      // Priority 1: Current step alignment
      var curStep = Number(profile.currentStep) || 0;
      if (curStep >= 1) {
        MINI_LESSONS.forEach(function (ml) {
          if (ml.steps.indexOf(curStep) >= 0 && !priorityById[ml.id]) {
            flag(ml, 1, 'Matches current Step ' + curStep);
          }
        });
      }
    }

    return MINI_LESSONS.map(function (ml) {
      var pri = priorityById[ml.id] || 0;
      return {
        lesson: ml,
        stalled: pri >= 2,
        currentStepMatch: pri === 1,
        priority: pri,
        reasons: reasonsById[ml.id] || [],
      };
    }).sort(function (a, b) {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return a.lesson.order - b.lesson.order;
    });
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Zero-script (script-src 'none', connect-src 'none') standalone printable 5-minute lesson HTML export.
  function buildPrintableMiniLessonHtml(lessonOrId, options) {
    var lesson = typeof lessonOrId === 'string' ? getMiniLessonById(lessonOrId) : lessonOrId;
    if (!lesson || typeof lesson !== 'object') return '';
    var opts = options || {};
    var learnerLabel = String(opts.learnerCode || 'Small Group / Reader').slice(0, 60);
    var stalledNote = String(opts.stalledReason || '').slice(0, 180);
    var dateLabel = String(opts.date || new Date().toISOString().slice(0, 10)).slice(0, 32);
    var stepList = Array.isArray(lesson.steps) && lesson.steps.length
      ? (lesson.steps.length === 1 ? ('Step ' + lesson.steps[0]) : ('Steps ' + lesson.steps[0] + '–' + lesson.steps[lesson.steps.length - 1]))
      : 'Guided Pathway';

    var weDoItems = (lesson.weDo && Array.isArray(lesson.weDo.prompts) ? lesson.weDo.prompts : [])
      .map(function (p) { return '<li>' + escHtml(p) + '</li>'; })
      .join('');

    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">',
      '<meta name="referrer" content="no-referrer">',
      '<title>5-Minute Mini-Lesson: ' + escHtml(lesson.title) + '</title>',
      '<style>',
      '*{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#ffffff;margin:0;padding:24px;line-height:1.45;font-size:14px}',
      '.sheet{max-width:820px;margin:0 auto;border:2px solid #0f766e;border-radius:12px;padding:20px 24px}',
      '.head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:2px solid #cbd5e1;padding-bottom:12px;margin-bottom:14px}',
      'h1{margin:0 0 4px;font-size:20px;color:#0f172a}',
      '.meta{font-size:12px;color:#334155;margin:0}',
      '.tag{display:inline-block;padding:3px 9px;border-radius:99px;background:#e6f4f1;color:#0f5132;font-weight:700;font-size:12px;margin-right:6px}',
      '.alert{background:#fff7ed;border:1px solid #c2410c;color:#7c2d12;border-radius:8px;padding:8px 12px;margin:0 0 12px;font-size:13px}',
      '.obj{background:#f8fafc;border-left:4px solid #0f766e;padding:9px 12px;margin:0 0 14px}',
      '.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
      '.block{border:1px solid #cbd5e1;border-radius:10px;padding:11px 13px;background:#ffffff;break-inside:avoid}',
      '.block h2{margin:0 0 6px;font-size:14px;color:#0f766e;text-transform:uppercase;letter-spacing:.02em}',
      '.model{background:#f1f5f9;border-radius:6px;padding:7px 9px;font-family:ui-monospace,Consolas,monospace;font-size:12.5px;margin:6px 0}',
      '.key{background:#f0fdf4;border:1px solid #86efac;border-radius:6px;padding:7px 9px;margin-top:6px;font-size:13px}',
      'ul,ol{margin:6px 0 6px 18px;padding:0}li{margin-bottom:4px}',
      '.scaffolds{margin-top:12px;border:1px solid #cbd5e1;border-radius:10px;padding:11px 13px;background:#f8fafc;break-inside:avoid}',
      '.scaffolds h2{margin:0 0 6px;font-size:14px;color:#1e3a8a}',
      '.foot{margin-top:14px;font-size:11.5px;color:#475569;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-top:1px solid #cbd5e1;padding-top:8px}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,.sheet,.head,.tag,.alert,.obj,.block,.model,.key,.scaffolds,.foot{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}',
      '@media print{body{padding:0}.sheet{border:1px solid #334155;border-radius:0;padding:14px 16px}@page{margin:0.45in}}',
      '@media (max-width:640px){.grid{grid-template-columns:1fr}}',
      '</style>',
      '</head>',
      '<body>',
      '<main>',
      '<article class="sheet">',
      '<header class="head">',
      '<div>',
      '<span class="tag">' + escHtml(lesson.targetSkillTag) + '</span>',
      '<span class="tag">' + escHtml(stepList) + ' · ' + escHtml(lesson.durationMinutes || 5) + ' Min</span>',
      '<h1>' + escHtml(lesson.title) + '</h1>',
      '<p class="meta">Group / Learner: <strong>' + escHtml(learnerLabel) + '</strong> &nbsp;|&nbsp; Date: ' + escHtml(dateLabel) + ' &nbsp;|&nbsp; Strand: ' + escHtml(lesson.strand) + '</p>',
      '</div>',
      '</header>',
      stalledNote ? ('<p class="alert"><strong>Priority Match:</strong> ' + escHtml(stalledNote) + '</p>') : '',
      '<div class="obj"><strong>Objective:</strong> ' + escHtml(lesson.objective) + '</div>',
      '<div class="grid">',
      '<section class="block">',
      '<h2>' + escHtml(lesson.warmUp.title) + '</h2>',
      '<p>' + escHtml(lesson.warmUp.script) + '</p>',
      '<p><strong>Prompt:</strong> ' + escHtml(lesson.warmUp.prompt) + '</p>',
      '<p class="meta"><strong>Materials:</strong> ' + escHtml(lesson.warmUp.materials) + '</p>',
      '</section>',
      '<section class="block">',
      '<h2>' + escHtml(lesson.iDo.title) + '</h2>',
      '<p>' + escHtml(lesson.iDo.script) + '</p>',
      '<div class="model">' + escHtml(lesson.iDo.boardModel) + '</div>',
      '<p><strong>Think-Aloud:</strong> &ldquo;' + escHtml(lesson.iDo.thinkAloud) + '&rdquo;</p>',
      '</section>',
      '<section class="block">',
      '<h2>' + escHtml(lesson.weDo.title) + '</h2>',
      '<p>' + escHtml(lesson.weDo.script) + '</p>',
      '<ol>' + weDoItems + '</ol>',
      '<p class="meta"><strong>Corrective Cue:</strong> ' + escHtml(lesson.weDo.correctiveCue) + '</p>',
      '</section>',
      '<section class="block">',
      '<h2>' + escHtml(lesson.youDo.title) + '</h2>',
      '<p>' + escHtml(lesson.youDo.script) + '</p>',
      '<p><strong>Exit Check:</strong> ' + escHtml(lesson.youDo.exitItem) + '</p>',
      '<div class="key"><strong>Answer Key:</strong> ' + escHtml(lesson.youDo.answerKey) + '<br><strong>Look-For:</strong> ' + escHtml(lesson.youDo.masteryLookFor) + '</div>',
      '</section>',
      '</div>',
      '<section class="scaffolds">',
      '<h2>Multilingual &amp; UDL Scaffolds</h2>',
      '<ul>',
      '<li><strong>Multilingual / L1 Bridge:</strong> ' + escHtml(lesson.scaffolds.multilingual) + '</li>',
      '<li><strong>UDL Representation:</strong> ' + escHtml(lesson.scaffolds.udlRepresentation) + '</li>',
      '<li><strong>UDL Expression:</strong> ' + escHtml(lesson.scaffolds.udlExpression) + '</li>',
      '<li><strong>Stretch Extension:</strong> ' + escHtml(lesson.scaffolds.extension) + '</li>',
      '</ul>',
      '</section>',
      '<footer class="foot">',
      '<span>Informal 5-minute teacher-led intervention lesson · Offline printable HTML (zero scripts, zero network calls).</span>',
      '<span>Lesson ID: ' + escHtml(lesson.id) + '</span>',
      '</footer>',
      '</article>',
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  // ==================== 8. AUTO-ASSIGNED PRINTABLE SKILL PRACTICE PACKET GENERATOR ====================
  // Maps missed strands / weak skills from a learner profile (or teacher selection) to a targeted
  // zero-script, CSP-closed printable HTML Student Practice Packet + page-broken Teacher Answer Key.
  var PRACTICE_STRAND_ORDER = ['wordStudy', 'grammar', 'comprehension'];
  var PRACTICE_STRAND_META = {
    wordStudy: { key: 'wordStudy', label: 'Word Study & Morphology', cbmHint: 'Decode prefixes, roots, and suffixes in context.' },
    grammar: { key: 'grammar', label: 'Grammar & Academic Syntax', cbmHint: 'Combine clauses cleanly and check subject-verb agreement.' },
    comprehension: { key: 'comprehension', label: 'Comprehension & Text Evidence', cbmHint: 'Anchor inferences directly to exact numbered sentences.' },
  };

  function mapSkillToPracticeStrand(skillCode, strand) {
    var code = String(skillCode || '').trim().toLowerCase();
    var str = String(strand || '').trim().toLowerCase();
    if (/^(?:pu_complete_clause|pu_clause_boundary|pu_sva_prep|pu_transition_contrast|pu_subordinate_cause|pu_modifier_clarity|pu_cohesion_concession|pu_parallelism|pu_semicolon_conj_adv|pu_concise_academic|pu_colon_elaboration|pu_hedging_precision|build_|clause_|syntax_)/.test(code)) {
      return 'grammar';
    }
    if (/^(?:pu_main_idea|pu_evidence_match|pu_inference|pu_author_purpose|pu_eval_argument|pu_cross_text|infer_|cross_)/.test(code) || str === 'comprehension') {
      return 'comprehension';
    }
    if (/^(?:pu_prefix_|pu_root_|pu_greek_|pu_suffix_|pu_multi_morpheme|pu_vocab_|pu_context_vocab)/.test(code) || str === 'vocabulary' || str === 'phonics' || str === 'phonological') {
      return 'wordStudy';
    }
    if (str === 'fluency') return 'grammar';
    if (str === 'structural') return 'wordStudy';
    return '';
  }

  function recommendPracticeStrandsForProfile(profile, options) {
    var opts = options || {};
    var counts = { wordStudy: 0, grammar: 0, comprehension: 0 };
    var weakSkills = [];
    var reasons = [];
    var seenSkill = Object.create(null);

    function addWeak(strandKey, skillCode, weight, reason) {
      if (!strandKey || !PRACTICE_STRAND_META[strandKey]) return;
      counts[strandKey] = (counts[strandKey] || 0) + (weight || 1);
      if (skillCode && !seenSkill[skillCode]) {
        seenSkill[skillCode] = true;
        weakSkills.push({ strand: strandKey, skillCode: skillCode });
      }
      if (reason && reasons.indexOf(reason) < 0) reasons.push(reason);
    }

    if (profile && typeof profile === 'object') {
      if (Array.isArray(profile.needsTeacherQueue)) {
        profile.needsTeacherQueue.forEach(function (al) {
          if (!al) return;
          var stKey = mapSkillToPracticeStrand(al.skillCode, al.strand);
          addWeak(stKey || 'wordStudy', al.skillCode, 3, 'Teacher alert on ' + (al.skillName || al.skillCode || stKey));
        });
      }
      if (profile.skillCycles && typeof profile.skillCycles === 'object') {
        Object.keys(profile.skillCycles).forEach(function (k) {
          var cyc = Number(profile.skillCycles[k]) || 0;
          if (cyc < 1) return;
          var parts = k.split(':');
          var sc = parts.slice(1).join(':');
          var stKey = mapSkillToPracticeStrand(sc, '');
          addWeak(stKey || 'wordStudy', sc, cyc >= 2 ? 3 : 2, 'Needs reinforcement on ' + sc);
        });
      }
      if (Array.isArray(profile.attemptHistory)) {
        profile.attemptHistory.forEach(function (h) {
          if (!h || h.practice || h.correct) return;
          var stKey = mapSkillToPracticeStrand(h.skillCode, h.strand);
          addWeak(stKey, h.skillCode, 1, 'Missed item in ' + (PRACTICE_STRAND_META[stKey] ? PRACTICE_STRAND_META[stKey].label : 'practice'));
        });
      }
    }

    var explicitStrands = Array.isArray(opts.strands)
      ? opts.strands.filter(function (s) { return !!PRACTICE_STRAND_META[s]; })
      : [];
    var detected = PRACTICE_STRAND_ORDER.filter(function (k) { return counts[k] > 0; }).sort(function (a, b) {
      return counts[b] - counts[a];
    });
    var autoAssigned = explicitStrands.length === 0 && detected.length > 0;
    var targetStrands = explicitStrands.length
      ? explicitStrands.slice()
      : (detected.length ? detected : PRACTICE_STRAND_ORDER.slice());

    var rawStep = Number(opts.step || (profile && profile.currentStep) || 11);
    var targetStep = rawStep >= 11 && rawStep <= 16 ? Math.round(rawStep) : 11;

    var chosenPassages = [];
    if (opts.passage && typeof opts.passage === 'object') {
      chosenPassages.push(opts.passage);
    } else if (opts.passageId) {
      var byId = getHiLoPassageById(opts.passageId);
      if (byId) chosenPassages.push(byId);
    }
    var stepPool = getHiLoPassages({ step: targetStep });
    if (!chosenPassages.length && stepPool.length) {
      var skillSet = Object.create(null);
      weakSkills.forEach(function (w) { skillSet[w.skillCode] = true; });
      var best = stepPool.slice().sort(function (a, b) {
        var scoreA = [a.wordStudy, a.grammar, a.comprehension].reduce(function (acc, it) {
          return acc + (skillSet[it.skillCode] ? 2 : 0);
        }, 0);
        var scoreB = [b.wordStudy, b.grammar, b.comprehension].reduce(function (acc, it) {
          return acc + (skillSet[it.skillCode] ? 2 : 0);
        }, 0);
        return scoreB - scoreA;
      });
      chosenPassages.push(best[0]);
    }
    if (!chosenPassages.length && HILO_PASSAGES.length) chosenPassages.push(HILO_PASSAGES[0]);

    var matchedLessons = typeof matchMiniLessonsForProfile === 'function' && profile
      ? matchMiniLessonsForProfile(profile)
      : [];
    var primaryMiniLesson = (matchedLessons[0] && matchedLessons[0].lesson) ||
      findMiniLessonForSkill(weakSkills[0] ? weakSkills[0].skillCode : '', targetStep, targetStrands[0] === 'comprehension' ? 'comprehension' : 'structural');

    return {
      learnerCode: String(opts.learnerCode || (profile && profile.learnerCode) || 'Reader').slice(0, 60),
      step: targetStep,
      autoAssigned: autoAssigned,
      targetStrands: targetStrands,
      strandCounts: counts,
      weakSkills: weakSkills,
      reasons: reasons.length ? reasons : ['Comprehensive Reading Studio skill review across selected strands (Step ' + targetStep + ').'],
      passages: chosenPassages,
      miniLesson: primaryMiniLesson,
    };
  }

  // Zero-script (script-src 'none', connect-src 'none') standalone printable HTML Student Skill Practice Packet
  // with targeted strand mini-drills, guided Hi-Lo passage, and a separate page-broken Teacher Answer Key.
  function buildPrintableSkillPracticePacketHtml(options) {
    var opts = options || {};
    var plan = recommendPracticeStrandsForProfile(opts.profile || null, opts);
    var passage = plan.passages[0] || HILO_PASSAGES[0];
    var learnerLabel = String(opts.learnerCode || plan.learnerCode || 'Student').slice(0, 60);
    var dateLabel = String(opts.date || new Date().toISOString().slice(0, 10)).slice(0, 32);
    var teacherNote = String(opts.teacherNote || '').slice(0, 240);
    var letters = ['A', 'B', 'C', 'D'];

    var strandPills = plan.targetStrands.map(function (stKey) {
      var meta = PRACTICE_STRAND_META[stKey];
      return '<span class="tag">' + escHtml(meta ? meta.label : stKey) + '</span>';
    }).join('');

    var stdPills = (passage.standardTags || []).map(function (tag) {
      return '<span class="tag tag-std">' + escHtml(tag) + '</span>';
    }).join('');

    var passageLines = (passage.sentences || []).map(function (sent, idx) {
      return '<p class="sent"><span class="snum">(' + (idx + 1) + ')</span> ' + escHtml(sent) + '</p>';
    }).join('\n');

    var studentSections = [];
    var answerKeySections = [];

    if (plan.targetStrands.indexOf('wordStudy') >= 0 && passage.wordStudy) {
      var ws = passage.wordStudy;
      var morphRows = (ws.morphemes || []).map(function (m) {
        return '<tr><td><strong>' + escHtml(m.part) + '</strong></td><td>' + escHtml(m.role) + '</td><td class="write-cell">&nbsp;</td></tr>';
      }).join('');
      var wsChoices = (ws.choices || []).map(function (ch, idx) {
        return '<li><span class="opt">' + letters[idx] + '.</span> ' + escHtml(ch) + '</li>';
      }).join('');
      var wsCheckChoices = (ws.microLesson && ws.microLesson.checkChoices ? ws.microLesson.checkChoices : []).map(function (ch, idx) {
        return '<li><span class="opt">' + letters[idx] + '.</span> ' + escHtml(ch) + '</li>';
      }).join('');

      studentSections.push([
        '<section class="drill-block" data-packet-strand="wordStudy">',
        '<h2>1. Word Study Mini-Drill &mdash; ' + escHtml(ws.skillName) + '</h2>',
        '<p class="meta">Standard: ' + escHtml(ws.standardTag) + ' &middot; Target Word: <strong>' + escHtml(ws.targetWord) + '</strong></p>',
        '<p class="strategy"><strong>Strategy Cue:</strong> ' + escHtml(ws.visualCue) + '</p>',
        '<p><strong>Part A. Break down the word parts</strong> (write each part’s meaning in your own words):</p>',
        '<table class="morph-table" aria-label="Word part morphology breakdown"><thead><tr><th scope="col">Word Part</th><th scope="col">Role</th><th scope="col">Meaning (Student Response)</th></tr></thead><tbody>' + morphRows + '</tbody></table>',
        '<p><strong>Part B. Apply in context:</strong> ' + escHtml(ws.prompt) + '</p>',
        '<p class="stim">' + escHtml(ws.stimulus) + '</p>',
        '<ol class="choices">' + wsChoices + '</ol>',
        '<p><strong>Part C. Transfer Check:</strong> ' + escHtml(ws.microLesson.checkPrompt) + ' <em>(' + escHtml(ws.microLesson.checkStimulus) + ')</em></p>',
        '<ol class="choices">' + wsCheckChoices + '</ol>',
        '</section>',
      ].join('\n'));

      var wsMorphKey = (ws.morphemes || []).map(function (m) {
        return m.part + ' (' + m.role + ') = ' + m.meaning;
      }).join(' | ');
      answerKeySections.push([
        '<section class="key-block" data-key-strand="wordStudy">',
        '<h3>Word Study Answer Key (' + escHtml(ws.standardTag) + ')</h3>',
        '<ul>',
        '<li><strong>Part A (Morphemes):</strong> ' + escHtml(wsMorphKey) + '</li>',
        '<li><strong>Part B (Context Choice):</strong> ' + escHtml(letters[ws.answer] + '. ' + ws.choices[ws.answer]) + '</li>',
        '<li><strong>Part C (Transfer Check):</strong> ' + escHtml(letters[ws.microLesson.checkAnswer] + '. ' + ws.microLesson.checkChoices[ws.microLesson.checkAnswer]) + '</li>',
        '<li><strong>3-Step Error-Branching Re-Teach Cue:</strong> ' + escHtml(ws.guidedHint + ' Rule: ' + ws.microLesson.ruleBody) + '</li>',
        '</ul>',
        '</section>',
      ].join('\n'));
    }

    if (plan.targetStrands.indexOf('grammar') >= 0 && passage.grammar) {
      var gr = passage.grammar;
      var chunkChips = (gr.shuffledChunks || []).map(function (ch) {
        return '<span class="chunk-chip">' + escHtml(ch) + '</span>';
      }).join(' ');
      var grChoices = (gr.choices || []).map(function (ch, idx) {
        return '<li><span class="opt">' + letters[idx] + '.</span> ' + escHtml(ch) + '</li>';
      }).join('');
      var grCheckChoices = (gr.microLesson && gr.microLesson.checkChoices ? gr.microLesson.checkChoices : []).map(function (ch, idx) {
        return '<li><span class="opt">' + letters[idx] + '.</span> ' + escHtml(ch) + '</li>';
      }).join('');

      studentSections.push([
        '<section class="drill-block" data-packet-strand="grammar">',
        '<h2>2. Grammar &amp; Academic Syntax Mini-Drill &mdash; ' + escHtml(gr.skillName) + '</h2>',
        '<p class="meta">Standard: ' + escHtml(gr.standardTag) + '</p>',
        '<p class="strategy"><strong>Pattern Cue:</strong> ' + escHtml(gr.visualCue) + '</p>',
        '<p><strong>Part A. Combine the base ideas into one clean academic sentence</strong> (choose the fitting clause chunks and leave out the distractor):</p>',
        '<p class="stim">Base ideas: ' + escHtml((gr.baseSentences || []).join(' ')) + '</p>',
        '<div class="chunk-bank">' + chunkChips + '</div>',
        '<div class="write-line"></div><div class="write-line"></div>',
        '<p><strong>Part B. Syntax Verification:</strong> ' + escHtml(gr.prompt) + '</p>',
        '<ol class="choices">' + grChoices + '</ol>',
        '<p><strong>Part C. Quick Syntax Check:</strong> ' + escHtml(gr.microLesson.checkPrompt) + ' <em>(' + escHtml(gr.microLesson.checkStimulus) + ')</em></p>',
        '<ol class="choices">' + grCheckChoices + '</ol>',
        '</section>',
      ].join('\n'));

      answerKeySections.push([
        '<section class="key-block" data-key-strand="grammar">',
        '<h3>Grammar &amp; Syntax Answer Key (' + escHtml(gr.standardTag) + ')</h3>',
        '<ul>',
        '<li><strong>Part A (Model Combined Sentence):</strong> ' + escHtml(gr.combinedModel) + ' <em>(Distractor omitted: "' + escHtml(gr.distractorChunk || '') + '")</em></li>',
        '<li><strong>Part B (Syntax Choice):</strong> ' + escHtml(letters[gr.answer] + '. ' + gr.choices[gr.answer]) + '</li>',
        '<li><strong>Part C (Quick Check):</strong> ' + escHtml(letters[gr.microLesson.checkAnswer] + '. ' + gr.microLesson.checkChoices[gr.microLesson.checkAnswer]) + '</li>',
        '<li><strong>3-Step Error-Branching Re-Teach Cue:</strong> ' + escHtml(gr.guidedHint + ' Rule: ' + gr.microLesson.ruleBody) + '</li>',
        '</ul>',
        '</section>',
      ].join('\n'));
    }

    if (plan.targetStrands.indexOf('comprehension') >= 0 && passage.comprehension) {
      var cp = passage.comprehension;
      var cpChoices = (cp.choices || []).map(function (ch, idx) {
        return '<li><span class="opt">' + letters[idx] + '.</span> ' + escHtml(ch) + '</li>';
      }).join('');
      var cpCheckChoices = (cp.microLesson && cp.microLesson.checkChoices ? cp.microLesson.checkChoices : []).map(function (ch, idx) {
        return '<li><span class="opt">' + letters[idx] + '.</span> ' + escHtml(ch) + '</li>';
      }).join('');

      studentSections.push([
        '<section class="drill-block" data-packet-strand="comprehension">',
        '<h2>3. Comprehension &amp; Text Evidence Mini-Drill &mdash; ' + escHtml(cp.skillName) + '</h2>',
        '<p class="meta">Standard: ' + escHtml(cp.standardTag) + '</p>',
        '<p class="strategy"><strong>Reading Strategy:</strong> ' + escHtml(cp.visualCue) + '</p>',
        '<p><strong>Part A. Cite Exact Text Evidence:</strong> ' + escHtml(cp.evidencePrompt) + ' Write the sentence number from the passage above and explain in one line how it supports your answer:</p>',
        '<p class="meta">Sentence #: ______</p>',
        '<div class="write-line"></div>',
        '<p><strong>Part B. Evidence-Based Inference:</strong> ' + escHtml(cp.prompt) + '</p>',
        '<ol class="choices">' + cpChoices + '</ol>',
        '<p><strong>Part C. Follow-Up Check:</strong> ' + escHtml(cp.microLesson.checkPrompt) + ' <em>(' + escHtml(cp.microLesson.checkStimulus) + ')</em></p>',
        '<ol class="choices">' + cpCheckChoices + '</ol>',
        '</section>',
      ].join('\n'));

      var evIdx = typeof cp.evidenceSentenceIndex === 'number' ? cp.evidenceSentenceIndex : 0;
      var evSentence = (passage.sentences && passage.sentences[evIdx]) || '';
      answerKeySections.push([
        '<section class="key-block" data-key-strand="comprehension">',
        '<h3>Comprehension &amp; Evidence Answer Key (' + escHtml(cp.standardTag) + ')</h3>',
        '<ul>',
        '<li><strong>Part A (Exact Evidence Sentence):</strong> Sentence ' + (evIdx + 1) + ' &mdash; &ldquo;' + escHtml(evSentence) + '&rdquo;</li>',
        '<li><strong>Part B (Inference Choice):</strong> ' + escHtml(letters[cp.answer] + '. ' + cp.choices[cp.answer]) + '</li>',
        '<li><strong>Part C (Follow-Up Check):</strong> ' + escHtml(letters[cp.microLesson.checkAnswer] + '. ' + cp.microLesson.checkChoices[cp.microLesson.checkAnswer]) + '</li>',
        '<li><strong>3-Step Error-Branching Re-Teach Cue:</strong> ' + escHtml(cp.guidedHint + ' Rule: ' + cp.microLesson.ruleBody) + '</li>',
        '</ul>',
        '</section>',
      ].join('\n'));
    }

    var miniLessonNote = plan.miniLesson
      ? ('Recommended 5-Minute Teacher Mini-Lesson: ' + plan.miniLesson.order + '. ' + plan.miniLesson.title + ' (' + plan.miniLesson.targetSkillTag + ')')
      : '';

    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Skill Practice Packet: ' + escHtml(passage.title) + '</title>',
      '<style>',
      '*{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#ffffff;margin:0;padding:22px;line-height:1.5;font-size:14px}',
      '.packet{max-width:820px;margin:0 auto}',
      '.head{border-bottom:2px solid #0f766e;padding-bottom:12px;margin-bottom:14px}',
      'h1{margin:6px 0 4px;font-size:21px;color:#0f172a}',
      'h2{margin:0 0 6px;font-size:16px;color:#0f766e}',
      'h3{margin:0 0 6px;font-size:14.5px;color:#1e3a8a}',
      '.meta{font-size:12.5px;color:#334155;margin:3px 0 6px}',
      '.tag{display:inline-block;padding:3px 9px;border-radius:99px;background:#e6f4f1;color:#0f5132;font-weight:700;font-size:12px;margin:0 6px 5px 0}',
      '.tag-std{background:#eff6ff;color:#1e3a8a}',
      '.rationale{background:#fff7ed;border-left:4px solid #c2410c;padding:8px 12px;margin:0 0 12px;font-size:13px}',
      '.passage{border:1.5px solid #94a3b8;border-radius:10px;padding:13px 16px;margin-bottom:14px;background:#f8fafc}',
      '.sent{margin:0 0 7px}.snum{font-weight:700;color:#0f766e;margin-right:4px}',
      '.drill-block{border:1px solid #cbd5e1;border-radius:10px;padding:12px 15px;margin-bottom:13px;break-inside:avoid}',
      '.strategy{background:#f0fdf4;border-left:4px solid #0f766e;padding:6px 10px;margin:6px 0 9px;font-size:13px}',
      '.stim{background:#f1f5f9;border-radius:6px;padding:7px 10px;margin:6px 0;font-size:13.5px}',
      '.morph-table{width:100%;border-collapse:collapse;margin:8px 0 10px;font-size:13px}',
      '.morph-table th,.morph-table td{border:1px solid #94a3b8;padding:6px 8px;text-align:left}',
      '.morph-table th{background:#f1f5f9}.write-cell{min-width:220px;height:28px}',
      '.chunk-bank{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px}',
      '.chunk-chip{border:1px dashed #475569;border-radius:6px;padding:4px 8px;background:#ffffff;font-size:13px}',
      '.write-line{border-bottom:1px solid #475569;height:26px;margin:6px 0}',
      '.choices{list-style:none;margin:6px 0 10px;padding:0}.choices li{margin:4px 0}.opt{font-weight:700;margin-right:5px}',
      '.page-break{page-break-before:always;break-before:page;border-top:3px double #1e3a8a;margin-top:26px;padding-top:16px}',
      '.key-block{border:1px solid #bfdbfe;background:#f8fafc;border-radius:10px;padding:11px 14px;margin-bottom:11px;break-inside:avoid}',
      '.key-block ul{margin:4px 0 0 18px;padding:0}.key-block li{margin-bottom:4px}',
      '.foot{margin-top:14px;font-size:11.5px;color:#475569;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-top:1px solid #cbd5e1;padding-top:8px}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,.head,.tag,.rationale,.passage,.drill-block,.strategy,.stim,.morph-table th,.morph-table td,.chunk-chip,.key-block,.foot{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}',
      '@media print{body{padding:0}.page-break{border-top:none;margin-top:0;padding-top:0}@page{margin:0.45in}}',
      '</style>',
      '</head>',
      '<body>',
      '<main>',
      '<article class="packet" data-skill-practice-packet="true" data-passage-id="' + escHtml(passage.id) + '">',
      '<header class="head">',
      '<div>' + strandPills + stdPills + '</div>',
      '<h1>Targeted Skill Practice Packet: ' + escHtml(passage.title) + '</h1>',
      '<p class="meta">Student: <strong>' + escHtml(learnerLabel) + '</strong> &nbsp;|&nbsp; Date: ' + escHtml(dateLabel) + ' &nbsp;|&nbsp; Step ' + escHtml(passage.step) + ' (' + escHtml(passage.track) + ') &nbsp;|&nbsp; Topic: ' + escHtml(passage.topic) + '</p>',
      '</header>',
      '<p class="rationale"><strong>' + (plan.autoAssigned ? 'Auto-Assigned Focus:' : 'Assigned Focus:') + '</strong> ' + escHtml(plan.reasons.join(' · ')) + (teacherNote ? (' | Note: ' + escHtml(teacherNote)) : '') + '</p>',
      '<section class="passage" aria-label="Guided reading passage">',
      '<h2>Guided Reading Passage &mdash; ' + escHtml(passage.title) + ' (' + escHtml(passage.wordCount) + ' words)</h2>',
      passageLines,
      '</section>',
      studentSections.join('\n'),
      '<section class="answer-key page-break" data-teacher-answer-key="true" aria-label="Teacher Answer Key">',
      '<header class="head">',
      '<span class="tag tag-std">TEACHER ANSWER KEY &mdash; DETACH BEFORE COPYING FOR STUDENTS</span>',
      '<h1>Answer Key &amp; Re-Teach Guide: ' + escHtml(passage.title) + '</h1>',
      '<p class="meta">Student: <strong>' + escHtml(learnerLabel) + '</strong> &nbsp;|&nbsp; Step ' + escHtml(passage.step) + ' &nbsp;|&nbsp; Passage ID: ' + escHtml(passage.id) + '</p>',
      '</header>',
      miniLessonNote ? ('<p class="strategy"><strong>' + escHtml(miniLessonNote) + '</strong></p>') : '',
      answerKeySections.join('\n'),
      '<footer class="foot">',
      '<span>Offline printable Skill Practice Packet &middot; Zero scripts, zero external URLs, zero browser storage.</span>',
      '<span>AlloFlow Guided Reading Studio (Steps 11–16)</span>',
      '</footer>',
      '</section>',
      '</article>',
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  function getPowerUpItemsForStep(step) {
    var s = Math.round(Number(step) || 11);
    if (s < 11 || s > 16) return [];
    return POWERUP_ITEMS.concat(POWERUP_EXTRA_ITEMS).filter(function (it) { return it.step === s; });
  }

  function buildCelebrationVignetteSvg(doc, step, kind, isCardsSkin) {
    if (!doc || typeof doc.createElementNS !== 'function') return null;
    var s = Math.max(1, Math.min(16, Math.round(Number(step) || 1)));
    if (s >= 11 || isCardsSkin) return null;
    var pal = WORLD_PALETTES[s] || WORLD_PALETTES[1];
    var ns = 'http://www.w3.org/2000/svg';
    var mk = function (tag, attrs, text) {
      var n = doc.createElementNS(ns, tag);
      if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      if (text != null) n.textContent = String(text);
      return n;
    };
    var svg = mk('svg', {
      viewBox: '0 0 132 104',
      class: 'pw-celebration-vignette',
      role: 'img',
      'aria-label': (kind === 'step' ? 'Milestone lantern celebration for ' : 'Unit lantern celebration for ') + pal.title
    });
    svg.appendChild(mk('rect', { x: 2, y: 2, width: 128, height: 100, rx: 16, fill: pal.sky, stroke: '#cbd5e1', 'stroke-width': 1.5 }));
    svg.appendChild(mk('ellipse', { cx: 66, cy: 104, rx: 72, ry: 28, fill: pal.hill1 }));
    svg.appendChild(mk('path', { d: 'M 24 84 Q 66 16 108 84', fill: 'none', stroke: '#0f766e', 'stroke-width': 2.5, 'stroke-dasharray': '5 4', opacity: 0.6 }));
    // Glowing Story Trail lantern medallion
    svg.appendChild(mk('circle', { cx: 66, cy: 52, r: 26, fill: '#fef08a', opacity: 0.72, class: 'pw-scene-glow' }));
    svg.appendChild(mk('rect', { x: 52, y: 34, width: 28, height: 34, rx: 8, fill: '#f59e0b', stroke: '#92400e', 'stroke-width': 2 }));
    svg.appendChild(mk('rect', { x: 57, y: 40, width: 18, height: 22, rx: 4, fill: '#fef9c3' }));
    svg.appendChild(mk('text', { x: 66, y: 56, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 'bold', fill: '#92400e' }, kind === 'step' ? '★' : '✓'));
    // Gentle floating sparkles (reduced-motion safe)
    [[26, 28], [104, 30], [34, 62], [98, 60]].forEach(function (pt, idx) {
      svg.appendChild(mk('circle', {
        cx: pt[0], cy: pt[1], r: idx % 2 === 0 ? 3.5 : 2.5,
        fill: '#f59e0b', class: 'pw-cel-sparkle'
      }));
    });
    return svg;
  }

  function balanceCapstoneChoices(cap, formOffset) {
    if (!cap || typeof cap !== 'object' || !Array.isArray(cap.questions)) return cap;
    var stepOffset = Math.abs((Number(cap.step) || 11) - 11);
    var offset = Number(formOffset) || 0;
    var mcIdx = 0;
    var questions = cap.questions.map(function (q, qi) {
      if (!q || q.kind === 'evidence_click' || !Array.isArray(q.choices) || q.choices.length < 2 ||
          !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) {
        return q ? Object.assign({}, q) : q;
      }
      var len = q.choices.length;
      var target = (stepOffset + offset + mcIdx) % len;
      mcIdx += 1;
      var correct = q.choices[q.answer];
      var distractors = [];
      for (var i = 0; i < len; i += 1) {
        if (i !== q.answer) distractors.push(q.choices[i]);
      }
      var mixed = shuffle(distractors, 'pu-cap:' + cap.step + ':' + (cap.form || '') + ':' + (cap.title || '') + ':' + qi);
      var ordered = [];
      var dPtr = 0;
      for (var p = 0; p < len; p += 1) {
        ordered.push(p === target ? correct : mixed[dPtr++]);
      }
      return Object.assign({}, q, { choices: ordered, answer: target });
    });
    return Object.assign({}, cap, {
      sentences: Array.isArray(cap.sentences) ? cap.sentences.slice() : cap.sentences,
      questions: questions,
    });
  }

  function getPowerUpCapstonesForStep(step) {
    var s = Math.round(Number(step) || 11);
    var out = [];
    if (POWERUP_CAPSTONES[s]) out.push(balanceCapstoneChoices(POWERUP_CAPSTONES[s], 0));
    if (POWERUP_ALT_CAPSTONES[s]) out.push(balanceCapstoneChoices(POWERUP_ALT_CAPSTONES[s], 1));
    return out;
  }

  var api = {
    buildCelebrationVignetteSvg: buildCelebrationVignetteSvg,
    getPowerUpCapstonesForStep: getPowerUpCapstonesForStep,
    getPowerUpItemsForStep: getPowerUpItemsForStep,
    VERSION: VERSION,
    POWERUP_MILESTONES: POWERUP_MILESTONES,
    POWERUP_PLACEMENT_ITEMS: POWERUP_PLACEMENT_ITEMS,
    getPlacementItemsForStep: getPlacementItemsForStep,
    POWERUP_ITEMS: POWERUP_ITEMS,
    POWERUP_CAPSTONES: POWERUP_CAPSTONES,
    WORLD_PALETTES: WORLD_PALETTES,
    getPowerUpMilestone: getPowerUpMilestone,
    getPowerUpCapstone: getPowerUpCapstone,
    getPowerUpCapstones: getPowerUpCapstones,
    generatePowerUpItemsForStep: generatePowerUpItemsForStep,
    buildWorldSceneSvg: buildWorldSceneSvg,
    // High School Hi-Lo Passages (30 full-year articles × 3 Lexia PowerUp strands = 90 items with 3-step error-branching scaffolding)
    HILO_PASSAGES: HILO_PASSAGES,
    getHiLoPassages: getHiLoPassages,
    getHiLoPassageById: getHiLoPassageById,
    getHiLoItemsForStep: getHiLoItemsForStep,
    evaluateHiLoMorphemes: evaluateHiLoMorphemes,
    evaluateHiLoSyntaxCombine: evaluateHiLoSyntaxCombine,
    // 16 Scripted 5-Minute Skill-Group Intervention Mini-Lessons (Lexia Lessons parity) + Zero-Script Printable HTML
    MINI_LESSONS: MINI_LESSONS,
    getMiniLessons: getMiniLessons,
    getMiniLessonById: getMiniLessonById,
    findMiniLessonForSkill: findMiniLessonForSkill,
    matchMiniLessonsForProfile: matchMiniLessonsForProfile,
    buildPrintableMiniLessonHtml: buildPrintableMiniLessonHtml,
    // Auto-Assigned Printable Skill Practice Packet Generator (Zero-Script Student Packet + Page-Broken Teacher Answer Key)
    recommendPracticeStrandsForProfile: recommendPracticeStrandsForProfile,
    buildPrintableSkillPracticePacketHtml: buildPrintableSkillPracticePacketHtml,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayPowerUp = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
