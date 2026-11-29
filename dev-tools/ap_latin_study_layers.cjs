#!/usr/bin/env node
'use strict';

// Study layers for the AP Latin (Revised 2025/2026 CED) Native Learning Library (6 Units, 30 topics 1.1-6.5):
// 6 quickReference cards, 30 glossary terms, 6 misconceptionRemediationPlaybooks,
// 4 unscored FRQ workshops (Literal Translation & Grammatical Precision, Analytical Essay on Paired Passages,
// Short-Answer Contextual & Stylistic Analysis, Sight Prose/Poetry & Scansion Strategy),
// 18 unique flashcards (all back >= 80c), 6 memoryAids, 18 topicDiagnosticRoutes,
// 10 studySessionPlans, 6 spacedReviewPlans, 6 unitReviewRoutes, 3 reviewLadders, 3 40-MCQ practiceForms.

const { LATIN_UNITS, unitReferences } = require('./ap_latin_blueprint.cjs');

function chId(unitNum) {
  return `ap-lat-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return LATIN_UNITS[unitNum - 1].id;
}

function buildLatinStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (6 — 1 per CED Unit)
  const quickReference = [
    {
      id: 'ap-lat-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: Core Latin Morphology, Subjunctives & Sight Prose',
      formulas: [
        'Future Tense Split: 1st/2nd conj = -bo/-bi-/-bu- (amabit, docebit) | 3rd/4th conj = -a-/-e- (ducet, audiet).',
        'Ut Clause Diagnostic: ut + Indicative = "as/when" | ut + Subjunctive + tam/ita/tantus = Result | ut/ne + Subjunctive alone = Purpose/Command.',
        'Relative Tense Rule (Infinitives & Participles): Present = same time as main verb | Perfect = prior to main verb | Future = after main verb.',
        'Ablative Absolute & Connecting Relative: «urbe capta» (time/cause/concession) | sentence-initial «Quo facto» = "And when this had been done."',
      ],
      decisionRules: [
        'Never match adjectives by visual ending rhyme—verify Case, Number, and Gender («nauta bonus», «urbis fortis»).',
        'Always translate deponent verbs (sequor, proficiscor, loquor, conor) actively despite passive morphology.',
        'Translate postpositive particles («enim», «autem», «vero») at the START of the English clause even though they stand second in Latin.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-lat-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: Pliny\'s Letters — Society, Persona & Silver Latin Rhetoric',
      formulas: [
        'Books 1-9 Genre: Curated single-topic literary letters curated for elite publication (self-fashioning: humanitas, modestia, industria).',
        'Core Roman Values: otium (productive scholarly leisure) vs. negotium (civic/legal duty) | amicitia (reciprocal patronage friendship).',
        'Silver Latin Figures: Antithesis (sharp contrast), Tricolon crescens (3-part rise), Asyndeton (no "and" -> speed), Polysyndeton (extra "and" -> weight), Sententia (pithy maxim).',
        'Literal Translation Audit: Preserve exact tense, voice, mood, number, participle timing, and case syntax without free paraphrase.',
      ],
      decisionRules: [
        'Distinguish Pliny\'s humane paternalism («humanitas») toward enslaved household staff from modern abolitionism—he never challenges slavery itself.',
        'When reading Pliny\'s praise of Calpurnia (4.19), note BOTH genuine conjugal warmth AND subtle promotion of Pliny\'s own literary fame.',
        'Identify specific rhetorical devices AND explain how their rhythm sharpens Pliny\'s persona or argument.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-lat-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Vesuvius (6.16 & 6.20) & Trajan\'s Book 10 Rescripts',
      formulas: [
        'Vesuvius Letters (79 CE, to Tacitus): 6.16 = Pliny the Elder\'s umbrella-pine observation, rescue voyage to Stabiae, and calm death | 6.20 = Young Pliny\'s filial escape at Misenum.',
        'Key Vergilian Allusion (6.20.1): «quamquam animus meminisse horret» (Aen. 2.12) casts Pliny saving his mother as Vergilian pietas.',
        'Book 10 Governance (Bithynia-Pontus): Pliny («Domine...», detailed dispatches) <-> Trajan (crisp executive rescripts).',
        'Epistulae 10.96-97 (Christians): (1) Do not hunt them down («conquirendi non sunt»), (2) Reject anonymous pamphlets, (3) Pardon those who recant and sacrifice.',
      ],
      decisionRules: [
        'Never confuse Tacitus (historian addressee of Vesuvius Book 6) with Emperor Trajan (official addressee of Book 10).',
        'Remember Trajan rejected Nicomedia\'s fire guild (10.33-34) out of political anxiety over civic clubs («hetaeriae»), not apathy toward fires.',
        'Anchor paired Pliny–Vergil comparisons in brief, accurately translated Latin citations from BOTH texts.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-lat-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: Dactylic Hexameter Scansion, Word Order & Poetic Forms',
      formulas: [
        'Hexameter Formula (24 morae, 12-17 syl): Feet 1-4 = D (- u u) or S (- -) | Foot 5 = D (- u u) | Foot 6 = - x (spondee/trochee).',
        'Position & Elision Rules: x/z and 2 consonants = heavy; qu = 1 consonant (never makes position); mute+liquid = optional; elide final vowel or -Vm before vowel/h+vowel.',
        'Word-Order Figures: Hyperbaton (wide noun-adj split) | Chiasmus (ABBA) | Synchesis (ABAB) | Golden Line (abVAB).',
        'Poetic Morphology: -ere = -erunt (3pl perf: «conticuere») | Greek Acc (-an/-a: «Aenean») | Accusative of Respect | Ellipsis of «esse».',
      ],
      decisionRules: [
        'ALWAYS mark elisions first, then scan backward from Foot 6 (- x) and Foot 5 (- u u) before filling Feet 1-4.',
        'Link metrical texture to meaning: rapid dactyls = flight/urgency/rumor; heavy spondees = grief/effort/solemn awe.',
        'Check context carefully before reading a poetic «-ere» form as an infinitive—it is very often a 3rd-plural perfect!',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-lat-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: Vergil\'s Aeneid Books 1 & 2 — Pietas, Fate & Troy',
      formulas: [
        'Proem Blueprint (1.1): «Arma» (Iliadic war, Books 7-12) + «virum» (Odyssean voyage, Books 1-6) | Pietas vs. Juno\'s Ira.',
        'Neptune Statesman Simile (1.148-153): Inverts Homer by comparing a natural sea storm to a Roman political riot calmed by a man «pietate gravem».',
        'Book 1 Carthage Irony: Dido = equal founder («dux femina facti»); Trojan murals stand inside JUNO\'s temple («sunt lacrimae rerum»).',
        'Book 2 Fall of Troy: Laocoön («timeo Danaos et dona ferentis») + twin serpents + Sinon\'s lies -> Hector\'s ghost -> Anchises + Penates + Ascanius.',
      ],
      decisionRules: [
        'Remember Juno can delay and inflict suffering, but CANNOT overturn Fate («imperium sine fine»).',
        'Trace Aeneas\'s inner growth in Book 2: shifting from suicidal Homeric furor to protective Roman pietas carrying past (Anchises) and future (Ascanius).',
        'Cite the double cause of Troy\'s deception: Sinon\'s manipulative rhetoric reinforced by the terrifying omen of Laocoön\'s serpents.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-lat-qr-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Unit 6 Quick Reference: Aeneid Books 4, 6 & 12 — Duty, Underworld & Empire\'s Cost',
      formulas: [
        'Book 4 Tragedy: Wounded deer (4.68) + Cave "marriage" («coniugium vocat») + Fama + Mercury -> «Italiam non sponte sequor» -> Punic Wars curse (Hannibal).',
        'Book 6 Katabasis: Sibyl + Golden Bough -> Silent Dido -> Parade of Heroes -> «parcere subiectis et debellare superbos» (6.853) -> Ivory Gate of false dreams.',
        'Book 12 Finale: Kneeling Turnus invokes Daunus -> Aeneas hesitates -> sees Pallas\'s baldric -> «furiis accensus et ira» -> abrupt dark ending.',
        'Critical Lens Balance: Weigh Augustan duty/vengeance for Pallas against tragic human cost and lingering furor.',
      ],
      decisionRules: [
        'Avoid one-dimensional readings of Book 4 or Book 12: Vergil deliberately gives both pietas and human suffering compelling weight.',
        'Connect Anchises\'s «parcere subiectis» (6.853) directly to Aeneas\'s final hesitation and strike over Turnus (12.938-952).',
        'Pair Pliny\'s administrative clemency/duty (Ep. 6.16, 10.97) with Vergil\'s heroic tension for high-scoring comparative essays.',
      ],
      references: unitReferences(6),
    },
  ];

  // 2. Glossary (30 terms — 5 per CED Unit)
  const glossarySpecs = [
    [1, 'Deponent Verb', 'A Latin verb conjugated with passive endings yet carrying active meaning—including an active perfect participle (e.g., «sequor, secutus» = having followed).'],
    [1, 'Ablative Absolute', 'A grammatically independent noun/pronoun + participle (or two nouns) in the ablative case framing temporal, causal, or concessive background («urbe capta»).'],
    [1, 'Accusative + Infinitive (Indirect Statement)', 'Latin reported speech governed by a head verb of saying, thinking, or perceiving, using an accusative subject and an infinitive whose tense is relative to the main verb.'],
    [1, 'Gerundive & Passive Periphrastic', 'A passive verbal adjective (-ndus/-nda/-ndum) expressing necessity or obligation when paired with «esse» and a dative of agent («mihi scribendum est»).'],
    [1, 'Connecting Relative', 'A sentence-initial relative pronoun («Quo facto», «Quibus cognitis») linking back to the previous sentence and translated smoothly as "and this / therefore."'],
    [2, 'Epistolary Self-Fashioning', 'Pliny\'s deliberate curation of Books 1-9 to project an idealized Roman senatorial persona marked by humanitas, literary polish, civic duty, and modesty.'],
    [2, 'Otium vs. Negotium', 'The Roman elite polarity contrasting productive scholarly leisure and villa study (otium) with active public, legal, and senatorial duties (negotium).'],
    [2, 'Amicitia', 'Reciprocal Roman aristocratic friendship uniting personal affection with formal social patronage, literary mentoring, and mutual political favors.'],
    [2, 'Humanitas', 'Cultivated Roman refinement combining humane clemency, empathy, and literary culture—practiced by Pliny within Rome\'s hierarchical society.'],
    [2, 'Tricolon & Asyndeton', 'Silver Latin rhetorical staples pairing three escalating parallel phrases (tricolon crescens) with omitted conjunctions (asyndeton) for crisp momentum.'],
    [3, 'Plinian Eruption (Epistulae 6.16 & 6.20)', 'Pliny the Younger\'s eyewitness letters to Tacitus describing the 79 CE Vesuvius umbrella-pine ash column, his uncle\'s rescue mission, and his own escape from Misenum.'],
    [3, 'Legatus Augusti pro Praetore', 'An imperial governor appointed directly by the emperor—Pliny\'s special administrative post in Bithynia-Pontus (c. 110-112 CE) documented in Book 10.'],
    [3, 'Imperial Rescript (Rescriptum)', 'An official written reply from Emperor Trajan setting binding administrative and legal precedent in response to provincial governors\' dispatches.'],
    [3, 'Collegia / Hetaeriae', 'Local civic guilds or associations (such as a proposed fire brigade in Nicomedia) distrusted by Trajan as potential hotbeds of provincial political factionalism.'],
    [3, 'Euergetism', 'Elite Roman civic benefaction—funding public libraries, schools, baths, and child-support endowments (as Pliny did in Comum) to build civic welfare and family legacy.'],
    [4, 'Dactylic Hexameter', 'Classical epic meter consisting of six quantitative feet (24 morae, 12-17 syllables): four dactyls/spondees, a 5th-foot dactyl (- u u), and a 6th-foot spondee/trochee (- x).'],
    [4, 'Elision & Ecthlipsis', 'The metrical slurring of a word-final vowel (elision) or vowel + -m (ecthlipsis) before an initial vowel or transparent initial h- in the next word.'],
    [4, 'Caesura', 'A deliberate word break falling INSIDE a metrical foot—most commonly in the 3rd foot of a hexameter—shaping rhythmic balance, pause, and emphasis.'],
    [4, 'Hyperbaton, Chiasmus & Golden Line', 'Poetic word-order figures: separated noun-adjective span (hyperbaton), mirrored ABBA order (chiasmus), and symmetric interlocking abVAB arrangement (Golden Line).'],
    [4, 'Syncopated Perfect (-ere) & Accusative of Respect', 'Frequent poetic forms shortening 3pl perfect -erunt to -ere («conticuere») and using the Greek accusative to specify part affected («os umerosque similis»).'],
    [5, 'Pietas', 'Aeneas\'s defining Roman virtue: steadfast devotion and dutiful obligation toward the gods, family (ancestors and descendants), and the future Roman state.'],
    [5, 'Ira & Furor', 'Destructive wrath (Juno\'s «ira») and blinding passion or madness («furor») that continually threaten rational order, fate, and Roman pietas throughout the Aeneid.'],
    [5, 'Neptune Statesman Simile (Aen. 1.148-153)', 'The Aeneid\'s opening epic simile inverting Homer by comparing Neptune\'s calming of a sea storm to a revered Roman statesman quelling a violent mob with words.'],
    [5, 'Imperium sine fine', 'Jupiter\'s Book 1 prophecy promising Rome boundless dominion without limit in space or time, culminating in Augustan peace and chained Furor.'],
    [5, 'Penates', 'Sacred Trojan household gods entrusted by Hector\'s ghost to Aeneas to carry across the sea and re-establish in Italy as Rome\'s spiritual continuity.'],
    [6, 'Fama (Personified Rumor)', 'Vergil\'s monstrous, swift-winged, many-eyed personification of Rumor in Book 4 (4.173-197) that spreads word of Dido and Aeneas\'s union and triggers catastrophe.'],
    [6, 'Katabasis', 'A hero\'s mythic descent to the Underworld—Aeneas\'s Book 6 journey with the Cumaean Sibyl and Golden Bough to receive Rome\'s historical mission from Anchises.'],
    [6, 'Parcere subiectis et debellare superbos', 'Anchises\'s famous Book 6 imperial mandate (6.853) commanding Rome to spare the conquered and crush the proud—tested painfully at Book 12\'s end.'],
    [6, 'Gates of Horn and Ivory', 'The twin Underworld exits (Horn for true shades, Ivory for false dreams) at the end of Book 6; Aeneas\'s exit through Ivory sparks enduring interpretive debate.'],
    [6, 'Balteus of Pallas', 'The engraved sword-belt stripped from Aeneas\'s slain young ally Pallas by Turnus, whose sight in Book 12 ignites Aeneas\'s «furiis accensus et ira» and seals Turnus\'s fate.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-lat-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-lat-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Eliminating Relative-Tense, Deponent & Ut-Clause Translation Errors',
      targetMisconception: 'Translating deponents passively, missing relative tense in indirect statement, or guessing "purpose" on every «ut» clause.',
      stages: [
        { stage: 1, title: 'Run the Mood & Signpost Check on Ut/Cum', instruction: 'Verify indicative vs. subjunctive first; scan backward for «tam/ita/tantus» before calling an «ut» clause Purpose vs. Result.' },
        { stage: 2, title: 'Anchor Infinitive & Participle Time to Main Verb', instruction: 'After a past main verb («dixit»), render present infinitive as past ("was doing") and perfect infinitive as pluperfect ("had done").' },
        { stage: 3, title: 'Flag Deponents & Postpositives Automatically', instruction: 'Mark «sequor/proficiscor/loquor» as active meaning and promote «enim/autem» to the opening word of the English clause.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-lat-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Reading Pliny\'s Curated Persona Without Flattening Roman Social Hierarchies',
      targetMisconception: 'Reading Books 1-9 as unedited private diaries or mistaking Pliny\'s paternalistic «humanitas» for modern egalitarianism or abolitionism.',
      stages: [
        { stage: 1, title: 'Ask What Virtue Pliny Models', instruction: 'Identify whether the letter spotlights productive otium, senatorial duty (negotium), conjugal devotion, or humane moderation.' },
        { stage: 2, title: 'Separate Genre: Books 1-9 vs. Book 10', instruction: 'Contrast polished one-theme literary essays (Books 1-9) with crisp administrative dispatches and Trajan\'s rescripts (Book 10).' },
        { stage: 3, title: 'Preserve Silver Latin Balance Literally', instruction: 'Keep Pliny\'s antitheses, tricola, and exact verb voices intact during literal translation rather than paraphrasing loosely.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-lat-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Separating Eyewitness Roles in Vesuvius (6.16/6.20) & Legal Rules in Book 10',
      targetMisconception: 'Mixing up Pliny the Elder (Stabiae) vs. Pliny the Younger (Misenum), Tacitus vs. Trajan, or misstating Trajan\'s policy on Christians.',
      stages: [
        { stage: 1, title: 'Lock Geography & Addressees', instruction: '6.16 & 6.20 -> Tacitus (uncle sails from Misenum to Stabiae; nephew escapes Misenum with mother). Book 10 -> Trajan (Bithynia-Pontus).' },
        { stage: 2, title: 'Spot the Vergilian Intertext in 6.20', instruction: 'Connect «quamquam animus meminisse horret» (Aen. 2.12) directly to filial pietas during disaster.' },
        { stage: 3, title: 'Verify Trajan\'s Three Rescript Guardrails (10.97)', instruction: 'No hunting down («conquirendi non sunt»), no anonymous accusations, and pardon upon verifiable recantation.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-lat-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Scanning Dactylic Hexameter Error-Free & Linking Meter to Meaning',
      targetMisconception: 'Forgetting -m ecthlipsis or transparent h-, counting «qu» as two consonants, or naming poetic figures without analytical commentary.',
      stages: [
        { stage: 1, title: 'Strike Elisions Before Counting Syllables', instruction: 'Mark every vowel+vowel, -Vm+vowel, and vowel+h- boundary first so phantom syllables never derail foot divisions.' },
        { stage: 2, title: 'Anchor Feet 6 (- x) & 5 (- u u) Backward', instruction: 'Lock the last five syllables first, verify «x/z» heavy and «qu» single, then divide Feet 1-4 cleanly into 4-mora units.' },
        { stage: 3, title: 'Connect Meter & Word Order to Meaning', instruction: 'Explain HOW heavy spondees, swift dactyls, hyperbaton, or chiasmus physically enact the line\'s emotion or action.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-lat-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Decoding Poetic Shortcuts (-ere, Ellipsis) & Tracking Pietas in Aeneid 1-2',
      targetMisconception: 'Misreading poetic «-ere» perfects as infinitives or viewing Aeneas as a static, fearless hero from line 1.',
      stages: [
        { stage: 1, title: 'Audit Poetic Morphology First', instruction: 'Check «-ere» (= -erunt), Greek accusatives («Aenean»), accusatives of respect, and omitted «est/sunt» before parsing syntax.' },
        { stage: 2, title: 'Track Aeneas\'s Arc Across Books 1 & 2', instruction: 'Contrast his terrified opening speech in the storm and reckless rage in burning Troy against his calm leadership and lifting of Anchises.' },
        { stage: 3, title: 'Explain Dramatic Irony in Carthage & Troy', instruction: 'Pair Juno\'s temple murals (Book 1) and Laocoön\'s twin serpents (Book 2) to show how characters misread divine signs.' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-lat-pb-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Writing Nuanced Paired-Passage Essays Across Vergil & Pliny',
      targetMisconception: 'Writing simplistic "pro-empire" or "anti-Aeneas" essays, dropping untranslated Latin blocks, or discussing only one passage at a time.',
      stages: [
        { stage: 1, title: 'Build a Point-by-Point Comparative Thesis', instruction: 'Frame a nuanced claim connecting BOTH passages around a shared Roman value (pietas, leadership, clemency, or human cost).' },
        { stage: 2, title: 'Integrate Concise Translated Latin Proof', instruction: 'Cite 2-5 exact Latin words at a time, translate them faithfully, and analyze syntax, tone, or imagery immediately.' },
        { stage: 3, title: 'Embrace Vergilian Ambiguity', instruction: 'Weigh Anchises\'s «parcere subiectis» (6.853) directly alongside Aeneas\'s «furiis accensus et ira» (12.946) and Pliny\'s real-world parallels.' },
      ],
      references: unitReferences(6),
    },
  ];

  // 4. Four Unscored Official-Format AP Latin FRQ Workshops (100% unique fields!)
  const constructedResponseWorkshops = [
    {
      id: 'ap-lat-ws-01',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'FRQ Workshop 1: Literal Translation & Grammatical Precision (Prose & Poetry)',
      taskType: 'Literal Translation (Pliny & Vergil)',
      estimatedMinutes: 30,
      unscored: true,
      prompt: 'Practice AP Latin literal translation across two short authentic-style segments: (A) a four-clause Pliny prose sentence combining an ablative absolute, a cum-subjunctive clause, and an indirect statement; and (B) four lines of dactylic hexameter combining a syncopated -ere perfect, hyperbaton, and a Greek accusative. Produce grammatically exact English preserving tense, voice, mood, number, and case relationships.',
      taskParts: [
        'Part A (Clause Bracketing): Break both passages into numbered syntactic chunks, marking every main verb, subordinate conjunction, participle, and antecedent before drafting English.',
        'Part B (Literal Rendering): Translate every word faithfully without skipping tiny particles («enim», «tamen», «iam») or smoothing passive voices into active English.',
        'Part C (5-Point Grammar Self-Audit): Verify exact tense/voice on every verb, singular vs. plural on every noun, relative tense in indirect statement, and accurate case functions.',
      ],
      planningFrame: [
        'Chunking Pass: Mark [Abl. Abs.], [Subjunctive Clause], [Acc+Inf], and [Main Clause] cleanly.',
        'Literal Discipline: Match tense (impf "was -ing" vs. perf "-ed"), voice (passive stays passive), number (sg vs. pl), and deponent active sense.',
        'Poetry Check: Flag syncopated «-ere» (= -erunt), omitted «est/sunt», and separated noun-adjective pairs across line breaks.',
      ],
      successCriteria: [
        'Preserves exact Latin tense, mood, voice, and number without paraphrasing away grammatical structure.',
        'Handles relative tense in infinitives/participles and deponent active voice with 100% accuracy.',
        'Produces clear, readable English that accounts for every single Latin word including discourse particles.',
      ],
      sampleOutline: [
        '1. Syntactic Blueprint: Map main subject + main verb first, then attach nested ablative absolute and subordinate clauses.',
        '2. Prose Literal Draft: Render Pliny\'s balanced clauses preserving exact passive voice and causal/circumstantial «cum» nuance.',
        '3. Poetry Literal Draft: Rejoin hyperbaton noun-adjective pairs cleanly while translating «-ere» as 3pl perfect and supplying understood «est».',
        '4. Final Word-by-Word Audit: Cross-check every Latin word against the English draft so zero adverbs or particles vanish.',
      ],
      commonPitfalls: [
        'Turning passive Latin verbs into smooth active English sentences, losing literal-translation rubric points.',
        'Dropping small particles («tamen», «quidem», «etiam», «autem») or changing plural nouns to singular.',
        'Misreading poetic 3rd-plural perfect «-ere» forms as present infinitives.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-lat-ws-02',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'FRQ Workshop 2: Analytical Essay on Paired Passages (Pliny & Vergil)',
      taskType: 'Paired-Passage Analytical Essay',
      estimatedMinutes: 45,
      unscored: true,
      prompt: 'Construct a cohesive analytical essay comparing how Pliny the Younger (Epistulae 6.16/6.20 on the eruption of Vesuvius or Book 10 on governance) and Vergil (Aeneid Books 1, 2, 6, or 12) portray Roman leadership, duty (pietas/officium), and emotional self-control during crisis. Support your comparative thesis with targeted, accurately translated Latin citations from BOTH passages.',
      taskParts: [
        'Part A (Comparative Thesis): Formulate one nuanced thesis addressing how BOTH Pliny and Vergil depict crisis leadership while noting a meaningful contrast shaped by genre (historical letter vs. mythic epic).',
        'Part B (Two Integrated Body Paragraphs): Organize by shared analytical themes (e.g., Calm Composure Amid Panic; Tension Between Duty and Human Cost), citing specific translated Latin words from BOTH authors inside each paragraph.',
        'Part C (Style & Context Synthesis): Analyze at least one rhetorical/poetic feature per passage (Silver Latin antithesis/sententia vs. Vergilian simile/meter/hyperbaton) and conclude with broader Roman cultural significance.',
      ],
      planningFrame: [
        'Minutes 0–10 (T-Chart): Extract 3 short high-value Latin phrases from Pliny + 3 from Vergil; spot one stylistic device in each.',
        'Minutes 10–38 (Drafting): Intro (comparative thesis) -> Body 1 (Leadership & Composure: Pliny + Vergil) -> Body 2 (Duty vs. Emotional/Human Cost: Pliny + Vergil) -> Conclusion.',
        'Minutes 38–45 (Citation Audit): Confirm every Latin phrase is accurately translated in English and tied explicitly to the thesis.',
      ],
      successCriteria: [
        'Weaves Pliny and Vergil together point-by-point around a unified comparative thesis rather than writing two separate essays.',
        'Backs every analytical claim with short, accurately translated Latin words/phrases from BOTH texts.',
        'Links literary/rhetorical craft (meter, simile, antithesis, genre) directly to Roman cultural perspectives (pietas, humanitas, imperium).',
      ],
      sampleOutline: [
        '1. Thesis: While both Pliny and Vergil celebrate self-mastery and protective duty in crisis, Pliny frames civic courage through Stoic rational observation whereas Vergil exposes the tragic internal collision of pietas and furor.',
        '2. Body 1 (Calm Leadership): Pair Pliny the Elder\'s «fortes fortuna iuvat» / «maximo animo» (6.16) with Aeneas hiding grief («premit altum corde dolorem», 1.209) and Neptune\'s statesman simile.',
        '3. Body 2 (Duty & Cost): Contrast young Pliny\'s Vergilian «quamquam animus meminisse horret» (6.20) rescuing his mother against Aeneas\'s painful loss of Creusa/Dido and Book 12\'s «furiis accensus et ira».',
        '4. Conclusion: Synthesize how epic myth and Silver Latin epistolary prose jointly define Roman leadership under pressure.',
      ],
      commonPitfalls: [
        'Writing a 3-paragraph summary of Vergil followed by a hurried 1-paragraph mention of Pliny.',
        'Quoting long untranslated Latin blocks without explaining specific words or grammatical choices.',
        'Making vague plot claims ("Aeneas is a good leader") without citing exact Latin evidence.',
      ],
      references: unitReferences(6),
    },
    {
      id: 'ap-lat-ws-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'FRQ Workshop 3: Short-Answer Contextual, Syntactic & Stylistic Analysis',
      taskType: 'Short-Answer Passage Analysis',
      estimatedMinutes: 25,
      unscored: true,
      prompt: 'Practice answering rapid multi-part AP Latin short-answer questions anchored in a 10-line Pliny or Vergil excerpt: identifying exact grammatical case/mood uses, naming a specific rhetorical/poetic figure with exact Latin words, explaining an allusion or Roman cultural practice, and connecting the passage to surrounding narrative context.',
      taskParts: [
        'Part A (Precision Grammar Qs): Identify exact case + grammatical use (e.g., ablative of separation, dative of agent, genitive of description) and exact mood + clause type (e.g., imperfect subjunctive in a result clause).',
        'Part B (Stylistic Device Qs): Name one concrete figure (chiasmus, litotes, anaphora, asyndeton, alliteration), quote the exact Latin words containing it, and explain its specific contextual effect in 1-2 crisp sentences.',
        'Part C (Cultural & Narrative Context Qs): Situate the excerpt precisely (speaker, addressee, historical/mythic occasion, and Roman cultural norm such as amicitia, Penates, or rescript law).',
      ],
      planningFrame: [
        'Grammar Precision Rule: Always give BOTH parts asked — e.g., Case AND syntactic reason ("ablative of means"), or Mood AND clause type ("subjunctive in an indirect question").',
        'Device Formula: [Exact Device Name] + [2-4 Latin Words] + [Accurate Translation] + [Specific Effect on Tone/Meaning].',
        'Conciseness Check: Answer the exact prompt directly first—no fluff introductions or off-passage plot retelling.',
      ],
      successCriteria: [
        'Answers every sub-question directly with exact grammatical terminology (never vague labels like "shows action").',
        'Quotes the exact Latin words required when asked to "write out the Latin" without accidental copying errors.',
        'Explains Roman cultural institutions (Penates, cursus honorum, collegia, auspices) accurately in historical context.',
      ],
      sampleOutline: [
        '1. Case/Syntax Item: State exact case + named construction + governing word in Latin.',
        '2. Subjunctive/Clause Item: Identify tense + mood + exact clause category + English rendering.',
        '3. Poetic/Rhetorical Item: Name figure (e.g., litotes: «non ignara», "not ignorant") and link directly to Dido\'s deep empathy.',
        '4. Context Item: Identify addressee/setting and connect briefly to the broader book arc.',
      ],
      commonPitfalls: [
        'Giving only the case ("ablative") when the prompt explicitly asks for case AND syntactic usage.',
        'Translating into English when the question instructs "write out the Latin word(s)"—or vice versa.',
        'Identifying a stylistic device accurately while quoting the wrong Latin line.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-lat-ws-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'FRQ Workshop 4: Sight Prose/Poetry Strategy & Dactylic Hexameter Scansion Lab',
      taskType: 'Sight Comprehension & Scansion Drill',
      estimatedMinutes: 25,
      unscored: true,
      prompt: 'Execute a structured unseen-passage and scansion protocol: scan four dactylic hexameter lines (marking elisions, syllable quantities, foot boundaries, and principal caesura) and apply left-to-right syntactic chunking plus word-root analysis to decode an unfamiliar prose or poetry sight passage.',
      taskParts: [
        'Part A (4-Line Scansion Protocol): Mark all vowel, -Vm (ecthlipsis), and h- elisions first; anchor Feet 6 (- x) and 5 (- u u) backward; determine Feet 1-4 via nature, diphthongs, and position rules.',
        'Part B (Expressive Meter Commentary): Classify each scanned line as predominantly dactylic (swift/agitated) or spondaic (heavy/solemn) and explain how its rhythm mirrors the Latin content.',
        'Part C (Sight Vocabulary & Syntax Decoding): Decode three unfamiliar sight words via Latin root families and prefixes (con-, re-, sub-, prae-) while bracketing subordinate clauses cleanly.',
      ],
      planningFrame: [
        'Scansion Order: (1) Mark elisions -> (2) Mark diphthongs & obvious position lengths (CC, x, z; NOT qu!) -> (3) Lock Foot 6 (- x) & Foot 5 (- u u) -> (4) Fill Feet 1-4 verifying 24 morae.',
        'Caesura Check: Locate the principal word break inside Foot 3 (or Foot 2/4) dividing the line\'s sense.',
        'Sight Rescue: Never stall on one unknown noun—determine its case ending and grammatical slot from surrounding verbs and modifiers first.',
      ],
      successCriteria: [
        'Produces exact 6-foot quantitative scansions with zero elision oversights and valid 12-17 syllable counts.',
        'Applies position rules accurately (x/z heavy, qu single consonant, mute+liquid flexible) across word boundaries.',
        'Decodes unseen sight clauses accurately using inflectional structure, discourse particles, and Latin etymology.',
      ],
      sampleOutline: [
        '1. Line 1 Scansion (e.g., Aen. 1.1): DDSSDS (15 syl, 0 elisions, 3rd-foot caesura after «cano»).',
        '2. Line 2 Scansion (e.g., Aen. 1.118): SSSSDS (13 syl, 0 elisions — four opening spondees enact vast heavy waves; contrast Aen. 1.3 DSSSDS with 2 elisions «mult(um) ill(e) et»).',
        '3. Line 3 Scansion (e.g., Aen. 8.596): DDDDDS (17 syl, 0 elisions — five rapid dactyls enact galloping hooves).',
        '4. Sight Chunking Walk-Through: Bracket main verb, ablative absolute, and root-decoded vocabulary cleanly.',
      ],
      commonPitfalls: [
        'Forgetting to elide a word-final «-m» syllable before a following vowel or «h-».',
        'Treating «qu» as two consonants creating length by position instead of a single labiovelar sound.',
        'Translating unseen Latin words strictly by English derivatives (false friends like «invidia» = envy/resentment, not "invitation").',
      ],
      references: unitReferences(4),
    },
  ];

  // 5. Flashcards (18 — 3 per CED Unit, all unique fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, 'How do 1st/2nd conjugation future indicative verbs differ morphologically from 3rd/4th conjugation futures?', 'First and second conjugations form the future with -bo/-bi-/-bu- (amabit, docebit), whereas third and fourth conjugations use the vowel sign -a-/-e- (ducet, audiet).'],
    [1, 'How do you distinguish an «ut» Result clause from an «ut» Purpose clause in Latin prose?', 'Both take «ut» + subjunctive, but a Result clause is signaled by a correlative like «tam», «ita», «sic», «adeo», or «tantus» in the main clause (and negates with «ut non», never «ne»).'],
    [1, 'How does relative tense work for Latin infinitives inside an Indirect Statement?', 'Present infinitive = simultaneous with the main verb, perfect infinitive = prior to the main verb, and future infinitive = subsequent to the main verb—shifting back in English after past head verbs.'],
    [2, 'How do Pliny\'s curated Books 1-9 differ in genre and purpose from Book 10?', 'Books 1-9 are polished single-theme literary letters edited by Pliny for public acclaim and senatorial self-fashioning, whereas Book 10 preserves authentic administrative dispatches with Emperor Trajan.'],
    [2, 'What do «otium», «negotium», and «amicitia» mean in Pliny\'s Roman aristocratic world?', '«Negotium» is public civic/legal duty, «otium» is productive scholarly and literary leisure at villas, and «amicitia» is reciprocal elite friendship carrying patronage and mentoring obligations.'],
    [2, 'How does Pliny\'s «humanitas» toward enslaved household members sit within Roman society?', 'Pliny models clement, compassionate estate stewardship—grieving sick enslaved staff and honoring informal wills—yet remains an elite enslaver who never questions the institution of slavery itself.'],
    [3, 'How do Epistulae 6.16 and 6.20 divide the eyewitness story of the 79 CE eruption of Mount Vesuvius?', 'Letter 6.16 recounts Pliny the Elder\'s scientific observation of the umbrella-pine cloud, rescue voyage to Stabiae, and calm death; 6.20 recounts young Pliny\'s escape with his mother at Misenum.'],
    [3, 'What famous Vergilian quotation opens Epistulae 6.20, and why did Pliny choose it?', 'Pliny quotes «quamquam animus meminisse horret» (Aeneid 2.12), framing his refusal to abandon his mother amid burning Vesuvian ash as an authentic Roman act of Vergilian filial pietas.'],
    [3, 'What three legal rules did Emperor Trajan establish in Epistulae 10.97 regarding early Christians?', 'Trajan ruled that Christians must NOT be proactively hunted down («conquirendi non sunt»), anonymous pamphlets must be rejected as unworthy of the age, and recanting defendants earn pardon.'],
    [4, 'What are the exact foot rules, syllable range, and total morae of a Latin dactylic hexameter?', 'Six quantitative feet totaling 24 morae (12-17 syllables): Feet 1-4 are dactyls (- u u) or spondees (- -), Foot 5 is a dactyl (- u u), and Foot 6 is a two-syllable spondee or trochee (- x).'],
    [4, 'When does Latin elision occur, and how do «h», «-m», «x/z», and «qu» behave in scansion?', 'Final vowels and vowel+-m (ecthlipsis) elide before initial vowels or transparent h-; x and z are double consonants making position, while qu counts as ONE consonant and never makes position.'],
    [4, 'What distinguishes Chiasmus (ABBA), Synchesis (ABAB), and a Golden Line (abVAB) in Latin poetry?', 'Chiasmus mirrors grammatical pairs symmetrically (ABBA), synchesis interlocks them alternately (ABAB), and a Golden Line frames a central verb between two adjectives and their matching nouns (abVAB).'],
    [5, 'How does Vergil\'s first epic simile (Neptune calming the storm, Aen. 1.148-153) invert Homer?', 'Instead of comparing human conflict to natural storms as Homer does, Vergil compares a cosmic sea storm to a Roman civic mob calmed by a respected statesman «pietate gravem».'],
    [5, 'What is the dramatic irony of Aeneas weeping before the Trojan War murals in Juno\'s temple (Book 1)?', 'Aeneas reads the panels as compassionate Carthaginian sympathy («sunt lacrimae rerum»), overlooking that they decorate a temple honoring Juno—Troy\'s implacable divine enemy.'],
    [5, 'What twin forces persuade the Trojans to breach their own walls for the Wooden Horse in Book 2?', 'Sinon\'s manipulative, tearful rhetoric exploits Trojan compassion, and the terrifying omen of twin sea serpents crushing Laocoön convinces Troy that harming the horse offended Minerva.'],
    [6, 'How does Dido\'s dying curse in Aeneid Book 4 connect personal tragedy to Roman history?', 'Praying for an unknown avenger to rise from her bones («Exoriare aliquis nostris ex ossibus ultor», 4.625) prophetically explains Hannibal and the centuries-long Punic Wars between Carthage and Rome.'],
    [6, 'What imperial mandate does Anchises deliver in Book 6, and what enigmatic exit closes the book?', 'Anchises defines Rome\'s mission as governing peoples, imposing peace, sparing the conquered («parcere subiectis»), and crushing the proud—yet Aeneas exits through the Ivory Gate of false dreams.'],
    [6, 'Why does Aeneas\'s killing of Turnus at the close of Book 12 spark enduring scholarly debate?', 'When Pallas\'s baldric inflames Aeneas («furiis accensus et ira»), duty to avenge his slain ward collides directly with Anchises\'s clemency mandate («parcere subiectis»), ending the epic in moral tension.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-lat-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (6 — 1 per CED Unit)
  const memoryAidSpecs = [
    [1, 'BO-BI-BU vs. A-E + UT-SIGNPOST (Unit 1)', '1st/2nd future = -bo/-bi-/-bu-, 3rd/4th = -a-/-e-; scan backward for tam/ita/tantus before classifying ut + subjunctive as Result vs. Purpose.'],
    [2, 'OTIUM + HUMANITAS + SILVER BALANCE (Unit 2)', 'Pliny Books 1-9 = curated literary self-fashioning balancing scholarly otium, senatorial negotium, and crisp antithesis/tricolon/asyndeton.'],
    [3, '6.16 UNCLE-STABIAE / 6.20 NEPHEW-MISENUM / 10 TRAJAN (Unit 3)', 'Book 6 to Tacitus (Vesuvius + Aen. 2.12 pietas); Book 10 to Trajan (Bithynia governance, no collegia, no hunting down or anonymous charges in 10.97).'],
    [4, 'ELIDE FIRST -> LOCK 6 (- x) & 5 (- u u) -> 24 MORAE (Unit 4)', 'Always mark vowel/-m/h elisions first, scan backward from Feet 6 and 5, remember qu = 1 consonant, and decode -ere = -erunt in verse.'],
    [5, 'ARMA + VIRUM | PIETAS vs. IRA | ANCHISES-PENATES-ASCANIUS (Unit 5)', 'Book 1 fuses Iliad+Odyssey and Neptune\'s statesman simile; Book 2 transforms Aeneas from battle-furor to lifting past (Anchises) and leading future (Ascanius).'],
    [6, 'DEER (B4) -> PARCERE SUBIECTIS & IVORY GATE (B6) -> BALDRIC & IRA (B12) (Unit 6)', 'Trace the epic\'s moral arc from Dido\'s Punic curse through Anchises\'s clemency rule to Aeneas\'s «furiis accensus et ira» finale.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-lat-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this anchor during ${LATIN_UNITS[unit - 1].shortLabel} translation, scansion, and analytical tasks.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (18 — 1 per section across all 6 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-lat-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review the grammar/scansion matrices, and complete ${matchingItems.length} aligned AP Latin items.`,
      });
    }
  }

  // 8. Study Session Plans (10 — 6 unit sprints + 4 FRQ/scansion/exam sprints)
  const studySessionPlans = [
    ...LATIN_UNITS.map((u, idx) => ({
      id: `ap-lat-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} — ${u.shortLabel} Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} across all 3 sections and ${u.targetItems} aligned grammar, scansion, and textual-analysis MCQs.`,
      steps: [
        `Read all 3 sections of ${chapters[idx].title} and review the 4-node conceptual diagram.`,
        'Complete all 3 inline AP Latin knowledge checks without peeking at rationales.',
        `Drill ${u.targetItems} unit-aligned morphology, translation, literary-device, and contextual items.`,
        'Close with the unit quick-reference card and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-lat-session-07',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Session 7: Literal Translation Precision Sprint (Pliny Prose & Vergil Verse)',
      durationMinutes: 45,
      focus: 'Eliminate tense/voice/deponent/relative-tense errors across Pliny\'s Letters and Vergil\'s Aeneid.',
      steps: [
        'Complete FRQ Workshop 1 (Literal Translation & Grammatical Precision) with left-to-right clause bracketing.',
        'Audit passive voices, ablative absolutes, and poetic -ere perfects using Playbooks 1 and 5.',
        'Review flashcards 1-6.',
      ],
      sectionIds: [chapters[0].sections[1].id, chapters[1].sections[2].id, chapters[3].sections[2].id],
    },
    {
      id: 'ap-lat-session-08',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Session 8: Dactylic Hexameter Scansion & Sight-Reading Sprint',
      durationMinutes: 45,
      focus: 'Master elision, ecthlipsis, position length (x/z vs. qu), caesura, and expressive meter commentary.',
      steps: [
        'Complete FRQ Workshop 4 (Sight Prose/Poetry & Scansion Strategy) scanning four authentic hexameter lines.',
        'Audit word-order devices (hyperbaton, chiasmus, synchesis, Golden Line) via Playbook 4.',
        'Review flashcards 10-12.',
      ],
      sectionIds: [chapters[0].sections[2].id, chapters[3].sections[0].id, chapters[3].sections[1].id],
    },
    {
      id: 'ap-lat-session-09',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Session 9: Pliny–Vergil Paired-Passage Essay & Short-Answer Sprint',
      durationMinutes: 60,
      focus: 'Build integrated comparative theses linking Pliny (6.16/6.20, Book 10) and Vergil (Books 1, 2, 4, 6, 12) with concise translated Latin citations.',
      steps: [
        'Complete FRQ Workshop 2 (Analytical Essay on Paired Passages) and FRQ Workshop 3 (Short-Answer Contextual & Stylistic Analysis).',
        'Verify every Latin citation is brief, accurately translated, and linked to cultural perspective via Playbooks 3 and 6.',
        'Review flashcards 7-9 and 13-18.',
      ],
      sectionIds: [chapters[2].sections[2].id, chapters[4].sections[2].id, chapters[5].sections[2].id],
    },
    {
      id: 'ap-lat-session-10',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Session 10: Full 40-MCQ Timed Simulation Across Revised 2025/2026 CED',
      durationMinutes: 55,
      focus: 'Test cross-unit mastery across Pliny, Vergil, sight prose/poetry, subjunctive syntax, and hexameter scansion.',
      steps: [
        'Complete Practice Form A (40 balanced MCQs spanning all 6 units and 30 official topics).',
        'Route missed items straight to their linked lesson section and remediation playbook.',
        'Run a final spaced retrieval pass through all 18 flashcards.',
      ],
      sectionIds: chapters.map((c) => c.sections[0].id),
    },
  ];

  // 9. Spaced Review Plans (6 — 1 per CED Unit)
  const spacedReviewPlans = LATIN_UNITS.map((u, idx) => ({
    id: `ap-lat-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-practice ${u.shortLabel} morphology, scansion rules, and cultural/literary analysis at expanding intervals.`,
  }));

  // 10. Unit Review Routes (6 — 1 per CED Unit)
  const unitReviewRoutes = LATIN_UNITS.map((u, idx) => ({
    id: `ap-lat-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'ap-lat-ladder-01',
      title: 'Tier 1: Prose Foundations & Pliny\'s Roman Society (Units 1-2)',
      description: 'Lock in declensions, verb tenses, subjunctives, indirect statement, Pliny\'s self-fashioning, and Silver Latin style.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id],
    },
    {
      id: 'ap-lat-ladder-02',
      title: 'Tier 2: Vesuvius, Imperial Law, Hexameter Scansion & Poetics (Units 3-4)',
      description: 'Master Epistulae 6.16/6.20, Book 10 rescripts, quantitative scansion, elision, word-order figures, and poetic morphology.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[2].id, constructedResponseWorkshops[3].id],
    },
    {
      id: 'ap-lat-ladder-03',
      title: 'Tier 3: Vergil\'s Aeneid (Books 1, 2, 4, 6 & 12) & Paired Synthesis (Units 5-6)',
      description: 'Integrate pietas vs. furor, Dido\'s tragedy, Anchises\'s Underworld mandate, Book 12 ambiguity, and Pliny–Vergil essays.',
      chapterIds: [chId(5), chId(6)],
      workshopIds: [constructedResponseWorkshops[1].id],
    },
  ];

  // 12. Practice Forms (3 full-length 40-MCQ simulations)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 40 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 5) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-lat-form-a',
      title: 'Practice Form A: Balanced 6-Unit Revised 2025/2026 AP Latin 40-MCQ Simulation',
      description: '40 original AP Latin items spanning Pliny\'s Letters, Vergil\'s Aeneid, sight prose/poetry, and all 30 CED topics.',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-lat-form-b',
      title: 'Practice Form B: Morphology, Subjunctive Clauses & Hexameter Scansion 40-MCQ',
      description: '40 original technical items emphasizing declensions, deponents, indirect statement, ut/cum clauses, elision, and meter.',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-lat-form-c',
      title: 'Practice Form C: Literary Devices, Roman Context & Pliny–Vergil Synthesis 40-MCQ',
      description: '40 original analytical items emphasizing Silver Latin rhetoric, epic similes, Vesuvius, Trajan, Dido, and Book 12.',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(2),
    },
  ];

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildLatinStudyLayers };
