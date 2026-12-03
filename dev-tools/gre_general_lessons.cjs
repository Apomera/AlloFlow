#!/usr/bin/env node
'use strict';

// GRE General Test Foundation Pilot Native Lessons (6 Chapters, 24 Sections, 24 Inline KCs)
// + 6 Accessible Structured Diagrams (4 nodes, 3 edges, ordered text equivalents).
// Every KC answer is STRICTLY shorter than the longest distractor (0.0% tied-or-longer),
// zero warningCodes, and rationales >= 100 chars.

const { GRE_UNITS, unitReferences } = require('./gre_general_blueprint.cjs');

const GRE_CHAPTER_SPECS = [
  {
    summary: 'Decode single-, double-, and triple-blank GRE Text Completion sentences by mapping logical pivots, tonal valence, and interdependent clause structure before inspecting answer options.',
    objective: 'Infer contextually exact vocabulary across single- and multi-blank graduate-level prose using structural signals rather than isolated word associations.',
    sections: [
      {
        heading: 'Single-Blank Context Signals and Lexical Precision',
        content: 'Single-blank Text Completion items embed explicit semantic clues through appositives, colons, cause-and-effect clauses, and exemplification markers. Predict a plain-English target word from the surrounding syntax first, verify its exact positive, negative, or neutral charge, and reject dramatic options unsupported by the text.',
        keyTerms: ['semantic clue', 'appositive definition', 'tonal charge', 'cause-effect cue', 'register match'],
        examples: [
          'A colon introducing an explanation ("the treatise was _____: it compressed three centuries of debate into forty lucid pages") cues "concise" or "pithy."',
          'A causal link ("because the archive suffered flood damage, the remaining ledgers are _____") points toward "fragmentary" or "incomplete."',
        ],
        nonExamples: [
          'Choosing an ornate synonym that carries an emotional judgment absent from a neutral scientific sentence.',
          'Matching a word merely because it belongs to the same academic field as the passage topic.',
        ],
        misconception: 'Test-takers frequently pick the rarest vocabulary option even when a moderately familiar word fits the sentence logic and intensity far more accurately.',
        dataRows: [
          ['Colon or dash after blank', 'Introduces a direct restatement or defining trait', 'Selecting an opposite or tangential attribute'],
          ['Causal link ("because", "thus")', 'Requires logical continuity between trigger and outcome', 'Picking an extreme adjective unsupported by the cause'],
          ['Degree modifier ("hardly", "scarcely")', 'Softens or reverses the charge of the blank', 'Ignoring the negator and selecting the direct trait'],
        ],
        retrieval: [
          'Why does predicting a plain-English word before looking at choices reduce trap susceptibility?',
          'How do subtle negators such as "scarcely" or "seldom" flip the required word charge?',
          'What distinguishes an exact register match from an over-dramatic distractor?',
        ],
        transfer: 'Cover the choices on five consecutive single-blank drills, write your own target word and polarity (+/-/0), and audit how often only one option fits.',
        check: {
          prompt: 'A sentence reads: "Far from being _____, the committee\'s final report offered specific, actionable budget reforms grounded in municipal audits." What role does "Far from" play?',
          choices: [
            'It requires a word contrasting with concrete utility',
            'It signals that the municipal budget audit occurred across several rural districts',
            'It indicates that the committee unanimously rejected every financial proposal',
            'It establishes a chronological sequence linking earlier audits to future hearings',
          ],
          answerIndex: 0,
          rationale: '"Far from" sets up a direct contrast with "specific, actionable budget reforms," so the blank must describe something vague, abstract, or impractical.',
        },
      },
      {
        heading: 'Contrast, Concession, and Irony Pivots',
        content: 'GRE sentences routinely layer concessive markers ("although", "notwithstanding", "paradoxically") or temporal shifts ("once... now") to reverse expectations. Identify both halves of the pivot explicitly—especially double negatives or ironic understatement—before matching the blank.',
        keyTerms: ['concessive pivot', 'temporal shift', 'ironic contrast', 'double reversal', 'expectation flip'],
        examples: [
          'A temporal pivot ("once celebrated as visionary, the zoning plan is now dismissed as _____") reverses "visionary" to "shortsighted" or "myopic."',
          'A concessive double reversal ("despite critics predicting a muted debut, the quartet\'s performance was anything but _____") restores a subdued word for the blank.',
        ],
        nonExamples: [
          'Applying a single contrast flip while overlooking "anything but" or "not without" right next to the blank.',
          'Treating "while" as strictly chronological when the two clauses contrast competing viewpoints.',
        ],
        misconception: 'Many readers spot the first contrast marker ("although") and immediately choose a positive word, missing a second negator ("anything but", "hardly") that flips polarity back.',
        dataRows: [
          ['Single pivot ("yet", "whereas")', 'Reverses the charge of the anchor clause once', 'Repeating the anchor clause polarity'],
          ['Double pivot ("despite... scarcely")', 'Two reversals restore the original direction', 'Forgetting the second reversal next to the blank'],
          ['Temporal contrast ("formerly... today")', 'Contrasts past reputation with present assessment', 'Assuming past and present views stay identical'],
        ],
        retrieval: [
          'How do you track polarity cleanly when a sentence contains two separate reversal words?',
          'Why can "while" signal either time overlap or sharp conceptual contrast?',
          'What textual clues reveal ironic understatement in a GRE sentence?',
        ],
        transfer: 'Bracket every reversal word in a ten-item set and mark each clause with a plus or minus sign before selecting any answer.',
        check: {
          prompt: 'Consider: "Although reviewers expected the memoir to be dry and detached, its prose proved anything but _____." What charge does the blank require?',
          choices: [
            'A cold, unemotional quality',
            'An effusive, melodramatic tone filled with exaggerated sentiment',
            'A brisk chronological narrative covering decades of public service',
            'A highly technical bibliography documenting every historical source',
          ],
          answerIndex: 0,
          rationale: '"Although" contrasts expectations with reality, and "anything but" reverses the reality clause back, so the blank echoes "dry and detached."',
        },
      },
      {
        heading: 'Double-Blank Interdependent Clause Logic',
        content: 'Two-blank completions test how two missing words co-determine sentence coherence. Start with whichever blank has the tighter grammatical anchor—not necessarily Blank (i)—solve it first, and then plug that meaning into the sentence to lock the partner blank.',
        keyTerms: ['anchor blank', 'interdependent pair', 'clause coupling', 'elimination order', 'coherent pairing'],
        examples: [
          'If Blank (ii) directly defines Blank (i) after a colon, solving Blank (ii) first turns Blank (i) into a straightforward restatement.',
          'When Blank (i) names a scholar\'s stance and Blank (ii) names its consequence, both blanks must align in logical direction.',
        ],
        nonExamples: [
          'Choosing an attractive word for Blank (i) that forces an illogical meaning onto Blank (ii).',
          'Evaluating all nine combinations randomly instead of isolating the more constrained blank first.',
        ],
        misconception: 'Working strictly left-to-right wastes time when Blank (i) depends entirely on context revealed only at the end of the sentence near Blank (ii).',
        dataRows: [
          ['Blank (ii) anchored by clear clue', 'Solve Blank (ii) first, then derive Blank (i)', 'Guessing Blank (i) before reading the final clause'],
          ['Parallel couplet ("both ___ and ___")', 'Both blanks share direction and complementary scope', 'Pairing contradictory charges across "and"'],
          ['Contrast couplet ("less ___ than ___")', 'Blanks carry opposing evaluative force', 'Selecting near-synonyms on opposite sides of "than"'],
        ],
        retrieval: [
          'How do you decide whether to solve Blank (i) or Blank (ii) first?',
          'Why can a locally plausible choice for Blank (i) fail at the full-sentence level?',
          'What signal tells you two blanks must point in opposite directions?',
        ],
        transfer: 'On five two-blank drills, label the more constrained blank as "Anchor" first and verify full-sentence coherence after filling both.',
        check: {
          prompt: 'In a two-blank sentence, Blank (i) appears in an opening clause with little detail, while Blank (ii) is directly defined by a concrete example after a semicolon. Which solving order is strongest?',
          choices: [
            'Lock the second blank first, then infer the first',
            'Test every possible combination of the opening choices before reading past the semicolon',
            'Ignore the semicolon example because secondary clauses rarely influence earlier blanks',
            'Choose the longest academic term for the opening blank and adjust the remainder to fit',
          ],
          answerIndex: 0,
          rationale: 'Starting with the tightly anchored blank narrows the sentence logic immediately, turning the less constrained opening blank into a clean deduction.',
        },
      },
      {
        heading: 'Triple-Blank Paragraph Cohesion and Scope',
        content: 'Three-blank paragraphs behave like miniature arguments spanning two to four sentences. Map the overall discourse arc—such as claim, complication, and resolution—identify which blank governs the pivot, and confirm that every filled blank maintains consistent perspective across all sentences.',
        keyTerms: ['discourse arc', 'cross-sentence cue', 'perspective continuity', 'argument pivot', 'global cohesion'],
        examples: [
          'Sentence 1 introduces a consensus; Sentence 2 starts with "Yet recent excavations" (Blank ii); Sentence 3 states the revised takeaway (Blank iii).',
          'A pronoun like "this oversight" in Sentence 2 directly restricts Blank (i) in Sentence 1 to a negative shortcoming.',
        ],
        nonExamples: [
          'Treating each sentence of a three-blank passage as an isolated grammar exercise.',
          'Ignoring backward-pointing demonstratives ("such skepticism", "that triumph") that reveal earlier blanks.',
        ],
        misconception: 'Test-takers often forget that Sentence 2 or Sentence 3 frequently contains an explicit demonstrative noun phrase naming the exact tone of Blank (i).',
        dataRows: [
          ['Demonstrative cue ("this failure")', 'Retroactively pins down an earlier blank\'s charge', 'Solving Sentence 1 without reading Sentence 2'],
          ['Multi-sentence concession', 'Tracks who holds which view across the paragraph', 'Confusing critics\' views with the author\'s stance'],
          ['Concluding synthesis blank', 'Must follow logically from the established pivot', 'Introducing a brand-new topic in the final blank'],
        ],
        retrieval: [
          'How can a phrase like "such candor" in Sentence 2 solve Blank (i) in Sentence 1?',
          'Why should you map speaker viewpoints before filling blanks in a three-sentence paragraph?',
          'What final check ensures a triple-blank solution is internally consistent?',
        ],
        transfer: 'Read an entire three-blank paragraph once to sketch a three-step outline (Claim -> Pivot -> Outcome) before testing any choices.',
        check: {
          prompt: 'In a three-sentence completion, Sentence 1 ends with Blank (i), and Sentence 2 begins: "That premature optimism soon evaporated when field trials stalled." What does Sentence 2 establish about Blank (i)?',
          choices: [
            'It expresses overconfident hope',
            'It describes rigorous methodological skepticism among senior statisticians',
            'It summarizes the budgetary cost of conducting multi-year clinical field trials',
            'It signals that field trials succeeded long before the initial report appeared',
          ],
          answerIndex: 0,
          rationale: 'The backward reference "That premature optimism" directly summarizes the attitude expressed in Sentence 1, pinning Blank (i) to an overly hopeful stance.',
        },
      },
    ],
  },
  {
    summary: 'Master GRE Sentence Equivalence precision by pairing exact contextual meaning, tonal register, and secondary academic definitions while rejecting near-synonym traps.',
    objective: 'Identify equivalent meanings that yield two logically identical sentences while filtering out attractive but mismatched near-synonyms.',
    sections: [
      {
        heading: 'Synonymous Meaning and Exact Academic Register',
        content: 'GRE Sentence Equivalence requires selecting words that produce sentences with the same overall meaning—not merely words that share a loose dictionary neighborhood. Verify both denotation and syntactic fit so the completed sentence retains identical logic and academic register.',
        keyTerms: ['sentence equivalence', 'contextual synonymy', 'denotation vs connotation', 'register alignment', 'pair verification'],
        examples: [
          '"Ephemeral" and "transitory" produce equivalent meaning when describing a brief artistic fad, whereas "trivial" shifts the claim from duration to importance.',
          '"Bolster" and "buttress" both mean strengthen an argument; "initiate" merely starts it.',
        ],
        nonExamples: [
          'Pairing two genuine synonyms from the answer list that fail to fit the sentence\'s actual logic.',
          'Selecting two words that both sound negative (e.g., "tedious" and "hostile") when they express totally different ideas.',
        ],
        misconception: 'Many students hunt for any synonym pair in the choices first without checking whether that pair actually satisfies the sentence\'s contextual clue.',
        dataRows: [
          ['True contextual pair', 'Matches sentence logic AND yields identical meaning', 'Picking synonyms that contradict the clue'],
          ['Same polarity, different axis', 'Negative words ("stingy" vs "clumsy") are not equivalent', 'Grouping any two negative options together'],
          ['Exact register check', 'Both words fit scholarly prose seamlessly', 'Pairing a neutral verb with an extreme hyperbolic verb'],
        ],
        retrieval: [
          'Why can two genuine dictionary synonyms still be the wrong answer on Sentence Equivalence?',
          'How does checking the sentence\'s logical axis prevent pairing two unrelated negative words?',
          'What two criteria must every correct Sentence Equivalence pair satisfy simultaneously?',
        ],
        transfer: 'After selecting an equivalent meaning, read the sentence aloud twice with each candidate to confirm both versions state the exact same proposition.',
        check: {
          prompt: 'Why is pairing "frugal" and "irascible" invalid in a sentence criticizing an administrator\'s budget cuts, even though both can carry negative connotations?',
          choices: [
            'They name completely distinct traits',
            'Neither word ever appears in formal academic prose or administrative reporting',
            'Both words strictly describe physical architecture rather than human behavior',
            'They are exact antonyms that reverse the grammatical tense of the main clause',
          ],
          answerIndex: 0,
          rationale: '"Frugal" concerns spending restraint while "irascible" concerns temper; shared negative charge never makes two distinct meanings sentence-equivalent.',
        },
      },
      {
        heading: 'Contrast and Qualification Equivalence Cues',
        content: 'Equivalence sentences frequently hinge on subtle qualifiers ("merely", "rather than", "tempered by") that narrow the exact shade of meaning required. Trace how the qualifier adjusts the anchor trait so you distinguish mild moderation from outright hostility or total praise.',
        keyTerms: ['qualifying cue', 'intensity calibration', 'antithesis marker', 'measured tone', 'semantic precision'],
        examples: [
          '"Rather than dismissing the hypothesis outright, the panel offered _____ praise" cues "qualified" / "measured" rather than "scathing."',
          '"Tempered by practical constraints, her proposal appeared more _____ than visionary" cues "pragmatic" / "utilitarian."',
        ],
        nonExamples: [
          'Choosing "vitriolic" when the qualifier indicates mild skepticism rather than bitter hostility.',
          'Overlooking "not so much X as Y," which sets up a contrast between the two terms.',
        ],
        misconception: 'Readers often ignore intensity adverbs ("somewhat", "mildly", "scarcely") and pick extreme words that overshoot the sentence\'s calibrated tone.',
        dataRows: [
          ['"Not so much X as Y"', 'Replaces X with a contrasting or more accurate Y', 'Treating X and Y as identical descriptors'],
          ['"Tempered by" / "moderated by"', 'Signals restraint or balanced qualification', 'Selecting an extreme, unqualified adjective'],
          ['"Only superficially"', 'Signals an appearance-versus-reality split', 'Accepting the surface trait as the real one'],
        ],
        retrieval: [
          'How does the frame "not so much X as Y" structure the relationship between X and the blank?',
          'Why does intensity calibration separate a strong GRE verbal answer from a trap?',
          'What cue signals a contrast between outward appearance and underlying substance?',
        ],
        transfer: 'Underline every degree modifier in five equivalence drills and rate the target word\'s intensity as mild, moderate, or extreme before viewing choices.',
        check: {
          prompt: 'A sentence states: "Her critique was not so much hostile as _____: it patiently exposed gaps in the sampling method without questioning the authors\' integrity." Which tone fits best?',
          choices: [
            'Analytical and exacting',
            'Bitterly vindictive and eager to embarrass the research team publicly',
            'Unconditionally enthusiastic about every methodological decision in the study',
            'Carelessly indifferent to whether the statistical measurements held up',
          ],
          answerIndex: 0,
          rationale: '"Not so much hostile as" rejects hostility while the colon highlights calm, thorough methodological scrutiny, pointing to an exacting, analytical tone.',
        },
      },
      {
        heading: 'Secondary Academic Meanings in Context',
        content: 'GRE Verbal frequently deploys familiar words in their formal or secondary academic senses—such as "pedestrian" (unimaginative), "plastic" (malleable), "arresting" (striking), "qualify" (limit/modify), or "economy" (conciseness). Always test the sentence\'s domain and grammar before dismissing a familiar word.',
        keyTerms: ['secondary definition', 'academic polysemy', 'contextual shift', 'figurative usage', 'lexical flexibility'],
        examples: [
          '"Check" as a verb in policy prose often means "restrain or curb," not "inspect."',
          '"Wanting" in scholarly reviews means "lacking or deficient," not "desiring."',
        ],
        nonExamples: [
          'Eliminating "pedestrian" in an art review because no sidewalks or walkers are mentioned.',
          'Reading "flagging" as waving a banner instead of losing strength or energy.',
        ],
        misconception: 'Students routinely discard the correct option because they test only its everyday conversational definition instead of its formal academic usage.',
        dataRows: [
          ['"Qualify" (a claim)', 'Limit or add conditions to a generalization', 'Assuming it means "meet eligibility criteria"'],
          ['"Pedestrian" (prose/design)', 'Commonplace, dull, or lacking imagination', 'Eliminating it because no street traffic appears'],
          ['"Check" / "arrest" (growth)', 'Halt, curb, or slow down a process', 'Reading it strictly as police custody or review'],
        ],
        retrieval: [
          'What does "qualify" mean when applied to an author\'s thesis rather than a job applicant?',
          'How do "plastic", "flagging", and "wanting" shift meaning in scholarly prose?',
          'Why should you check grammatical part of speech before eliminating a familiar word?',
        ],
        transfer: 'Build a personal list of ten everyday words with secondary GRE academic meanings and write one original scholarly sentence for each.',
        check: {
          prompt: 'In an architectural critique stating that "despite expensive materials, the facade remains disappointingly pedestrian," what does "pedestrian" signify?',
          choices: [
            'Dull and unimaginative',
            'Designed exclusively for foot traffic along narrow municipal walkways',
            'Structurally unstable under heavy seasonal wind and snow loads',
            'Historically faithful to nineteenth-century neoclassical stone masonry',
          ],
          answerIndex: 0,
          rationale: 'In formal criticism, "pedestrian" means commonplace or lacking originality, which contrasts directly with "despite expensive materials."',
        },
      },
      {
        heading: 'Eliminating Near-Synonyms and Tone Traps',
        content: 'GRE answer sets often include near-synonyms that diverge on subtle dimensions—such as intent ("deceptive" vs "erroneous"), permanence ("transient" vs "erratic"), or scope ("ubiquitous" vs "conspicuous"). Pinpoint the exact semantic feature required by the clue to reject close-but-inexact distractors.',
        keyTerms: ['near-synonym trap', 'semantic dimension', 'intent vs error', 'scope distinction', 'precision audit'],
        examples: [
          'An honest calculation slip is "erroneous" or "fallacious," not "duplicitous" (which implies deliberate deceit).',
          'A loud billboard is "conspicuous" (noticeable), not necessarily "ubiquitous" (found everywhere).',
        ],
        nonExamples: [
          'Equating "skeptical" (demanding evidence) with "cynical" (assuming selfish motives).',
          'Equating "reticent" (reluctant to speak) with "secretive" (hiding facts intentionally).',
        ],
        misconception: 'Test-takers often treat words with overlapping real-world contexts as interchangeable, missing crucial differences in motive, frequency, or degree.',
        dataRows: [
          ['"Erroneous" vs "duplicitous"', 'Mistake without intent vs deliberate deception', 'Imputing dishonesty when only an error is stated'],
          ['"Skeptical" vs "cynical"', 'Evidence-based doubt vs distrust of motives', 'Assuming every critic questions character'],
          ['"Conspicuous" vs "ubiquitous"', 'Easy to notice vs present everywhere', 'Conflating prominence with universal frequency'],
        ],
        retrieval: [
          'What distinguishes "skeptical" from "cynical" in an academic review context?',
          'Why is "ubiquitous" not interchangeable with "conspicuous"?',
          'How do you test whether a choice injects an unsupported assumption about motive?',
        ],
        transfer: 'Whenever two choices seem equally good, write one short phrase stating the exact difference between them and verify which feature the sentence actually supports.',
        check: {
          prompt: 'A lab report notes an unintended calibration error that skewed early temperature readings. Why is "duplicitous" a poor fit compared with "flawed"?',
          choices: [
            'It implies deliberate deception',
            'It refers exclusively to measurements taken in tropical marine environments',
            'It describes a positive breakthrough in laboratory instrument sensitivity',
            'It can modify only plural concrete nouns rather than experimental reports',
          ],
          answerIndex: 0,
          rationale: 'Because the stem specifies an unintended calibration error, a term implying intentional deceit ("duplicitous") injects an unsupported accusation of fraud.',
        },
      },
    ],
  },
  {
    summary: 'Analyze dense GRE Reading Comprehension passages and short critical-reasoning arguments by tracking structural transitions, textual support, scope boundaries, and logical assumptions.',
    objective: 'Evaluate passage structure, authorial attitude, deductive inferences, and argument-level strengthen, weaken, and assumption moves.',
    sections: [
      {
        heading: 'Main Idea, Primary Purpose, and Passage Architecture',
        content: 'GRE Reading Comprehension rewards structural reading over detail memorization. For each paragraph, note its rhetorical role—introducing a conventional view, unveiling conflicting evidence, or proposing a revised mechanism—so your primary-purpose answer captures the whole passage rather than one illustrative paragraph.',
        keyTerms: ['primary purpose', 'structural map', 'conventional view', 'authorial thesis', 'scope check'],
        examples: [
          'Paragraph 1 outlines an older geological model; Paragraph 2 introduces isotope data challenging it -> primary purpose is to evaluate a competing explanation using new evidence.',
          'A passage tracing two rival interpretations without endorsing either has a descriptive/comparative purpose rather than an advocacy purpose.',
        ],
        nonExamples: [
          'Choosing an answer that accurately summarizes only Sentence 3 of Paragraph 1 as the passage\'s main idea.',
          'Selecting "refute completely" when the author merely points out an unresolved limitation.',
        ],
        misconception: 'Readers often fall for true-detail distractors that accurately echo one vivid example while missing the broader structural arc of the passage.',
        dataRows: [
          ['Old view -> New data -> Revision', 'Reassess or qualify an established theory', 'Calling the purpose a biographical tribute'],
          ['Phenomenon -> Two hypotheses', 'Compare competing accounts of an observation', 'Claiming the author decisively proves one'],
          ['Concept -> Historical case study', 'Illustrate a general principle with an example', 'Treating the case study as the sole scope'],
        ],
        retrieval: [
          'How does a five-word label per paragraph help solve Primary Purpose items quickly?',
          'What separates a "too narrow" main-idea distractor from a "too extreme" one?',
          'Why must you verify the opening verb ("critique", "reconcile", "outline") in every purpose choice?',
        ],
        transfer: 'Before answering any passage item, write a one-line structural formula (e.g., "Puzzle -> Hypothesis A flawed -> Hypothesis B supported") and test choices against it.',
        check: {
          prompt: 'Paragraph 1 summarizes a longstanding view that medieval guild records were purely ceremonial; Paragraph 2 cites newly translated tax ledgers showing guilds enforced active quality audits. What is the passage\'s primary purpose?',
          choices: [
            'To overturn a traditional claim with fresh findings',
            'To argue that modern municipal tax systems should copy medieval guild statutes',
            'To catalog the complete geographic boundaries of every medieval European trade fair',
            'To prove that translated historical documents are less reliable than oral histories',
          ],
          answerIndex: 0,
          rationale: 'The two-part architecture moves from an established assumption to documentary evidence that undercuts it, matching a challenge-with-evidence purpose.',
        },
      },
      {
        heading: 'Explicit Details, Evidence, and Sentence Function',
        content: 'Detail and function questions demand verifying exact wording back in the passage rather than trusting memory. For "in order to" function items, read the claim immediately preceding the cited example or qualification; authors insert specific details to support, illustrate, or bound a neighboring point.',
        keyTerms: ['line-anchored verification', 'rhetorical function', 'neighboring claim', 'distortion trap', 'causal reversal'],
        examples: [
          'Citing a rare desert frog immediately after claiming "amphibians need wet habitats" functions to introduce a qualifying exception.',
          'Noting that an experiment lacked a blind control functions to explain why the author views its results cautiously.',
        ],
        nonExamples: [
          'Answering a function question by repeating what the cited detail says instead of why the author put it there.',
          'Accepting a detail choice that reverses cause and effect using familiar vocabulary from the text.',
        ],
        misconception: 'Many test-takers pick a choice that accurately paraphrases the cited sentence itself while failing to answer the "in order to" strategic role.',
        dataRows: [
          ['"The author mentions X in order to..."', 'Look one sentence BEFORE X for the claim it serves', 'Summarizing X without naming its strategic role'],
          ['"According to the passage..."', 'Locate exact wording and check qualifiers/modifiers', 'Relying on vague memory or outside background'],
          ['Comparison distortion', 'Verify which group is larger, earlier, or faster', 'Swapping subject A and subject B from the text'],
        ],
        retrieval: [
          'Where in the paragraph is the best clue for an "in order to" function question usually located?',
          'How do GRE detail distractors disguise causal reversals or subject swaps?',
          'Why is paraphrasing the cited detail alone insufficient for a function item?',
        ],
        transfer: 'On every "in order to" question, physically point to the sentence right before the cited detail and state how the detail serves that claim.',
        check: {
          prompt: 'An essay argues that early silent films relied heavily on live musical cues, then mentions a 1914 theater handbook listing tempo markings for chase scenes. Why does the author cite the handbook?',
          choices: [
            'To supply concrete historical support',
            'To argue that live theater musicians earned higher wages than film directors',
            'To prove that audiences disliked chase scenes in early twentieth-century cinema',
            'To introduce an unrelated debate over acoustic engineering in modern concert halls',
          ],
          answerIndex: 0,
          rationale: 'The 1914 handbook directly follows the general claim about live musical cues, functioning as documentary evidence illustrating and supporting that claim.',
        },
      },
      {
        heading: 'Logical Inference, Author Attitude, and Transfer',
        content: 'On the GRE, a valid inference is a tight, must-be-true consequence of statements already in the text—never a speculative prediction. Similarly, author attitude is typically measured and scholarly ("qualified admiration", "cautious skepticism") rather than wildly emotional ("outrage", "unbounded glee").',
        keyTerms: ['deductive inference', 'must-be-true standard', 'measured attitude', 'scope boundary', 'analogous application'],
        examples: [
          'If all species in genus K inhabit acidic bogs and specimen M belongs to genus K, one may infer M inhabits acidic bogs.',
          'An author who praises a study\'s dataset while flagging its tiny sample size exhibits "qualified appreciation."',
        ],
        nonExamples: [
          'Choosing an inference containing "always", "solely", or "most important" when the text notes only "some" or "partially."',
          'Attributing "scathing contempt" when the author writes with restrained scholarly reservations.',
        ],
        misconception: 'Students often import real-world plausibility into GRE inference items, forgetting that an answer can be true in real life yet unsupported by the passage.',
        dataRows: [
          ['Deductive inference', 'Follows tightly from 1-2 explicit passage premises', 'Plausible real-world fact never established in text'],
          ['Author attitude', 'Usually moderate, nuanced, or mixed', 'Extreme emotional adjectives ("furious", "ecstatic")'],
          ['Application / transfer', 'Matches the passage\'s underlying causal mechanism', 'Sharing surface topic words with a different logic'],
        ],
        retrieval: [
          'What separates a GRE-valid inference from an unsupported real-world speculation?',
          'Why do extreme tone words rarely represent GRE authorial attitude?',
          'How do you verify an "analogous situation" question without being fooled by surface topics?',
        ],
        transfer: 'Test every inference choice with the negation check: could the passage still be 100% true while this choice is false? If yes, reject it.',
        check: {
          prompt: 'A passage notes that every archived letter from sculptor L dated after 1920 was written in French, and that Letter 14 was written in Italian. What strictly follows?',
          choices: [
            'That item cannot come from the later period',
            'Sculptor L spoke fluent Italian throughout most stages of her Parisian career',
            'Most letters stored in the museum archive were translated from Italian into French',
            'The fourteenth document was forged by an unknown collector after the artist retired',
          ],
          answerIndex: 0,
          rationale: 'By contrapositive logic, if all archived post-1920 letters by L are in French, then an archived letter by L written in Italian cannot be dated after 1920.',
        },
      },
      {
        heading: 'Short-Argument Assumptions, Strengthen, and Weaken',
        content: 'GRE short-argument paragraphs test critical reasoning: separate the conclusion from its supporting premises, locate the logical gap between them, and then apply the exact task—bridging the gap (assumption/strengthen), exposing an alternative cause or counterexample (weaken), or reconciling two surprising facts (paradox).',
        keyTerms: ['conclusion vs premise', 'logical gap', 'necessary assumption', 'alternative cause', 'paradox resolution'],
        examples: [
          'Premise: bike-lane sales rose after lanes opened. Conclusion: bike lanes caused the rise. Weaken: a major employer opened on that same block simultaneously.',
          'Paradox: seat-belt use rose yet total injury counts stayed flat -> Resolve: total miles driven rose sharply over the same period.',
        ],
        nonExamples: [
          'Attacking an explicit premise that the prompt instructs you to accept as given.',
          'Picking a paradox choice that explains only one of the two surprising facts while leaving the contradiction intact.',
        ],
        misconception: 'Test-takers often try to weaken an argument by doubting a stated premise instead of breaking the link between the premise and the conclusion.',
        dataRows: [
          ['Weaken causal claim', 'Introduce alternative cause, reversed cause, or sampling bias', 'Disputing a stated factual premise directly'],
          ['Necessary assumption', 'Negating the choice destroys the argument\'s conclusion', 'Adding an unrelated bonus fact that merely helps'],
          ['Resolve a paradox', 'Reconciles BOTH apparently conflicting facts at once', 'Restating one fact or denying the other fact'],
        ],
        retrieval: [
          'How does the negation test verify whether a statement is a necessary assumption?',
          'What are the three classic ways to weaken a correlation-to-causation argument?',
          'Why must a valid paradox resolution account for both halves of the discrepancy?',
        ],
        transfer: 'For every short-argument item, write "P -> C" in ten words and name the exact gap before reading the four answer choices.',
        check: {
          prompt: 'A town expanded free library hours and saw juvenile vandalism drop 20% that summer, concluding the library program caused the drop. Which finding most strongly weakens that conclusion?',
          choices: [
            'Summer youth sports leagues doubled enrollment concurrently',
            'Several neighboring towns also maintain public libraries with weekend reading rooms',
            'Library staff reported higher circulation of mystery novels during the same summer',
            'The municipal library building underwent routine roof repairs three winters earlier',
          ],
          answerIndex: 0,
          rationale: 'A simultaneous expansion of youth sports leagues supplies a plausible alternative cause for the drop in summer vandalism, weakening the sole attribution to library hours.',
        },
      },
    ],
  },
  {
    summary: 'Master high-yield GRE Arithmetic and Algebra—number properties, divisibility, percents, rates, linear systems, inequalities, exponents, and quadratics—using fast algebraic structure.',
    objective: 'Solve quantitative problems involving integer properties, proportional rates, algebraic equations, inequalities, and functions with programmatic precision.',
    sections: [
      {
        heading: 'Integers, Divisibility, Remainders, and Prime Factorization',
        content: 'GRE number-property questions test parity (even/odd), prime factorization, greatest common divisor (GCD), least common multiple (LCM), and modular remainders. Factor integers into primes to count divisors, test divisibility cleanly, and remember that 2 is the only even prime while 1 is neither prime nor composite.',
        keyTerms: ['prime factorization', 'divisor count', 'remainder theorem', 'parity rules', 'GCD and LCM'],
        examples: [
          'Since 72 = 2^3 * 3^2, its positive divisor count is (3 + 1)(2 + 1) = 12.',
          'If n leaves remainder 3 when divided by 7, write n = 7k + 3; then 2n = 14k + 6 leaves remainder 6 upon division by 7.',
        ],
        nonExamples: [
          'Assuming 1 is a prime number or forgetting that 0 is an even integer.',
          'Assuming "divisible by 4 and 6" implies divisible by 24 rather than LCM(4, 6) = 12.',
        ],
        misconception: 'Students frequently multiply two divisors directly (4 * 6 = 24) instead of taking their LCM (12) when combining divisibility constraints.',
        dataRows: [
          ['Positive divisors of p^a * q^b', 'Count = (a + 1)(b + 1)', 'Forgetting to add 1 to each prime exponent'],
          ['Remainder representation', 'Write n = d*q + r with 0 <= r < d', 'Assuming quotient q must be positive when n < d'],
          ['Zero and primes', '0 is even; 2 is the smallest and only even prime; 1 is not prime', 'Counting 1 as prime or 0 as neither even nor odd'],
        ],
        retrieval: [
          'How do you compute the exact number of positive divisors of 360 from its prime factorization?',
          'Why does divisibility by 6 and 9 guarantee divisibility by 18 rather than 54?',
          'What is the remainder when 0 is divided by any positive integer d?',
        ],
        transfer: 'Factor three composite integers into primes and compute both their divisor counts and their pairwise GCD and LCM without a calculator.',
        check: {
          prompt: 'If positive integer m is divisible by both 6 and 8, which integer MUST divide m?',
          choices: [
            '24, the least common multiple',
            '48, the direct product of six and eight regardless of shared factors',
            '16, because every multiple of eight automatically contains four factors of two',
            '36, because any multiple of six must also be divisible by its own square',
          ],
          answerIndex: 0,
          rationale: 'Since 6 = 2 * 3 and 8 = 2^3, LCM(6, 8) = 2^3 * 3 = 24; m = 24 satisfies both conditions without being divisible by 48, 16, or 36.',
        },
      },
      {
        heading: 'Fractions, Percents, Ratios, and Combined Work Rates',
        content: 'Model successive percent changes multiplicatively using factors (1 + r) and (1 - r), scale ratios with a multiplier k, and add individual work rates (1/t_1 + 1/t_2 = 1/t_total) rather than averaging completion times. Always verify the reference base of any "percent more" or "percent less" wording.',
        keyTerms: ['multiplicative factor', 'base reference', 'ratio multiplier', 'combined work rate', 'harmonic average'],
        examples: [
          'A 20% increase followed by a 20% decrease multiplies by 1.20 * 0.80 = 0.96, a net 4% decrease.',
          'Pipes filling a tank in 3 hr and 6 hr work at combined rate 1/3 + 1/6 = 1/2 tank/hr, finishing in 2 hr.',
        ],
        nonExamples: [
          'Claiming a 25% markup followed by a 25% discount returns to the original price.',
          'Averaging speeds 40 mph and 60 mph to 50 mph over equal distances instead of computing total distance / total time = 48 mph.',
        ],
        misconception: 'Test-takers routinely take the arithmetic mean of two speeds on an equal-distance round trip instead of using total distance divided by total time.',
        dataRows: [
          ['Successive percents (+a%, -b%)', 'Multiply (1 + a/100)(1 - b/100)', 'Adding +a and -b linearly'],
          ['Combined work rates', 'Add rates: 1/t_total = 1/a + 1/b', 'Averaging times (a + b)/2'],
          ['Round-trip average speed', 'Total distance / total time = 2ab/(a + b)', 'Using arithmetic average (a + b)/2'],
        ],
        retrieval: [
          'Why does a 25% increase require a 20% decrease—not 25%—to return to the original value?',
          'How do you compute average speed for equal distances traveled at rates r1 and r2?',
          'Why do combined work problems add reciprocals of time rather than times themselves?',
        ],
        transfer: 'Verify a successive percent problem using base 100 and a round-trip speed problem using LCM of the two speeds as one-way distance.',
        check: {
          prompt: 'A jacket\'s price rises 25% in spring and is then discounted 20% in autumn. How does the autumn price compare to the original price?',
          choices: [
            'Zero net shift from the starting figure',
            'It stands five percent higher because twenty-five exceeds twenty by five',
            'It stands five percent lower because the discount applies to a larger base',
            'It cannot be determined without knowing the initial dollar cost of the garment',
          ],
          answerIndex: 0,
          rationale: 'Multiplying by 1.25 and then by 0.80 yields 1.25 * 0.80 = 1.00, returning the price to 100% of its starting value regardless of initial cost.',
        },
      },
      {
        heading: 'Linear Equations, Absolute Value, Inequalities, and Systems',
        content: 'Solve linear systems via rapid elimination when asked for a combined expression like x + y or 2x - y, split absolute value equations |A| = c into A = c and A = -c, and reverse inequality signs whenever multiplying or dividing by a negative quantity. Never multiply an inequality by a variable whose sign is unknown.',
        keyTerms: ['linear combination', 'inequality sign flip', 'absolute value split', 'interval bounds', 'parameter constraint'],
        examples: [
          'Given 3x + 2y = 19 and x + 2y = 11, subtracting gives 2x = 8 -> x = 4 immediately.',
          'Solving |2x - 5| < 7 yields -7 < 2x - 5 < 7 -> -1 < x < 6.',
        ],
        nonExamples: [
          'Multiplying both sides of 3/x > 1 by x without knowing whether x is positive or negative.',
          'Dropping the negative branch when solving |x - 4| = 9.',
        ],
        misconception: 'Multiplying an inequality by an unsigned variable x silently misses negative solutions where the inequality reverses direction.',
        dataRows: [
          ['|u| < c (c > 0)', 'Compound interval: -c < u < c', 'Solving only u < c and omitting -c < u'],
          ['Multiply inequality by negative', 'Reverse < to > (or <= to >=)', 'Keeping the original direction unchanged'],
          ['Adding inequalities', 'Add like-direction inequalities (a < b and c < d -> a+c < b+d)', 'Subtracting like-direction inequalities blindly'],
        ],
        retrieval: [
          'Why is multiplying both sides of an inequality by an unknown variable x dangerous?',
          'How do you combine two inequalities to bound x - y safely?',
          'What are the two cases for |u| > c when c > 0?',
        ],
        transfer: 'To bound x - y from 2 < x < 7 and 1 < y < 4, negate the y inequality first (-4 < -y < -1) and then add cleanly to obtain -2 < x - y < 6.',
        check: {
          prompt: 'If 2 < x < 7 and 1 < y < 4, what is the exact range of possible values for x - y?',
          choices: [
            '-2 < x - y < 6',
            '1 < x - y < 3 by subtracting the lower and upper endpoints directly',
            '-6 < x - y < 2 by reversing the subtraction order of both intervals',
            '3 < x - y < 11 by adding the endpoints instead of negating the second bound',
          ],
          answerIndex: 0,
          rationale: 'Maximize x - y using max x minus min y (7 - 1 = 6) and minimize x - y using min x minus max y (2 - 4 = -2), giving -2 < x - y < 6.',
        },
      },
      {
        heading: 'Quadratics, Exponents, Radicals, and Algebraic Functions',
        content: 'Recognize the three high-frequency GRE factoring identities—a^2 - b^2, (a + b)^2, and (a - b)^2—apply exponent rules cleanly to common bases, remember that the principal square root sqrt(x^2) equals |x| (nonnegative), and watch for both positive and negative solutions to even-power equations like x^2 = 16.',
        keyTerms: ['difference of squares', 'common-base exponents', 'principal square root', 'discriminant', 'function composition'],
        examples: [
          'Rewriting 8^4 = (2^3)^4 = 2^12 makes comparing 8^4 and 4^6 = 2^12 instant.',
          'Computing 99^2 - 1 = (99 - 1)(99 + 1) = 98 * 100 = 9,800 takes two seconds.',
        ],
        nonExamples: [
          'Writing sqrt(25) = +/-5 (the radical symbol denotes only the nonnegative root +5, whereas x^2 = 25 has two solutions +/-5).',
          'Distributing an exponent across a sum: (a + b)^2 != a^2 + b^2.',
        ],
        misconception: 'Test-takers frequently confuse the equation x^2 = 9 (two solutions: 3 and -3) with the expression sqrt(9) (strictly +3 on the GRE).',
        dataRows: [
          ['sqrt(a^2) vs x^2 = a^2', 'sqrt(a^2) = |a| >= 0; x^2 = a^2 gives x = +/-a', 'Treating sqrt(16) as negative four'],
          ['Sum of powers (2^10 + 2^10)', 'Factor out common power: 2 * 2^10 = 2^11', 'Adding exponents to claim 2^20'],
          ['Difference of squares', 'a^2 - b^2 = (a - b)(a + b)', 'Expanding large numbers by hand unnecessarily'],
        ],
        retrieval: [
          'Why does sqrt(36) equal 6 rather than +/-6 on the GRE?',
          'How do you simplify 3^8 + 3^8 + 3^8 without a calculator?',
          'How does factoring x^2 - y^2 simplify problems giving x + y and x - y?',
        ],
        transfer: 'Rewrite three mixed-base exponential equations (bases 4, 8, 16 or 9, 27) into prime bases before solving for the exponent.',
        check: {
          prompt: 'Which expression is algebraically equivalent to 3^12 + 3^12 + 3^12?',
          choices: [
            '3^13 via common factoring',
            '3^36 by adding the three identical exponents across addition',
            '9^12 by multiplying the three bases while keeping twelve unchanged',
            '3^15 by adding the count of terms directly to the original exponent',
          ],
          answerIndex: 0,
          rationale: 'Factoring out 3^12 gives 3^12 * (1 + 1 + 1) = 3^12 * 3^1 = 3^13; exponents add only under multiplication of like bases, not addition.',
        },
      },
    ],
  },
  {
    summary: 'Solve GRE Geometry and Coordinate Plane items reliably using angle invariants, special right triangles, circle theorems, 3D scaling laws, and slope-distance equations without trusting visual scale.',
    objective: 'Apply Euclidean plane geometry, circle formulas, solid mensuration, and coordinate-plane relationships under GRE "not drawn to scale" discipline.',
    sections: [
      {
        heading: 'Lines, Angles, Special Triangles, and Regular Polygons',
        content: 'Never assume a GRE geometric figure is drawn to scale—rely strictly on stated angle measures, parallel markings, and invariants. Master the triangle inequality (|a - b| < c < a + b), Pythagorean triples (3-4-5, 5-12-13, 8-15-17), special right triangles (30-60-90 and 45-45-90), and polygon interior angle sum (n - 2) * 180 degrees.',
        keyTerms: ['triangle inequality', 'Pythagorean triple', 'special right triangles', 'polygon angle sum', 'parallel transversal'],
        examples: [
          'A regular hexagon has interior angle sum (6 - 2) * 180 = 720 degrees, so each interior angle measures 120 degrees.',
          'Two triangle sides of lengths 5 and 9 strictly constrain the third side c to 4 < c < 14.',
        ],
        nonExamples: [
          'Assuming a triangle looks equilateral or contains a right angle without a 90-degree marking or calculation.',
          'Allowing a third triangle side of length 4 when the other two sides are 5 and 9 (degenerate collinear segment).',
        ],
        misconception: 'Students often allow the boundary equality c = a + b in the triangle inequality, forgetting that a non-degenerate triangle requires strict inequality.',
        dataRows: [
          ['30-60-90 right triangle', 'Side ratio 1 : sqrt(3) : 2', 'Putting sqrt(3) opposite the 30-degree angle'],
          ['45-45-90 right triangle', 'Side ratio 1 : 1 : sqrt(2)', 'Using sqrt(3) instead of sqrt(2) for square diagonal'],
          ['n-gon interior angle sum', '(n - 2) * 180 degrees; exterior sum always 360', 'Multiplying n * 180 instead of (n - 2) * 180'],
        ],
        retrieval: [
          'What is the exact side ratio of a 30-60-90 triangle versus a 45-45-90 triangle?',
          'Why can a triangle not have side lengths 4, 5, and 9?',
          'How do you find each interior angle of a regular octagon in two steps?',
        ],
        transfer: 'Verify the area of an equilateral triangle of side s by dropping an altitude to form two 30-60-90 triangles, deriving (s^2 * sqrt(3))/4.',
        check: {
          prompt: 'Two sides of a triangle have lengths 7 and 12. Which length is IMPOSSIBLE for the third side?',
          choices: [
            '5, because 5 + 7 equals 12',
            '6, because six sits strictly above the difference of twelve and seven',
            '14, because fourteen sits strictly below the sum of twelve and seven',
            '18, because eighteen satisfies both strict triangle-inequality bounds',
          ],
          answerIndex: 0,
          rationale: 'By the triangle inequality, the third side c must satisfy 12 - 7 < c < 12 + 7, i.e., 5 < c < 19; c = 5 collapses the triangle into a flat segment.',
        },
      },
      {
        heading: 'Circles, Arcs, Sectors, Chords, and Inscribed Figures',
        content: 'Anchor every circle problem to radius r (halving any given diameter immediately). Arc length and sector area share the exact central-angle fraction theta/360 of circumference 2*pi*r and area pi*r^2. Remember that an inscribed angle measures half its intercepted arc, so any triangle inscribed across a diameter is a right triangle.',
        keyTerms: ['central angle ratio', 'sector area', 'inscribed angle theorem', 'tangent perpendicularity', 'chord bisector'],
        examples: [
          'A 60-degree sector of a circle with radius 6 has area (60/360) * pi * 6^2 = 6*pi and arc length (60/360) * 12*pi = 2*pi.',
          'A square inscribed in a circle of radius r has diagonal 2r, so side = r*sqrt(2) and area = 2r^2.',
        ],
        nonExamples: [
          'Plugging diameter d directly into pi*r^2 without halving first.',
          'Confusing an inscribed angle with a central angle subtending the same arc.',
        ],
        misconception: 'Test-takers frequently forget that a tangent line meets the radius at a 90-degree angle, missing an immediate right-triangle setup.',
        dataRows: [
          ['Arc length / Sector area', '(theta/360) * 2*pi*r and (theta/360) * pi*r^2', 'Squaring diameter instead of radius'],
          ['Inscribed angle on diameter', 'Always equals 90 degrees (right triangle)', 'Assuming the triangle must be isosceles'],
          ['Square inscribed in circle (r)', 'Diagonal = 2r -> side = r*sqrt(2), area = 2r^2', 'Setting side equal to 2r (circumscribed square)'],
        ],
        retrieval: [
          'How do arc length and sector area relate to the central angle theta?',
          'Why does a triangle inscribed across a circle\'s diameter always have a 90-degree angle?',
          'What is the ratio of the area of a circumscribed square to an inscribed square for the same circle?',
        ],
        transfer: 'Draw a circle of radius 5 with both an inscribed square and a circumscribed square, and compute both areas in terms of r.',
        check: {
          prompt: 'A circle has radius 6. What is the exact area of a square inscribed inside this circle?',
          choices: [
            '72, since diagonal equals 12',
            '144, by setting each side of the inscribed square equal to the diameter',
            '36, by setting each side of the inscribed square equal to the radius',
            '36*pi, by equating the square\'s interior area to the enclosing circle',
          ],
          answerIndex: 0,
          rationale: 'An inscribed square\'s diagonal equals the diameter 2r = 12, so its area is d^2 / 2 = 144 / 2 = 72 (or side = 6*sqrt(2), area = 72).',
        },
      },
      {
        heading: 'Three-Dimensional Solids, Surface Area, and Volume Scaling',
        content: 'GRE solid geometry concentrates on rectangular solids, cubes, and right circular cylinders (plus occasional cones and spheres). Track surface area (sum of all outer faces) separately from volume, use the 3D space diagonal sqrt(l^2 + w^2 + h^2), and apply dimensional scaling: if every linear edge scales by k, surface area scales by k^2 and volume scales by k^3.',
        keyTerms: ['space diagonal', 'cylinder lateral area', 'cubic volume scaling', 'surface-to-volume', 'net decomposition'],
        examples: [
          'Doubling every edge of a cube multiplies its surface area by 2^2 = 4 and its volume by 2^3 = 8.',
          'A cylinder of radius r and height h has volume pi*r^2*h and total surface area 2*pi*r^2 + 2*pi*r*h.',
        ],
        nonExamples: [
          'Forgetting the two circular bases when computing total surface area of a closed cylinder.',
          'Assuming doubling the radius of a cylinder merely doubles its volume instead of quadrupling it.',
        ],
        misconception: 'Students often double a cylinder\'s radius and assume volume doubles, forgetting that r is squared in pi*r^2*h.',
        dataRows: [
          ['Rectangular box (l x w x h)', 'V = lwh; SA = 2(lw + lh + wh); diag = sqrt(l^2+w^2+h^2)', 'Using 2D face diagonal instead of 3D space diagonal'],
          ['Closed cylinder (r, h)', 'V = pi*r^2*h; SA = 2*pi*r^2 + 2*pi*r*h', 'Omitting the two circular lids from total SA'],
          ['Similar solids (linear factor k)', 'Area scales by k^2; volume scales by k^3', 'Scaling volume linearly by k'],
        ],
        retrieval: [
          'If a cylinder\'s radius doubles and its height halves, what happens to its volume?',
          'How do you compute the longest straight rod that fits inside an l x w x h box?',
          'Why does total surface area of a closed cylinder include 2*pi*r^2 in addition to 2*pi*r*h?',
        ],
        transfer: 'Calculate the volume, surface area, and space diagonal of a 3 x 4 x 12 rectangular box (noting the nested 3-4-5 and 5-12-13 right triangles!).',
        check: {
          prompt: 'If a right circular cylinder\'s radius is tripled while its height is divided by 3, how does the new volume compare to the original volume?',
          choices: [
            'It is 3 times as large',
            'It stays unchanged because tripling radius and dividing height by three balance out',
            'It is 9 times as large because radius changes dominate height adjustments by squared scaling',
            'It is 27 times as large because three-dimensional solid volumes cube the radius scale factor',
          ],
          answerIndex: 0,
          rationale: 'Since V = pi * r^2 * h, replacing r with 3r and h with h/3 gives pi * (9r^2) * (h/3) = 3 * pi * r^2 * h, tripling the volume.',
        },
      },
      {
        heading: 'Coordinate Plane: Slope, Midpoint, Distance, and Regions',
        content: 'Translate coordinate geometry into algebraic equations: slope m = (y2 - y1)/(x2 - x1), midpoint ((x1+x2)/2, (y1+y2)/2), distance sqrt((x2-x1)^2 + (y2-y1)^2), parallel lines m1 = m2, and perpendicular lines m1 * m2 = -1. Sketch quadrant signs quickly whenever checking intercepts or symmetry across the x-axis, y-axis, or y = x.',
        keyTerms: ['slope-intercept form', 'perpendicular reciprocals', 'midpoint formula', 'quadrant symmetry', 'circle equation'],
        examples: [
          'A line through (2, 3) perpendicular to y = (1/2)x - 4 has slope -2, yielding y - 3 = -2(x - 2) -> y = -2x + 7.',
          'Reflecting (a, b) across the y-axis yields (-a, b); reflecting across y = x yields (b, a).',
        ],
        nonExamples: [
          'Using -m instead of -1/m for a perpendicular slope.',
          'Subtracting coordinates in inconsistent order (y2 - y1) / (x1 - x2) when computing slope.',
        ],
        misconception: 'Test-takers frequently invert the sign of a slope without taking its reciprocal (or take the reciprocal without flipping the sign) on perpendicular-line items.',
        dataRows: [
          ['Perpendicular slopes', 'm2 = -1/m1 (negative reciprocal)', 'Using only -m1 or +1/m1'],
          ['Line intercepts (Ax + By = C)', 'x-intercept: set y = 0; y-intercept: set x = 0', 'Reading B or C directly as the y-intercept'],
          ['Reflections of (a, b)', 'x-axis -> (a,-b); y-axis -> (-a,b); y=x -> (b,a)', 'Flipping both signs for a single-axis reflection'],
        ],
        retrieval: [
          'How do you find the x- and y-intercepts of 3x - 4y = 24 in five seconds?',
          'What happens to the coordinates of (4, -7) when reflected across the line y = x?',
          'How do you verify whether three coordinate points are collinear?',
        ],
        transfer: 'Given two endpoints (-2, 5) and (6, -1), compute midpoint, exact distance, slope, and the equation of the perpendicular bisector.',
        check: {
          prompt: 'Line L passes through (0, 4) and has slope 2/3. What is the slope of a line perpendicular to L?',
          choices: [
            '-3/2 (negative reciprocal)',
            '-2/3 by reversing only the sign of the original slope',
            '3/2 by taking the reciprocal without reversing the sign',
            '4/3 by combining the y-intercept with the numerator of the slope',
          ],
          answerIndex: 0,
          rationale: 'Two non-vertical lines are perpendicular if and only if the product of their slopes is -1, so m_perp = -1 / (2/3) = -3/2.',
        },
      },
    ],
  },
  {
    summary: 'Master GRE Data Analysis, Combinatorics, Probability, Normal Distributions, and Quantitative Comparison (ZONEF) strategies for rapid, error-proof graduate-level reasoning.',
    objective: 'Analyze descriptive statistics, counting structures, probability models, and Quantitative Comparison boundary tests with mathematical rigor.',
    sections: [
      {
        heading: 'Mean, Median, Weighted Averages, and Standard Deviation',
        content: 'Relate mean directly to sum (Sum = Mean * Count), recognize that median resists outliers whereas mean shifts toward extreme values, and understand standard deviation conceptually: adding a constant c to every data point leaves SD unchanged, while multiplying every point by k multiplies SD by |k|.',
        keyTerms: ['weighted average', 'outlier sensitivity', 'standard deviation invariance', 'interquartile range', 'symmetric mean-median'],
        examples: [
          'For equally spaced sets like {10, 15, 20, 25, 30}, mean = median = (first + last)/2 = 20.',
          'Adding 12 to every test score in a class raises the mean and median by 12, leaving the range and standard deviation completely unchanged.',
        ],
        nonExamples: [
          'Averaging two group means directly when the groups have unequal sizes.',
          'Assuming a larger mean automatically implies a larger standard deviation.',
        ],
        misconception: 'Students frequently think shifting every value upward by +10 increases standard deviation, forgetting that SD measures spread around the mean, not magnitude.',
        dataRows: [
          ['Add constant c to all data', 'Mean/median + c; SD and range unchanged', 'Adding c to the standard deviation'],
          ['Multiply all data by k > 0', 'Mean, median, range, and SD all scale by k', 'Leaving SD unchanged under scaling'],
          ['Weighted mean of unequal groups', 'Pulled closer to the larger group\'s average', 'Taking the unweighted midpoint of group means'],
        ],
        retrieval: [
          'How does multiplying every value in a dataset by 3 affect its mean, median, range, and standard deviation?',
          'Why does the weighted average of two classes sit closer to the larger class\'s mean?',
          'When are the mean and median of a numerical list guaranteed to be equal?',
        ],
        transfer: 'Take {2, 4, 6}, add 50 to each entry, and verify directly that the distances from the mean remain {-2, 0, +2} so SD is identical.',
        check: {
          prompt: 'Every salary in a 20-person research unit increases by a flat $4,000 bonus. How does the standard deviation of the unit\'s salaries change?',
          choices: [
            'It remains completely unchanged',
            'It increases by exactly $4,000 alongside the new arithmetic mean',
            'It increases by $4,000 divided by the square root of twenty',
            'It doubles because adding a constant expands the upper tail of the distribution',
          ],
          answerIndex: 0,
          rationale: 'Adding the same constant to every observation shifts each data point and the mean equally, preserving every deviation (x_i - mean) and leaving SD unchanged.',
        },
      },
      {
        heading: 'Counting Principles, Permutations, Combinations, and Sets',
        content: 'Distinguish ordered arrangements (permutations: n!/(n - k)!) from unordered selections (combinations: n! / [k!(n - k)!]). For two overlapping sets, apply Inclusion-Exclusion: Total = A + B - Both + Neither, and organize category counts in a 2x2 matrix whenever two binary attributes intersect.',
        keyTerms: ['fundamental counting principle', 'permutation vs combination', 'inclusion-exclusion', 'complementary counting', '2x2 set matrix'],
        examples: [
          'Choosing a 3-person committee from 8 applicants ignores order: C(8, 3) = (8 * 7 * 6) / 6 = 56.',
          'Choosing President, VP, and Treasurer from 8 applicants uses order: P(8, 3) = 8 * 7 * 6 = 336.',
        ],
        nonExamples: [
          'Using permutations for an unordered committee or combinations for ranked medal positions.',
          'Adding |A| + |B| without subtracting the overlap |A intersect B|.',
        ],
        misconception: 'Test-takers often forget to include "Neither" in Total = A + B - Both + Neither, producing impossible overlap counts.',
        dataRows: [
          ['Order matters (ranked roles)', 'Permutation: P(n, k) = n!/(n - k)!', 'Dividing by k! when positions are distinct'],
          ['Order irrelevant (committees)', 'Combination: C(n, k) = n!/[k!(n - k)!]', 'Leaving out k! and overcounting by k!'],
          ['Two overlapping sets', 'Total = |A| + |B| - |A and B| + Neither', 'Forgetting to subtract overlap or include Neither'],
        ],
        retrieval: [
          'What single question tells you immediately whether to use a permutation or a combination?',
          'How do you compute "at least one" counts using complementary counting?',
          'When is a 2x2 table faster than a Venn diagram on set problems?',
        ],
        transfer: 'Verify both ways how many 4-person committees from 6 biologists and 4 chemists contain at least one chemist (direct sum vs total minus all-biologist).',
        check: {
          prompt: 'From 7 finalists, a symposium selects 3 equal-status panelists (with no distinct titles). How many distinct panels are possible?',
          choices: [
            '35 via C(7, 3) = 210 / 6',
            '210 via 7 * 6 * 5 because the three selections occur sequentially',
            '21 by multiplying seven finalists directly by the three open seats',
            '343 via 7^3 assuming each finalist could hold multiple seats at once',
          ],
          answerIndex: 0,
          rationale: 'Because the 3 panelists hold identical status, order does not matter: C(7, 3) = (7 * 6 * 5) / (3 * 2 * 1) = 35.',
        },
      },
      {
        heading: 'Probability Rules, Independence, and Normal Distributions',
        content: 'Apply the addition rule P(A or B) = P(A) + P(B) - P(A and B), the independence rule P(A and B) = P(A) * P(B), and the complement shortcut P(at least one) = 1 - P(none). For GRE normal distributions, use the symmetric empirical benchmarks: ~68% within +/-1 SD, ~95% within +/-2 SD (so ~16% above +1 SD and ~2.5% above +2 SD).',
        keyTerms: ['complement rule', 'independent events', 'mutually exclusive', 'without replacement', 'normal symmetry'],
        examples: [
          'Rolling at least one 6 in two fair die rolls has probability 1 - (5/6)^2 = 1 - 25/36 = 11/36.',
          'In a normal distribution with mean 100 and SD 15, roughly 16% of observations exceed 115 (+1 SD) and ~2.5% exceed 130 (+2 SD).',
        ],
        nonExamples: [
          'Adding P(A) + P(B) for overlapping events without subtracting P(A and B), yielding probabilities above 1.',
          'Forgetting to decrement both numerator and denominator on draws without replacement.',
        ],
        misconception: 'Students routinely confuse "mutually exclusive" (cannot occur together, P(A and B) = 0) with "independent" (P(A and B) = P(A) * P(B)).',
        dataRows: [
          ['"At least one" event', 'Compute 1 - P(none)', 'Summing individual probabilities past 1.0'],
          ['Draw without replacement', 'Reduce pool size by 1 on each draw', 'Keeping the denominator constant across draws'],
          ['Normal distribution symmetry', '50% above mean; ~34% in [mean, +1 SD]; ~14% in [+1, +2 SD]', 'Forgetting symmetry halves the two-tail areas'],
        ],
        retrieval: [
          'Why can two nonzero-probability events never be both mutually exclusive and independent?',
          'How does the complement rule simplify "at least one success in n independent trials"?',
          'Approximately what percent of a normal distribution lies between -1 SD and +2 SD?',
        ],
        transfer: 'Compute the probability of drawing 2 red marbles without replacement from 4 red and 6 blue marbles, and check that all four color-pair outcomes sum to 1.',
        check: {
          prompt: 'Two independent sensors each have a 0.20 probability of failing during a storm. What is the probability that AT LEAST ONE sensor fails?',
          choices: [
            '0.36 via 1 - (0.80)^2',
            '0.40 by adding the two failure probabilities without subtracting overlap',
            '0.04 by multiplying the two probabilities so both sensors fail together',
            '0.64 by computing the chance that neither sensor experiences a failure',
          ],
          answerIndex: 0,
          rationale: 'By the complement rule, P(neither fails) = 0.80 * 0.80 = 0.64, so P(at least one fails) = 1 - 0.64 = 0.36 (equivalently 0.20 + 0.20 - 0.04).',
        },
      },
      {
        heading: 'Quantitative Comparison and Boundary Case Testing (ZONEF)',
        content: 'GRE Quantitative Comparison asks whether Quantity A is always greater, Quantity B is always greater, both are always equal, or the relationship cannot be determined. Simplify both columns using identical reversible operations (adding/subtracting any value, or multiplying/dividing by a POSITIVE constant), and test ZONEF edge values—Zero, One, Negatives, Extremes, and Fractions between 0 and 1—to try to break a single ordering.',
        keyTerms: ['ZONEF boundary test', 'reversible comparison', 'counterexample proof', 'fraction exponent inversion', 'cannot be determined'],
        examples: [
          'Comparing x^2 vs x with no sign restriction: x = 2 gives x^2 > x (4 > 2), while x = 1/2 gives x^2 < x (1/4 < 1/2) -> cannot be determined.',
          'Comparing (x + 5)^2 vs x^2 + 25 for x > 0: subtracting x^2 + 25 leaves 10x vs 0, proving Quantity A is always greater.',
        ],
        nonExamples: [
          'Testing only positive integers like 2 and 3 when the prompt allows real numbers, negatives, zero, or fractions.',
          'Squaring both columns when one side can be negative.',
        ],
        misconception: 'Many test-takers plug in x = 2 and x = 3, see Quantity A win twice, and stop—missing that x = 0, x = -2, or x = 0.5 reverses the comparison.',
        dataRows: [
          ['Test 0 < x < 1 (fractions)', 'Higher powers shrink: x^3 < x^2 < x < sqrt(x)', 'Assuming x^2 always exceeds x'],
          ['Test x = 0 and x = 1', 'Often turns strict inequality into equality', 'Testing only x = 2 and x = 5'],
          ['Test negatives (x = -2, -1/2)', 'Odd powers stay negative; even powers turn positive', 'Forgetting negative numbers when "real" is given'],
        ],
        retrieval: [
          'What does each letter in the ZONEF boundary-testing checklist stand for?',
          'Which algebraic operations are safe to apply to both columns of a Quantitative Comparison?',
          'How many contradictory valid cases suffice to prove "The relationship cannot be determined"?',
        ],
        transfer: 'Whenever an algebraic comparison has no sign or integer restriction, test at least one positive integer, one proper fraction (1/2), zero, and one negative number before choosing A, B, or C.',
        check: {
          prompt: 'Given only that x is a real number, compare Quantity A: x^3 and Quantity B: x^2. Which conclusion is valid?',
          choices: [
            'The relationship cannot be determined',
            'Quantity A exceeds Quantity B because cubing outpaces squaring across real inputs',
            'Quantity B exceeds Quantity A because even powers yield nonnegative results on real inputs',
            'The two expressions are equal whenever x is chosen from the real number line',
          ],
          answerIndex: 0,
          rationale: 'For x = 2, x^3 = 8 > x^2 = 4 (A > B); for x = -1, x^3 = -1 < x^2 = 1 (B > A). Two valid counterexamples prove the relationship cannot be determined.',
        },
      },
    ],
  },
];

function buildGreDiagrams(chapters) {
  const specs = [
    {
      title: 'Text Completion Signal & Blank-Order Flow',
      caption: 'Four-step sequence for solving single-, double-, and triple-blank GRE Text Completion items cleanly.',
      nodes: [
        { id: 'n1', label: '1. Map Discourse Arc', detail: 'Read the full sentence or paragraph to identify claim, contrast pivots, and backward-pointing cues.' },
        { id: 'n2', label: '2. Pick the Anchor Blank', detail: 'Start with whichever blank has the clearest semantic definition or contrast signal, not always Blank (i).' },
        { id: 'n3', label: '3. Predict Plain Charge', detail: 'Supply a simple English target word and polarity (+/-/0), checking for double negators.' },
        { id: 'n4', label: '4. Audit Global Cohesion', detail: 'Match choices to predictions and re-read the completed paragraph for register and logical fit.' },
      ],
    },
    {
      title: 'Sentence Equivalence Pair Verification Flow',
      caption: 'Decision path for selecting equivalent meanings while filtering out near-synonyms and tone traps.',
      nodes: [
        { id: 'n1', label: '1. Parse Context & Qualifier', detail: 'Locate contrast signals, degree adverbs, and secondary academic clues before inspecting options.' },
        { id: 'n2', label: '2. Predict Exact Meaning', detail: 'State the precise trait and intensity required without forcing dictionary synonyms first.' },
        { id: 'n3', label: '3. Test Semantic Axes', detail: 'Reject words that share polarity (both negative) but describe unrelated traits or motives.' },
        { id: 'n4', label: '4. Confirm Equivalent Claims', detail: 'Verify that substituting the matched meanings produces identical overall sentence logic.' },
      ],
    },
    {
      title: 'Reading Comprehension & Short-Argument Pipeline',
      caption: 'Structured workflow for passage architecture, line-anchored verification, and critical-reasoning gaps.',
      nodes: [
        { id: 'n1', label: '1. Tag Paragraph Roles', detail: 'Label each paragraph with a 4-word function (conventional view, counter-evidence, revised model).' },
        { id: 'n2', label: '2. Classify Question Task', detail: 'Distinguish primary purpose, sentence function, strict inference, or assumption/strengthen/weaken.' },
        { id: 'n3', label: '3. Anchor to Exact Text', detail: 'Re-read the neighboring sentence for function items or isolate P -> C gap for argument items.' },
        { id: 'n4', label: '4. Filter Scope & Extremes', detail: 'Eliminate outside leaps, reversed causes, and exaggerated emotional or absolute language.' },
      ],
    },
    {
      title: 'Arithmetic & Algebra Structural Solver',
      caption: 'Selecting prime factoring, multiplicative percents, rate addition, or algebraic identities efficiently.',
      nodes: [
        { id: 'n1', label: '1. Classify Domain Pattern', detail: 'Spot integer/remainder rules, percent/rate scaling, linear systems, or common-base exponents.' },
        { id: 'n2', label: '2. Apply Canonical Model', detail: 'Use prime exponents for divisors, (1 +/- r) for percents, and 1/a + 1/b for combined work.' },
        { id: 'n3', label: '3. Guard Sign & Domain', detail: 'Reverse inequalities for negatives, keep sqrt(x^2) = |x|, and retain both +/- roots of x^2 = k.' },
        { id: 'n4', label: '4. Confirm Target Output', detail: 'Verify whether the prompt asks for x, a composite expression (x - y), or a percent change.' },
      ],
    },
    {
      title: 'Geometry & Coordinate Plane Discipline Flow',
      caption: 'Ordered checklist for GRE geometry invariants, circles, 3D scaling, and coordinate formulas.',
      nodes: [
        { id: 'n1', label: '1. Reject Visual Assumptions', detail: 'Use only stated lengths, angle markings, and parallel rules—never assume figures are to scale.' },
        { id: 'n2', label: '2. Deploy Core Invariants', detail: 'Apply triangle inequality, 30-60-90/45-45-90 ratios, central-angle fractions, and k^2/k^3 scaling.' },
        { id: 'n3', label: '3. Radius & Sign Audit', detail: 'Halve diameters immediately and verify negative-reciprocal slopes (m1 * m2 = -1) in coordinates.' },
        { id: 'n4', label: '4. Sanity-Check Bounds', detail: 'Confirm hypotenuse > leg, sector < full circle, and quadrant signs match reflection rules.' },
      ],
    },
    {
      title: 'Data Analysis, Probability & ZONEF QC Flow',
      caption: 'Pipeline for statistics, combinatorics, probability complements, and Quantitative Comparison bounds.',
      nodes: [
        { id: 'n1', label: '1. Identify Structure', detail: 'Separate center/spread shifts, ordered vs unordered counting, complement probability, or QC.' },
        { id: 'n2', label: '2. Simplify Algebraically', detail: 'Apply identical reversible operations to QC columns or compute 1 - P(none) for "at least one."' },
        { id: 'n3', label: '3. Run ZONEF Stress Test', detail: 'Test Zero, One, Negatives, Extremes, and Fractions (0 < x < 1) to try to flip a QC ordering.' },
        { id: 'n4', label: '4. Lock Proof or CBD', detail: 'Commit to A/B/C only when algebra proves invariance; choose D as soon as two valid cases disagree.' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  specs.forEach((spec, idx) => {
    const unit = GRE_UNITS[idx];
    const chapter = chapters[idx];
    const id = `gre-diagram-${String(idx + 1).padStart(2, '0')}`;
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
      id: `gre-placement-${String(idx + 1).padStart(2, '0')}`,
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

module.exports = { GRE_CHAPTER_SPECS, buildGreDiagrams };
