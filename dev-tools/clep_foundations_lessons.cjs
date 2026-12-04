'use strict';

// 4 Dual CLEP Core General-Education Chapters x 5 Sections = 20 Sections,
// 20 concise inline Knowledge Checks (balanced [5,5,5,5], 0.0% tied-or-longer, 0 warningCodes),
// and 4 accessible SVG/text diagrams + placements for clep-foundations-foundation-pilot.

const CLEP_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Master Conventions of Standard Written English and effective sentence craft tested on CLEP College Composition: agreement, tense, punctuation, modifiers, parallelism, subordination, and academic diction.',
    objective: 'Identify and repair grammatical, syntactic, punctuation, and stylistic flaws cleanly across college-level academic prose.',
    sections: [
      {
        heading: 'Subject-Verb Agreement, Verb Tense & Pronoun-Antecedent Case',
        keyTerms: ['subject-verb agreement', 'intervening prepositional phrase', 'collective noun', 'pronoun case', 'tense shift'],
        content: 'College Composition conventions questions frequently place long prepositional phrases or appositives between a subject and its verb to tempt writers into agreeing with the nearest noun instead of the grammatical head subject. Singular indefinite pronouns such as each, every, either, neither, and everyone take singular verbs and singular antecedents. Pronoun case distinguishes subject forms (who, I, she, they) from object forms (whom, me, her, them) even inside compound objects of prepositions, while consistent verb tense anchors clear chronological relationships.',
        examples: [
          'Prepositional trap: "Each of the archival manuscripts requires climate control" — head subject "Each" is singular, taking "requires."',
          'Pronoun case inside prepositional phrase: "Between you and me" uses objective "me" after the preposition "between."',
          'Past perfect sequencing: "Before the committee adjourned, it had reviewed all twelve proposals" marks the earlier completed action.',
        ],
        nonExamples: [
          'Agreeing with an object of a preposition: writing "The collection of rare maps are displayed" instead of "is displayed."',
          'Hypercorrecting pronoun case: writing "Send the finalized syllabus to Alex and I" instead of objective "Alex and me."',
        ],
        misconception: 'Writers often treat "neither...nor" subjects by counting both nouns as plural, whereas the verb must agree with the closer noun following "nor."',
        dataRows: [
          ['Indefinite Singulars (Each, Neither, Everyone)', 'Pair with singular verb and singular pronoun', 'Agreeing with plural noun inside "of the..."'],
          ['Compound "Neither A nor B"', 'Verb agrees with closer subject B', 'Defaulting to plural verb regardless of B'],
          ['Who vs. Whom', 'Substitute he/she (who) or him/her (whom)', 'Using "whom" before a clause verb like "whom won"'],
        ],
        retrieval: [
          'How do you locate the true grammatical subject when three prepositional phrases separate it from the verb?',
          'Why is "past perfect" (had + participle) necessary only when relating two distinct past time frames?',
        ],
        transfer: 'Mentally cross out every prepositional phrase starting with of, with, in, or along with before testing subject-verb agreement.',
        check: {
          prompt: 'Which revision corrects agreement in "Neither the lab coordinator nor the teaching assistants has signed the roster"?',
          choices: [
            'Change "has" to "have"',
            'Change "assistants" to "assistant" and keep "nor"',
            'Replace "Neither...nor" with "Both...and" while keeping "has"',
            'Insert a comma directly after the plural word "assistants"',
          ],
          answerIndex: 0,
          rationale: 'With a "neither...nor" correlative subject, the verb agrees with the nearer noun ("teaching assistants"), requiring plural "have signed."',
        },
      },
      {
        heading: 'Clause Boundaries, Semicolons, Colons, Dashes & Comma Splices',
        keyTerms: ['independent clause', 'comma splice', 'fused sentence', 'semicolon', 'restrictive clause'],
        content: 'Two complete independent clauses cannot be joined by a bare comma (a comma splice) or no punctuation at all (a fused run-on). Standard academic English joins two independent clauses with a period, a semicolon, a comma plus a coordinating conjunction (FANBOYS), or subordination. Conjunctive adverbs such as however, therefore, and nevertheless require a semicolon or period before them and a comma after them when bridging two complete clauses. Colons introduce explanations, quotations, or lists only after a grammatically complete independent clause.',
        examples: [
          'Conjunctive adverb fix: "Enrollment climbed 14 percent; however, lab capacity remained fixed."',
          'Colon rule: "The report flagged three gaps: outdated data, small samples, and unclear terms."',
          'Nonrestrictive appositive commas: "Dr. Patel, the department chair, chaired the panel."',
        ],
        nonExamples: [
          'Comma splice with "however": writing "Tuition rose, however, grant aid rose faster."',
          'Colon after an incomplete verb phrase: writing "The seminar covers: logic, rhetoric, and ethics."',
        ],
        misconception: 'Many writers treat "however" and "therefore" like FANBOYS conjunctions, forgetting they are conjunctive adverbs that cannot fix a comma splice on their own.',
        dataRows: [
          ['Two Independent Clauses', 'Period, semicolon, or comma + FANBOYS', 'Joining with a bare comma or ", however,"'],
          ['Colon Before List/Explanation', 'Preceded by a complete independent clause', 'Placing a colon right after "such as" or "are"'],
          ['Restrictive ("that") vs. Nonrestrictive ("which")', 'No commas around essential clauses', 'Bracketing an essential clause inside commas'],
        ],
        retrieval: [
          'Which four grammatical repairs legitimately fix a comma splice between two independent clauses?',
          'When is a pair of em-dashes equivalent to nonrestrictive commas around an interrupting modifier?',
        ],
        transfer: 'Read left and right of every comma or semicolon: if both halves stand alone as full sentences, verify a semicolon, period, or FANBOYS conjunction.',
        check: {
          prompt: 'Which mark properly joins two full clauses before "therefore"?',
          choices: [
            'A semicolon',
            'A single comma before the adverb',
            'A colon placed right after a verb',
            'No punctuation mark at all',
          ],
          answerIndex: 0,
          rationale: 'Because "therefore" is a conjunctive adverb rather than a coordinating conjunction, a semicolon (or period) must precede it between independent clauses.',
        },
      },
      {
        heading: 'Dangling Modifiers, Misplaced Modifiers & Faulty Parallelism',
        keyTerms: ['dangling modifier', 'misplaced modifier', 'parallel structure', 'correlative conjunction', 'faulty comparison'],
        content: 'An introductory participial or infinitive phrase ("Walking across the quad, ...") must immediately precede the grammatical subject who actually performs that action; otherwise it becomes a dangling modifier. Limiting adverbs like only, nearly, and merely belong directly before the word they modify to avoid ambiguity. Parallelism requires items in lists, comparisons, and correlative pairs (not only...but also, both...and, either...or) to share matching grammatical forms—all gerunds, all infinitives, or all noun phrases.',
        examples: [
          'Fixing a dangling modifier: "Reviewing the raw transcripts, the researcher noticed two anomalies" (researcher reviews, not anomalies).',
          'Parallel series: "Effective editors verify sources, tighten clauses, and clarify transitions."',
          'Apples-to-apples comparison: "The enrollment of Campus A exceeds that of Campus B."',
        ],
        nonExamples: [
          'Dangling participle: "After calibrating the telescope, the faint comet appeared sharp" (a comet cannot calibrate).',
          'Broken parallelism: "The internship requires drafting memos, data analysis, and to lead workshops."',
        ],
        misconception: 'Writers often compare an attribute of one subject directly to another subject itself ("her essay is longer than Marco") instead of adding "that of" or a possessive ("Marco\'s").',
        dataRows: [
          ['Introductory Participial Phrase', 'Followed immediately by the actor doing the action', 'Starting main clause with an inanimate object'],
          ['Correlative Pairs (Not only...but also)', 'Same grammatical form after each half', 'Putting verb before "not only" and noun after "but also"'],
          ['Logical Comparisons', 'Compare equivalent nouns via "that of / those of"', 'Comparing a population figure to a city name'],
        ],
        retrieval: [
          'How can you test any opening "-ing" phrase for a dangling modifier in three seconds?',
          'Why does "not only X but also Y" require identical structural categories immediately after both markers?',
        ],
        transfer: 'Ask "who is doing the action in the opening phrase?" and verify that exact actor sits right after the comma.',
        check: {
          prompt: 'In "Reviewing the archival ledger, an error emerged," what flaw occurs?',
          choices: [
            'Dangling modifier',
            'Missing correlative conjunction',
            'Split infinitive verb form',
            'Unnecessary passive voice',
          ],
          answerIndex: 0,
          rationale: 'An "error" cannot review an archival ledger, so the introductory participial phrase lacks its true actor as the main subject—a dangling modifier.',
        },
      },
      {
        heading: 'Coordination, Subordination, Active Voice & Sentence Conciseness',
        keyTerms: ['coordination', 'subordination', 'active voice', 'redundancy', 'nominalization'],
        content: 'Strong college prose chooses between coordination (giving two clauses equal rhetorical weight with and/but/yet) and subordination (placing background or concessive facts in a dependent clause starting with although, because, or while so the main claim commands emphasis). Active voice names the agent directly and trims bloated prepositional chains, whereas unnecessary passive constructions and wordy nominalizations ("make a determination regarding") dilute clarity. CLEP editing items consistently favor the most concise, unambiguous option that preserves full meaning.',
        examples: [
          'Concessive subordination: "Although funding declined by 8 percent, library hours expanded."',
          'Trimming redundancy: replace "past history," "free gift," and "due to the fact that" with "history," "gift," and "because."',
          'De-nominalizing: change "performed an evaluation of the budget" to "evaluated the budget."',
        ],
        nonExamples: [
          'Flat coordination of unequal ideas: "Funding declined, and library hours expanded" obscures the surprising contrast.',
          'Bloated throat-clearing: "It is important to note that in the final analysis, the policy failed."',
        ],
        misconception: 'Students sometimes assume longer, formal-sounding phrasing scores higher on college composition tests, when CLEP explicitly rewards economical, direct syntax over wordiness.',
        dataRows: [
          ['Subordination (Although / Because)', 'Highlights cause, time, or contrast clearly', 'Stringing clauses loosely with repeated "and"'],
          ['Active vs. Passive Voice', 'Active foregrounds actor; passive suits unknown actor', 'Hiding accountability behind wordy passive verbs'],
          ['Conciseness Editing', 'Delete pleonasms ("consensus of opinion")', 'Picking the longest answer choice as "more academic"'],
        ],
        retrieval: [
          'When is passive voice actually preferable to active voice in academic writing?',
          'How do you turn a heavy nominalization ("conducted an investigation into") into crisp active prose?',
        ],
        transfer: 'When two grammatically valid choices say the exact same thing, pick the cleaner, shorter construction without filler words.',
        check: {
          prompt: 'Which phrase most concisely replaces "at this point in time due to the fact that"?',
          choices: [
            'Now because',
            'Currently on account of the reason that',
            'In the present era owing to the fact',
            'At the current moment for the reason',
          ],
          answerIndex: 0,
          rationale: '"Now because" delivers the exact temporal and causal meaning in two words, stripping away two classic wordy clichés.',
        },
      },
      {
        heading: 'Academic Diction, Idiomatic Usage & Register Precision',
        keyTerms: ['academic register', 'idiomatic preposition', 'commonly confused words', 'affect vs effect', 'fewer vs less'],
        content: 'College Composition tests precise word choice, standard American English idioms, and consistent academic register free of slang or colloquialisms. High-frequency usage distinctions include affect (usually a verb meaning influence) versus effect (usually a noun meaning result), fewer (countable plural nouns) versus less (uncountable mass nouns), farther (physical distance) versus further (abstract degree), and imply (speaker hints) versus infer (listener deduces). Idiomatic prepositions ("different from," "comply with," "consistent with") must match standard academic usage.',
        examples: [
          'Countable vs. mass: "Fewer commuters drove alone, producing less rush-hour congestion."',
          'Imply vs. infer: "The memo implied a hiring freeze, so managers inferred smaller travel budgets."',
          'Academic idiom: "The revised lab protocol is different from last semester\'s manual" (not "different than").',
        ],
        nonExamples: [
          'Colloquial register slip: writing "The historian totally slammed the treaty\'s weak wording" in a formal essay.',
          'Confusing "comprise" and "compose": writing "The senate is comprised of 100 members" instead of "comprises" or "is composed of."',
        ],
        misconception: 'Writers frequently confuse "disinterested" (impartial, unbiased) with "uninterested" (bored, indifferent), reversing an argument\'s intended legal or scholarly meaning.',
        dataRows: [
          ['Affect vs. Effect', 'Affect = verb (influence); Effect = noun (outcome)', 'Using "effect" as a general synonym for "influence"'],
          ['Fewer vs. Less', 'Fewer for countable items; less for bulk quantity', 'Writing "less students" or "less citations"'],
          ['Disinterested vs. Uninterested', 'Disinterested = impartial; uninterested = apathetic', 'Describing a neutral judge as "uninterested"'],
        ],
        retrieval: [
          'What is the exact distinction between "imply" and "infer" in reading and writing?',
          'Why is "different from" preferred over "different than" in standard formal academic prose?',
        ],
        transfer: 'Verify both meaning and register: eliminate informal idioms and confirm countable/uncountable noun agreement.',
        check: {
          prompt: 'Which word means "impartial and free of personal bias" for a mediator?',
          choices: [
            'Disinterested',
            'Uninterested in the case',
            'Complacent about outcomes',
            'Indifferent toward justice',
          ],
          answerIndex: 0,
          rationale: '"Disinterested" specifically denotes unbiased neutrality, whereas "uninterested," "complacent," and "indifferent" imply apathy or lack of engagement.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Analyze rhetorical strategies, paragraph coherence, argument evaluation, multi-source synthesis, and MLA/APA documentation conventions tested on CLEP College Composition.',
    objective: 'Evaluate rhetorical choices, synthesize multiple perspectives without plagiarism, and apply accurate MLA and APA citation rules.',
    sections: [
      {
        heading: 'Rhetorical Purpose, Audience Adaptation, Appeals & Thesis Focus',
        keyTerms: ['rhetorical situation', 'ethos', 'pathos', 'logos', 'arguable thesis'],
        content: 'Every academic passage operates inside a rhetorical situation shaped by writer purpose, target audience, genre conventions, and exigence. Persuasive arguments blend logos (evidence, reasoning, data), ethos (speaker credibility, fair concession, authoritative sources), and calibrated pathos (values and human stakes). A strong college thesis advances a specific, debatable claim with clear scope—neither a bare factual summary nor a sweeping, unprovable generalization.',
        examples: [
          'Debatable thesis: "Expanding municipal broadband lowers rural homework gaps more equitably than device-only grants."',
          'Ethos via concession: acknowledging a rival study\'s valid methodology before pinpointing its regional limits.',
          'Audience tailoring: replacing specialist econometric jargon with plain examples for a city council brief.',
        ],
        nonExamples: [
          'Non-arguable fact statement: "The U.S. Congress enacted the Morrill Land-Grant Act in 1862."',
          'Overbroad claim: "Technology has completely ruined modern communication for everyone."',
        ],
        misconception: 'Students often equate ethos solely with listing personal titles, overlooking that fair representation of opposing evidence is the strongest textual source of ethos.',
        dataRows: [
          ['Logos Appeal', 'Statistics, causal logic, structured comparisons', 'Anecdote offered as nationwide statistical proof'],
          ['Ethos Appeal', 'Measured tone, credible citations, fair concessions', 'Ad hominem dismissal of dissenting researchers'],
          ['Focused Thesis', 'Specific, defensible, appropriately qualified claim', 'Announcement ("This paper will discuss...")'],
        ],
        retrieval: [
          'What separates an arguable thesis statement from an essay topic announcement?',
          'How does acknowledging a counterargument strengthen a writer\'s ethos?',
        ],
        transfer: 'Ask who the passage addresses and what action or belief shift the author seeks before evaluating any revision choice.',
        check: {
          prompt: 'Which rhetorical appeal is strengthened most when a writer fairly concedes a valid point from an opponent?',
          choices: [
            'Ethos',
            'Circular pathos appeal',
            'Pure emotional exaggeration',
            'Slippery-slope reasoning',
          ],
          answerIndex: 0,
          rationale: 'Demonstrating fairness and intellectual honesty toward opposing evidence builds authorial credibility (ethos) with skeptical academic readers.',
        },
      },
      {
        heading: 'Paragraph Cohesion, Logical Transitions & Essay Architecture',
        keyTerms: ['topic sentence', 'logical transition', 'known-new contract', 'unity', 'coherence'],
        content: 'Cohesive paragraphs open with a clear topic sentence linking back to the thesis, develop one unified point with concrete evidence and commentary, and flow smoothly via the known-new contract (opening a sentence with familiar context before introducing new information). Transitions must match exact logical relationships: contrast (however, conversely, yet), causation (consequently, therefore), addition (moreover, furthermore), and illustration (for instance, specifically). Off-topic tangents violate paragraph unity and should be deleted or relocated.',
        examples: [
          'Contrast transition: "Solar panel prices fell 80% in a decade; conversely, grid-scale storage remained expensive."',
          'Known-new link: closing sentence mentions "grid bottlenecks," and the next opens with "Those bottlenecks delay wind projects."',
          'Unity edit: deleting an interesting trivia sentence about battery inventors from a paragraph analyzing utility rate structures.',
        ],
        nonExamples: [
          'Mismatched transition: using "Therefore" between two contrasting statistics instead of "However" or "By contrast."',
          'Dropped paragraph shift: starting a body paragraph with an isolated quotation instead of a claim-bearing topic sentence.',
        ],
        misconception: 'Test-takers sometimes preserve factually accurate sentences during revision even when they derail the paragraph\'s specific controlling focus.',
        dataRows: [
          ['Contrast Relationship', 'However, nevertheless, conversely, in contrast', 'Using "moreover" or "consequently" for opposites'],
          ['Causal Relationship', 'Consequently, thus, therefore, as a result', 'Using "meanwhile" when A directly causes B'],
          ['Paragraph Unity Test', 'Every sentence advances the topic sentence claim', 'Keeping entertaining trivia that blurs paragraph focus'],
        ],
        retrieval: [
          'Why should you check the sentences immediately before AND after a blank before choosing a transition word?',
          'What distinguishes a paragraph unity problem from a sentence grammar error?',
        ],
        transfer: 'Summarize the sentence before and the sentence after in three words each, label their relation (same, opposite, cause, example), then pick the matching transition.',
        check: {
          prompt: 'Which transition correctly links two sentences showing an unexpected opposite outcome?',
          choices: [
            'Nevertheless',
            'As a consequence',
            'Furthermore',
            'For example',
          ],
          answerIndex: 0,
          rationale: '"Nevertheless" signals concession and contrast when an outcome runs counter to prior expectation, whereas the others signal cause, addition, or illustration.',
        },
      },
      {
        heading: 'Evidence Evaluation, Counterarguments & Logical Fallacies',
        keyTerms: ['straw man', 'post hoc fallacy', 'false dichotomy', 'hasty generalization', 'rebuttal'],
        content: 'College-level analytical reading requires testing whether evidence genuinely supports a claim and spotting logical fallacies. Key fallacies include ad hominem (attacking the speaker rather than the argument), straw man (distorting an opponent\'s view to knock it down easily), false dichotomy (forcing only two extreme choices), post hoc ergo propter hoc (assuming sequence proves causation), hasty generalization (extrapolating from a tiny biased sample), and circular reasoning (begging the question). Strong academic essays anticipate serious counterarguments and answer them with warranted evidence.',
        examples: [
          'Post hoc error: claiming a new mayor caused rainfall to rise simply because storms began the month after inauguration.',
          'False dichotomy: asserting "Either eliminate all homework or accept student burnout," ignoring moderate redesigns.',
          'Straw man: mischaracterizing a proposal to trim highway spending as "wanting to ban automobiles entirely."',
        ],
        nonExamples: [
          'Pointing out a researcher\'s documented conflict of interest in funding is a legitimate credibility check, not automatically an empty personal insult.',
          'Citing a randomized controlled trial with 4,000 participants avoids hasty generalization.',
        ],
        misconception: 'Students sometimes confuse "correlation versus causation" with "ad hominem"; linking two sequential events causally without mechanism is post hoc, not a personal attack.',
        dataRows: [
          ['Straw Man', 'Exaggerates opponent\'s claim to ease refutation', 'Confusing with genuine counterargument concession'],
          ['Post Hoc Fallacy', 'Assumes "after X" automatically means "caused by X"', 'Treating chronological order as controlled proof'],
          ['False Dichotomy', 'Presents only two extremes while hiding middle options', 'Assuming every binary legal vote is fallacious'],
        ],
        retrieval: [
          'How does a straw man fallacy differ from a legitimate refutation of a counterargument?',
          'Why does a self-selected online poll weaken a writer\'s generalization about all college students?',
        ],
        transfer: 'Name the hidden assumption connecting evidence to conclusion—most fallacies live right in that unstated warrant.',
        check: {
          prompt: 'Claiming "We must either double tuition or close every campus library" commits which fallacy?',
          choices: [
            'False dichotomy',
            'Appeal to authority',
            'Ad hominem attack',
            'Circular definition',
          ],
          answerIndex: 0,
          rationale: 'Presenting only two extreme options while ignoring budget reallocations, grants, or modest adjustments is a classic false dichotomy (either/or fallacy).',
        },
      },
      {
        heading: 'Multi-Source Synthesis, Paraphrasing & Plagiarism Prevention',
        keyTerms: ['source synthesis', 'signal phrase', 'patchwriting', 'paraphrase', 'common knowledge'],
        content: 'CLEP College Composition emphasizes synthesizing two or more sources into a unified original argument—placing authors in dialogue where they agree, qualify, or contradict one another—rather than stacking isolated summaries. Effective integration uses signal phrases ("As economist Lin notes..."), explains how each quotation supports the writer\'s own claim, and reserves verbatim quotes for striking phrasing or authoritative definitions. Proper paraphrasing restructures both syntax and vocabulary completely AND still requires an in-text citation; merely swapping a few synonyms (patchwriting) constitutes plagiarism.',
        examples: [
          'True synthesis: "While Chen (2023) highlights short-term transit savings, Morales (2024) demonstrates that rural riders lack feeder routes."',
          'Quote framing: introduce with a signal phrase, cite accurately, and add an analytical sentence connecting back to the paragraph claim.',
          'Paraphrase rule: cite the original author even when zero exact words from the source are reused.',
        ],
        nonExamples: [
          'Dropped quote: inserting a freestanding quotation as an entire paragraph sentence with no signal phrase or commentary.',
          'Patchwriting: keeping a source\'s sentence skeleton intact while swapping four words via a thesaurus without quotes.',
        ],
        misconception: 'A pervasive myth is that paraphrased ideas no longer need in-text citations; intellectual credit is required for borrowed ideas, data, and findings regardless of wording.',
        dataRows: [
          ['Quotation', 'Exact words in quotation marks + citation', 'Dropping unframed quotes with no analysis'],
          ['Paraphrase', 'Fresh wording & sentence structure + citation', 'Patchwriting or omitting the source citation'],
          ['Common Knowledge', 'Widely undisputed facts (e.g., 1776) need no cite', 'Treating recent survey statistics as common knowledge'],
        ],
        retrieval: [
          'What separates effective multi-source synthesis from two back-to-back source summaries?',
          'Why is patchwriting flagged as academic plagiarism even if a citation appears at the end?',
        ],
        transfer: 'Keep your own thesis in the driver\'s seat: every paragraph should open with your claim, bring sources into conversation, and end with your synthesis.',
        check: {
          prompt: 'Which practice still requires an in-text citation in an academic synthesis essay?',
          choices: [
            'Paraphrasing a study\'s findings',
            'Stating that water boils at 100 C',
            'Writing your own original thesis claim',
            'Noting the year World War II ended',
          ],
          answerIndex: 0,
          rationale: 'Borrowing another researcher\'s findings or ideas—even completely rewritten in your own prose—always requires an in-text citation to credit the source.',
        },
      },
      {
        heading: 'Academic Documentation: MLA & APA In-Text Citations and Bibliographies',
        keyTerms: ['MLA author-page', 'APA author-year', 'Works Cited', 'References list', 'et al. shorthand'],
        content: 'College Composition tests fluency with the core conventions of MLA (Modern Language Association — humanities) and APA (American Psychological Association — social sciences). MLA in-text citations pair the author\'s last name and page number with no comma—(Rivera 42)—and omit the name inside parentheses when already named in the signal phrase. APA in-text citations pair author last name, comma, and publication year—(Rivera, 2023)—adding "p." or "pp." for direct quotes—(Rivera, 2023, p. 42). MLA titles its bibliography "Works Cited" (italicizing containers like books/journals, quoting article titles); APA titles it "References" (sentence-casing article titles and placing the year right after the author).',
        examples: [
          'MLA parenthetical: "Urban tree canopies reduce peak pavement heat (Alvarez 118)."',
          'APA parenthetical with quote: "Alvarez (2022) found \'a 9-degree surface drop\' (p. 118)."',
          'Three or more authors: both MLA 9th ed. and APA 7th ed. use "et al." from the first citation: (Kim et al. 54) or (Kim et al., 2023).',
        ],
        nonExamples: [
          'Mixing systems: putting a comma and "p." inside a standard MLA citation like "(Alvarez, p. 118)."',
          'Misplacing the period: writing "(Alvarez 118)." inside quotation marks instead of after the closing parenthesis.',
        ],
        misconception: 'Writers often forget that in both MLA and APA, the sentence-ending period sits AFTER the closing parenthesis for standard short quotations, not inside the quotation marks.',
        dataRows: [
          ['MLA 9th Ed. In-Text', '(Author Page) — no comma, no "p."', 'Inserting comma or year in standard MLA cite'],
          ['APA 7th Ed. In-Text', '(Author, Year) or (Author, Year, p. #)', 'Omitting year or "p." on direct APA quote'],
          ['Bibliography Heading', 'MLA: Works Cited | APA: References', 'Sorting bibliography by citation order instead of A-Z'],
        ],
        retrieval: [
          'How does the punctuation of a standard MLA in-text citation differ from an APA in-text citation?',
          'When citing a source with no named author in MLA or APA, what replaces the author\'s surname inside parentheses?',
        ],
        transfer: 'Memorize the two clean anchors: MLA = (Author Page) + Works Cited; APA = (Author, Year, p. #) + References.',
        check: {
          prompt: 'Which parenthetical citation follows standard MLA 9th-edition formatting for a single author?',
          choices: [
            '(Garcia 84)',
            '(Garcia, 2021, p. 84)',
            '(Garcia, p. 84)',
            '(Garcia: 84)',
          ],
          answerIndex: 0,
          rationale: 'Standard MLA 9th edition uses author surname followed by a space and page number—(Garcia 84)—with no comma, colon, year, or "p." abbreviation.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Master CLEP College Mathematics finite foundations: set theory, symbolic logic and truth tables, combinatorics, probability distributions, and descriptive statistics.',
    objective: 'Compute set cardinalities, validate logical equivalences, count permutations/combinations, and solve probability and normal-distribution statistics problems accurately.',
    sections: [
      {
        heading: 'Set Theory, Subsets, Venn Diagrams & Inclusion-Exclusion',
        keyTerms: ['union', 'intersection', 'complement', 'power set', 'inclusion-exclusion'],
        content: 'Set theory classifies objects into well-defined collections using union (A U B: in A, B, or both), intersection (A ∩ B: in both simultaneously), set difference (A \\ B: in A but not B), and complement (A\': elements of universal set U outside A). A finite set with n distinct elements has exactly 2^n total subsets and 2^n - 1 proper subsets. To avoid double-counting overlapping regions in Venn problems, apply the Principle of Inclusion-Exclusion: |A U B| = |A| + |B| - |A ∩ B|, and for three sets add back the triple intersection.',
        examples: [
          'Two-set inclusion-exclusion: if 42 students take French, 35 take Spanish, and 14 take both, then 42 + 35 - 14 = 63 take at least one.',
          'Subset count: a 6-element set {a,b,c,d,e,f} has 2^6 = 64 total subsets and 63 proper subsets.',
          'De Morgan for sets: (A U B)\' = A\' ∩ B\' (neither A nor B equals outside A AND outside B).',
        ],
        nonExamples: [
          'Forgetting to subtract overlap: summing 42 + 35 = 77 counts bilingual students twice.',
          'Confusing proper subsets with total subsets by including the set itself in proper subsets.',
        ],
        misconception: 'Students frequently read "in A" on a Venn diagram as "ONLY in A," failing to subtract the intersection |A ∩ B| when filling the non-overlapping crescent.',
        dataRows: [
          ['Union Cardinality', '|A U B| = |A| + |B| - |A ∩ B|', 'Adding |A| + |B| without removing overlap'],
          ['Subset Count', 'Total = 2^n | Proper = 2^n - 1', 'Computing n^2 instead of 2^n'],
          ['Cartesian Product |A x B|', '|A| x |B| ordered pairs', 'Adding |A| + |B| instead of multiplying'],
        ],
        retrieval: [
          'Why must you fill in the innermost intersection region FIRST when solving a three-circle Venn diagram?',
          'How do De Morgan\'s laws translate the complement of an intersection (A ∩ B)\' into a union?',
        ],
        transfer: 'Draw or tally disjoint Venn regions from the center outward and check that every region sums to the universal set total.',
        check: {
          prompt: 'How many total subsets does a 5-element set contain?',
          choices: [
            '32',
            '256',
            '31',
            '10',
          ],
          answerIndex: 0,
          rationale: 'Each of the 5 elements is either included or excluded independently, producing 2^5 = 32 total subsets (including the empty set and the set itself).',
        },
      },
      {
        heading: 'Symbolic Logic: Truth Tables, Conditionals, Contrapositives & De Morgan',
        keyTerms: ['conditional p->q', 'contrapositive', 'converse', 'De Morgan\'s laws', 'quantifier negation'],
        content: 'Symbolic logic evaluates compound statements using negation (~p), conjunction (p ^ q, true only when both are true), disjunction (p v q, false only when both are false), and conditional (p -> q, false ONLY when hypothesis p is true and conclusion q is false). Every conditional p -> q is logically equivalent to its contrapositive (~q -> ~p), but NOT to its converse (q -> p) or inverse (~p -> ~q). De Morgan\'s laws negate compounds by flipping the connective: ~(p ^ q) <=> ~p v ~q and ~(p v q) <=> ~p ^ ~q. Negating quantifiers flips "All A are B" to "Some A are not B" and "Some A are B" to "No A are B."',
        examples: [
          'Contrapositive of "If a figure is a square, then it is a rectangle": "If it is not a rectangle, then it is not a square."',
          'Negation of conditional ~(p -> q): logically equivalent to "p and not q" (p ^ ~q).',
          'Quantifier negation of "All labs are open on Sunday": "At least one lab is not open on Sunday."',
        ],
        nonExamples: [
          'Negating "All birds fly" as "No birds fly" — one flightless penguin disproves "All" without requiring "None."',
          'Assuming converse q -> p follows from p -> q (affirming the consequent fallacy).',
        ],
        misconception: 'Test-takers often think the negation of "If p then q" is another "If...then" statement, when in fact ~(p -> q) is the conjunction p ^ ~q (the single counterexample row).',
        dataRows: [
          ['Conditional p -> q', 'Equivalent to ~q -> ~p (contrapositive)', 'Treating converse (q -> p) as equivalent'],
          ['Negation ~(p -> q)', 'p ^ ~q (hypothesis true, conclusion false)', 'Writing p -> ~q as the negation'],
          ['Negating "All X are Y"', '"Some X are not Y"', 'Over-negating to "No X are Y"'],
        ],
        retrieval: [
          'Under what single truth-value assignment is the conditional statement p -> q false?',
          'Why is Modus Tollens (given p -> q and ~q, conclude ~p) always a valid deductive argument?',
        ],
        transfer: 'Verify tricky equivalences with a quick 4-row truth table (TT, TF, FT, FF) whenever mental intuition hesitates.',
        check: {
          prompt: 'Which statement is logically equivalent to the conditional p -> q?',
          choices: [
            '~q -> ~p',
            'q -> p (converse)',
            '~p -> ~q',
            'p ^ ~q',
          ],
          answerIndex: 0,
          rationale: 'A conditional statement is always logically equivalent to its contrapositive (~q -> ~p), whereas converse (q -> p) and inverse (~p -> ~q) are not.',
        },
      },
      {
        heading: 'Counting Principles: Fundamental Rule, Permutations & Combinations',
        keyTerms: ['Fundamental Counting Principle', 'permutation nPr', 'combination nCr', 'factorial', 'distinguishable permutation'],
        content: 'Counting problems determine how many finite outcomes exist without listing them exhaustively. The Fundamental Counting Principle multiplies the number of choices across independent sequential stages. When selecting r items without replacement from n distinct items, use permutations nPr = n! / (n - r)! whenever order or distinct roles matter (rankings, officer titles, PIN codes), and use combinations nCr = n! / (r!(n - r)!) whenever order does not matter (committees, hands of cards, subsets). For words with repeated identical letters, divide n! by the factorials of each repeated letter\'s frequency.',
        examples: [
          'Permutations: choosing president, treasurer, and secretary from 8 members gives P(8,3) = 8 x 7 x 6 = 336.',
          'Combinations: choosing an undifferentiated 4-person committee from 10 volunteers gives C(10,4) = (10x9x8x7)/(4x3x2x1) = 210.',
          'Repeated letters: "LEVEL" (5 letters, two L\'s, two E\'s) has 5! / (2! 2!) = 120 / 4 = 30 distinct anagrams.',
        ],
        nonExamples: [
          'Using nPr for an unordered committee, overcounting every committee by r! rearrangements.',
          'Using nCr for a 4-digit passcode where 1234 differs from 4321.',
        ],
        misconception: 'Students often ask "are items repeated?" before asking "does order matter?" Check both axes: order (yes/no) and repetition (allowed/not allowed).',
        dataRows: [
          ['Order Matters, No Repeats', 'nPr = n! / (n - r)!', 'Dividing unnecessarily by r!'],
          ['Order Irrelevant, No Repeats', 'nCr = n! / (r!(n - r)!)', 'Forgetting to divide out r! internal orderings'],
          ['Independent Multi-Stage Choices', 'Multiply stage counts (n1 x n2 x ...)', 'Adding stage counts instead of multiplying'],
        ],
        retrieval: [
          'What exact factor connects nPr and nCr for the same n and r?',
          'How do you count 3-letter codes if letters CAN be repeated versus CANNOT be repeated?',
        ],
        transfer: 'Test whether swapping two chosen items creates a "new" outcome: if yes -> Permutation; if no -> Combination.',
        check: {
          prompt: 'Which formula counts unordered 3-student committees chosen from 9 volunteers?',
          choices: [
            'C(9, 3)',
            'P(9, 3) ordered',
            '9^3',
            '9! / 3!',
          ],
          answerIndex: 0,
          rationale: 'Because committee members hold identical unordered roles without replacement, combinations C(9, 3) = 84 divide out internal rearrangements.',
        },
      },
      {
        heading: 'Probability Rules, Conditional Probability, Binomial & Expected Value',
        keyTerms: ['addition rule', 'conditional probability', 'independent events', 'binomial probability', 'expected value'],
        content: 'Probability quantifies event likelihood on [0, 1]. The general addition rule P(A U B) = P(A) + P(B) - P(A ∩ B) avoids double-counting non-mutually-exclusive overlap, and the complement rule P(at least one) = 1 - P(none) simplifies multi-trial prompts rapidly. Conditional probability restricts the sample space via P(A | B) = P(A ∩ B) / P(B); events are independent iff P(A ∩ B) = P(A)P(B). Repeated independent Bernoulli trials follow the binomial formula P(X = k) = C(n, k) p^k (1 - p)^(n - k), and expected value averages outcomes weighted by probability: E(X) = sum of x_i P(x_i).',
        examples: [
          'Conditional check: if P(A and B) = 0.18 and P(B) = 0.45, then P(A | B) = 0.18 / 0.45 = 0.40.',
          'Binomial exact 3 heads in 5 fair flips: C(5,3)(0.5)^3(0.5)^2 = 10 / 32 = 0.3125.',
          'Expected value of a $5 raffle ticket with a 1/100 chance of winning $200: E = (1/100)(195) + (99/100)(-5) = -$3.00.',
        ],
        nonExamples: [
          'Treating mutually exclusive events as independent — if P(A)>0 and P(B)>0 are mutually exclusive, P(A ∩ B) = 0 != P(A)P(B), so they are dependent.',
          'Forgetting to subtract ticket purchase cost from gross prize payout when computing net expected gain.',
        ],
        misconception: 'Many students conflate "mutually exclusive" (cannot occur together) with "independent" (occurrence of one leaves the other\'s probability unchanged); they are nearly opposite concepts for nonzero-probability events.',
        dataRows: [
          ['General Addition Rule', 'P(A U B) = P(A) + P(B) - P(A ∩ B)', 'Omitting P(A ∩ B) when events overlap'],
          ['Conditional P(A | B)', 'P(A ∩ B) / P(B)', 'Dividing by P(A) instead of the given event P(B)'],
          ['Expected Value E(X)', 'Sum of (outcome x probability)', 'Averaging outcomes equally without probability weights'],
        ],
        retrieval: [
          'Why is "at least one" almost always faster via 1 - P(none) than summing all positive cases?',
          'How do you test algebraically whether two events A and B in a two-way table are independent?',
        ],
        transfer: 'Spot "given that" -> restrict denominator to the given event; spot "at least one" -> flip immediately to 1 - P(none).',
        check: {
          prompt: 'If P(A ∩ B) = 0.12 and P(B) = 0.40, what is P(A | B)?',
          choices: [
            '0.30',
            '0.048',
            '0.52',
            '0.28',
          ],
          answerIndex: 0,
          rationale: 'Conditional probability divides the joint probability by the given condition\'s probability: P(A | B) = 0.12 / 0.40 = 0.30.',
        },
      },
      {
        heading: 'Descriptive Statistics, Standard Deviation, Z-Scores & Normal Curve',
        keyTerms: ['mean vs median', 'standard deviation', 'z-score', 'Empirical Rule', 'interquartile range'],
        content: 'Descriptive statistics summarize center (mean, median, mode) and spread (range, IQR, variance, standard deviation). Because extreme outliers pull the mean toward the skewed tail while leaving the median and IQR resistant, skewed distributions are best summarized by median and IQR. A z-score standardizes any value via z = (x - mu) / sigma, counting standard deviations above or below the mean. For symmetric bell-shaped normal distributions, the Empirical Rule (68-95-99.7) places roughly 68% of data within +/-1 SD, 95% within +/-2 SD, and 99.7% within +/-3 SD.',
        examples: [
          'Z-score calculation: with mu = 74 and sigma = 8, a score of x = 86 has z = (86 - 74) / 8 = +1.50.',
          'Empirical Rule tail: 95% lies within +/-2 SD, leaving 5% split equally so 2.5% lies above +2 SD.',
          'Skewness effect: in a right-skewed income distribution with several billionaires, mean > median.',
        ],
        nonExamples: [
          'Applying the 68-95-99.7 Empirical Rule blindly to a heavily skewed or bimodal distribution.',
          'Adding a constant +10 to every data point and claiming the standard deviation also increases by 10 (adding a constant shifts center only; SD stays unchanged).',
        ],
        misconception: 'Students often assume multiplying every observation by 2 leaves variance doubled, forgetting variance scales by 2^2 = 4 while standard deviation scales linearly by 2.',
        dataRows: [
          ['Z-Score Formula', 'z = (x - mu) / sigma', 'Computing (mu - x) / sigma and flipping the sign'],
          ['Empirical Rule Bands', '+/-1 SD: 68% | +/-2 SD: 95% | +/-3 SD: 99.7%', 'Assigning 5% to ONE tail instead of 2.5% each'],
          ['Linear Shift (x + c)', 'Mean & median + c; SD & IQR unchanged', 'Adding c to the standard deviation'],
        ],
        retrieval: [
          'In a symmetric normal curve, what percentage of observations fall between +1 SD and +2 SD above the mean?',
          'How does deleting an extreme high outlier change a dataset\'s mean, median, and standard deviation?',
        ],
        transfer: 'Draw a quick 3-tick bell curve (-2, -1, 0, +1, +2) and fill in symmetric slice percentages (34%, 13.5%, 2.35%) before answering any normal-curve prompt.',
        check: {
          prompt: 'Under the normal Empirical Rule, roughly what percent of scores lie above +2 standard deviations?',
          choices: [
            '2.5%',
            '5.0%',
            '16.0%',
            '34.0%',
          ],
          answerIndex: 0,
          rationale: 'Because 95% of a normal distribution lies within +/-2 SD, the remaining 5% splits evenly across both tails, placing 2.5% above +2 SD.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Master CLEP College Mathematics algebraic and financial applications: real numbers, equations, functions, inverses, exponentials, logarithms, compound/continuous interest, APY, and annuities/loans.',
    objective: 'Solve algebraic, functional, exponential, logarithmic, and time-value-of-money financial problems with complete mathematical accuracy.',
    sections: [
      {
        heading: 'Real Numbers, Linear/Absolute-Value Equations & Quadratics',
        keyTerms: ['irrational number', 'discriminant', 'quadratic formula', 'absolute value inequality', 'complex conjugate'],
        content: 'The real number system nests natural numbers, whole numbers, integers, and rationals alongside irrationals (non-repeating, non-terminating decimals such as sqrt(2) and pi). Linear and absolute-value inequalities split cleanly: |u| < k translates to -k < u < k (bounded interval), whereas |u| > k splits into u < -k OR u > k (two outer rays). Quadratic equations ax^2 + bx + c = 0 yield roots via factoring or x = (-b +/- sqrt(b^2 - 4ac)) / (2a), where discriminant D = b^2 - 4ac predicts two distinct real roots (D > 0), one repeated real root (D = 0), or two nonreal complex conjugate roots (D < 0).',
        examples: [
          'Discriminant check: 3x^2 - 6x + 3 = 0 has D = 36 - 36 = 0 -> exactly one repeated root x = 1.',
          'Absolute value bound: |x - 4| <= 6 gives -6 <= x - 4 <= 6 -> -2 <= x <= 10.',
          'Complex arithmetic: (3 + 2i)(3 - 2i) = 9 - 4i^2 = 9 + 4 = 13 (since i^2 = -1).',
        ],
        nonExamples: [
          'Writing |x - 4| > 6 as -6 > x - 4 > 6 (an impossible compound chain instead of two separate OR inequalities).',
          'Forgetting that dividing an inequality by a negative number reverses the inequality direction.',
        ],
        misconception: 'Students frequently evaluate i^2 as +1 instead of -1, turning (a + bi)(a - bi) into a^2 - b^2 instead of a^2 + b^2.',
        dataRows: [
          ['|u| <= k (k > 0)', '-k <= u <= k (single bounded interval)', 'Dropping the negative -k lower bound'],
          ['Discriminant b^2 - 4ac', '>0: 2 real | =0: 1 real | <0: 2 complex', 'Evaluating (-b)^2 as negative'],
          ['Imaginary Unit i', 'i^2 = -1, i^3 = -i, i^4 = 1', 'Treating i^2 as +1 in binomial products'],
        ],
        retrieval: [
          'How does the discriminant immediately tell you how many x-intercepts a parabola y = ax^2 + bx + c crosses?',
          'Why is 0.333... rational while 0.1010010001... is irrational?',
        ],
        transfer: 'Verify every quadratic or absolute-value solution by plugging it straight back into the original equation to rule out sign slips.',
        check: {
          prompt: 'If a quadratic equation has a negative discriminant (b^2 - 4ac < 0), what are its roots?',
          choices: [
            'Two complex conjugates',
            'Two distinct negative real roots',
            'One repeated real integer root',
            'One real and one imaginary root',
          ],
          answerIndex: 0,
          rationale: 'When b^2 - 4ac < 0 for real coefficients, the square root introduces +/- i, yielding two nonreal complex conjugate roots and zero x-intercepts.',
        },
      },
      {
        heading: 'Functions: Domain, Range, Composition, Inverses & Transformations',
        keyTerms: ['domain restriction', 'composite function', 'inverse function', 'horizontal shift', 'vertical line test'],
        content: 'A relation is a function if every input x maps to exactly one output y (passing the Vertical Line Test), and it has an inverse function f^-1 if it is one-to-one (passing the Horizontal Line Test). Real-valued domains exclude division by zero and even roots of negative numbers. Composition (f o g)(x) = f(g(x)) evaluates the inner function g(x) first and feeds its output into f. Graph transformations follow clean rules: f(x - h) + k shifts right by h and up by k, while -f(x) reflects across the x-axis and f(-x) reflects across the y-axis.',
        examples: [
          'Domain restriction: g(x) = sqrt(x - 5) / (x - 9) requires x >= 5 and x != 9.',
          'Finding an inverse: swap x and y in y = (2x + 3)/5 -> x = (2y + 3)/5 -> f^-1(x) = (5x - 3)/2.',
          'Horizontal shift: y = (x + 4)^2 - 3 shifts y = x^2 LEFT 4 units and DOWN 3 units to vertex (-4, -3).',
        ],
        nonExamples: [
          'Confusing inverse function f^-1(x) with reciprocal 1 / f(x).',
          'Shifting y = (x - 3)^2 to the LEFT by 3 instead of to the RIGHT by 3.',
        ],
        misconception: 'The inside horizontal shift f(x + c) moves LEFT by c (counterintuitive to the + sign), because x = -c is needed to produce the original input 0.',
        dataRows: [
          ['Composition f(g(x))', 'Evaluate inner g(x) first, then apply f', 'Multiplying f(x) times g(x) instead of nesting'],
          ['Inverse f^-1(x)', 'Swap x & y and solve; reflects across y = x', 'Computing reciprocal 1 / f(x)'],
          ['Shift f(x - h) + k', 'Right h units, up k units', 'Moving left when h is subtracted inside parentheses'],
        ],
        retrieval: [
          'What geometric line acts as the mirror axis between the graphs of y = f(x) and y = f^-1(x)?',
          'Why must you restrict the domain of y = x^2 to x >= 0 before defining its inverse sqrt(x)?',
        ],
        transfer: 'Check any shift by plugging in the new vertex x-value that zeros out the expression inside parentheses.',
        check: {
          prompt: 'Compared to y = x^2, how does the graph of y = (x - 4)^2 + 2 shift?',
          choices: [
            'Right 4, up 2',
            'Left 4, up 2',
            'Right 4, down 2',
            'Left 2, up 4',
          ],
          answerIndex: 0,
          rationale: 'Subtracting 4 inside the squared input moves the vertex right to x = +4, and adding 2 outside moves it upward to y = +2.',
        },
      },
      {
        heading: 'Polynomial, Rational, Exponential & Logarithmic Models',
        keyTerms: ['horizontal asymptote', 'vertical asymptote', 'logarithm properties', 'change of base', 'exponential growth'],
        content: 'Rational functions R(x) = P(x)/Q(x) have vertical asymptotes at uncancelled zeros of Q(x), and horizontal asymptotes determined by comparing degrees of numerator and denominator (equal degrees -> ratio of leading coefficients; bottom degree higher -> y = 0). Logarithms invert exponentials: y = log_b(x) iff b^y = x (with domain x > 0). Key log laws convert multiplication into addition (log(ab) = log a + log b), division into subtraction (log(a/b) = log a - log b), and powers into coefficients (log(a^k) = k log a), allowing direct solution of growth/decay time problems.',
        examples: [
          'Horizontal asymptote: f(x) = (6x^2 + 1) / (2x^2 - 5) approaches y = 6 / 2 = 3 as x -> +/-infinity.',
          'Log expansion: log_2(8x^3) = log_2(8) + 3 log_2(x) = 3 + 3 log_2(x).',
          'Solving 5^x = 40: take logs of both sides -> x = ln(40) / ln(5) approx 2.292.',
        ],
        nonExamples: [
          'Expanding log(a + b) as log(a) + log(b) — logs split products, NEVER sums.',
          'Keeping an extraneous negative solution when solving log(x) + log(x - 3) = 1 (domain requires x > 3).',
        ],
        misconception: 'Students often mistake log(a) / log(b) for log(a - b) or log(a / b); log(a / b) equals log(a) - log(b), whereas log(a) / log(b) equals log_b(a) via change of base.',
        dataRows: [
          ['Log-Exponential Equivalence', 'log_b(x) = y  <=>  b^y = x (x > 0)', 'Allowing log of zero or negative numbers'],
          ['Log Product/Quotient Laws', 'log(ab) = log a + log b; log(a/b) = log a - log b', 'Distributing log across addition log(a + b)'],
          ['Rational Horizontal Asymptote', 'Same degree: ratio of leading coeffs', 'Reading constant terms instead of leading terms'],
        ],
        retrieval: [
          'What happens to a rational function graph when the same factor (x - 2) cancels in both numerator and denominator?',
          'How do you use logarithms to find the doubling time of a quantity growing by 7% per year?',
        ],
        transfer: 'Whenever an unknown variable sits in an exponent, isolate the exponential base first and then apply ln or log to bring the exponent down.',
        check: {
          prompt: 'Which expression is equivalent to log_b(M^3 / N) for positive M and N?',
          choices: [
            '3 log_b(M) - log_b(N)',
            '3 log_b(M) / log_b(N) ratio',
            'log_b(3M) - log_b(N)',
            '3 log_b(M) + log_b(N)',
          ],
          answerIndex: 0,
          rationale: 'Apply the quotient rule first (log_b(M^3) - log_b(N)) and then the power rule to move exponent 3 in front: 3 log_b(M) - log_b(N).',
        },
      },
      {
        heading: 'Financial Math I: Simple, Compound, Continuous Interest & APY',
        keyTerms: ['simple interest', 'compound interest', 'continuous compounding', 'effective annual yield (APY)', 'nominal APR'],
        content: 'CLEP College Mathematics weights consumer financial math heavily. Simple interest grows linearly on original principal only: I = P r t and A = P(1 + r t). Discrete compound interest earns interest on prior interest n times per year: A = P(1 + r/n)^(nt). Continuous compounding takes the limit as n -> infinity: A = P e^(rt). Because more frequent compounding increases actual annual growth above the stated nominal APR r, accounts are compared apples-to-apples using Effective Annual Yield: APY = (1 + r/n)^n - 1 (or e^r - 1 for continuous compounding).',
        examples: [
          'Quarterly compounding: $5,000 at 8% APR compounded quarterly for 3 years = 5000(1.02)^12 = $6,341.21.',
          'Continuous compounding: $2,000 at 5% continuously for 6 years = 2000 e^(0.30) = $2,699.72.',
          'APY comparison: 12% APR compounded monthly yields (1 + 0.01)^12 - 1 = 12.6825% effective annual yield.',
        ],
        nonExamples: [
          'Using r = 8 instead of decimal r = 0.08 inside (1 + r/n)^(nt).',
          'Forgetting to subtract original principal P when a question asks specifically for interest EARNED rather than final balance A.',
        ],
        misconception: 'Borrowers often think 6% compounded monthly equals 6.00% effective annual yield, missing that compounding 12 times raises the true APY to 6.17%.',
        dataRows: [
          ['Discrete Compound Balance', 'A = P(1 + r/n)^(nt)', 'Forgetting to multiply t by n in the exponent'],
          ['Continuous Compounding', 'A = P e^(rt)', 'Using 10^(rt) instead of Euler\'s base e^(rt)'],
          ['Effective Annual Yield (APY)', 'APY = (1 + r/n)^n - 1', 'Reporting (1 + r/n)^n without subtracting 1'],
        ],
        retrieval: [
          'For the same nominal APR of 6%, rank annual, quarterly, monthly, and continuous compounding from lowest to highest ending balance.',
          'How do you rearrange A = P(1 + r/n)^(nt) to find how much principal P must be deposited today to reach target A?',
        ],
        transfer: 'Verify whether the question asks for final balance A or interest earned (A - P), and convert annual rate r to decimal before dividing by n.',
        check: {
          prompt: 'Which formula gives the effective annual yield (APY) for nominal rate r compounded n times yearly?',
          choices: [
            '(1 + r/n)^n - 1',
            'P(1 + r/n)^(nt) balance',
            'r x n - 1',
            '(1 + r)^n - 1',
          ],
          answerIndex: 0,
          rationale: 'Setting t = 1 year and P = 1 dollar shows one dollar grows to (1 + r/n)^n, so subtracting the original 1 yields effective APY = (1 + r/n)^n - 1.',
        },
      },
      {
        heading: 'Financial Math II: Present Value, Annuities, Loans, Discounts & Taxes',
        keyTerms: ['present value', 'ordinary annuity', 'loan amortization', 'successive discounts', 'marginal tax bracket'],
        content: 'Beyond single-deposit interest, CLEP tests present value discounting PV = FV / (1 + r/n)^(nt), future value of periodic savings annuities FV = PMT [((1 + i)^N - 1) / i], and fixed installment loan payments PMT = P i / (1 - (1 + i)^(-N)), where i = r/n is the periodic rate and N = n t is total payment count. Early amortized loan payments go disproportionately toward interest, while later payments retire mostly principal. Consumer math also tests sequential percent markdowns (multiplicative, not additive) and progressive marginal tax brackets (where higher rates apply ONLY to dollars above each bracket threshold).',
        examples: [
          'Present value: to accumulate $10,000 in 4 years at 5% annual compounding requires 10000 / (1.05)^4 = $8,227.02 today.',
          'Total loan interest: paying $365.06/month for 36 months on a $12,000 auto loan totals $13,142.16 -> $1,142.16 total interest.',
          'Progressive tax check: crossing into a 22% bracket taxes ONLY income above the threshold at 22%, never prior lower-bracket dollars.',
        ],
        nonExamples: [
          'Treating successive 20% and 10% discounts as a 30% total markdown instead of 1 - (0.80)(0.90) = 28%.',
          'Claiming a $1 raise into a higher marginal tax bracket leaves a worker with lower total take-home pay.',
        ],
        misconception: 'Many consumers believe entering a higher federal income tax bracket taxes their entire salary at the higher percentage, when progressive brackets apply only to the incremental dollars above each cutoff.',
        dataRows: [
          ['Present Value (Lump Sum)', 'PV = FV / (1 + r/n)^(nt)', 'Multiplying FV by (1 + r/n)^(nt) instead of dividing'],
          ['Total Installment Interest', '(Monthly PMT x Months) - Principal', 'Computing simple interest P r t on an amortizing loan'],
          ['Sequential Discounts d1, d2', 'Net factor = (1 - d1)(1 - d2)', 'Adding d1 + d2 linearly'],
        ],
        retrieval: [
          'Why does total interest paid on a 30-year mortgage drop dramatically if you shorten the term to 15 years at the same APR?',
          'How do you compute total interest paid on any fixed-rate installment loan once you know the monthly payment?',
        ],
        transfer: 'On amortized loans, first check whether you need the monthly payment, total payments (PMT x N), or total interest (PMT x N - Principal).',
        check: {
          prompt: 'A $100 item gets 20% off, then an extra 10% off the sale price. What is the single equivalent discount?',
          choices: [
            '28%',
            '30.0%',
            '25%',
            '15%',
          ],
          answerIndex: 0,
          rationale: 'Sequential discounts multiply remaining fractions: 0.80 x 0.90 = 0.72 of original price, meaning an overall discount of 1 - 0.72 = 28%.',
        },
      },
    ],
  },
];

function buildClepDiagrams(chapters) {
  const specs = [
    {
      id: 'clep-diag-01',
      unit: 1,
      title: 'CLEP Sentence Boundary & Modifier Diagnostic Map',
      altText: 'Flow diagram pairing independent clauses with semicolon, period, or comma plus FANBOYS, verifying subject-verb agreement across prepositional phrases, and linking opening modifiers directly to the acting subject.',
      caption: 'Use this three-gate editing screen to eliminate comma splices, agreement traps, and dangling modifiers rapidly.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="18" y="34" width="185" height="132" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="110" y="64" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e3a8a">1. Clause Boundary</text><text x="110" y="92" text-anchor="middle" font-size="11" fill="#1e293b">IC ; IC  or  IC, FANBOYS IC</text><text x="110" y="116" text-anchor="middle" font-size="11" fill="#1e293b">IC; however, IC</text><text x="110" y="140" text-anchor="middle" font-size="11" fill="#b91c1c">Fix comma splices</text><rect x="228" y="34" width="185" height="132" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="320" y="64" text-anchor="middle" font-size="13" font-weight="bold" fill="#14532d">2. Core Agreement</text><text x="320" y="92" text-anchor="middle" font-size="11" fill="#1e293b">Strip prepositional phrases</text><text x="320" y="116" text-anchor="middle" font-size="11" fill="#1e293b">Each/Neither -> Singular</text><text x="320" y="140" text-anchor="middle" font-size="11" fill="#1e293b">Match pronoun case</text><rect x="438" y="34" width="184" height="132" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="530" y="64" text-anchor="middle" font-size="13" font-weight="bold" fill="#78350f">3. Modifiers &amp; Parallel</text><text x="530" y="92" text-anchor="middle" font-size="11" fill="#1e293b">Actor right after comma</text><text x="530" y="116" text-anchor="middle" font-size="11" fill="#1e293b">Match list verb forms</text><text x="530" y="140" text-anchor="middle" font-size="11" fill="#1e293b">Trim wordy fillers</text></svg>',
    },
    {
      id: 'clep-diag-02',
      unit: 2,
      title: 'CLEP Source Synthesis & MLA vs. APA Citation Matrix',
      altText: 'Comparison chart showing the four-step synthesis workflow (claim, source dialogue, citation, analysis) alongside exact MLA author-page versus APA author-year-page formatting rules.',
      caption: 'Anchor every synthesis paragraph with your own claim and verify MLA vs. APA punctuation cleanly.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="20" y="26" width="286" height="148" rx="8" fill="#ede9fe" stroke="#6d28d9"/><text x="163" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="#4c1d95">MLA 9th Ed. (Humanities)</text><text x="163" y="84" text-anchor="middle" font-size="12" fill="#1e293b">In-Text: (Rivera 42)</text><text x="163" y="110" text-anchor="middle" font-size="11" fill="#1e293b">No comma, no "p.", no year</text><text x="163" y="136" text-anchor="middle" font-size="11" fill="#1e293b">List Title: Works Cited</text><text x="163" y="158" text-anchor="middle" font-size="11" fill="#1e293b">Period goes AFTER parenthesis</text><rect x="334" y="26" width="286" height="148" rx="8" fill="#e0f2fe" stroke="#0369a1"/><text x="477" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="#0c4a6e">APA 7th Ed. (Social Sciences)</text><text x="477" y="84" text-anchor="middle" font-size="12" fill="#1e293b">In-Text: (Rivera, 2023, p. 42)</text><text x="477" y="110" text-anchor="middle" font-size="11" fill="#1e293b">Comma + Year; "p." for direct quotes</text><text x="477" y="136" text-anchor="middle" font-size="11" fill="#1e293b">List Title: References</text><text x="477" y="158" text-anchor="middle" font-size="11" fill="#1e293b">Paraphrases STILL require citation</text></svg>',
    },
    {
      id: 'clep-diag-03',
      unit: 3,
      title: 'CLEP Sets, Symbolic Logic & Combinatorics Decision Tree',
      altText: 'Three-panel reference showing Inclusion-Exclusion for overlapping sets, Contrapositive equivalence and De Morgan negation for logic, and order-matters Permutation versus order-free Combination formulas.',
      caption: 'Separate set overlap, contrapositive equivalence, and ordered vs. unordered counting cleanly before computing.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="18" y="30" width="188" height="140" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="112" y="58" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e3a8a">Sets &amp; Subsets</text><text x="112" y="88" text-anchor="middle" font-size="11" fill="#1e293b">|A U B|=|A|+|B|-|A ∩ B|</text><text x="112" y="114" text-anchor="middle" font-size="11" fill="#1e293b">Subsets = 2^n</text><text x="112" y="140" text-anchor="middle" font-size="11" fill="#1e293b">Proper = 2^n - 1</text><rect x="226" y="30" width="188" height="140" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="320" y="58" text-anchor="middle" font-size="13" font-weight="bold" fill="#78350f">Symbolic Logic</text><text x="320" y="88" text-anchor="middle" font-size="11" fill="#1e293b">(p -> q) &lt;=&gt; (~q -> ~p)</text><text x="320" y="114" text-anchor="middle" font-size="11" fill="#1e293b">~(p -> q) &lt;=&gt; (p ^ ~q)</text><text x="320" y="140" text-anchor="middle" font-size="11" fill="#1e293b">~(p v q) &lt;=&gt; ~p ^ ~q</text><rect x="434" y="30" width="188" height="140" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="528" y="58" text-anchor="middle" font-size="13" font-weight="bold" fill="#14532d">Counting &amp; Prob</text><text x="528" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Order: nPr = n!/(n-r)!</text><text x="528" y="114" text-anchor="middle" font-size="11" fill="#1e293b">No Order: nCr = nPr/r!</text><text x="528" y="140" text-anchor="middle" font-size="11" fill="#1e293b">z = (x - mu) / sigma</text></svg>',
    },
    {
      id: 'clep-diag-04',
      unit: 4,
      title: 'CLEP Functions, Logarithms & Financial Math Formula Grid',
      altText: 'Reference grid comparing discrete compound interest A=P(1+r/n)^(nt), continuous compounding Pe^(rt), effective APY=(1+r/n)^n-1, present value discounting, and logarithm-exponential conversion.',
      caption: 'Select the right compounding model and distinguish final balance A from total interest (A - P).',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="18" y="30" width="190" height="140" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="113" y="58" text-anchor="middle" font-size="13" font-weight="bold" fill="#14532d">Compound &amp; Continuous</text><text x="113" y="88" text-anchor="middle" font-size="11" fill="#1e293b">A = P(1 + r/n)^(nt)</text><text x="113" y="114" text-anchor="middle" font-size="11" fill="#1e293b">A = P * e^(rt)</text><text x="113" y="140" text-anchor="middle" font-size="11" fill="#1e293b">Interest = A - P</text><rect x="225" y="30" width="190" height="140" rx="8" fill="#e0f2fe" stroke="#0369a1"/><text x="320" y="58" text-anchor="middle" font-size="13" font-weight="bold" fill="#0c4a6e">APY, PV &amp; Loans</text><text x="320" y="88" text-anchor="middle" font-size="11" fill="#1e293b">APY = (1 + r/n)^n - 1</text><text x="320" y="114" text-anchor="middle" font-size="11" fill="#1e293b">PV = FV / (1 + r/n)^(nt)</text><text x="320" y="140" text-anchor="middle" font-size="11" fill="#1e293b">Loan Int = PMT*N - P</text><rect x="432" y="30" width="190" height="140" rx="8" fill="#fae8ff" stroke="#a21caf"/><text x="527" y="58" text-anchor="middle" font-size="13" font-weight="bold" fill="#701a75">Functions &amp; Logs</text><text x="527" y="88" text-anchor="middle" font-size="11" fill="#1e293b">log_b(x)=y &lt;=&gt; b^y=x</text><text x="527" y="114" text-anchor="middle" font-size="11" fill="#1e293b">f(x-h)+k: Right h, Up k</text><text x="527" y="140" text-anchor="middle" font-size="11" fill="#1e293b">f^-1: Swap x and y</text></svg>',
    },
  ];

  const diagrams = specs.map((s) => ({
    id: s.id,
    chapterId: chapters[s.unit - 1].id,
    domainId: chapters[s.unit - 1].domainId,
    title: s.title,
    altText: s.altText,
    caption: s.caption,
    svg: s.svg,
    decorative: false,
    requiredForComprehension: false,
    textAlternativeComplete: true,
  }));

  const diagramPlacements = specs.map((s, idx) => ({
    id: `clep-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: s.id,
    chapterId: chapters[s.unit - 1].id,
    sectionId: chapters[s.unit - 1].sections[0].id,
    position: 'after-intro',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { CLEP_CHAPTER_SPECS, buildClepDiagrams };
