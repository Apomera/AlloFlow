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

  function makeMc(cfg) {
    var choices = shuffle([cfg.correct].concat(cfg.distractors.slice(0, 3)), cfg.id + ':mc');
    var gPair = shuffle([cfg.correct, cfg.distractors[0]], cfg.id + ':g');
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
        checkPrompt: 'Check understanding: ' + cfg.prompt,
        checkStimulus: cfg.stimulus,
        checkChoices: [cfg.correct, cfg.distractors[1] || cfg.distractors[0]],
        checkAnswer: 0,
      },
    };
  }

  // ==================== 1. SECONDARY POWERUP MILESTONES (STEPS 11-16) ====================
  var POWERUP_MILESTONES = [
    {
      step: 11,
      track: 'bridge',
      name: 'PowerUp Bridge I',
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
      name: 'PowerUp Bridge II',
      worldTitle: 'Latin Roots & Text Evidence',
      focus: 'Latin roots (rupt, struct, tract, port), subject-verb agreement across phrases, and text evidence.',
      diStudioHref: 'packets-grammar-teach.html',
      diStudioLabel: 'Launch 5-min Academic Syntax DI Script',
      diCue: 'Match the core subject to its verb by mentally crossing out prepositional phrases between them.',
      skillBuilderWords: ['disrupt', 'structure', 'extract', 'portable', 'contract', 'export'],
    },
    {
      step: 13,
      track: 'builder',
      name: 'PowerUp Builder I',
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
      name: 'PowerUp Builder II',
      worldTitle: 'Academic Vocabulary & Author Craft',
      focus: 'Domain-general Tier-2 vocabulary, transition cohesion, and analyzing author purpose and tone.',
      diStudioHref: 'packets-comprehension-teach.html',
      diStudioLabel: 'Launch 5-min Comprehension DI Script',
      diCue: 'Name the logical bridge a transition creates (contrast, cause, addition, concession).',
      skillBuilderWords: ['consequently', 'nevertheless', 'justify', 'interpret', 'establish', 'significant'],
    },
    {
      step: 15,
      track: 'stretch',
      name: 'PowerUp Stretch I',
      worldTitle: 'Disciplinary Morphemes & Argument',
      focus: 'Multi-morpheme academic words, parallel structure and modifiers, and evaluating claims vs evidence.',
      diStudioHref: 'packets-grammar-teach.html',
      diStudioLabel: 'Launch 5-min Argument & Syntax DI Script',
      diCue: 'Test whether a claim is backed by specific data or just restated opinion.',
      skillBuilderWords: ['substantiate', 'contradictory', 'unprecedented', 'methodology', 'empirical', 'corroborate'],
    },
    {
      step: 16,
      track: 'stretch',
      name: 'PowerUp Stretch II',
      worldTitle: 'Cross-Text Synthesis & Academic Fluency',
      focus: 'Synthesizing multiple sources, nuanced rhetorical grammar, and disciplined academic reading fluency.',
      diStudioHref: 'packets-comprehension-teach.html',
      diStudioLabel: 'Launch 5-min Synthesis DI Script',
      diCue: 'Compare where two sources agree, where their scope differs, and which evidence is strongest.',
      skillBuilderWords: ['synthesis', 'perspective', 'implication', 'criteria', 'hypothesis', 'distinction'],
    },
  ];

  // ==================== 2. 36 CURATED POWERUP ANCHOR ITEMS (6/STEP ACROSS WORD STUDY, SYNTAX, COMP) ====================
  var POWERUP_ITEMS = [
    // Step 11 (Bridge I)
    makeMc({ id: 'pu11_morph_1', step: 11, strand: 'structural', skillCode: 'pu_prefix_re', skillName: 'Prefix re- + Latin root', targetWord: 'reconstruct',
      prompt: 'How do the word parts in RECONSTRUCT build its meaning?', stimulus: 're- + con- + struct',
      correct: 'build together again', distractors: ['tear apart once', 'carry far away', 'write down quickly'],
      visualCue: '[re = again] + [struct = build]', guidedHint: 're- means again and struct means build.', ruleTitle: 'Peel Prefixes & Roots', ruleBody: 'Prefix re- (again) + root struct (build) = build again.' }),
    makeMc({ id: 'pu11_morph_2', step: 11, strand: 'vocabulary', skillCode: 'pu_prefix_dis', skillName: 'Prefix dis- meaning', targetWord: 'disrupt',
      prompt: 'In "Heavy snow may DISRUPT morning bus routes," what does DISRUPT mean?', stimulus: 'dis- (apart) + rupt (break)',
      correct: 'break up or interrupt normal flow', distractors: ['speed up smoothly', 'repair completely', 'measure carefully'],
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
      correct: 'Sealing window drafts lowers heating costs and improves classroom comfort.', distractors: ['Older schools should replace every desk each winter.', 'Weather-stripping only works during summer heat waves.', 'Heating fuel is measured in classroom windows.'],
      visualCue: 'Combine both sentences: lower fuel + higher comfort.', guidedHint: 'Look for the idea that covers ALL sentences, not just one detail.', ruleTitle: 'Central Idea Covers the Whole Excerpt', ruleBody: 'A central idea unites the key cause and result across sentences.' }),
    makeMc({ id: 'pu11_comp_2', step: 11, strand: 'vocabulary', skillCode: 'pu_context_vocab', skillName: 'Context Clues', targetWord: 'conserve',
      prompt: 'In "Motion sensors help schools CONSERVE electricity after hours," CONSERVE means:', stimulus: 'Motion sensors switch empty hallway lights off automatically.',
      correct: 'use carefully without wasting', distractors: ['generate with wind turbines', 'measure in volts', 'sell to neighbors'],
      visualCue: 'Turning off empty lights -> saving power.', guidedHint: 'Look at what motion sensors actually do in empty hallways.', ruleTitle: 'Use Cause-Effect Context Clues', ruleBody: 'Switching off unused lights explains conserving (saving) energy.' }),

    // Step 12 (Bridge II)
    makeMc({ id: 'pu12_morph_1', step: 12, strand: 'structural', skillCode: 'pu_root_tract', skillName: 'Latin root tract (pull)', targetWord: 'extract',
      prompt: 'Using root TRACT (pull/draw), what does EXTRACT mean?', stimulus: 'ex- (out) + tract (pull)',
      correct: 'pull or draw out from a source', distractors: ['push deeply inside', 'build into a tower', 'listen quietly'],
      visualCue: '[ex = out] + [tract = pull]', guidedHint: 'Think of tractor (pulls) and exit (out).', ruleTitle: 'Root TRACT = Pull or Draw', ruleBody: 'Prefix ex- (out) + tract (pull) means draw out.' }),
    makeMc({ id: 'pu12_morph_2', step: 12, strand: 'vocabulary', skillCode: 'pu_root_port', skillName: 'Latin root port (carry)', targetWord: 'export',
      prompt: 'Which word means "carry goods OUT of a region to sell elsewhere"?', stimulus: 'ex- (out) + port (carry)',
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
      correct: 'Native roots filter oil and grit from storm runoff before it enters storm drains.', distractors: ['Rain gardens look bright in neighborhood parks.', 'Many students enjoy sketching flowers during art class.', 'Storm drains are made of heavy iron grates.'],
      visualCue: 'Filter runoff before storm drains -> protects rivers.', guidedHint: 'Choose the fact that proves environmental water protection, not appearance.', ruleTitle: 'Strong Evidence Directly Proves the Claim', ruleBody: 'Evidence must connect logically to the exact claim.' }),
    makeMc({ id: 'pu12_comp_2', step: 12, strand: 'vocabulary', skillCode: 'pu_vocab_precise', skillName: 'Precision Academic Vocabulary', targetWord: 'feasible',
      prompt: 'In "Engineers checked whether a bike lane was FEASIBLE on the narrow bridge," FEASIBLE means:', stimulus: 'Can it realistically be built within the space and budget?',
      correct: 'practical and possible to carry out', distractors: ['painted bright yellow', 'completed last century', 'too dangerous to discuss'],
      visualCue: 'Space + budget check -> practical/possible.', guidedHint: 'Engineers test whether a design can actually work.', ruleTitle: 'Check Word Role in Academic Sentences', ruleBody: 'Feasible means achievable and practical under real constraints.' }),

    // Step 13 (Builder I)
    makeMc({ id: 'pu13_morph_1', step: 13, strand: 'structural', skillCode: 'pu_greek_chron', skillName: 'Greek root chron (time)', targetWord: 'chronological',
      prompt: 'What does presenting historical events in CHRONOLOGICAL order mean?', stimulus: 'chron (time) + log (order/study) + -ical',
      correct: 'arranged in time sequence from earliest to latest', distractors: ['sorted alphabetically by author name', 'grouped by continent on a map', 'ranked from longest to shortest chapter'],
      visualCue: '[chron = time]', guidedHint: 'Chron appears in chronicle and synchronize (same time).', ruleTitle: 'Greek Root CHRON = Time', ruleBody: 'Chronological order follows time from first event to last.' }),
    makeMc({ id: 'pu13_morph_2', step: 13, strand: 'vocabulary', skillCode: 'pu_greek_geo_bio', skillName: 'Greek Combining Forms', targetWord: 'biodegradable',
      prompt: 'Using Greek BIO (life) + DEGRADE (break down), a BIODEGRADABLE cup:', stimulus: 'bio + degrad + -able',
      correct: 'can be broken down naturally by living organisms', distractors: ['stays solid in landfills for centuries', 'is forged from stainless steel', 'glows in dark oceans'],
      visualCue: '[bio = life] + [degrade = break down] + [-able]', guidedHint: 'Combine life + break down + able to be.', ruleTitle: 'Decode Science Words with Greek Parts', ruleBody: 'Greek combining forms unlock dozens of STEM terms at once.' }),
    makeMc({ id: 'pu13_gram_1', step: 13, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_subordinate_cause', skillName: 'Subordinating Conjunctions', targetWord: 'Because',
      prompt: 'Choose the conjunction that shows CAUSE and EFFECT clearly.', stimulus: '_____ tidal marshes absorb wave energy, coastal roads flood less during storms.',
      sentenceBefore: '', sentenceAfter: ' tidal marshes absorb wave energy, coastal roads flood less during storms.',
      correct: 'Because', distractors: ['Unless', 'Although', 'Whereas'],
      visualCue: 'Cause (absorb energy) -> Effect (less flooding).', guidedHint: 'Marsh absorption directly causes reduced road flooding.', ruleTitle: 'Subordinating Conjunctions Signal Relationships', ruleBody: 'Because signals cause; although/whereas signal contrast.' }),
    makeMc({ id: 'pu13_gram_2', step: 13, strand: 'fluency', skillCode: 'pu_modifier_clarity', skillName: 'Clear Modifiers', targetWord: 'walking',
      prompt: 'Which revision eliminates the dangling modifier?', stimulus: 'Original: Walking past the pier, the lighthouse beacon flashed brightly.',
      correct: 'Walking past the pier, our class saw the lighthouse beacon flash brightly.', distractors: ['Walking past the pier, the bright beacon flashed at us.', 'Past the pier walking, the lighthouse flashed brightly.', 'The lighthouse beacon, walking past the pier, flashed brightly.'],
      visualCue: 'The person walking MUST come right after the comma.', guidedHint: 'A lighthouse cannot walk — put "our class" right after the comma.', ruleTitle: 'Place the True Subject After an Opening Phrase', ruleBody: 'Make sure the noun right after the comma is the one performing the opening action.' }),
    makeMc({ id: 'pu13_comp_1', step: 13, strand: 'comprehension', skillCode: 'pu_inference', skillName: 'Evidence-Based Inference', targetWord: 'inference',
      prompt: 'What can a reader reasonably infer from this observation?', stimulus: 'After the library extended weekday hours until 8 p.m., evening bus ridership on Route 4 rose 28% and study-room reservations doubled.',
      correct: 'Students and residents actively used the extra evening library hours.', distractors: ['Bus Route 4 stopped running on weekends.', 'The library removed all print books.', 'Daytime study rooms closed permanently.'],
      visualCue: 'Later hours -> +28% evening bus riders & 2x reservations.', guidedHint: 'Stick strictly to what the data directly implies.', ruleTitle: 'Ground Every Inference in Text Clues', ruleBody: 'Valid inferences bridge explicit facts without inventing unsupported claims.' }),
    makeMc({ id: 'pu13_comp_2', step: 13, strand: 'vocabulary', skillCode: 'pu_vocab_resilient', skillName: 'Tier-2 Vocabulary (Resilient)', targetWord: 'resilient',
      prompt: 'In "Native dune grass creates a RESILIENT shoreline after winter storms," RESILIENT means:', stimulus: 'Dune grass traps sand and recovers rapidly after storm surges.',
      correct: 'able to recover quickly after stress or damage', distractors: ['completely rigid like concrete', 'impossible to observe', 'imported from dry deserts'],
      visualCue: 'Recovers rapidly after storm surges -> resilient.', guidedHint: 'Notice the phrase "recovers rapidly" in the context sentence.', ruleTitle: 'Verify Shades of Meaning in Context', ruleBody: 'Resilient emphasizes bouncing back and adapting, not being unbreakable.' }),

    // Step 14 (Builder II)
    makeMc({ id: 'pu14_morph_1', step: 14, strand: 'structural', skillCode: 'pu_suffix_tion_ity', skillName: 'Nominalization Suffixes', targetWord: 'clarification',
      prompt: 'Adding suffix -ATION to CLARIFY changes the verb into a noun meaning:', stimulus: 'clarify (verb) -> clarification (noun)',
      correct: 'the act or result of making something clearer', distractors: ['a person who refuses to explain', 'an action happening in the past', 'a way of making text longer'],
      visualCue: 'verb + -ation -> noun (process/result)', guidedHint: 'Think of explain -> explanation and inform -> information.', ruleTitle: 'Derivational Suffixes Shift Part of Speech', ruleBody: '-ation / -tion turns action verbs into abstract academic nouns.' }),
    makeMc({ id: 'pu14_morph_2', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_significant', skillName: 'Academic Register (Significant)', targetWord: 'significant',
      prompt: 'In a science report, "a SIGNIFICANT temperature drop" specifically indicates a drop that is:', stimulus: 'Data showed a 9-degree drop in twenty minutes.',
      correct: 'large enough to matter and be meaningful', distractors: ['signed by the author at the bottom', 'too small to record on a chart', 'happening only once a decade'],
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
      correct: 'To present a balanced, evidence-based overview rather than one-sided persuasion', distractors: ['To confuse readers about how batteries work', 'To argue that districts should stop using buses altogether', 'To entertain readers with a fictional story'],
      visualCue: 'Initial cost + lower maintenance = balanced analysis.', guidedHint: 'Notice how both sides are presented calmly with concrete facts.', ruleTitle: 'Analyze Author Craft & Tone', ruleBody: 'Including trade-offs alongside benefits builds credibility and balanced reasoning.' }),
    makeMc({ id: 'pu14_comp_2', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_interpret', skillName: 'Tier-2 Vocabulary (Interpret)', targetWord: 'interpret',
      prompt: 'When a prompt asks you to INTERPRET a graph, you must:', stimulus: 'Explain what the plotted numbers mean in relation to the question.',
      correct: 'explain the meaning and patterns shown by the data', distractors: ['erase all axis labels', 'copy only the title word for word', 'guess numbers without looking at the bars'],
      visualCue: 'Interpret = make meaning from evidence.', guidedHint: 'Interpreting goes beyond copying numbers to explaining what they show.', ruleTitle: 'Command Verbs in Academic Prompts', ruleBody: 'Interpret means explain the significance and pattern behind evidence.' }),

    // Step 15 (Stretch I)
    makeMc({ id: 'pu15_morph_1', step: 15, strand: 'structural', skillCode: 'pu_multi_morpheme', skillName: 'Multi-Morpheme Analysis', targetWord: 'unprecedented',
      prompt: 'Break UNPRECEDENTED into morphemes: un- + pre- + ced (go) + -ent + -ed.', stimulus: 'un- (not) + pre- (before) + ced (go)',
      correct: 'never done or known before', distractors: ['repeated every single morning', 'going forward very slowly', 'agreed upon in advance'],
      visualCue: '[not] + [gone before]', guidedHint: 'Pre- (before) + ced (go) = went before; un- flips it to never before.', ruleTitle: 'Stack Morphemes Left to Right', ruleBody: 'Prefix un- negates precedent (something that came before).' }),
    makeMc({ id: 'pu15_morph_2', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_corroborate', skillName: 'Disciplinary Vocabulary (Corroborate)', targetWord: 'corroborate',
      prompt: 'In "Tree-ring widths CORROBORATE the 1816 drought recorded in farm diaries," CORROBORATE means:', stimulus: 'Two independent sources point to the same conclusion.',
      correct: 'confirm or support with additional independent evidence', distractors: ['disprove completely', 'replace with a fictional legend', 'hide from historians'],
      visualCue: 'cor- (together) + robor (strength) = strengthen together.', guidedHint: 'Tree rings and farm diaries agree on the same historical drought.', ruleTitle: 'History & Science Term: CORROBORATE', ruleBody: 'Independent lines of evidence corroborate each other when they confirm the same finding.' }),
    makeMc({ id: 'pu15_gram_1', step: 15, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_semicolon_conj_adv', skillName: 'Semicolons & Conjunctive Adverbs', targetWord: '; consequently,',
      prompt: 'Choose the punctuation that joins two independent clauses cleanly.', stimulus: 'The culvert widened tidal flow_____ marsh salinity returned to historic levels.',
      sentenceBefore: 'The culvert widened tidal flow', sentenceAfter: ' marsh salinity returned to historic levels.',
      correct: '; consequently,', distractors: [', consequently,', ' consequently ', '; consequently'],
      visualCue: 'Clause 1 ; consequently, Clause 2', guidedHint: 'A comma alone before "consequently" creates a comma splice.', ruleTitle: 'Use Semicolon + Conjunctive Adverb + Comma', ruleBody: 'Join two complete clauses with "; consequently," or start a new sentence.' }),
    makeMc({ id: 'pu15_gram_2', step: 15, strand: 'fluency', skillCode: 'pu_concise_academic', skillName: 'Concise Academic Syntax', targetWord: 'concise',
      prompt: 'Which sentence expresses the claim most concisely without losing precision?', stimulus: 'Editing for academic clarity',
      correct: 'Early phonics screening identifies reading gaps before they widen.', distractors: ['In the event of early phonics screening, it is the case that gaps in reading are able to be identified prior to widening.', 'Early phonics screening is a thing that finds reading gaps that happen before they get wider later on.', 'Screening for phonics early does identification of gaps in reading prior to the time they widen.'],
      visualCue: 'Strong subject + active verb (identifies) + direct object.', guidedHint: 'Eliminate wordy fillers like "it is the case that" and "is a thing that".', ruleTitle: 'Active Verbs Create Fluent Academic Prose', ruleBody: 'Replace padded phrases with one clear subject and active verb.' }),
    makeMc({ id: 'pu15_comp_1', step: 15, strand: 'comprehension', skillCode: 'pu_eval_argument', skillName: 'Evaluating Evidence Quality', targetWord: 'empirical',
      prompt: 'Which piece of evidence is strongest for testing a school compost program?', stimulus: 'Goal: Measure whether cafeteria composting lowers landfill trash.',
      correct: 'Weighing cafeteria landfill bags for four weeks before and four weeks after launching compost bins.', distractors: ['Asking three students if they like the color of the new green bins.', 'Noting that another city likes recycling paper.', 'Writing a poem about healthy soil.'],
      visualCue: 'Before-and-after weights = direct empirical measurement.', guidedHint: 'Look for direct, measurable before/after evidence tied to landfill trash.', ruleTitle: 'Evaluate Evidence Relevance & Rigor', ruleBody: 'Direct before-and-after measurement outweighs anecdotes or unrelated facts.' }),
    makeMc({ id: 'pu15_comp_2', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_empirical', skillName: 'Disciplinary Vocabulary (Empirical)', targetWord: 'empirical',
      prompt: 'An EMPIRICAL claim is one grounded in:', stimulus: 'Direct observation, measurement, or repeatable testing.',
      correct: 'observable data and verifiable measurements', distractors: ['personal preference alone', 'unverified rumors', 'rhyming poetry'],
      visualCue: 'Empirical = tested against real observation.', guidedHint: 'Scientists and auditors rely on observable, verifiable data.', ruleTitle: 'Key Research Term: EMPIRICAL', ruleBody: 'Empirical conclusions rest on direct observation or experiment.' }),

    // Step 16 (Stretch II)
    makeMc({ id: 'pu16_morph_1', step: 16, strand: 'structural', skillCode: 'pu_greek_syn', skillName: 'Greek syn- (together) + thesis (put)', targetWord: 'synthesis',
      prompt: 'Using Greek SYN- (together) + THESIS (placing), what is a research SYNTHESIS?', stimulus: 'syn- (together) + thesis (place/put)',
      correct: 'combining insights from multiple sources into a new unified explanation', distractors: ['copying one paragraph from a single source', 'listing titles without reading them', 'rejecting every source automatically'],
      visualCue: '[syn = together] + [thesis = place]', guidedHint: 'Photosynthesis puts light + water + CO2 together; reading synthesis integrates sources.', ruleTitle: 'Greek Prefix SYN- / SYM- = Together', ruleBody: 'Synthesis weaves separate findings into one coherent understanding.' }),
    makeMc({ id: 'pu16_morph_2', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_implication', skillName: 'Tier-2 Vocabulary (Implication)', targetWord: 'implication',
      prompt: 'When an analyst examines the IMPLICATIONS of a policy change, they ask:', stimulus: 'What likely downstream consequences follow from this decision?',
      correct: 'what practical consequences or conclusions follow from it', distractors: ['how many vowels appear in its title', 'what year the dictionary was printed', 'which font size looks boldest'],
      visualCue: 'Implication = what follows logically as a consequence.', guidedHint: 'Think of imply -> what something leads to or suggests.', ruleTitle: 'Nuanced Academic Term: IMPLICATION', ruleBody: 'Implications are the logical consequences or takeaways of a finding or policy.' }),
    makeMc({ id: 'pu16_gram_1', step: 16, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_colon_elaboration', skillName: 'Colons for Academic Elaboration', targetWord: 'one clear principle:',
      prompt: 'Choose the phrasing that uses a colon correctly after a complete clause.', stimulus: 'The district data policy rests on _____ student records never leave district-owned servers.',
      sentenceBefore: 'The district data policy rests on ', sentenceAfter: ' student records never leave district-owned servers.',
      correct: 'one clear principle:', distractors: ['principles such as:', 'including:', 'because:'],
      visualCue: 'Complete clause before the colon -> explanation after.', guidedHint: 'What comes BEFORE a colon must stand as a complete independent clause.', ruleTitle: 'Complete Clause Before a Colon', ruleBody: 'Never place a colon directly after "including" or "such as"; finish the clause first.' }),
    makeMc({ id: 'pu16_gram_2', step: 16, strand: 'fluency', skillCode: 'pu_hedging_precision', skillName: 'Calibrated Academic Claims', targetWord: 'suggest',
      prompt: 'Which claim uses honest, calibrated scientific wording for a single-semester pilot?', stimulus: 'Calibrated claim fluency',
      correct: 'First-semester results suggest that daily 15-minute practice improved word-reading accuracy in participating classes.', distractors: ['First-semester results promise permanent perfection for every student nationwide.', 'This tiny pilot proves beyond doubt that nothing else ever matters in schools.', 'Every single reader instantly mastered all English words forever.'],
      visualCue: 'Calibrated verb (suggest) + clear scope (participating classes).', guidedHint: 'Strong academic writers match the strength of their claim to the scope of their evidence.', ruleTitle: 'Calibrate Claims to Scope of Evidence', ruleBody: 'Honest academic writing states exact scope and avoids sweeping overclaims.' }),
    makeMc({ id: 'pu16_comp_1', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text', skillName: 'Cross-Text Synthesis', targetWord: 'synthesis',
      prompt: 'How do Source A and Source B fit together?', stimulus: 'Source A: Coastal kelp farms absorb dissolved carbon and shelter juvenile fish. Source B: Maine kelp harvesters note that storms can damage shallow lines unless anchored in deeper coves.',
      correct: 'Source A outlines ecological benefits, while Source B identifies a practical engineering constraint.', distractors: ['Source B proves kelp cannot grow in ocean water.', 'Both sources argue against anchoring fishing boats.', 'Source A and Source B discuss unrelated desert climates.'],
      visualCue: 'Source A (benefit) + Source B (practical constraint) = complementary.', guidedHint: 'Notice Source B does not contradict the benefits — it adds a real-world engineering condition.', ruleTitle: 'Synthesize Complementary Perspectives', ruleBody: 'Identify how each source contributes a distinct angle (benefit, limit, or mechanism).' }),
    makeMc({ id: 'pu16_comp_2', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_criteria', skillName: 'Tier-2 Vocabulary (Criteria)', targetWord: 'criteria',
      prompt: 'Before selecting reading materials, a committee sets clear CRITERIA. Criteria are:', stimulus: 'Explicit standards used to judge or evaluate options fairly.',
      correct: 'specific standards used to evaluate and decide', distractors: ['random guesses made after choosing', 'secret passwords for computers', 'decorations added to a cover'],
      visualCue: 'Criterion (singular) -> criteria (plural) = standards.', guidedHint: 'Rubrics list the criteria used to evaluate quality.', ruleTitle: 'Academic Plural: CRITERION / CRITERIA', ruleBody: 'Criteria are the transparent standards used to make informed judgments.' }),
  ];

  // ==================== 3. POWERUP CONNECTED-READING EVIDENCE-CLICK CAPSTONES (STEPS 11-16) ====================
  var POWERUP_CAPSTONES = {
    11: {
      step: 11, form: 'A', title: 'Rebuilding the Urban Tree Canopy',
      sentences: [
        'Neighborhoods with fewer street trees often record summer sidewalk temperatures ten degrees warmer than shaded blocks.',
        'When municipal crews and students plant native oaks and red maples, shade cools asphalt while roots absorb heavy rain.',
        'Because young trees need steady moisture during their first two summers, community watering schedules double survival rates.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What two benefits do newly planted street trees provide?', choices: ['Cooler shaded sidewalks and absorbed rainwater', 'Faster winter snowplows and taller streetlights', 'Wider parking lanes and louder traffic'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that explains how communities double young tree survival rates.', evidenceIndex: 2 },
      ],
    },
    12: {
      step: 12, form: 'A', title: 'How Lobster Traps Adapted for Conservation',
      sentences: [
        'Modern coastal traps include an escape vent sized so undersized juvenile lobsters crawl back out freely.',
        'Each trap also carries a biodegradable cotton latch designed to dissolve if a storm breaks the buoy line.',
        'Together, these structural measures protect future breeding stock while keeping working waterfronts productive.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What is the job of the biodegradable cotton latch?', choices: ['Dissolving so lost traps do not keep trapping marine life', 'Making traps heavier during calm tides', 'Signaling ships with bright light'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence explaining how juvenile lobsters exit a trap.', evidenceIndex: 0 },
      ],
    },
    13: {
      step: 13, form: 'A', title: 'Reading History Inside Ice Cores',
      sentences: [
        'Glaciologists drill deep cylinders of polar ice that trap microscopic bubbles of ancient air in chronological layers.',
        'By analyzing carbon dioxide and volcanic ash inside each layer, researchers reconstruct past climate shifts across millennia.',
        'Although drilling in subzero winds is slow, ice cores corroborate temperature patterns found in ocean sediment records.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Why are ice core bubbles arranged chronologically?', choices: ['Each year of snowfall compresses into a distinct layer over time.', 'Researchers sort bubbles alphabetically in a freezer.', 'Ocean waves stack ice sideways every summer.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence showing how ice cores connect to a second independent line of evidence.', evidenceIndex: 2 },
      ],
    },
    14: {
      step: 14, form: 'A', title: 'Why Bilingual Brains Excel at Sound Flexibility',
      sentences: [
        'Multilingual readers bring a rich inventory of spoken language patterns into English classrooms every day.',
        'When an English vowel or consonant contrast does not exist in a student\'s first language, initial overlap reflects normal phonological transfer rather than a reading disability.',
        'Nevertheless, brief three-minute contrastive listening practice quickly trains the ear to distinguish new sound pairs accurately.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What is the author\'s main instructional takeaway?', choices: ['Overlap with home-language sounds is normal transfer that responds well to brief contrastive listening.', 'Students should avoid speaking their home language at home.', 'Phonological transfer cannot be taught in school.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that explains why initial sound overlap should not be mistaken for a disability.', evidenceIndex: 1 },
      ],
    },
    15: {
      step: 15, form: 'A', title: 'Evaluating School Solar Microgrids',
      sentences: [
        'Several rural school districts installed rooftop solar arrays paired with battery storage to stabilize winter energy budgets.',
        'Five-year utility logs showed a 34% drop in grid electricity spending; consequently, maintenance savings funded two new science labs.',
        'District engineers cautioned, however, that older roofs must pass structural load inspections before panels are mounted.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What empirical evidence supports the financial impact of the solar arrays?', choices: ['Five-year utility logs showing a 34% drop in grid electricity spending', 'A student opinion survey on roof colors', 'A brochure from a battery manufacturer'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence noting a key engineering constraint districts must verify first.', evidenceIndex: 2 },
      ],
    },
    16: {
      step: 16, form: 'A', title: 'Synthesizing Public Transit & Walkability Data',
      sentences: [
        'Urban planners comparing mid-sized cities found that adding protected crosswalks alone increased walking trips by 14%.',
        'When cities paired those crosswalks with reliable 15-minute bus headways, neighborhood transit ridership climbed nearly 40% within eighteen months.',
        'These complementary findings suggest that physical infrastructure and service frequency reinforce each other rather than acting in isolation.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What conclusion emerges from synthesizing both findings?', choices: ['Protected walking infrastructure and frequent transit service amplify each other\'s impact.', 'Crosswalks reduce bus ridership.', 'Only megacities benefit from reliable buses.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that synthesizes how both strategies interact.', evidenceIndex: 2 },
      ],
    },
  };

  Object.keys(POWERUP_CAPSTONES).forEach(function (k) {
    POWERUP_CAPSTONES[k].passage = POWERUP_CAPSTONES[k].sentences.join(' ');
  });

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

    // Map Steps 11-12 -> bridge, 13-14 -> builder, 15-16 -> stretch across existing Grammar, Morphology & Comp banks
    var mappedGramStep = s <= 12 ? 8 : (s <= 14 ? 9 : 10);
    var mappedCompStep = s <= 12 ? 8 : (s <= 14 ? 9 : 10);

    if (gen && opts.morphBank) {
      gen.generateFromMorphologyBank(opts.morphBank, 10, { seed: String(opts.seed || 'pu') + ':s' + s, limit: 12 }).forEach(function (it) {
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

  var api = {
    VERSION: VERSION,
    POWERUP_MILESTONES: POWERUP_MILESTONES,
    POWERUP_ITEMS: POWERUP_ITEMS,
    POWERUP_CAPSTONES: POWERUP_CAPSTONES,
    WORLD_PALETTES: WORLD_PALETTES,
    getPowerUpMilestone: getPowerUpMilestone,
    getPowerUpCapstone: getPowerUpCapstone,
    generatePowerUpItemsForStep: generatePowerUpItemsForStep,
    buildWorldSceneSvg: buildWorldSceneSvg,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayPowerUp = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
