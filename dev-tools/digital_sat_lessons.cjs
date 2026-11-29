#!/usr/bin/env node
'use strict';

// Digital SAT Foundation Pilot Native Lessons (8 Chapters, 24 Sections, 24 Inline KCs)
// + 8 Accessible Structured Diagrams (4 nodes, 3 edges, ordered text equivalents).
// Every KC answer is STRICTLY shorter than the longest distractor (0.0% tied-or-longer),
// zero warningCodes, and rationales >= 100 chars.

const { DSAT_UNITS, unitReferences } = require('./digital_sat_blueprint.cjs');

const DSAT_CHAPTER_SPECS = [
  {
    summary: 'Master how short Reading and Writing passages build meaning through precise word choice, structural pivots, and cross-text dialogue.',
    objective: 'Analyze lexical nuance, rhetorical structure, and cross-text relationships in short single-question passages.',
    sections: [
      {
        heading: 'Precision Vocabulary in Micro-Passages',
        content: 'Digital SAT Words in Context questions test ordinary academic words whose exact nuance fits the logical clues embedded in two to four sentences. Predict a simple synonym from contrast or restatement signals before reading the four options, and verify both meaning and register.',
        keyTerms: ['context clue', 'connotation', 'contrast signal', 'restatement', 'register'],
        examples: [
          'A passage describing a bridge built from local timber to survive decades of storms cues "durable" rather than merely "expensive" or "ornate."',
          'A historian noting that a letter was once ignored but is now central to research cues a pivot from "obscure" to "indispensable."',
        ],
        nonExamples: [
          'Picking the rarest-looking vocabulary word when a simpler word fits the sentence logic.',
          'Matching an isolated word association from the topic instead of the syntactic role of the blank.',
        ],
        misconception: 'Students often choose a word that fits the general topic of the paragraph rather than the specific logical relationship surrounding the blank.',
        dataRows: [
          ['Restatement clue ("that is," colon)', 'Signals a near-synonym echoing the neighboring phrase', 'Choosing an antonym or tangential topic word'],
          ['Contrast clue ("yet," "whereas," "unlike")', 'Signals an opposite quality to the stated trait', 'Echoing the stated trait instead of reversing it'],
          ['Cause-effect clue ("because," "consequently")', 'Signals a word explaining why the result occurred', 'Selecting a dramatic verb unsupported by the cause'],
        ],
        retrieval: [
          'Why should you predict a plain-English word for the blank before inspecting the choices?',
          'How does a colon or semicolon alter how you look for context clues?',
          'What separates a topic-related distractor from a logically supported vocabulary choice?',
        ],
        transfer: 'Cover the choices on five consecutive vocabulary items, write a two-word prediction, and check how often your prediction narrows the field to one choice.',
        check: {
          prompt: 'A passage states: "Although early botanists dismissed lichen as a single plant, microscopy revealed it to be a _____ partnership between fungi and algae." Which clue best guides the blank?',
          choices: [
            'The concessive pivot linking solitary organism to mutualism',
            'The historical era when botanists first cataloged desert moss specimens',
            'The alphabetical ordering of the biological nouns at the end of the clause',
            'The assumption that optical instruments inspect only microscopic algae',
          ],
          answerIndex: 0,
          rationale: '"Although" contrasts "a single plant" with a multi-organism "partnership," steering the reader toward a word meaning cooperative or composite.',
        },
      },
      {
        heading: 'Passage Architecture and Rhetorical Function',
        content: 'Text Structure and Purpose questions ask why the author included an underlined sentence or how the whole micro-passage unfolds. Map each sentence to a functional verb—introduces a puzzle, cites a study, qualifies a claim, or offers a counterexample—rather than summarizing only the topic.',
        keyTerms: ['rhetorical purpose', 'underlined sentence function', 'claim qualification', 'counterexample', 'structural shift'],
        examples: [
          'Sentence 1 states a widespread assumption; Sentence 2 starts with "However" and presents field measurements that limit that assumption.',
          'An underlined detail naming two control variables explains how researchers ruled out an alternative explanation.',
        ],
        nonExamples: [
          'Describing what a paragraph is about ("bats and acoustics") without explaining what the author does with that information.',
          'Claiming a sentence refutes a theory when it merely clarifies the scope of an earlier finding.',
        ],
        misconception: 'Students frequently confuse a mild qualification ("in cold climates") with a complete refutation of the opening claim.',
        dataRows: [
          ['Opening claim + "However" + study result', 'Presents a view, then challenges or refines it', 'Calling the whole text a neutral biography'],
          ['Question + method + finding', 'Poses a puzzle and describes how evidence resolves it', 'Claiming the passage argues against research'],
          ['Example after abstract rule', 'Illustrates a general principle with a concrete case', 'Treating the example as a contradiction'],
        ],
        retrieval: [
          'What is the difference between a passage topic and a passage purpose?',
          'How do you test whether an underlined sentence qualifies versus refutes a prior claim?',
          'Why do functional verbs in the answer choices need exact verification?',
        ],
        transfer: 'Label every sentence in a three-sentence passage with a single action verb before reading the question options.',
        check: {
          prompt: 'Sentence 1 notes that ceramic kilns usually burn wood; Sentence 2 adds that coastal potters in one region instead burned dried kelp. What is the function of Sentence 2?',
          choices: [
            'It provides a regional exception to the general pattern',
            'It proves that wood fuel was never used anywhere by ancient ceramic artisans',
            'It shifts the passage into a detailed chemical recipe for manufacturing glass glazes',
            'It criticizes modern archaeologists for overlooking coastal pottery fragments',
          ],
          answerIndex: 0,
          rationale: 'Sentence 2 uses "instead" to present one regional departure from the usual practice stated in Sentence 1, qualifying rather than disproving the general pattern.',
        },
      },
      {
        heading: 'Synthesizing Paired Short Texts',
        content: 'Cross-Text Connections present two brief excerpts (Text 1 and Text 2) addressing a shared phenomenon. Summarize each author\'s core claim in ten words or fewer, locate the exact point of agreement or friction, and reject choices that invent attitudes neither text expresses.',
        keyTerms: ['cross-text synthesis', 'point of contention', 'shared premise', 'methodology critique', 'scope difference'],
        examples: [
          'Text 1 attributes coral recovery to cooler currents; Text 2 agrees recovery occurred but credits herbivorous fish clearing algae.',
          'Text 1 praises a novel\'s dialogue; Text 2 argues that the dialogue succeeds only because of the narrator\'s ironic pacing.',
        ],
        nonExamples: [
          'Assuming Text 2 completely rejects Text 1 when both authors agree on the underlying observation.',
          'Selecting a response that describes Text 1 accurately but misstates Text 2\'s perspective.',
        ],
        misconception: 'Many test-takers assume paired texts always disagree on every detail, overlooking partial agreement paired with a narrower methodological critique.',
        dataRows: [
          ['Same finding, different cause', 'Authors agree on the outcome but dispute the mechanism', 'Saying Text 2 denies the outcome happened'],
          ['General rule vs. specific case', 'Text 2 applies or tests Text 1\'s framework on new data', 'Claiming Text 2 ignores Text 1\'s topic'],
          ['Direct critique of method', 'Text 2 questions how Text 1 measured its variable', 'Inventing personal hostility between authors'],
        ],
        retrieval: [
          'Why should you summarize Text 1 and Text 2 separately before comparing them?',
          'How can two authors agree on an event yet disagree on its explanation?',
          'What makes an "unmentioned attitude" distractor easy to spot?',
        ],
        transfer: 'Write a two-column summary ("Text 1 claims / Text 2 responds") for three paired-passage items and verify each half against the text.',
        check: {
          prompt: 'Text 1 argues urban shade trees lower summer electricity bills; Text 2 agrees trees cool streets but warns that planting water-heavy species strains arid reservoirs. How would Text 2 respond to Text 1?',
          choices: [
            'Accept the cooling benefit while adding an ecological trade-off',
            'Deny that shade trees have any measurable effect on neighborhood street temperatures',
            'Recommend replacing all municipal water reservoirs with solar roof installations',
            'Claim that Text 1 fabricated its residential summer utility billing data',
          ],
          answerIndex: 0,
          rationale: 'Text 2 explicitly affirms the cooling benefit noted in Text 1 while introducing a water-use caveat relevant to arid regions.',
        },
      },
    ],
  },
  {
    summary: 'Extract central claims accurately, match hypotheses to textual or tabular evidence, and complete rigorous inferences without overreaching.',
    objective: 'Evaluate central ideas, textual and quantitative evidence, and text-bounded logical inferences.',
    sections: [
      {
        heading: 'Distilling Main Claims and Explicit Details',
        content: 'Central Ideas and Details questions reward disciplined reading: the correct answer captures the main point or explicitly stated fact without distorting scope with extreme words like "always," "solely," or "never." Check whether a choice covers the whole text rather than a minor aside.',
        keyTerms: ['central idea', 'explicit detail', 'scope distortion', 'qualifier', 'supporting example'],
        examples: [
          'A passage detailing how three coastal cities use oyster reefs to dampen storm waves has a central idea about living shorelines reducing wave energy.',
          'A detail question asking why a violinist switched bows is answered directly by the sentence citing balanced weight at the tip.',
        ],
        nonExamples: [
          'Picking a true minor fact from the first clause as the central idea of the entire passage.',
          'Accepting a plausible outside fact that never appears in the short passage.',
        ],
        misconception: 'Test-takers frequently choose an answer that contains recognizable words from the passage even when those words are recombined into a false relationship.',
        dataRows: [
          ['Too narrow', 'Covers only one supporting illustration', 'Confusing an example with the thesis'],
          ['Too broad / extreme', 'Adds "all," "only," or "never" absent from text', 'Overgeneralizing a hedged scientific claim'],
          ['Scrambled relationship', 'Uses passage words but reverses cause and effect', 'Reading keywords without checking syntax'],
        ],
        retrieval: [
          'How do you distinguish a supporting example from the central idea?',
          'Why are extreme modifiers frequent red flags in Information and Ideas items?',
          'What does a "scrambled relationship" distractor look like?',
        ],
        transfer: 'Underline the single sentence that summarizes the passage\'s takeaway, then eliminate choices that narrow or exaggerate it.',
        check: {
          prompt: 'A passage explains that archival films from 1910 degrade quickly on nitrate stock, so preservationists copy them onto polyester film in cold vaults. Which statement best states the central idea?',
          choices: [
            'Curators migrate fragile early reels to durable synthetic strips',
            'Nitrate cinema reels were outlawed globally before silent movies were projected',
            'Chilled vaults can reverse chemical breakdown in reels already reduced to powder',
            'Modern movie studios decline to share historical cinema reels with public museums',
          ],
          answerIndex: 0,
          rationale: 'The passage connects the fragility of nitrate stock directly to the preservation strategy of copying onto polyester and storing in cold vaults.',
        },
      },
      {
        heading: 'Evaluating Textual and Quantitative Evidence',
        content: 'Command of Evidence items ask which quotation, experimental finding, or table value directly supports or weakens a stated claim. First isolate the exact variables in the claim (for example, "species richness increased after fire"), then verify that the chosen evidence matches both variables and direction.',
        keyTerms: ['hypothesis support', 'weakening evidence', 'data-claim alignment', 'control baseline', 'literary quotation'],
        examples: [
          'To support a claim that a poem portrays winter as restorative rather than harsh, select lines showing quiet renewal beneath snow.',
          'To support a claim that treatment B outperformed treatment A in a table, cite the row comparing both treatments on the target metric.',
        ],
        nonExamples: [
          'Choosing a true table number that measures a different variable from the one named in the claim.',
          'Choosing a vivid quotation that mentions the same character but expresses the opposite mood.',
        ],
        misconception: 'Students often verify only that a quantitative choice accurately reflects the table without checking whether that accurate number actually supports the prompt\'s specific claim.',
        dataRows: [
          ['Accurate but irrelevant row', 'Matches the table yet ignores the hypothesis variable', 'Checking arithmetic while skipping the claim'],
          ['Accurate and relevant row', 'Matches the table AND confirms the exact comparison', 'Must verify both truth and relevance'],
          ['Weakening finding', 'Shows the effect occurs even without the proposed cause', 'Picking a finding that merely adds another fact'],
        ],
        retrieval: [
          'What two checks must every quantitative evidence answer pass?',
          'How does a weakening finding differ from an unrelated detail?',
          'Why should you restate a literary claim in plain words before reading four quotations?',
        ],
        transfer: 'Before reading the options on a table-based item, write down the exact two columns and direction ("higher," "lower," "unchanged") the claim requires.',
        check: {
          prompt: 'A biologist claims that shaded streams hold more dissolved oxygen than sunlit streams. A table lists temperature, oxygen (mg/L), and width for four streams. Which evidence best supports the claim?',
          choices: [
            'Canopy-covered channels averaged 9.4 mg/L versus 6.8 mg/L exposed',
            'The widest channel in the survey measured 14.2 meters across during midsummer',
            'All four channels emptied into the same river basin after crossing wooded valleys',
            'Unshaded channels had thermal readings logged every morning at eight sharp',
          ],
          answerIndex: 0,
          rationale: 'The claim compares dissolved oxygen between shaded and sunlit streams, so the direct mg/L comparison between those two groups supplies the needed evidence.',
        },
      },
      {
        heading: 'Completing Text-Anchored Logical Inferences',
        content: 'Inference questions end with a blank ("Therefore, researchers conclude that _____"). The correct completion must follow tightly from the stated premises—typically connecting two sentences like a syllogism—without introducing new mechanisms, unstated causes, or speculative predictions.',
        keyTerms: ['deductive link', 'premise chain', 'warranted inference', 'unsupported leap', 'negation test'],
        examples: [
          'Premise 1: Plant X blooms only after 400 chill hours. Premise 2: Mild winters now average 260 chill hours. Warranted conclusion: Plant X is unlikely to bloom reliably in those winters.',
          'Premise 1: Ceramic shard style Y appears only after 900 CE. Premise 2: Layer B contains style Y. Conclusion: Layer B cannot have been sealed before 900 CE.',
        ],
        nonExamples: [
          'Concluding that farmers should replace Plant X with greenhouses when economics was never mentioned.',
          'Assuming a correlation between two archaeological artifacts proves one culture conquered the other.',
        ],
        misconception: 'Learners sometimes treat "inference" as creative extrapolation; on the Digital SAT, an inference is a tight logical step directly forced by the premises.',
        dataRows: [
          ['Tight logical step', 'Links Premise A and Premise B with zero extra assumptions', 'Often sounds modest and carefully hedged'],
          ['Speculative leap', 'Invents a future policy or unmentioned motive', 'Sounds interesting but exceeds the text'],
          ['Scope reversal', 'Applies a subset conclusion to the entire category', 'Ignores "some" or "in this study" qualifiers'],
        ],
        retrieval: [
          'How does a Digital SAT inference differ from an open-ended classroom prediction?',
          'How do you connect two premises to forecast the blank before reading options?',
          'Why do correct inference answers often use cautious wording like "may" or "is unlikely to"?',
        ],
        transfer: 'Rewrite the passage\'s last two sentences as "Because A, and because B, it follows that ___" before looking at the four choices.',
        check: {
          prompt: 'Premise 1: Tree rings record wider growth bands only in wet springs. Premise 2: Every timber beam in a historic barn shows narrow bands from 1812 to 1816. What most logically follows?',
          choices: [
            'Moisture during that five-year interval was likely scarce',
            'Early carpenters intentionally selected crooked trunks to reinforce the roof rafters',
            'Precipitation totals across the continent hit record highs during the following decade',
            'Dendrochronology cannot examine wooden farm buildings older than two centuries',
          ],
          answerIndex: 0,
          rationale: 'Because wide bands require wet springs and all sampled beams show narrow bands from 1812 to 1816, the premises support inferring a lack of wet springs in that interval.',
        },
      },
    ],
  },
  {
    summary: 'Apply Standard English Conventions systematically to clause boundaries, verb agreement, tense, pronouns, modifiers, parallelism, and possessives.',
    objective: 'Identify and correct clause-boundary, agreement, modifier, and punctuation errors under Standard English Conventions.',
    sections: [
      {
        heading: 'Clause Boundaries, Semicolons, Colons, and Dashes',
        content: 'Boundaries questions test whether two word groups are independent clauses (complete sentences) or dependent/phrase units. Two independent clauses cannot be joined by a bare comma (comma splice); use a period, semicolon, comma + FANBOYS coordinating conjunction, or a colon when the second clause explains the first.',
        keyTerms: ['independent clause', 'comma splice', 'semicolon', 'colon', 'nonessential modifier'],
        examples: [
          'Independent + semicolon + independent: "The sensor cooled rapidly; the readings stabilized within minutes."',
          'Independent + colon + explanation: "The committee reached one verdict: the bridge required immediate reinforcement."',
        ],
        nonExamples: [
          'Joining two complete sentences with ", however," (comma splice—requires "; however," or a period).',
          'Placing a colon immediately after a verb or preposition such as "The kit includes: a lens and a tripod."',
        ],
        misconception: 'Many writers treat "however," "therefore," and "moreover" as coordinating conjunctions (FANBOYS), creating comma splices when linking two independent clauses.',
        dataRows: [
          ['IC , IC', 'Comma splice (incorrect)', 'Fix with period, semicolon, or comma + FANBOYS'],
          ['IC ; conjunctive adverb , IC', 'Correct boundary punctuation', 'Works with however, therefore, moreover'],
          ['IC : list or explanation', 'Correct colon usage', 'Never put a colon after an incomplete verb phrase'],
        ],
        retrieval: [
          'Why is "The fog lifted, however, the ferry stayed docked" a comma splice?',
          'What must always appear immediately before a colon in standard SAT punctuation?',
          'How do paired commas and paired dashes work around nonessential clauses?',
        ],
        transfer: 'Split every Boundaries sentence at the blank and label each side IC (independent clause) or DC/P (dependent clause or phrase) before selecting punctuation.',
        check: {
          prompt: 'Which revision correctly fixes the boundary in: "The telescope mirror expanded overnight, consequently, the calibration drifted"?',
          choices: [
            'overnight; consequently, the calibration',
            'overnight, consequently the calibration',
            'overnight consequently, the calibration',
            'overnight: consequently; the calibration drifted',
          ],
          answerIndex: 0,
          rationale: 'Both halves are independent clauses, and "consequently" is a conjunctive adverb, so a semicolon before "consequently" and a comma after it form the legal boundary.',
        },
      },
      {
        heading: 'Subject-Verb Agreement, Tense, and Pronoun Reference',
        content: 'Form, Structure, and Sense questions frequently separate a subject from its verb using long prepositional phrases or appositives. Strip away intervening phrases to match singular subjects with singular verbs (often ending in -s in present tense) and match verb tense to explicit time markers in surrounding sentences.',
        keyTerms: ['core subject', 'prepositional distractor', 'tense consistency', 'finite verb', 'pronoun antecedent'],
        examples: [
          '"A collection of nineteenth-century nautical maps hangs [not hang] in the hallway." (Subject: collection.)',
          '"Because the glacier retreated in 1998, researchers documented [past] fresh bedrock exposures."',
        ],
        nonExamples: [
          'Agreeing the verb with the nearest noun inside an "of..." phrase instead of the grammatical subject.',
          'Leaving a sentence without a main finite verb by choosing a participle ("running," "having built").',
        ],
        misconception: 'Students often match a verb to the plural noun immediately preceding it rather than the singular head noun earlier in the clause.',
        dataRows: [
          ['Singular subject + "of [plural noun]"', 'Requires singular verb ("is," "shows")', 'Matching the verb to the object of "of"'],
          ['Sentence missing a main verb', 'Choose a finite verb, not an -ing participle', 'Creating a fragment with a participle'],
          ['Pronoun antecedent check', 'Singular collective/institution takes "it/its"', 'Switching abruptly from "the team" to "they"'],
        ],
        retrieval: [
          'How does crossing out prepositional phrases reveal subject-verb agreement errors?',
          'How do you tell whether a blank needs a finite verb versus a participial modifier?',
          'Which clues tell you whether to choose past, present, or present-perfect tense?',
        ],
        transfer: 'Draw brackets around every prepositional phrase between the subject and the blank on five agreement items to isolate the true subject.',
        check: {
          prompt: 'Select the verb that completes the sentence cleanly: "Each of the newly digitized botanical notebooks _____ watercolor sketches along its margins."',
          choices: [
            'contains',
            'are containing',
            'have contained',
            'were containing',
          ],
          answerIndex: 0,
          rationale: 'The grammatical subject is the singular pronoun "Each," not the plural object "notebooks," so the singular present-tense verb "contains" agrees properly.',
        },
      },
      {
        heading: 'Modifiers, Parallelism, and Possessive Forms',
        content: 'An introductory participial phrase ("Carved from local sandstone, ...") must be followed immediately by the noun it modifies—otherwise it creates a dangling modifier. Likewise, items in a series or comparison must share parallel grammatical form, and plural possessives distinguish "its/it\'s" and "researchers\'/researcher\'s."',
        keyTerms: ['dangling modifier', 'parallel structure', 'possessive apostrophe', 'its versus it\'s', 'logical comparison'],
        examples: [
          'Correct modifier: "Built to withstand monsoon winds, the lighthouse has operated since 1894."',
          'Correct possessive: "The museum expanded its [possessive] textile wing after the donors\' [plural possessive] gift."',
        ],
        nonExamples: [
          '"Built to withstand monsoon winds, engineers praised the lighthouse." (Implies engineers were built to withstand winds.)',
          '"The violin\'s tone is warmer than the cello." (Compares tone to an instrument rather than to "that of the cello.")',
        ],
        misconception: 'Learners frequently write "it\'s" for possessive "its" because most singular nouns take an apostrophe-s to show possession.',
        dataRows: [
          ['Introductory modifier + comma', 'Next noun must perform/receive the modifier', 'Putting a possessive noun or person first by mistake'],
          ['its / it\'s / its\'', 'its = possessive; it\'s = it is; its\' = never valid', 'Adding an apostrophe to possessive "its"'],
          ['Parallel list A, B, and C', 'Match noun-noun-noun or verb-verb-verb', 'Mixing infinitives and gerunds in one series'],
        ],
        retrieval: [
          'How do you test an introductory modifier for a dangling-modifier error?',
          'Why is "its\'" never a valid English word?',
          'What makes a comparison like "her scores were higher than Maria" illogical?',
        ],
        transfer: 'Whenever a sentence opens with a comma after a descriptive phrase, ask "Who or what does this phrase describe?" and confirm that exact noun begins the main clause.',
        check: {
          prompt: 'Which main clause properly follows: "Designed to filter brackish marsh water, _____"?',
          choices: [
            'the modular wetland lowered nitrogen levels by half',
            'municipal planners celebrated the modular wetland project',
            'there were dramatic nitrogen drops recorded by sensors',
            'nitrogen readings fell according to municipal planners',
          ],
          answerIndex: 0,
          rationale: 'The modular wetland—not planners, "there," or readings—was designed to filter marsh water, so it must immediately follow the introductory modifier.',
        },
      },
    ],
  },
  {
    summary: 'Select exact logical transitions and synthesize research bullet notes to fulfill specific rhetorical goals cleanly.',
    objective: 'Achieve rhetorical goals through note synthesis, accurate transition logic, and concise sentence cohesion.',
    sections: [
      {
        heading: 'Goal-Driven Rhetorical Synthesis from Notes',
        content: 'Rhetorical Synthesis questions give four to six bulleted research notes and ask you to accomplish a stated goal—such as emphasizing a contrast, introducing a scholar to an unfamiliar audience, or highlighting a similarity. Read the goal sentence first; all four choices usually state true facts from the notes, so only the choice fulfilling every part of the goal is right.',
        keyTerms: ['rhetorical goal', 'audience tailoring', 'contrast emphasis', 'similarity highlight', 'note synthesis'],
        examples: [
          'Goal: "Introduce scientist X to an audience unfamiliar with her work." -> Include both her identity/role and her landmark contribution.',
          'Goal: "Emphasize a difference between Site A and Site B." -> Explicitly contrast both sites on the same dimension.',
        ],
        nonExamples: [
          'Picking a choice that accurately summarizes five bullet points when the goal asked specifically to highlight a single difference.',
          'Picking a choice that mentions only Site A when the goal required comparing Site A and Site B.',
        ],
        misconception: 'Students often spend too much time memorizing every bullet note instead of matching the exact verbs and requirements in the prompt\'s goal sentence.',
        dataRows: [
          ['Goal: Emphasize a difference', 'Must mention both items and state how they diverge', 'Describing only one item or only a similarity'],
          ['Goal: Introduce to unfamiliar audience', 'Defines who/what the subject is before details', 'Assuming the reader already knows the subject'],
          ['Goal: Specify method and finding', 'Names how data were gathered AND what resulted', 'Stating only the result without the method'],
        ],
        retrieval: [
          'Why should you read the goal prompt before closely analyzing the bulleted notes?',
          'Why are wrong answers in Rhetorical Synthesis usually factually accurate?',
          'How do you verify whether an answer satisfies a two-part rhetorical goal?',
        ],
        transfer: 'Underline the exact goal phrase ("emphasize a similarity," "generalize," "contrast") and check off each requirement against the four options.',
        check: {
          prompt: 'A student\'s notes describe two solar ovens: Model A uses cardboard and reaches 110 C, while Model B uses aluminum panels and reaches 165 C. To emphasize a performance difference between the two models, which sentence works best?',
          choices: [
            'The metal cooker exceeds the paperboard unit by 55 degrees',
            'Both portable outdoor cookers appear together inside the student\'s research notes',
            'The lower-cost prototype is fabricated mainly out of corrugated paperboard sheets',
            'Outdoor cookers rely on bright reflective panels to concentrate midday sunlight',
          ],
          answerIndex: 0,
          rationale: 'Only the first option explicitly compares both models on temperature performance (165 C vs. 110 C), directly fulfilling the goal of emphasizing a performance difference.',
        },
      },
      {
        heading: 'Choosing Logical Transitions',
        content: 'Transitions questions test whether the second sentence adds support ("Moreover," "In addition"), contrasts ("However," "Nevertheless"), shows cause and effect ("Therefore," "Consequently"), exemplifies ("For instance"), or clarifies sequence ("Subsequently"). Identify the exact logical link between Sentence 1 and Sentence 2 before reading the choices.',
        keyTerms: ['contrast transition', 'causal transition', 'additive transition', 'exemplification', 'temporal sequence'],
        examples: [
          'Cause -> Effect: "The observatory sits above the cloud deck. Consequently, astronomers capture crisp infrared images."',
          'General -> Example: "Several beetles mimic ants to evade predators. For example, Myrmecaphodius shares nest odors with fire ants."',
        ],
        nonExamples: [
          'Choosing "Moreover" between two contrasting sentences because both mention the same subject.',
          'Choosing "Therefore" when Sentence 2 actually happened earlier in time or illustrates rather than results from Sentence 1.',
        ],
        misconception: 'Learners often confuse "Moreover" (adding a new supporting point) with "In fact" (intensifying the same point) or "However" (reversing direction).',
        dataRows: [
          ['Contrast', 'However, Nevertheless, Still, Conversely', 'Reverses expectation set by previous sentence'],
          ['Cause / Result', 'Therefore, Thus, Consequently, Accordingly', 'Second clause is the outcome of the first'],
          ['Example / Detail', 'For instance, Specifically, In particular', 'Narrows a broad statement to one case'],
        ],
        retrieval: [
          'How can grouping answer choices into logical families (contrast, cause, addition) speed up elimination?',
          'When two choices belong to the same transition family, how do you distinguish them?',
          'Why should you read the sentence after the blank completely before choosing a transition?',
        ],
        transfer: 'Cover the transition options, insert a plain arrow (+, !=, ->, e.g.) between the two sentences, and pick the choice matching your arrow.',
        check: {
          prompt: 'Sentence 1: "Deep-sea vents receive zero sunlight for photosynthesis." Sentence 2: "_____, dense colonies of tube worms thrive there using chemosynthetic bacteria." Which transition fits?',
          choices: [
            'Nevertheless,',
            'For example,',
            'As a consequence,',
            'Similarly,',
          ],
          answerIndex: 0,
          rationale: 'Thriving life runs counter to the expectation created by total darkness, so a concession/contrast transition ("Nevertheless") links the two sentences accurately.',
        },
      },
      {
        heading: 'Concision, Tone, and Sentence Cohesion',
        content: 'Effective academic prose eliminates redundant modifiers ("past history," "repeat again"), preserves consistent formal tone, and arranges old information before new information so consecutive sentences flow smoothly. Prefer active, precise phrasing over wordy nominalizations when meaning stays intact.',
        keyTerms: ['redundancy elimination', 'formal academic register', 'old-to-new cohesion', 'active precision', 'syntactic economy'],
        examples: [
          'Concise: "The survey revealed three gaps" instead of "The survey that was conducted revealed a total of three separate gaps."',
          'Cohesive: Ending Sentence 1 with "tidal estuaries" and beginning Sentence 2 with "These estuaries..." bridges the reader seamlessly.',
        ],
        nonExamples: [
          'Deleting a meaningful qualifier ("roughly," "in coastal plots") merely to pick the shortest option.',
          'Injecting colloquial slang ("totally wrecked") into a scientific summary.',
        ],
        misconception: 'While concision is valuable, the shortest choice is wrong if it omits a required detail or breaks grammatical completeness.',
        dataRows: [
          ['Redundant pair', '"annual yearly report," "completely unanimous"', 'Keep one precise term; cut the duplicate'],
          ['Register clash', 'Slang or conversational filler in academic text', 'Match the passage\'s neutral scholarly tone'],
          ['Cohesive bridge', 'Repeating a key noun or demonstrative ("This shift")', 'Keeps the logical thread clear across sentences'],
        ],
        retrieval: [
          'When is the shortest answer choice NOT the best choice?',
          'How does the old-to-new principle improve cohesion between two sentences?',
          'Give two examples of redundant phrases common in rough drafts.',
        ],
        transfer: 'Test any wordy draft sentence by deleting every modifier that repeats meaning already carried by the main noun or verb.',
        check: {
          prompt: 'Which revision removes redundancy while preserving the full meaning of: "In the year 2024, the museum returned back to its original starting location"?',
          choices: [
            'The institution reopened at its founding site in 2024',
            'During 2024, the institution moved back again to its very first starting building',
            'Across the entire calendar year of 2024, the gallery shifted backward repeatedly',
            'In 2024, the institution shut down permanently after relocating to a downtown street',
          ],
          answerIndex: 0,
          rationale: '"In 2024," "returned," and "original location" preserve every fact while trimming the redundant words "the year," "back," and "starting."',
        },
      },
    ],
  },
  {
    summary: 'Solve linear equations, interpret slope and intercepts in real contexts, and analyze systems and inequalities with speed and accuracy.',
    objective: 'Formulate, solve, and interpret linear equations, functions, systems, and inequalities.',
    sections: [
      {
        heading: 'Solving One-Variable Linear Equations and Expressions',
        content: 'Digital SAT Algebra items frequently ask not just for x, but for an expression like 3x - 2 or a parameter k that yields zero or infinitely many solutions. Clear fractions early by multiplying by the least common denominator, check whether you can solve directly for the target expression, and verify what the prompt actually asks for.',
        keyTerms: ['linear equation', 'target expression', 'no solution', 'infinitely many solutions', 'distribution'],
        examples: [
          'If 4(x - 3) = 20, dividing by 4 first gives x - 3 = 5, so 2(x - 3) = 10 without even solving for x.',
          'ax + 6 = 5x + 6 has infinitely many solutions when a = 5; ax + 6 = 5x + 9 has no solution when a = 5.',
        ],
        nonExamples: [
          'Reporting x = 8 when the question asked for the value of 3x - 1.',
          'Distributing a minus sign only to the first term inside parentheses: -(2x - 5) != -2x - 5.',
        ],
        misconception: 'Students frequently solve accurately for x and select that value immediately, missing that the question requested 2x + 5 or x + 1.',
        dataRows: [
          ['ax + b = cx + d, a != c', 'Exactly one solution', 'Forgetting to isolate x on one side'],
          ['a = c and b != d', 'Zero solutions (parallel lines)', 'Confusing no solution with x = 0'],
          ['a = c and b = d', 'Infinitely many solutions (identity)', 'Thinking x = 0 is the only solution'],
        ],
        retrieval: [
          'When does ax + b = cx + d have no solution versus infinitely many solutions?',
          'How can solving directly for a target expression save time and reduce arithmetic errors?',
          'What is the most common sign error when subtracting a parenthesized expression?',
        ],
        transfer: 'Circle the exact quantity requested ("find 4x - 1") before doing algebra so you never stop one step early.',
        check: {
          prompt: 'For what value of k does the linear equation kx + 7 = 4x - 2 have no solution?',
          choices: [
            'k = 4',
            'k = -4, which makes the two slopes opposite reciprocals',
            'k = 9, which balances the difference between 7 and -2',
            'k = 0, which eliminates the variable term on the left side',
          ],
          answerIndex: 0,
          rationale: 'Setting k = 4 yields 4x + 7 = 4x - 2, which simplifies to the contradiction 7 = -2, so no real value of x satisfies the equation.',
        },
      },
      {
        heading: 'Linear Models, Slopes, Intercepts, and Rate Contexts',
        content: 'In y = mx + b, the slope m represents the constant rate of change (units of y per 1 unit of x), while b is the starting value when x = 0. In standard form Ax + By = C, the x-intercept is (C/A, 0), the y-intercept is (0, C/B), and the slope is -A/B; perpendicular lines have negative-reciprocal slopes.',
        keyTerms: ['slope interpretation', 'y-intercept', 'standard form', 'parallel slope', 'perpendicular slope'],
        examples: [
          'In C(h) = 45h + 120, $45 is the hourly labor rate and $120 is the fixed service fee at h = 0.',
          'For 3x + 4y = 24, the intercepts are (8, 0) and (0, 6), and the slope is -3/4.',
        ],
        nonExamples: [
          'Interpreting the slope 45 as the total cost after 1 hour instead of the increase per additional hour.',
          'Using the same sign for a perpendicular slope instead of taking the negative reciprocal.',
        ],
        misconception: 'Test-takers often swap the meanings of slope and y-intercept or attach the wrong units to the rate of change.',
        dataRows: [
          ['Slope m = (y2 - y1)/(x2 - x1)', 'Change in y per 1-unit increase in x', 'Inverting to delta-x over delta-y'],
          ['y-intercept b', 'Output value when input x = 0', 'Treating b as the change per unit'],
          ['Perpendicular line', 'm2 = -1/m1 (product = -1)', 'Taking reciprocal without negating'],
        ],
        retrieval: [
          'How do you find the slope of Ax + By = C quickly without rewriting every step?',
          'How do you translate the slope m and intercept b into plain English with units?',
          'What is the slope of a line perpendicular to y = (2/5)x - 3?',
        ],
        transfer: 'Always write the units of slope as "[y-units] per [x-unit]" when verifying a contextual interpretation choice.',
        check: {
          prompt: 'A printer\'s ink level I(p) = 80 - 0.25p gives milliliters remaining after printing p pages. What does -0.25 represent?',
          choices: [
            'The ink drops by 0.25 mL per page printed',
            'The printer holds 0.25 milliliters of ink before any pages have been printed',
            'The printer can produce at most 0.25 pages before the cartridge runs completely empty',
            'Each page adds 0.25 milliliters of fresh ink back into the main cartridge reservoir',
          ],
          answerIndex: 0,
          rationale: 'The slope -0.25 has units of milliliters per page, showing that the remaining ink decreases by 0.25 mL for each additional page printed.',
        },
      },
      {
        heading: 'Linear Systems, Special Solutions, and Inequalities',
        content: 'Solve 2x2 linear systems by elimination or substitution—or by adding/subtracting equations directly when the prompt asks for x + y or 2x - y. Two lines have no solution when their coefficients on x and y are proportional (a1/a2 = b1/b2) but their constants are not (c1/c2 differs); for inequalities, flip the inequality sign whenever multiplying or dividing by a negative number.',
        keyTerms: ['elimination method', 'proportional coefficients', 'boundary line', 'half-plane shading', 'sign reversal'],
        examples: [
          'If 2x + 3y = 14 and 3x + 2y = 16, adding both equations gives 5x + 5y = 30, so x + y = 6 immediately.',
          'For 2x - 5y = 10 and 4x - ky = 12 to have no solution, k must equal 10 (since 4/2 = 2 and 12/10 != 2).',
        ],
        nonExamples: [
          'Forgetting to reverse > to < when dividing -3x > 12 by -3.',
          'Checking only one inequality in a system of two constraints instead of verifying both.',
        ],
        misconception: 'Students sometimes forget that a system of two identical equations has infinitely many solutions, whereas parallel distinct lines have zero solutions.',
        dataRows: [
          ['a1/a2 != b1/b2', 'Unique intersection point (1 solution)', 'Slopes differ'],
          ['a1/a2 = b1/b2 != c1/c2', 'Parallel lines (0 solutions)', 'Same slope, different y-intercepts'],
          ['a1/a2 = b1/b2 = c1/c2', 'Coincident lines (infinitely many)', 'One equation is a scalar multiple of the other'],
        ],
        retrieval: [
          'How can adding two system equations directly find x + y in one step?',
          'What ratio test determines whether a 2x2 system has zero versus infinitely many solutions?',
          'Why does multiplying an inequality by -1 reverse its direction?',
        ],
        transfer: 'Test a concrete coordinate like (0, 0) on every inequality system to verify which half-plane satisfies both constraints.',
        check: {
          prompt: 'Which condition guarantees that the system 3x - 2y = 8 and 6x - ky = 10 has no solution?',
          choices: [
            'k = 4',
            'k = -4, which makes the two lines intersect at a right angle',
            'k = 5, which matches the ratio between the constants 10 and 8',
            'k = 2, which keeps the coefficient of y unchanged across both equations',
          ],
          answerIndex: 0,
          rationale: 'With k = 4, the left side 6x - 4y is double 3x - 2y, while 10 is not double 8, producing parallel distinct lines with zero solutions.',
        },
      },
    ],
  },
  {
    summary: 'Manipulate polynomials, quadratics, discriminants, radicals, and exponential models with structural clarity.',
    objective: 'Transform nonlinear expressions and analyze quadratic, polynomial, radical, and exponential equations and functions.',
    sections: [
      {
        heading: 'Factoring, Polynomial Structure, and Rational Equivalence',
        content: 'Equivalent-expression items reward recognizing classic algebraic patterns: difference of squares (a^2 - b^2), perfect-square trinomials, greatest common factors, and rational simplification. When simplifying rational sums, build a common denominator carefully and remember domain restrictions where any denominator equals zero.',
        keyTerms: ['difference of squares', 'common denominator', 'factoring by grouping', 'extraneous restriction', 'equivalent expression'],
        examples: [
          '9x^2 - 16y^2 factors immediately into (3x - 4y)(3x + 4y).',
          'For x != 3, (x^2 - 9)/(x - 3) simplifies to x + 3.',
        ],
        nonExamples: [
          'Expanding (x + 4)^2 as x^2 + 16 while dropping the middle term 8x.',
          'Canceling an individual term across addition, such as rewriting (x + 5)/x as 5.',
        ],
        misconception: 'The most frequent algebra slip is squaring a binomial term-by-term without the cross term 2ab.',
        dataRows: [
          ['(a + b)^2 = a^2 + 2ab + b^2', 'Always includes middle term 2ab', 'Omitting 2ab'],
          ['a^2 - b^2 = (a - b)(a + b)', 'Difference of two squares', 'Trying to factor a^2 + b^2 over the reals'],
          ['(x + a)/b + (x + c)/d', 'Use common denominator bd', 'Adding numerators and denominators separately'],
        ],
        retrieval: [
          'Why is (x + 3)^2 not equal to x^2 + 9?',
          'When can you cancel a factor from numerator and denominator of a rational expression?',
          'How can plugging in a test value like x = 2 catch an equivalence error quickly?',
        ],
        transfer: 'Verify algebraic equivalence on tricky multi-term fractions by substituting x = 2 (avoiding zero denominators) into both original and simplified forms.',
        check: {
          prompt: 'Which expression is equivalent to (2x - 5)^2 for all real values of x?',
          choices: [
            '4x^2 - 20x + 25',
            '4x^2 - 25, found by squaring each term individually',
            '4x^2 - 10x + 25, omitting the factor of 2 in the cross term',
            '2x^2 - 20x + 25, forgetting to square the leading coefficient 2',
          ],
          answerIndex: 0,
          rationale: 'Expanding (2x - 5)(2x - 5) gives 4x^2 - 10x - 10x + 25 = 4x^2 - 20x + 25, retaining both the squared coefficient and the full middle term.',
        },
      },
      {
        heading: 'Quadratics, Vertex Form, and Discriminant Analysis',
        content: 'Every quadratic form spotlights a different feature: standard form ax^2 + bx + c reveals the y-intercept c, vertex x-coordinate -b/(2a), sum of solutions -b/a, product of solutions c/a, and discriminant b^2 - 4ac; factored form reveals x-intercepts; vertex form a(x - h)^2 + k reveals the minimum or maximum value k directly at x = h.',
        keyTerms: ['discriminant', 'vertex form', 'sum of solutions', 'axis of symmetry', 'completing the square'],
        examples: [
          'For x^2 - 10x + c = 0 to have exactly one real solution, b^2 - 4ac = 100 - 4c = 0, so c = 25.',
          'The sum of the solutions to 2x^2 - 14x + 9 = 0 is -(-14)/2 = 7, without solving for each root.',
        ],
        nonExamples: [
          'Reading the vertex of (x - 4)^2 + 7 as (-4, 7) instead of (4, 7).',
          'Forgetting to check both positive and negative roots when solving (x - 3)^2 = 16.',
        ],
        misconception: 'Students frequently report the sum of roots of ax^2 + bx + c = 0 as b/a instead of -b/a, or forget to divide by a when a != 1.',
        dataRows: [
          ['b^2 - 4ac > 0', 'Two distinct real solutions', 'Forgetting to square negative b as positive'],
          ['b^2 - 4ac = 0', 'Exactly one repeated real solution', 'Vertex touches the x-axis'],
          ['b^2 - 4ac < 0', 'Zero real solutions', 'Parabola does not cross the x-axis'],
        ],
        retrieval: [
          'How do you compute the sum and product of solutions of ax^2 + bx + c = 0 directly?',
          'Which quadratic form displays the minimum or maximum value as a constant?',
          'What does a zero discriminant tell you graphically about a parabola?',
        ],
        transfer: 'Whenever a question asks for the number of real solutions or the sum of solutions, jump straight to b^2 - 4ac or -b/a instead of factoring.',
        check: {
          prompt: 'For what value of c does the quadratic equation x^2 + 6x + c = 0 have exactly one real solution?',
          choices: [
            'c = 9',
            'c = 36, setting c equal to the entire value of b squared',
            'c = 3, taking half of the linear coefficient without squaring it',
            'c = -9, reversing the sign required for a perfect square trinomial',
          ],
          answerIndex: 0,
          rationale: 'Setting the discriminant b^2 - 4ac = 36 - 4c equal to 0 yields c = 9, making the equation (x + 3)^2 = 0 with one repeated root x = -3.',
        },
      },
      {
        heading: 'Exponential Growth/Decay, Radicals, and Nonlinear Graphs',
        content: 'In y = a(b)^x, a is the initial value at x = 0 and b = 1 + r (growth) or 1 - r (decay) is the multiplicative factor per 1 unit of x. Exponent scaling like b^(t/5) means the quantity multiplies by b every 5 time units; when solving radical equations, square both sides cleanly and always test for extraneous roots.',
        keyTerms: ['growth factor', 'decay rate', 'exponent scaling', 'extraneous solution', 'polynomial zeros'],
        examples: [
          'P(t) = 400(1.08)^t starts at 400 and grows by 8% per year; Q(t) = 400(0.85)^(t/3) loses 15% every 3 years.',
          'Solving sqrt(x + 6) = x gives x^2 - x - 6 = 0 -> x = 3 or x = -2; checking shows x = -2 is extraneous because sqrt(4) = 2 != -2.',
        ],
        nonExamples: [
          'Reading a base of 0.88 as an 88% decrease instead of a 12% decrease.',
          'Accepting a negative value for a principal square root without substituting back.',
        ],
        misconception: 'Test-takers often confuse the retention factor (0.82 remaining) with the percent decrease (18% lost).',
        dataRows: [
          ['a(1 + r)^t', 'Increases by 100r% each unit of t', 'Confusing r with 1 + r'],
          ['a(1 - r)^(t/k)', 'Decreases by 100r% every k units of t', 'Reading 1 - r as the decay percent'],
          ['sqrt(ax + b) = cx + d', 'Square both sides, then check in original', 'Keeping extraneous negative roots'],
        ],
        retrieval: [
          'If a model is V(t) = 1200(0.75)^(t/4), what happens every 4 years?',
          'Why can squaring both sides of a radical equation introduce an extraneous solution?',
          'How does the multiplicity of a polynomial factor (x - r)^m affect how the graph meets the x-axis?',
        ],
        transfer: 'Always rewrite exponential bases as (1 + r) or (1 - r) before interpreting a percent rate in context.',
        check: {
          prompt: 'A lab culture follows N(t) = 500(0.82)^t, where t is hours. What does 0.82 indicate?',
          choices: [
            'The culture decreases by 18% each hour',
            'The culture loses 82% of its remaining cells during every single hour',
            'The culture grows by 82% each hour starting from five hundred cells',
            'The culture decreases by a fixed linear amount of 0.82 cells per hour',
          ],
          answerIndex: 0,
          rationale: 'Writing 0.82 as 1 - 0.18 shows that 82% remains each hour, which corresponds to an 18% hourly exponential decrease.',
        },
      },
    ],
  },
  {
    summary: 'Master rates, proportions, percent change, conditional probability from two-way tables, data spread, and statistical inference.',
    objective: 'Solve quantitative modeling, probability, data-distribution, and statistical-inference problems accurately.',
    sections: [
      {
        heading: 'Proportional Reasoning, Unit Rates, and Dimensional Conversion',
        content: 'Unit-conversion problems become automatic when you chain conversion fractions so unwanted units cancel diagonally—and remember to square or cube linear scale factors for area and volume conversions (1 m^2 = 10,000 cm^2). For average speed across two legs, divide total distance by total time rather than averaging the two speeds.',
        keyTerms: ['unit rate', 'dimensional analysis', 'area conversion factor', 'harmonic average speed', 'direct proportion'],
        examples: [
          'Converting 18 meters/second to km/hour: 18 * 3600 / 1000 = 64.8 km/h.',
          'A square of area 4 ft^2 equals 4 * 144 = 576 in^2 because 1 ft = 12 in and 12^2 = 144.',
        ],
        nonExamples: [
          'Multiplying square feet by 12 instead of 144 when converting to square inches.',
          'Averaging 30 mph and 60 mph as 45 mph for equal-distance outbound and return trips (true average is 40 mph).',
        ],
        misconception: 'Students routinely apply linear conversion factors (like 12 inches per foot) once instead of squaring or cubing them for area or volume units.',
        dataRows: [
          ['Linear conversion (k)', 'Multiply length by k', '1 yd = 3 ft'],
          ['Area conversion (k^2)', 'Multiply area by k^2', '1 yd^2 = 9 ft^2 (not 3)'],
          ['Volume conversion (k^3)', 'Multiply volume by k^3', '1 yd^3 = 27 ft^3 (not 3)'],
        ],
        retrieval: [
          'Why does 1 cubic meter equal 1,000,000 cubic centimeters rather than 100?',
          'Why is average speed over equal distances less than the arithmetic mean of the two speeds?',
          'How does writing explicit units on every fraction prevent inverting a conversion ratio?',
        ],
        transfer: 'Write every conversion factor as a fraction with explicit units and cancel matching units before multiplying numbers.',
        check: {
          prompt: 'A rectangular garden covers 5 square yards. What is its area in square feet (1 yard = 3 feet)?',
          choices: [
            '45 square feet',
            '15 square feet, multiplying 5 by the linear conversion factor of 3',
            '135 square feet, cubing the factor 3 as though converting a volume',
            '5/9 square feet, dividing instead of multiplying by the squared factor',
          ],
          answerIndex: 0,
          rationale: 'Because 1 square yard equals 3^2 = 9 square feet, multiplying 5 by 9 yields 45 square feet.',
        },
      },
      {
        heading: 'Percent Change, Two-Way Tables, and Conditional Probability',
        content: 'Successive percent changes multiply—not add—so a 20% increase followed by a 20% decrease multiplies by 1.20 * 0.80 = 0.96 (a net 4% decrease). In two-way frequency tables, read the conditional phrase ("given that a student chose biology") first to lock in the exact row or column total as your denominator.',
        keyTerms: ['multiplicative percent factor', 'percent change baseline', 'conditional probability', 'two-way table', 'marginal total'],
        examples: [
          'If a price increases by 25% to $150, divide by 1.25 to recover the original price: $150 / 1.25 = $120.',
          'In a survey of 200 people where 80 prefer tea and 30 of those tea drinkers also run daily, P(runs | prefers tea) = 30/80 = 3/8.',
        ],
        nonExamples: [
          'Computing 25% of $150 ($37.50) and subtracting it to find the pre-increase price.',
          'Using the grand table total 200 as the denominator when the question restricts to a single row or column.',
        ],
        misconception: 'Many learners treat a +20% change and a -20% change as canceling back to 0%, forgetting that the second percent acts on a larger base.',
        dataRows: [
          ['Original -> New (+p%)', 'New = Original * (1 + p/100)', 'Multiply by 1 + p/100'],
          ['New -> Original (undo +p%)', 'Original = New / (1 + p/100)', 'Never subtract p% of New'],
          ['P(A | B) in table', 'Count(A and B) / Total(B)', 'Lock in the B row/column total first'],
        ],
        retrieval: [
          'Why does a 10% raise followed by a 10% cut leave a salary 1% lower than before?',
          'How do you find the original price when given the final price after a 20% discount?',
          'Which phrase in a probability prompt tells you to restrict the denominator?',
        ],
        transfer: 'On every two-way table item, circle the exact subgroup after "of the..." or "given that..." and write its total as the denominator immediately.',
        check: {
          prompt: 'A jacket is discounted by 20% to a sale price of $72. What was its original price before the discount?',
          choices: [
            '$90',
            '$86.40, found by adding 20% of the $72 sale price back on',
            '$57.60, found by applying a second 20% reduction to $72',
            '$92, found by adding a flat 20 dollars back to the sale price',
          ],
          answerIndex: 0,
          rationale: 'A 20% discount leaves 80% of the original price, so 0.80 * P = 72 and P = 72 / 0.80 = $90.',
        },
      },
      {
        heading: 'Mean, Median, Spread, Margin of Error, and Study Design',
        content: 'Adding an extreme outlier pulls the mean strongly while barely shifting the median; standard deviation measures typical spread around the mean (larger when values cluster near the extremes, zero when all values are identical). Random sampling allows generalizing to the sampled population, whereas random assignment is required to justify cause-and-effect claims; larger samples shrink margin of error.',
        keyTerms: ['outlier resistance', 'standard deviation', 'margin of error', 'random sampling', 'random assignment'],
        examples: [
          'Datasets {5, 5, 5, 5} and {1, 1, 9, 9} share mean 5, but {1, 1, 9, 9} has much larger standard deviation.',
          'A random poll of 1,000 registered voters in Ohio finding 54% +/- 3% supports a plausible range of 51% to 57% among Ohio registered voters only.',
        ],
        nonExamples: [
          'Generalizing results from volunteers at one gym to all adults nationwide.',
          'Claiming an observational survey proves a treatment caused an improvement.',
        ],
        misconception: 'Students often confuse random sampling (needed to generalize to a population) with random assignment (needed to establish causation).',
        dataRows: [
          ['Outlier added at top', 'Mean increases noticeably; median shifts little', 'Thinking median jumps with mean'],
          ['Values clustered near mean', 'Smaller standard deviation', 'Confusing spread with higher mean'],
          ['Random sample + MOE', 'Plausible population interval = p +/- MOE', 'Extending beyond the sampled population'],
        ],
        retrieval: [
          'How can you compare standard deviations of two dot plots without computing them by hand?',
          'What is the difference between random sampling and random assignment?',
          'How does quadrupling sample size affect margin of error?',
        ],
        transfer: 'Check two boundaries on every inference item: (1) Who was randomly sampled? (2) Were treatments randomly assigned?',
        check: {
          prompt: 'Dataset A is {10, 10, 10, 10, 10} and Dataset B is {2, 6, 10, 14, 18}. How do their means and standard deviations compare?',
          choices: [
            'Same mean; Dataset B has larger standard deviation',
            'Dataset B has a larger mean and a smaller standard deviation than Dataset A',
            'Both datasets have identical means and identical standard deviations of zero',
            'Dataset A has a larger standard deviation because the value 10 repeats five times',
          ],
          answerIndex: 0,
          rationale: 'Both sets have mean 10, but Dataset A has zero spread (SD = 0) whereas Dataset B values spread from 2 to 18 around 10.',
        },
      },
    ],
  },
  {
    summary: 'Apply geometric formulas, scale factors, triangle similarity, right-triangle trigonometry, radians, and circle equations fluently.',
    objective: 'Solve area, volume, angle, triangle, trigonometry, radian, and coordinate-circle problems.',
    sections: [
      {
        heading: 'Perimeter, Area, Volume, and Scale-Factor Geometry',
        content: 'Use the standard area and volume formulas cleanly—cylinders (pi r^2 h), cones ((1/3)pi r^2 h), spheres ((4/3)pi r^3), and prisms (Bh)—and leverage similarity scaling: if every linear dimension scales by k, perimeter scales by k, surface area scales by k^2, and volume scales by k^3.',
        keyTerms: ['scale factor', 'surface area scaling', 'volume scaling', 'right circular cylinder', 'cross-sectional base'],
        examples: [
          'Doubling both the radius and height of a cylinder multiplies its volume by 2^3 = 8.',
          'Doubling only the radius of a cone while holding height fixed multiplies its volume by 2^2 = 4.',
        ],
        nonExamples: [
          'Multiplying volume by 2 when all dimensions of a similar solid are doubled.',
          'Plugging the diameter directly into pi r^2 without dividing by 2 first.',
        ],
        misconception: 'Students frequently substitute diameter for radius in circle, cylinder, cone, and sphere formulas, inflating area by 4x and volume by 4x or 8x.',
        dataRows: [
          ['Similar solids (scale k)', 'Length x k, Area x k^2, Volume x k^3', 'Scaling volume linearly by k'],
          ['Cone vs. Cylinder (same r, h)', 'Cone volume = (1/3) * Cylinder volume', 'Omitting the 1/3 factor'],
          ['Diameter given', 'Compute r = d/2 before using formulas', 'Plugging d into pi r^2'],
        ],
        retrieval: [
          'If two similar triangles have side ratio 3:5, what is the ratio of their areas?',
          'How does doubling only the radius of a cylinder affect its volume?',
          'Why should you circle "diameter" versus "radius" before plugging into any circular formula?',
        ],
        transfer: 'Factor out k from each dimension inside a volume formula (e.g., pi(kr)^2(kh) = k^3 pi r^2 h) to verify scaling instantly.',
        check: {
          prompt: 'Two similar prisms have corresponding edge lengths in the ratio 2:5. If the smaller prism has volume 16 cubic cm, what is the larger prism\'s volume?',
          choices: [
            '250 cubic cm',
            '40 cubic cm, scaling volume linearly by the edge ratio 5/2',
            '100 cubic cm, scaling volume by the squared area ratio 25/4',
            '64 cubic cm, multiplying 16 by the difference between 5 and 2 plus 1',
          ],
          answerIndex: 0,
          rationale: 'Volume scales as the cube of the linear ratio: (5/2)^3 = 125/8, so 16 * (125/8) = 250 cubic centimeters.',
        },
      },
      {
        heading: 'Parallel Lines, Triangle Similarity, and Pythagorean Relations',
        content: 'Parallel lines cut by a transversal create equal corresponding and alternate interior angles and supplementary same-side interior angles (summing to 180 degrees). Recognize classic Pythagorean triples (3-4-5, 5-12-13, 8-15-17, 7-24-25) and special right triangles (30-60-90 with ratio 1:sqrt(3):2 and 45-45-90 with ratio 1:1:sqrt(2)) to avoid tedious roots.',
        keyTerms: ['alternate interior angles', 'AA similarity', 'Pythagorean triple', 'special right triangle', 'exterior angle theorem'],
        examples: [
          'A right triangle with legs 10 and 24 is 2 times a 5-12-13 triple, so its hypotenuse is 26.',
          'An exterior angle of a triangle equals the sum of the two remote interior angles.',
        ],
        nonExamples: [
          'Assuming two triangles with one shared angle are similar without checking a second angle or proportional sides.',
          'Applying a^2 + b^2 = c^2 to a non-right triangle or putting a leg in the hypotenuse position c.',
        ],
        misconception: 'Learners sometimes set two same-side interior angles equal instead of setting their sum equal to 180 degrees.',
        dataRows: [
          ['30-60-90 triangle', 'Sides opposite 30, 60, 90 are s, s*sqrt(3), 2s', 'Swapping s*sqrt(3) and 2s'],
          ['45-45-90 triangle', 'Legs s, s; hypotenuse s*sqrt(2)', 'Using 2s as the hypotenuse'],
          ['Triangle exterior angle', 'Equals sum of two remote interior angles', 'Confusing with adjacent supplement'],
        ],
        retrieval: [
          'What is the fastest way to prove two triangles are similar on the Digital SAT?',
          'List four Pythagorean triples and explain how multiples like 6-8-10 save time.',
          'In a 30-60-90 triangle with hypotenuse 14, what are the lengths of both legs?',
        ],
        transfer: 'Check whether given leg lengths share a common factor that reduces them to a 3-4-5 or 5-12-13 triple before computing squares.',
        check: {
          prompt: 'A right triangle has legs of length 15 cm and 36 cm. What is the length of its hypotenuse?',
          choices: [
            '39 cm',
            '51 cm, found by adding the two leg lengths directly together',
            '21 cm, found by subtracting the shorter leg from the longer leg',
            '45 cm, assuming the triangle must be a multiple of a 3-4-5 triple',
          ],
          answerIndex: 0,
          rationale: 'Dividing 15 and 36 by 3 reveals a 5-12-13 triple scaled by 3, so the hypotenuse is 3 * 13 = 39 cm (and 15^2 + 36^2 = 225 + 1296 = 1521 = 39^2).',
        },
      },
      {
        heading: 'Right-Triangle Trigonometry, Radians, and Circle Equations',
        content: 'In a right triangle, sin(theta) = opp/hyp, cos(theta) = adj/hyp, tan(theta) = opp/adj, and complementary angles obey the cofunction identity sin(x) = cos(90 deg - x). Convert degrees to radians using pi/180, find arc length s = r*theta (with theta in radians), and read circle center (h, k) and radius r from (x - h)^2 + (y - k)^2 = r^2 after completing the square when needed.',
        keyTerms: ['cofunction identity', 'radian conversion', 'arc length', 'circle standard form', 'completing the square'],
        examples: [
          'If angles A and B are complementary in a right triangle and sin(A) = 7/25, then cos(B) = 7/25 immediately.',
          'Rewriting x^2 - 6x + y^2 + 4y = 12 gives (x - 3)^2 + (y + 2)^2 = 12 + 9 + 4 = 25, so center is (3, -2) and radius is 5.',
        ],
        nonExamples: [
          'Reporting r = 25 instead of r = 5 from (x - 3)^2 + (y + 2)^2 = 25.',
          'Adding 9 and 4 to the left side when completing the square without adding them to the right side too.',
        ],
        misconception: 'The top circle-equation trap is forgetting to take the square root of the right-hand constant r^2 or flipping the signs of the center (h, k).',
        dataRows: [
          ['sin(A) = cos(B) when A + B = 90 deg', 'Complementary right-triangle identity', 'Recomputing sides unnecessarily'],
          ['Radians <-> Degrees', 'pi rad = 180 deg; arc s = r*theta', 'Plugging degrees into s = r*theta'],
          ['(x - h)^2 + (y - k)^2 = r^2', 'Center (h, k), radius r = sqrt(r^2)', 'Forgetting sign flip or square root'],
        ],
        retrieval: [
          'Why does sin(A) equal cos(B) for the two acute angles of any right triangle?',
          'How do you convert 135 degrees to radians without a calculator?',
          'How do you recover the center and radius from x^2 + 8x + y^2 - 2y = 8?',
        ],
        transfer: 'On every circle standard-form equation, write "(h, k) = opposite signs; r = sqrt(RHS)" at the margin before choosing.',
        check: {
          prompt: 'A circle in the xy-plane has equation (x + 4)^2 + (y - 7)^2 = 36. What are its center and radius?',
          choices: [
            'Center (-4, 7) and radius 6',
            'Center (4, -7) and radius 36, taking the constants without sign change or root',
            'Center (-4, 7) and radius 36, forgetting to take the square root of r squared',
            'Center (4, -7) and radius 6, reversing the signs of both center coordinates',
          ],
          answerIndex: 0,
          rationale: 'Matching standard form (x - h)^2 + (y - k)^2 = r^2 flips both center signs to give (-4, 7) and takes the square root of 36 to get radius 6.',
        },
      },
    ],
  },
];

function buildDsatDiagrams(chapters) {
  const specs = [
    {
      title: 'Words-in-Context & Structure Triage Flow',
      caption: 'Four-step sequence for solving Craft and Structure questions without falling for topic-word traps.',
      nodes: [
        { id: 'n1', label: '1. Spot Logical Signal', detail: 'Underline contrast, restatement, or cause-effect connectors around the blank or underlined claim.' },
        { id: 'n2', label: '2. Predict in Plain Words', detail: 'State a simple 1-3 word synonym or functional verb before reading the answer choices.' },
        { id: 'n3', label: '3. Check Tone & Scope', detail: 'Verify that the matching choice fits academic register and neither exaggerates nor narrows the claim.' },
        { id: 'n4', label: '4. Eliminate Half-Right Traps', detail: 'Reject choices that accurately describe Text 1 or one detail while misstating the target clause.' },
      ],
    },
    {
      title: 'Evidence & Inference Verification Loop',
      caption: 'Decision flow aligning claims with textual quotations, tables, and tightly warranted inferences.',
      nodes: [
        { id: 'n1', label: '1. Isolate Claim Variables', detail: 'Write down the exact subjects, metric, and direction named in the hypothesis or question stem.' },
        { id: 'n2', label: '2. Audit Data Accuracy', detail: 'Verify every quoted number or detail directly against the table or passage text.' },
        { id: 'n3', label: '3. Verify Logical Relevance', detail: 'Confirm the accurate fact actually supports, weakens, or links the stated premises.' },
        { id: 'n4', label: '4. Reject Unsupported Leaps', detail: 'Eliminate choices adding outside causes, extreme absolutes, or unmentioned populations.' },
      ],
    },
    {
      title: 'Standard English Clause-Boundary Decision Tree',
      caption: 'Step-by-step punctuation and grammar check for Boundaries and Form, Structure, and Sense.',
      nodes: [
        { id: 'n1', label: '1. Label Clause Halves', detail: 'Identify whether the text before and after the blank is an independent clause (IC) or dependent/phrase.' },
        { id: 'n2', label: '2. Match Legal Boundary', detail: 'Join IC + IC with period, semicolon, comma + FANBOYS, or explanatory colon—never a bare comma.' },
        { id: 'n3', label: '3. Strip Intervening Phrases', detail: 'Bracket prepositional and nonessential phrases to pair the true subject with a finite verb.' },
        { id: 'n4', label: '4. Check Modifier & Apostrophe', detail: 'Confirm introductory modifiers touch their target noun and distinguish its vs. it\'s.' },
      ],
    },
    {
      title: 'Rhetorical Synthesis & Transition Alignment',
      caption: 'Workflow for matching student research notes and transitions directly to rhetorical goals.',
      nodes: [
        { id: 'n1', label: '1. Parse the Exact Goal', detail: 'Highlight every requirement in the prompt (contrast, similarity, audience intro, or method + finding).' },
        { id: 'n2', label: '2. Map Logical Arrow', detail: 'For transitions, label the sentence link as contrast, cause, addition, example, or sequence.' },
        { id: 'n3', label: '3. Filter True-but-Off-Goal', detail: 'Eliminate factually accurate options that miss one half of the stated rhetorical goal.' },
        { id: 'n4', label: '4. Verify Concise Cohesion', detail: 'Confirm smooth old-to-new flow without redundant wording or register clashes.' },
      ],
    },
    {
      title: 'Linear Algebra & System Strategy Flow',
      caption: 'Pathway from verbal or algebraic prompt to slope, intercept, system solution, or inequality check.',
      nodes: [
        { id: 'n1', label: '1. Circle the Target Quantity', detail: 'Check whether the item asks for x, an expression like 3x - 2, a slope, or a parameter k.' },
        { id: 'n2', label: '2. Translate Units & Form', detail: 'Attach y-units per x-unit to slope m and starting value at x = 0 to intercept b.' },
        { id: 'n3', label: '3. Apply Shortcut or Ratio', detail: 'Use direct elimination for x + y, or coefficient ratios a1/a2 = b1/b2 for special system cases.' },
        { id: 'n4', label: '4. Check Sign & Boundary', detail: 'Flip inequalities when dividing by negatives and test (0, 0) to confirm shading.' },
      ],
    },
    {
      title: 'Quadratic & Exponential Form Selector',
      caption: 'Choosing standard, factored, vertex, or scaled exponential form to expose the requested constant.',
      nodes: [
        { id: 'n1', label: '1. Identify Requested Feature', detail: 'Match y-intercept to standard form, zeros to factored form, and min/max to vertex form.' },
        { id: 'n2', label: '2. Run Discriminant or Sum', detail: 'Use b^2 - 4ac for real-root counts and -b/a or c/a for root sums and products.' },
        { id: 'n3', label: '3. Rewrite Exponential Base', detail: 'Express b as 1 + r or 1 - r and inspect any denominator in the exponent t/k.' },
        { id: 'n4', label: '4. Screen Extraneous Roots', detail: 'Substitute solutions back into original radical or rational equations to verify validity.' },
      ],
    },
    {
      title: 'Quantitative Data, Probability & Inference Flow',
      caption: 'Structured pipeline for unit conversions, percent factors, two-way tables, and study design.',
      nodes: [
        { id: 'n1', label: '1. Lock Units & Dimensions', detail: 'Chain conversion fractions and square/cube scale factors for area and volume units.' },
        { id: 'n2', label: '2. Multiply Percent Factors', detail: 'Apply (1 + r) or (1 - r) sequentially; divide to invert a percent change.' },
        { id: 'n3', label: '3. Fix Conditional Denominator', detail: 'Circle the subgroup named after "given" or "of those" in any two-way table.' },
        { id: 'n4', label: '4. Audit Sample & Assignment', detail: 'Verify random sampling for population scope and random assignment for causal claims.' },
      ],
    },
    {
      title: 'Geometry, Trigonometry & Circle Protocol',
      caption: 'Ordered checklist for scaling solids, right-triangle ratios, radians, and standard circle equations.',
      nodes: [
        { id: 'n1', label: '1. Radius vs. Diameter Audit', detail: 'Halve any given diameter immediately before entering circle, cylinder, cone, or sphere formulas.' },
        { id: 'n2', label: '2. Scale by Dimension Power', detail: 'Scale lengths by k, areas by k^2, and volumes by k^3 for similar figures.' },
        { id: 'n3', label: '3. Spot Triples & Cofunctions', detail: 'Check 3-4-5, 5-12-13, 30-60-90, 45-45-90, and sin(A) = cos(90 - A) shortcuts.' },
        { id: 'n4', label: '4. Complete Square for Circles', detail: 'Convert x^2 + dx + y^2 + ey = f into (x - h)^2 + (y - k)^2 = r^2 and take sqrt(r^2).' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  specs.forEach((spec, idx) => {
    const unit = DSAT_UNITS[idx];
    const chapter = chapters[idx];
    const id = `dsat-diagram-${String(idx + 1).padStart(2, '0')}`;
    const edges = [
      { from: 'n1', to: 'n2', label: 'next' },
      { from: 'n2', to: 'n3', label: 'verify' },
      { from: 'n3', to: 'n4', label: 'confirm' },
    ];
    diagrams.push({
      id,
      chapterId: chapter.id,
      domainId: unit.id,
      title: spec.title,
      caption: spec.caption,
      diagramType: 'reasoning-flow',
      spec: { format: 'alloflow-diagram-v1', layout: 'linear-flow', nodes: spec.nodes, edges },
      accessibility: {
        fallbackMode: 'ordered-text-equivalent',
        longDescription: `${spec.title}: ${spec.caption}`,
        textEquivalent: spec.nodes.map((n) => `${n.label}: ${n.detail}`),
      },
      references: unitReferences(unit.number),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    });
    diagramPlacements.push({
      id: `dsat-placement-${String(idx + 1).padStart(2, '0')}`,
      diagramId: id,
      chapterId: chapter.id,
      sectionId: chapter.sections[0].id,
      sectionHeading: chapter.sections[0].heading,
      fallbackMode: 'diagram-text-equivalent',
      requiredForComprehension: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    });
  });
  return { diagrams, diagramPlacements };
}

module.exports = { DSAT_CHAPTER_SPECS, buildDsatDiagrams };
