#!/usr/bin/env node
'use strict';

// 40 Original AP Seminar Items: Unit 5 TTT (5.1=14, 5.2=13, 5.3=13).
// 100% original collaboration, visual-design, academic-register, presentation, and Oral Defense scenarios.

const SEMINAR_ITEMS_U5 = [
  // ===================== UNIT 5: TEAM, TRANSFORM, AND TRANSMIT (40 items) =====================
  // Topic 5.1 (14 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'A four-student AP Seminar team builds its Team Multimedia Presentation (TMP) by letting each member read a 2-minute summary of their own IRR with zero shared thesis or transitions. What primary TMP rubric standard does this miss?',
    answer: 'Collaborative synthesis uniting individual lenses into one cohesive team argument',
    distractors: [
      'Ensuring every teammate speaks for an identical 20-minute solo keynote',
      'Keeping each individual lens totally separate so perspectives never interact',
      'Excluding all empirical evidence from the slides to save speaking time',
    ],
    rationale: 'The TMP is NOT four disconnected mini-reports; it must synthesize all teammates\' lens findings into one unified team claim, shared evaluation criteria, and cohesive resolution.',
    wrongReasons: [
      'The entire TMP runs 8-10 minutes total across the whole team, never 20 minutes per student.',
      'Cross-lens interaction and synthesis are the exact core goals of the TMP.',
      'Evidence-backed data from each lens must anchor the team\'s shared verdict.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Two teammates disagree sharply on the team\'s proposed solution: Teammate A favors strict municipal composting fines (Environmental lens) while Teammate B warns fines burden working-class renters (Economic/Social lens). What is the strongest collaborative resolution?',
    answer: 'Synthesize both lenses into an incentive-first rollout while addressing renter equity trade-offs',
    distractors: [
      'Flip a coin quietly and delete the losing teammate\'s research slides completely',
      'Have Teammate A argue for fines and Teammate B argue against them without reconciling the clash',
      'Let whichever teammate speaks loudest dictate the conclusion while others stay silent',
    ],
    rationale: 'Constructive team consensus uses evidentiary conflict productively to design a smarter, qualified solution — and gives the team compelling material for Team Oral Defense.',
    wrongReasons: [
      'Deleting a teammate\'s lens destroys multi-perspective balance and weakens equity analysis.',
      'Presenting an unresolved contradiction leaves the team without a coherent shared conclusion.',
      'Dominance by volume breaks equitable collaboration and undermines team ownership.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why is drafting a written Team Collaboration Agreement (milestones, shared bibliography folder, check-in norms, conflict protocol) at the start of Performance Task 1 so valuable?',
    answer: 'Clarifies mutual accountability, prevents lens overlap, and balances workload early',
    distractors: [
      'Guarantees teammates never have to speak to one another until presentation morning',
      'Allows one fast writer to complete all four IRRs on behalf of the rest of the group',
      'Replaces the requirement to submit individual 1,200-word IRRs to the Digital Portfolio',
    ],
    rationale: 'Explicit team norms align research scope early so lenses complement rather than duplicate each other and keep pacing steady through IRR drafting into TMP rehearsal.',
    wrongReasons: [
      'Regular check-ins are essential to align emerging findings across lenses.',
      'Each student must independently research and write their own individual IRR.',
      'Every team member still submits an individual IRR alongside the group TMP.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which verbal transition between two TMP teammates BEST demonstrates authentic cross-lens team synergy?',
    answer: '"While Devon\'s wetland data shows surge cuts, our economic lens shows buyouts need state bonds."',
    distractors: [
      '"That ends my slides; now Maya will talk about her completely separate topic."',
      '"Next slide please — here are four facts I found last night."',
      '"I finished early, so Jordan will now repeat my exact same two charts."',
    ],
    rationale: 'Explicitly naming the prior speaker\'s finding and linking it logically ("While Devon\'s data..., our economic lens reveals...") weaves separate researchers into one seamless team voice.',
    wrongReasons: [
      'Calling a teammate\'s work a "completely separate topic" highlights a lack of team integration.',
      'Abrupt unlinked speaker handoffs fracture narrative coherence across teammates during the TMP.',
      'Repeating identical charts wastes precious TMP time and signals poor division of roles.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Midway through Performance Task 1, a team realizes two teammates accidentally researched the exact same economic cost studies while nobody researched legal feasibility. What is the best team correction?',
    answer: 'Realign scope so one teammate covers legal feasibility while consolidating shared cost sources',
    distractors: [
      'Present the exact same cost studies twice in the TMP so both teammates have equal slide counts',
      'Hide the overlap by changing author names on one teammate\'s duplicated slides',
      'Drop the legal lens permanently even though regulatory barriers block the team\'s solution',
    ],
    rationale: 'Early scope realignment eliminates duplicate research and restores complete multi-lens breadth cleanly before IRR and TMP deadlines lock in.',
    wrongReasons: [
      'Duplicating identical studies wastes presentation minutes and weakens multi-perspective coverage.',
      'Altering author names fabricates citations and violates academic integrity.',
      'Ignoring an obvious legal barrier leaves the team\'s proposed solution unrealistic and vulnerable in Oral Defense.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What is the official time window for the AP Seminar Team Multimedia Presentation (TMP), excluding the Oral Defense Q&A?',
    answer: '8 to 10 minutes total across the team',
    distractors: [
      '3 to 4 minutes total across the team',
      '20 to 25 minutes total across the team',
      '60 seconds per slide with no overall presentation cap',
    ],
    rationale: 'The TMP runs strictly 8-10 minutes total (followed by one Oral Defense question per team member), demanding tight collaborative pacing and crisp transitions.',
    wrongReasons: [
      '3-4 minutes is far too brief to synthesize three to five individual lenses and evaluate solutions.',
      '20-25 minutes vastly exceeds the 10-minute AP Seminar TMP ceiling.',
      'AP Seminar enforces an overall 8-10 minute presentation ceiling regardless of slide count.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During TMP rehearsal, one confident speaker takes 6 of the 9 minutes while two quieter teammates speak for 45 seconds each. Why does this hurt the team\'s collaborative effectiveness?',
    answer: 'Uneven speaking undermines equitable team ownership and balanced argument engagement',
    distractors: [
      'AP Seminar requires one designated spokesperson to deliver 90% of the TMP alone',
      'Quieter teammates are never asked Oral Defense questions if they speak under one minute',
      'Having one speaker dominate automatically lowers visual cognitive load on slides',
    ],
    rationale: 'Equitable speaking distribution demonstrates shared intellectual ownership across all lenses and prepares every teammate to field Oral Defense questions confidently.',
    wrongReasons: [
      'Every team member must participate substantively in presenting the TMP.',
      'Every single team member is asked an individual Oral Defense question regardless of speaking share.',
      'Slide cognitive load depends on visual design, not on letting one speaker monopolize the floor.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How should a team choose which competing solutions to evaluate in the final third of their TMP?',
    answer: 'Compare 2-3 realistic options against shared criteria (cost, equity, impact) before justifying one',
    distractors: [
      'Present only one extreme idea while claiming zero alternative policies exist anywhere',
      'List twelve unrelated slogans in ten seconds without evaluating pros or cons of any',
      'Avoid offering any evaluation or conclusion so the audience guesses what the team thinks',
    ],
    rationale: 'Evaluating 2-3 realistic alternatives transparently against explicit shared criteria proves rigorous collaborative decision-making and directly anticipates Oral Defense probes.',
    wrongReasons: [
      'Ignoring realistic alternatives creates a false-dilemma presentation lacking evaluative depth.',
      'Rushing through twelve slogans leaves zero room for evidence-based trade-off analysis.',
      'A strong TMP culminates in a justified, evidence-backed shared verdict or resolution.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is sharing a collaborative annotated bibliography spreadsheet helpful during Performance Task 1?',
    answer: 'Lets teammates spot lens overlaps, corroborate data, and cite TMP slides smoothly',
    distractors: [
      'Encourages all teammates to copy-paste identical paragraphs into every individual IRR',
      'Removes the need for each student to evaluate source credibility individually',
      'Automatically converts APA citations into spoken oral-defense answers',
    ],
    rationale: 'A shared annotated source log keeps individual IRRs independent while letting the team see at a glance where lenses reinforce or challenge each other for the TMP.',
    wrongReasons: [
      'Each student\'s IRR must remain independently written with original synthesis.',
      'Every researcher still evaluates credibility for every source they cite.',
      'Organizing citations supports evidence recall rather than generating Oral Defense answers automatically.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A teammate falls behind schedule on their lens research one week before TMP slides are due. What constructive team leadership step works best?',
    answer: 'Hold a check-in to trim their sub-scope, share leads, and set a 48-hour draft milestone',
    distractors: [
      'Secretly write the teammate\'s entire IRR for them and tell no one',
      'Cut the teammate\'s lens out of the TMP without informing them until presentation day',
      'Ignore the delay completely and hope slides appear magically on presentation morning',
    ],
    rationale: 'Structured peer coaching, realistic scope trimming, and clear interim checkpoints keep collaboration ethical, inclusive, and on schedule without crossing into unauthorized ghostwriting.',
    wrongReasons: [
      'Writing another student\'s IRR is an academic integrity violation.',
      'Ambushing a teammate on presentation day wrecks team cohesion and equitable participation.',
      'Ignoring a visible bottleneck guarantees a disjointed, under-rehearsed TMP.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What is "groupthink," and how can an AP Seminar team actively guard against it during TMP planning?',
    answer: 'Premature consensus suppressing dissent; guard via structured counter-evidence checks',
    distractors: [
      'Dividing lenses cleanly across teammates; guard by banning all team meetings',
      'Citing peer-reviewed sources; guard by relying solely on unanimous personal opinions',
      'Rehearsing slide transitions together; guard by improvising without practicing',
    ],
    rationale: 'Groupthink pushes teams to overlook inconvenient flaws to stay agreeable; deliberately testing each proposed solution against tough counter-evidence sharpens the team\'s final argument.',
    wrongReasons: [
      'Dividing lenses and meeting regularly are healthy collaboration habits, not groupthink.',
      'Relying on personal opinions instead of peer-reviewed evidence worsens groupthink.',
      'Rehearsing transitions improves delivery without causing premature intellectual conformity.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When moving from individual IRRs (objective lens reports) into the shared TMP, what conceptual transformation must the team perform?',
    answer: 'Transform neutral single-lens reports into an integrated multi-lens team evaluation',
    distractors: [
      'Delete all counter-perspectives discovered in the IRRs so the TMP sounds one-sided',
      'Shrink all four 1,200-word IRRs into tiny 8-point text pasted directly onto slides',
      'Abandon the team\'s original research question and pick a random new topic',
    ],
    rationale: 'The "Transform" pillar of TTT means synthesizing separate objective lens analyses into one cohesive, persuasive, audience-ready team argument with explicit trade-offs.',
    wrongReasons: [
      'Counter-perspectives and trade-offs must remain visible to make the TMP evaluation credible.',
      'Pasting full IRR prose onto slides destroys visual design and audience comprehension.',
      'The TMP builds directly upon the exact shared research question investigated in the IRRs.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is rehearsing the TMP as a FULL TEAM (not just solo in separate bedrooms) essential prior to assessment day?',
    answer: 'Exposes timing overruns, awkward handoffs, slide mismatches, and uneven speaker pacing',
    distractors: [
      'Ensures every teammate memorizes identical robotic hand gestures down to the millimeter',
      'Allows teammates to script answers to secret unseen Oral Defense questions in advance',
      'Eliminates the need to include source citations on the presentation slides',
    ],
    rationale: 'Live group run-throughs calibrate the strict 8-10 minute clock, tighten cross-lens transitions, and coordinate slide advances smoothly.',
    wrongReasons: [
      'Natural, authentic spoken engagement beats stiff robotic synchronized gestures.',
      'Oral Defense questions are unscripted and unseen beforehand; rehearsal builds conceptual agility.',
      'Slide source citations remain mandatory regardless of rehearsal count.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'In Team Oral Defense, an assessor asks: "How did your group decide which perspective carried the greatest weight in your final recommendation?" Which answer shows mature team reflection?',
    answer: 'Explain shared weighting criteria (health + fiscal feasibility) and cite evidence that shifted consensus',
    distractors: [
      'Reply that the team never disagreed for a single second because everyone immediately thought identically',
      'Reply that whoever made the prettiest slides automatically got to pick the final solution',
      'Reply that weighting perspectives did not matter because the team simply listed all opinions equally',
    ],
    rationale: 'Articulating explicit decision criteria and naming the concrete evidence that moved team consensus shows genuine intellectual collaboration rather than superficial cooperation.',
    wrongReasons: [
      'Claiming zero debate suggests shallow groupthink rather than rigorous multi-lens negotiation.',
      'Basing substantive conclusions on slide aesthetics rather than evidence weakens scholarly credibility.',
      'Merely listing opinions equally fails to demonstrate evaluative synthesis.',
    ],
  },

  // Topic 5.2 (13 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'A student\'s IMP slide contains 165 words of 12-point prose in two dense paragraphs while the student reads those exact paragraphs aloud word-for-word. Why does this design undermine communication?',
    answer: 'Overloads visual and auditory memory simultaneously, splitting audience attention',
    distractors: [
      'Includes far too few words to prove the student researched the topic thoroughly',
      'Uses 12-point text which is overly large for standard classroom projection screens',
      'Prevents the student from looking back at the screen continuously during the speech',
    ],
    rationale: 'Multimedia learning science (cognitive-load theory) shows audiences cannot read dense text walls and process spoken narration effectively at the same time; slides should anchor spoken speech with sparse visuals.',
    wrongReasons: [
      '165 words is far TOO DENSE for a single slide; aim for concise visual headlines of 15-25 words.',
      '12-point body text is far too SMALL for projected slides (24pt+ ensures back-row legibility).',
      'Turning away to read the screen breaks audience eye contact and weakens delivery.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which visual choice best communicates a comparison of hospital ER wait times across three rural counties on Slide 4 of an IMP?',
    answer: 'A clean horizontal bar chart starting at 0 minutes, clearly labeled axes, and an inline source credit',
    distractors: [
      'A dense 9-column raw spreadsheet screenshot copied in tiny blurry 8-point numbers',
      'A decorative stock photo of a generic smiling doctor with zero wait-time data',
      'A 3D pie chart with truncated axes and no county labels or citation',
    ],
    rationale: 'A clean zero-based bar chart lets viewers grasp quantitative differences in three seconds while an inline citation verifies authority cleanly.',
    wrongReasons: [
      'Blurry raw spreadsheets create visual clutter that back-row audiences cannot read.',
      'Generic stock clip art adds decorative noise without conveying quantitative evidence.',
      '3D pie charts distort proportional perception and omitting labels/citations breaks data ethics.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A presenter displays a bar chart comparing graduation rates: School A = 88% and School B = 91%, but truncates the vertical axis to start at 86% so School B\'s bar looks 2.5 times taller than School A\'s. What communication standard is violated?',
    answer: 'Visual data integrity — truncating a bar baseline exaggerates a 3-point gap misleadingly',
    distractors: [
      'Colorblind accessibility — percentages can never be displayed on vertical axes',
      'Academic register — bar charts are banned in formal AP Seminar presentations',
      'Word-count discipline — showing two schools violates the 6-8 minute IMP rule',
    ],
    rationale: 'Bar charts encode value via bar length from zero; starting a bar chart\'s y-axis at 86% visually distorts a 3-percentage-point difference as a dramatic 2.5x jump.',
    wrongReasons: [
      'Percentages appear routinely on vertical axes when scaled honestly from zero.',
      'Clean quantitative charts are prized visual tools in AP Seminar TMP and IMP decks.',
      'Comparing two schools cleanly fits well inside a 6-8 minute presentation.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How should an AP Seminar writer calibrate specialized technical jargon (e.g., "hydrological attenuation" or "algorithmic disparate impact") for an educated general audience?',
    answer: 'Keep exact terms where precision matters, but define them briskly in plain language on first use',
    distractors: [
      'Pack every sentence with dense unexplained acronyms to sound impressively academic',
      'Replace all precise scholarly concepts with vague slang like "stuff" and "vibes"',
      'Insert a three-page dictionary glossary before the essay\'s introductory hook',
    ],
    rationale: 'Educated non-specialist audiences value conceptual precision paired with brief, natural inline definitions that keep complex ideas crystal clear.',
    wrongReasons: [
      'Unexplained acronym soup alienates general readers and obscures your line of reasoning.',
      'Informal slang lowers academic register and blurs technical distinctions.',
      'A multi-page dictionary upfront derails narrative flow and burns precious word limits.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Which sentence exemplifies precise, objective ACADEMIC REGISTER suitable for an IRR or IWA?',
    answer: 'Transit audits suggest dedicated bus lanes cut commute variance more reliably than fare discounts',
    distractors: [
      'Everyone totally knows bus lanes are way cooler and crush fare discounts every single time',
      'I personally feel in my gut that bus lanes are super awesome for commuters',
      'Transit audits are kinda neat, though fares might maybe do some stuff too',
    ],
    rationale: 'Using calibrated verbs ("suggest"), concrete metrics ("commute variance"), and formal third-person precision conveys scholarly authority without hyperbole or casual filler.',
    wrongReasons: [
      'Hyperbolic slang ("totally knows," "way cooler," "crush") undermines academic credibility.',
      'Personal gut-feeling declarations replace evidence-based academic reasoning with informal unsupported subjectivity.',
      'Vague conversational fillers ("kinda neat," "some stuff") weaken analytical precision.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What typography and color-contrast rule ensures slide accessibility for every audience member in a bright classroom?',
    answer: 'High contrast on a plain background (dark navy on white) with 24pt+ sans-serif type',
    distractors: [
      'Pale yellow 11-point cursive font layered over a busy full-bleed photograph',
      'Neon red text over bright green stripes using five different decorative fonts per slide',
      'Light gray 14-point text on a white background to look ultra-minimalist',
    ],
    rationale: 'High luminance contrast, clean sans-serif typefaces, generous font size (24pt+), and uncluttered backgrounds guarantee readability from the back row and for color-vision-deficient viewers.',
    wrongReasons: [
      'Low-contrast pale cursive over busy photos makes slide text nearly unreadable.',
      'Red-on-green clashes harshly and breaks accessibility for red-green colorblind viewers.',
      'Light gray on white fails WCAG contrast standards and washes out under classroom projectors.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is replacing vague generic slide headers ("Evidence," "More Research") with ASSERTION HEADLINES ("Transit-Linked Cooling Centers Cut ER Visits 28%") far more effective in TMP/IMP decks?',
    answer: 'Assertion headlines state each slide\'s core claim so visuals and speech reinforce one takeaway',
    distractors: [
      'Assertion headlines eliminate the need for the speaker to say anything during the slide',
      'Generic one-word headers are banned by presentation software templates',
      'Assertion headlines hide which source supplied the data from audience view',
    ],
    rationale: 'Evidence-based assertion headlines (the Assertion-Evidence slide design model) orient listeners instantly to your line of reasoning rather than wasting prime slide space on empty labels.',
    wrongReasons: [
      'The speaker still delivers nuanced commentary, context, and synthesis around the headline.',
      'Software templates allow any title; assertion headlines are a research-backed communication upgrade.',
      'An assertion headline pairs directly with an inline source credit on the slide.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'When editing a 2,000-word IWA draft for concision and style, which revision improves academic clarity MOST?',
    answer: 'Tightening wordy passive filler ("It was found by researchers that...") into crisp active phrasing ("Researchers found that...")',
    distractors: [
      'Adding extra filler phrases ("In today\'s modern society of our current world...") to stretch word count',
      'Replacing every simple accurate verb with obscure archaic dictionary synonyms',
      'Deleting all transitional phrases between body paragraphs to make sentences shorter',
    ],
    rationale: 'Active, direct verbs strip empty throat-clearing prose, freeing precious words inside the 2,000-word budget for deeper synthesis and counterargument nuance.',
    wrongReasons: [
      'Empty clichés dilute argument density and waste limited IWA word budget.',
      'Forced archaic thesaurus swaps make prose stiff and often introduce inaccurate word choices.',
      'Removing logical transitions fractures the line of reasoning between claims.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When incorporating a brief 12-second audio clip or visual map into a multimedia presentation, what practice keeps the media purposeful rather than distracting?',
    answer: 'Frame why the clip matters, keep it brief, cite its source, and unpack it immediately',
    distractors: [
      'Play a three-minute unedited YouTube video to fill half of the six-minute IMP window',
      'Add spinning flying transitions and sound effects to every single bullet point',
      'Display an unlabeled mystery map without explaining what its shaded regions represent',
    ],
    rationale: 'Purposeful multimedia integrates tightly into the spoken argument: frame it, keep it concise, attribute it clearly, and unpack its exact evidentiary meaning.',
    wrongReasons: [
      'Letting a 3-minute external video consume half an IMP displaces the student\'s own argument.',
      'Flashy spinning animations and chimes distract listeners and look unprofessional.',
      'Unlabeled, unexplained visuals confuse the audience instead of clarifying evidence.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why is including a clean visual "Trade-Off Matrix" or side-by-side comparison table on a late TMP/IMP slide so effective?',
    answer: 'Lets listeners compare competing solutions across shared criteria (cost, equity) at a glance',
    distractors: [
      'Hides all weaknesses of the presenter\'s preferred solution behind decorative borders',
      'Replaces the final Bibliography/Works Cited slide completely',
      'Forces the audience to memorize twenty paragraphs of spoken statistics without anchors',
    ],
    rationale: 'A concise 3x3 comparison grid distills multi-lens trade-offs cleanly, visually reinforcing why your qualified solution outperforms alternatives.',
    wrongReasons: [
      'A fair trade-off matrix candidly displays BOTH strengths and limitations of every option.',
      'A comparison table complements rather than replaces formal bibliographic references.',
      'Visual grids REDUCE memory load by organizing key criteria cleanly in view.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'In an IRR or IWA, how should a writer handle first-person pronouns ("I," "we") versus third-person academic voice?',
    answer: 'Use formal third-person analytical voice primarily, reserving brief first-person for research scope',
    distractors: [
      'Begin every single body sentence with "I feel" or "I think personally" to sound friendly',
      'Use informal second-person "you guys" to lecture the reader conversationally',
      'Avoid naming any human authors or institutions anywhere in the essay',
    ],
    rationale: 'Third-person precision keeps focus squarely on evidence and logic rather than personal feelings, while avoiding stiff awkward contortions when describing research choices in Oral Defense.',
    wrongReasons: [
      'Repeating "I feel" shifts focus from verifiable evidence to subjective personal opinion.',
      'Informal second-person phrasing like "you guys" breaks formal academic register immediately.',
      'Naming scholars and institutions via signal phrases is essential for credibility.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should an IMP deck include a clean, properly formatted final References / Works Cited slide (or verified bibliography handout) even though viewers will not read every URL aloud?',
    answer: 'Documents full transparent attribution for every source, chart, and image in the deck',
    distractors: [
      'Because presenters must spend three full minutes reading every DOI string aloud',
      'Because AP Seminar forbids putting short inline source credits on earlier data slides',
      'Because adding fifty uncited URLs boosts presentation complexity scores',
    ],
    rationale: 'Pairing concise inline credits on each data slide with a complete final References slide upholds rigorous academic transparency cleanly.',
    wrongReasons: [
      'Presenters never waste spoken minutes reading URLs aloud; the closing slide documents them visually.',
      'Short inline source credits beneath charts and statistics ARE expected on earlier slides too.',
      'Only sources actually used and cited in the presentation belong on the References slide.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'When adapting a 2,000-word IWA into a 6-8 minute IMP (~900-1,050 spoken words), what strategic editorial choice preserves analytical rigor?',
    answer: 'Distill core reasoning, strongest synthesis, stimulus link, and key limitation at calm pace',
    distractors: [
      'Speak at double speed (300 words per minute) to squeeze all 2,000 written words into seven minutes',
      'Cut the counterargument, stimulus link, and limitations completely to leave extra time for jokes',
      'Read only the first half of the IWA slowly and stop abruptly before reaching the conclusion',
    ],
    rationale: 'Effective medium transformation curates the structural spine — question, stimulus tie, sharpest multi-source synthesis, counterargument, and qualified verdict — at a calm, authoritative speaking pace.',
    wrongReasons: [
      'Auctioneer-speed delivery destroys comprehension, vocal emphasis, and audience engagement.',
      'Dropping counterarguments, stimulus links, and limitations forfeits major IMP rubric criteria.',
      'Stopping mid-paper leaves the audience without your synthesized evaluation or conclusion.',
    ],
  },

  // Topic 5.3 (13 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the official time window for the AP Seminar Individual Multimedia Presentation (IMP), excluding the two Oral Defense questions?',
    answer: '6 to 8 minutes',
    distractors: ['2 to 3 minutes', '12 to 15 minutes', '18 to 20 minutes'],
    rationale: 'The IMP runs strictly 6-8 minutes (followed by two unscripted Oral Defense questions), rewarding focused synthesis and timed rehearsal around 7 minutes.',
    wrongReasons: [
      '2-3 minutes is far too short to develop a stimulus-linked multi-perspective argument.',
      '12-15 minutes exceeds even the 8-10 minute group TMP ceiling.',
      '18-20 minutes is more than double the maximum IMP time allowance.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'During delivery of an IMP, which habit BEST demonstrates poised, audience-centered spoken engagement?',
    answer: 'Natural eye contact across the room, varied vocal emphasis, and concise keyword cues',
    distractors: [
      'Holding printed pages directly in front of your face and reading in a rapid monotone',
      'Turning 180 degrees to stare continuously at the projection screen behind you',
      'Pacing erratically back and forth while reading slide footnotes verbatim',
    ],
    rationale: 'Deliberate eye contact, vocal inflection on major claims, and brief keyword cues keep focus on human communication rather than mechanical script recitation.',
    wrongReasons: [
      'Hiding behind full printed pages blocks eye contact and produces flat monotone delivery.',
      'Facing the projection screen cuts off vocal projection and disconnects from listeners.',
      'Erratic pacing and footnote reading distract the audience from the core argument.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an Individual Oral Defense, the assessor asks: "How did your research question connect to the stimulus materials?" Which response hits the top rubric tier?',
    answer: 'Name the stimulus source(s), articulate the shared theme, and trace how it sparked your inquiry',
    distractors: [
      'Say "I mentioned Source 2 once on Slide 6 because the rubric required a stimulus citation"',
      'Summarize the plot of Stimulus Source 1 for three minutes without ever linking it to your question',
      'Reply that your topic had nothing to do with the stimulus packet because you preferred another theme',
    ],
    rationale: 'Tracing the organic conceptual bridge from named stimulus texts to your distinct student-crafted question proves authentic thematic synthesis.',
    wrongReasons: [
      'Admitting a token one-line mention highlights superficial stimulus integration.',
      'Summarizing a stimulus source without linking it to your inquiry fails to answer the prompt.',
      'Disconnecting completely from the stimulus packet violates a core Performance Task 2 requirement.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'During Team Oral Defense, an assessor asks one student: "Give an example of how a teammate\'s lens changed or refined the team\'s final solution." What makes a response genuinely persuasive?',
    answer: 'Naming the teammate\'s finding and tracing how the team modified its shared resolution',
    distractors: [
      'Saying "Everyone worked super hard and got along nicely without any changes needed"',
      'Saying "I only focused on my own IRR and did not read what my teammates researched"',
      'Changing the subject to recite your own opening definition slide word for word',
    ],
    rationale: 'Concrete process evidence — naming the exact cross-lens insight and resulting policy modification — demonstrates genuine collaborative transformation.',
    wrongReasons: [
      'Generic praise without naming a specific finding or revision earns low-band vague credit.',
      'Admitting ignorance of teammates\' findings exposes a fragmented group project.',
      'Dodging the prompt to recite a memorized slide fails to answer the assessor\'s question.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An Oral Defense question asks: "What additional research or future step would you pursue next if given six more months?" What is the smartest strategy?',
    answer: 'Name a real evidentiary gap encountered and specify the concrete method to test it next',
    distractors: [
      'Insist your research already answered every possible question in human history permanently',
      'Say "I would just read more articles on Google" without naming any gap or lens',
      'Say you would abandon the topic because research is tiring',
    ],
    rationale: 'Pinpointing a specific unresolved boundary (e.g., longitudinal 5-year rural retention data) shows sophisticated metacognitive awareness of scholarly inquiry.',
    wrongReasons: [
      'Claiming absolute completeness ignores real research limitations and sounds uncritical.',
      'Saying "read more on Google" is vague filler showing zero analytical direction.',
      'Dismissing further inquiry misses the prompt\'s invitation to show scholarly vision.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'If a presenter temporarily loses their place mid-sentence during a live IMP, what recovery habit preserves professionalism and pacing best?',
    answer: 'Pause calmly for one breath, glance briefly at the slide assertion headline or keyword note, and resume smoothly',
    distractors: [
      'Apologize profusely five times and ask to restart the entire presentation from Slide 1',
      'Freeze in total silence for forty seconds while flipping frantically through twenty script pages',
      'Skip straight to the final slide and end a 7-minute presentation at minute 3',
    ],
    rationale: 'A brief composed pause looks deliberate to listeners (often reading as thoughtful emphasis), lets you re-anchor on your headline, and protects your pacing and ethos.',
    wrongReasons: [
      'Repeated apologies and restarting draw needless attention to a tiny slip and wreck timing.',
      'Shuffling through full script pages compounds anxiety and breaks audience connection.',
      'Cutting out half the argument destroys line of reasoning and falls far below the 6-minute floor.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During Oral Defense, an assessor probes a real weakness: "Does your proposed subsidy program risk crowding out private local charities?" Why should you pause two seconds before answering directly?',
    answer: 'A brief pause lets you organize a composed Claim-Evidence-Reflection answer addressing the exact risk candidly',
    distractors: [
      'Waiting two seconds signals to the assessor that you did not actually write your paper',
      'Oral Defense rubrics deduct points unless you interrupt the assessor before they finish speaking',
      'Pausing gives you time to invent a fake journal author name on the spot',
    ],
    rationale: 'Taking 2-3 calm seconds to structure a direct answer ("Yes, crowding out is a documented risk in X study, which is why my framework pairs public matching grants with existing local nonprofits...") displays poise and rigor.',
    wrongReasons: [
      'Thoughtful two-second pauses signal composure and reflection, not lack of authorship.',
      'Interrupting the assessor risks mishearing the exact question being asked.',
      'Fabricating a source name violates academic integrity; always draw on real sources you read.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why is speaking your source attributions smoothly aloud ("As Harvard epidemiologist Dr. Lin\'s 2024 audit revealed...") just as important during the IMP as listing them on slides?',
    answer: 'Verbal attribution signals source credibility live and separates evidence from opinion',
    distractors: [
      'Verbal citations replace the need to put any citations on the visual slides or bibliography',
      'Repeating full HTTPS web addresses aloud makes spoken delivery faster and livelier',
      'Audiences ignore spoken names unless the presenter spells every surname letter by letter',
    ],
    rationale: 'Natural spoken signal phrases ("A 2024 state audit found...") establish authority seamlessly in real time without forcing listeners to squint at slide footers.',
    wrongReasons: [
      'Both spoken attribution and visual on-slide/bibliography citations work together.',
      'Reading raw URLs aloud disrupts spoken flow; name author, year, or institution crisply.',
      'Spelling every surname aloud slows pacing unnecessarily when the citation sits cleanly on the slide.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An IMP speaker notices during practice that their draft runs 9 minutes and 15 seconds — over the 8-minute ceiling. What is the BEST way to bring it cleanly to ~7 minutes 15 seconds?',
    answer: 'Trim redundant filler while preserving question, stimulus link, synthesis, and limitations',
    distractors: [
      'Keep every single word and simply talk 35% faster without taking breaths',
      'Delete the entire counterargument and limitations slides so only one side remains',
      'Skip the conclusion slide altogether so the timer runs out mid-evidence',
    ],
    rationale: 'Strategic pruning tightens spoken punch and protects every essential rubric pillar at a natural, persuasive speaking cadence.',
    wrongReasons: [
      'Rushing breathlessly undermines clarity, vocal emphasis, and audience comprehension.',
      'Cutting counterarguments and limitations strips away core AP Seminar evaluative rigor.',
      'Omitting the conclusion leaves the argument unresolved right at the finish line.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What is the core purpose of the AP Seminar Oral Defense immediately following both the TMP (PT1) and IMP (PT2)?',
    answer: 'Assess authentic student ownership of inquiry, vetting, collaboration, and reflection',
    distractors: [
      'Test whether students memorized their entire bibliography in reverse alphabetical order',
      'Trap students into admitting their topic was completely worthless and unresearchable',
      'Replace the written IRR and IWA essays if a student forgets to submit them',
    ],
    rationale: 'Unscripted Oral Defense questioning verifies genuine comprehension of the research process — how evidence, limitations, and perspectives shaped the final product.',
    wrongReasons: [
      'Oral Defense assesses analytical reflection and inquiry understanding, not rote alphabetization.',
      'Candid discussion of real limitations earns HIGH rubric marks rather than acting as a trap.',
      'Oral Defense is one distinct rubric component alongside the required written IRR/IWA.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How do vocal signposts ("First, let\'s examine the fiscal hurdle..."; "Turning now to our counterargument...") help listeners during a live academic presentation?',
    answer: 'Provide clear auditory roadmaps so listeners follow claims without written headings',
    distractors: [
      'Eliminate the need for logical transitions between slides or sub-claims',
      'Pad speaking time artificially when the speaker ran out of scholarly evidence',
      'Replace the thesis statement so the audience must guess the speaker\'s position',
    ],
    rationale: 'Because live audiences cannot skim backward like readers of a printed essay, explicit spoken signposts keep your claim-to-claim architecture crystal clear in real time.',
    wrongReasons: [
      'Spoken signposts ARE the logical transitions guiding listeners across slides and claims.',
      'Concise signposts sharpen structure rather than padding empty air.',
      'Signposts clarify how each section advances your already stated thesis.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'In an Oral Defense, a student is asked: "Why did you discard a source you initially considered during research?" Which answer best illustrates AP Seminar source-evaluation mastery?',
    answer: 'Name the rejected source and explain the exact CRAAP/RAVENS flaw that prompted replacing it',
    distractors: [
      'Say "I threw it away because it disagreed with my thesis and made writing harder"',
      'Say "I never rejected any source; every single webpage on the internet was equally useful"',
      'Say "The article had too many pages so I picked a shorter anonymous blog instead"',
    ],
    rationale: 'Demonstrating principled vetting — rejecting a source for concrete credibility or methodological defects rather than ideological disagreement — showcases true QUEST mastery.',
    wrongReasons: [
      'Discarding a credible source merely because it contradicts your thesis reveals severe confirmation bias.',
      'Accepting every webpage uncritically shows absence of credibility filtering.',
      'Replacing a substantive study with a short anonymous blog degrades evidentiary rigor.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'What final closing technique leaves the strongest scholarly impression at the end of a 7-minute IMP right before Oral Defense begins?',
    answer: 'Synthesize the qualified takeaway, link to real-world stakes, and pause cleanly for questions',
    distractors: [
      'Trail off awkwardly with "Um, yeah, so that\'s pretty much all I got, thanks I guess"',
      'Introduce a brand-new unresearched policy proposal in the last ten seconds',
      'Click rapidly backward through all ten slides to recap every chart a second time',
    ],
    rationale: 'A poised, purposeful closing reinforces your qualified thesis and broader human stakes cleanly, handing momentum seamlessly into Oral Defense.',
    wrongReasons: [
      'Trailing off with hesitant filler undercuts the authority built across the prior seven minutes.',
      'Introducing unargued new claims at the buzzer leaves no time for evidence or coherence.',
      'Rapidly flashing backward through every slide causes visual chaos and wastes closing poise.',
    ],
  },
];

module.exports = { SEMINAR_ITEMS_U5 };
