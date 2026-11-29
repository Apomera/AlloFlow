#!/usr/bin/env node
'use strict';

// Full AP English Literature & Composition study layers:
// - 9 Quick Reference Cards (1 per unit)
// - 36 Glossary Terms (4 per unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 9 Unscored FRQ Workshops: 3 FRQ 1 (Poetry Analysis), 3 FRQ 2 (Prose Fiction Analysis),
//   and 3 FRQ 3 (Literary Argument) — every workshop with unique prompt, stimulus, taskParts,
//   planningFrame, successCriteria, commonPitfalls, and sampleOutline.
// - Builders for flashcards (27), memoryAids (9), topicDiagnosticRoutes (27),
//   studySessionPlans (11), spacedReviewPlans (9), unitReviewRoutes (9),
//   reviewLadders (3), and practiceForms (3 x 55-MCQ internal forms).

const { APELIT_UNITS, unitReferences } = require('./ap_english_literature_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP English Literature & Composition written-response planning workshop with 100% original synthetic literary excerpts. AlloFlow does not score essays. Not an official College Board prompt, passage, poem, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'Short Fiction I: Character, Setting, Plot & Literary Claims',
      purpose: 'Anchors close reading of micro-gestures, social setting, event sequencing, narrative POV, and arguable literary claims.',
      checklist: [
        'Compare what a character says aloud against small physical gestures and choices with everyday objects.',
        'Read architecture, light, and neighborhood layout as active social values testing character agency.',
        'Check every topic sentence against the Arguability Test: interpretation backed by proof, never bare summary.',
      ],
      formulas: [
        'Character Subtext = Spoken Surface vs. Physical Gesture + Object Choice -> Underlying Motive.',
        'Plot Function = Event Ordering (Aftermath -> Cause, Contrast, Disruption) -> Psychological Emphasis.',
        'Analytical Sentence = Active Verb + Concise Embedded Quote + Explicit Thematic Meaning.',
      ],
      decisionRules: [
        'When a story opens with an aftermath -> focus on motive and psychological inquiry, not surprise.',
        'When third-person limited narration filters adult tension through a child -> highlight partial awareness and suspense.',
        'When choosing evidence for a claim -> select the exact action or phrase proving BOTH sides of the tension.',
      ],
      cautions: [
        'Never treat physical setting as mere decorative scenery detached from values.',
        'Do not confuse literal plot description with an arguable literary claim.',
        'Never drop a standalone quotation without lead-in syntax and commentary.',
      ],
    },
    {
      unit: 2,
      title: 'Poetry I: Speaker, Stanza Shifts, Imagery & Metaphor',
      purpose: 'Guides decoding poetic persona, implied addressees, stanza contrasts, refrains, imagery, simile, and metaphor.',
      checklist: [
        'Separate poetic speaker from biographical poet; identify who speaks, to whom, and on what occasion.',
        'Mark stanza length changes, modified refrains, and hinge words ("Yet," "But," "outside") as structural turns.',
        'Unpack exact connotations transferred by a simile or metaphor instead of stopping at device labels.',
      ],
      formulas: [
        'Speaker Map = Persona + Implied Addressee + Triggering Moment + Precise Tone Adjectives.',
        'Metaphor Commentary = "By recasting [subject] as [vehicle], the speaker highlights [connotation/tension]."',
        'Shift Proof Rule = Quote BEFORE the turn + Quote AFTER the turn + Explain the thematic pivot.',
      ],
      decisionRules: [
        'When an established refrain breaks near the close -> analyze the collapse of prior certainty.',
        'When imagery combines literal and figurative layers ("fallen gold" vs. bruised pears) -> examine the value gap.',
        'When drafting a poetry thesis -> connect specific poetic craft choices to an arguable emotional or thematic insight.',
      ],
      cautions: [
        'Never call tone merely "positive" or "negative"; use precise tonal descriptors.',
        'Do not praise "effective imagery and metaphor" without stating what meaning they create.',
        'Never prove a tonal shift using evidence from only one stanza.',
      ],
    },
    {
      unit: 3,
      title: 'Longer Fiction/Drama I: Arcs, Turning Points & Theses',
      purpose: 'Maps character growth or stasis, stage subtext, parallel subplots, and non-summary lines of reasoning across long works.',
      checklist: [
        'Read italicized stage directions beside spoken dialogue to catch hidden longing, fear, or hypocrisy.',
        'Evaluate static characters purposefully: entrenched rigidity often sharpens a work\'s central critique.',
        'Build FRQ 3 essays around 2-3 pivotal turning points linked by conceptual transitions rather than chapter retelling.',
      ],
      formulas: [
        'Extended Arc = Opening Illusion -> Midpoint Reversal -> Closing Echo (Growth or Revealing Stasis).',
        'Subplot Mirror = Minor Character Choice juxtaposed with Protagonist Choice -> Moral Foil.',
        'Conceptual Transition = "Yet this [prior stance] fractures once [causal pressure] forces [new dilemma]."',
      ],
      decisionRules: [
        'When Act I ends on a public vow and Act II opens on a secret deal -> analyze structural dramatic irony.',
        'When a character returns to an unchanged childhood space feeling it shrank -> read setting as inner scale.',
        'When revising a weak thesis -> replace "is very important" with specific craft/conflict driving thematic meaning.',
      ],
      cautions: [
        'Never mistake chronological chapter summary for a sustained line of reasoning.',
        'Do not dismiss static characters or minor subplots as authorial filler.',
        'Never ignore italicized stage business in dramatic excerpts.',
      ],
    },
    {
      unit: 4,
      title: 'Short Fiction II: Foils, Atmosphere, Pacing & Distance',
      purpose: 'Sharpens analysis of polished antagonism, atmospheric shifts, pacing manipulation, and free indirect discourse.',
      checklist: [
        'Watch for antagonists who cloak institutional harm behind polite manners, velvet tones, or hospitality.',
        'Track time-of-day, weather, and spatial transitions alongside changes in character posture or dialogue.',
        'Listen for free indirect discourse—defensive adverbs or anxious questions slipping into third-person prose.',
      ],
      formulas: [
        'Pacing Lever = Slow Sensory Expansion (builds dread) vs. Abrupt Compression (spotlights decisive crucible).',
        'Free Indirect Clue = Third-Person Pronouns + Character\'s Private Idiom/Question (no quotation marks).',
        'Framing Echo = Passive Opening ("left without him") -> Active Close ("watched it leave") = Earned Agency.',
      ],
      decisionRules: [
        'When an omniscient narrator cuts immediately to an accused character\'s innocence -> identify dramatic irony and sympathy.',
        'When syntax shifts from flowing clauses to clipped fragments -> link sentence rhythm to emotional shock.',
        'When a narrator boasts of utter calm while obsessively timing neighbors -> flag comic self-contradiction.',
      ],
      cautions: [
        'Do not confuse restrained nonverbal rituals with emotional hostility.',
        'Never treat free indirect discourse as the author\'s neutral endorsement.',
        'Avoid extreme answer choices ("complete hatred") when excerpts depict mixed ambivalence.',
      ],
    },
    {
      unit: 5,
      title: 'Poetry II: Prosody, Allusion, Conceits & Active Commentary',
      purpose: 'Connects closed/open form, caesura, enjambment, connotation, allusions, and extended metaphors to crisp commentary.',
      checklist: [
        'Inspect where formal patterns tighten or break—meter shifts, slant-to-exact rhyme, and open-form margin splits.',
        'Analyze how an allusion is ADAPTED or INVERTED ("no Noah"), never just reciting textbook mythology.',
        'Follow every short quotation with commentary unpacking at least two concrete words or formal moves.',
      ],
      formulas: [
        'Prosody-to-Meaning = Caesura (guarded halt) · Enjambment (urgent pull) · Slant -> Exact Rhyme (unease -> hush).',
        'Allusion Analysis = Borrowed Mythic Resonance + Poem\'s Specific Modern Twist -> Tonal/Thematic Effect.',
        'Conceit Bridge = Controlling Metaphor mapped across multiple linked traits -> Layered Insight.',
      ],
      decisionRules: [
        'When a strict metered poem breaks into uneven unrhymed lines at departure -> tie formal release to freedom.',
        'When diction contrasts "frugal," "parsimonious," and lived drought -> examine speaker empathy vs. judgment.',
        'When revising wordy commentary -> cut "makes readers think deeply" and deploy sharp active verbs.',
      ],
      cautions: [
        'Never assume free verse lacks deliberate structural design.',
        'Do not waste paragraph space summarizing Greek myth plots instead of analyzing the poem\'s twist.',
        'Never substitute defining a device ("winter cannot edit") for interpreting its meaning.',
      ],
    },
    {
      unit: 6,
      title: 'Longer Fiction/Drama II: Time, Reliability & Dynamic Symbols',
      purpose: 'Tracks ethical foils, non-linear timelines, foreshadowing, unreliable voices, and evolving multi-act symbols.',
      checklist: [
        'Recognize reasonable foils whose competing values (prudence vs. urgency) complicate simple hero/villain binaries.',
        'Ask WHY a flashback, frame narrative, or delayed reveal occurs at its exact narrative crossroads.',
        'Audit narrators for self-serving excuses, silenced opposing voices, and naive-child irony.',
      ],
      formulas: [
        'Unreliability Signals = Boast vs. Reported Action + Rationalization ("merely borrowed") + Silenced Opponents.',
        'Dynamic Symbol Arc = Early Meaning (Sanctuary) -> Complicating Shift -> Closing Inversion (Spiked Exclusion).',
        'Stage Dramatic Irony = Confident Spoken Claim + Contradicting Visible Prop/Messenger Upstage.',
      ],
      decisionRules: [
        'When Chapter 22 reveals a hidden motive revising earlier "coldness" -> explain how readers experience misjudgment firsthand.',
        'When a minor character casually notes a faulty gauge during a celebration -> identify understated foreshadowing.',
        'When analyzing a recurring object -> trace its evolution across scenes rather than assigning one static word.',
      ],
      cautions: [
        'Never accept "as anyone fair-minded would agree" as evidence of narrator reliability.',
        'Avoid flat one-word symbol equations ("keys = secrecy") lacking thematic tension.',
        'Do not mistake non-linear dual timelines converging on an artifact for disorganized plotting.',
      ],
    },
    {
      unit: 7,
      title: 'Short Fiction III: Epiphany, Open Endings & Nuanced Claims',
      purpose: 'Refines interpretation of quiet epiphanies, perceptual setting shifts, ironic echoes, and qualified prose arguments.',
      checklist: [
        'Look for restrained closing gestures (unbolting a shutter, sliding a fig) signaling credible inward shifts.',
        'Compare the story\'s opening sentence directly against its closing sentence for circular ironic inversion.',
        'Anchor nuanced theses with subordinate concessions ("Although X, Y") supported by dual-sided closing evidence.',
      ],
      formulas: [
        'Nuanced Thesis = Although [cost/surface pressure], [craft/symbol] exposes [deeper, competing human truth].',
        'Qualified Proof = Evidence of Warmth/Gain + Evidence of Lingering Guardedness/Cost in the Same Scene.',
        'Situational Irony = Commemorative Slogan ("Homage to Woods") vs. Contradicting Destructive Outcome.',
      ],
      decisionRules: [
        'When a character notices sparrows only after tearing up a resignation -> link perceptual shift to newfound agency.',
        'When a story ends holding passport and garden shears equally -> analyze preserved dilemma, not indecisive writing.',
        'When writing a conclusion -> synthesize balanced tension freshly rather than copying intro wording.',
      ],
      cautions: [
        'Do not expect short-story epiphanies to deliver tidy, painless victory.',
        'Never flatten a paradoxical symbol (like a hesitant caged canary) into a one-word label.',
        'Avoid formulaic endings ("used setting, diction, and symbolism effectively").',
      ],
    },
    {
      unit: 8,
      title: 'Poetry III: Volta, Paradox, Ambiguity & Qualified Readings',
      purpose: 'Equips close reading of subtle structural turns, verbal irony, intricate conceits, and disciplined prose economy.',
      checklist: [
        'Map every poem into Before-the-Turn and After-the-Turn across conjunctions, mood shifts, pronouns, or isolated lines.',
        'Interrogate quoted official clichés ("reclaimed land," "brighter horizon") set beside contradicting concrete imagery.',
        'Hunt for the complicating stanza or ambiguous closing image and integrate it directly into your thesis.',
      ],
      formulas: [
        'Volta Audit = Line 9 / Final Stanza Pivot -> Contrast Opening Mood vs. Sobering or Redemptive Turn.',
        'Paradox Frame = Apparent Contradiction ("polite war") -> Compressed Psychological or Moral Truth.',
        'Ambiguity Move = Hold Two Textually Grounded Readings Together -> Explain How Their Tension Enriches Meaning.',
      ],
      decisionRules: [
        'When an elegy breaks neat quatrains into a single isolated line -> tie visual white space to unguarded grief.',
        'When a speaker mocks someone\'s slowness before revealing his own flawed watch -> identify self-directed irony.',
        'When editing draft prose -> replace wordy passive padding with compact, muscular analytical verbs.',
      ],
      cautions: [
        'Never omit an inconvenient stanza to preserve a simplistic single-mood thesis.',
        'Do not confuse productive textual ambiguity with unsupported "anything goes" guessing.',
        'Never ignore subtle pronoun cooling ("you" -> "the traveler") near a poem\'s close.',
      ],
    },
    {
      unit: 9,
      title: 'Capstone Drama/Novel III: Ambiguity, Polyphony & FRQ 3',
      purpose: 'Unifies morally complex arcs, multi-voice architecture, and closed-book FRQ 3 Literary Argument execution.',
      checklist: [
        'Choose morally complex characters whose strengths and errors spring from recognizable human loves or fears.',
        'Examine how split-stage scenes, epilogues, codas, and competing narrators widen social and ethical perspective.',
        'On closed-book FRQ 3, rely on vividly recalled pivotal scenes and structural contrasts—never invent quotation marks.',
      ],
      formulas: [
        'FRQ 3 5-Minute Blueprint = Tension Thesis + Opening Context + Midpoint Complication + Closing Echo -> Whole-Work Meaning.',
        'Polyphonic Reading = Competing Voices (No Omniscient Umpire) -> How Social Position Shapes Contested Truth.',
        'Sophistication Move = Engage a Plausible Counter-Reading -> Show Why Your Qualified Synthesis Accounts for the Ending.',
      ],
      decisionRules: [
        'When an epilogue follows a grand treaty with a lone worker crossing a mined river -> analyze qualified political closure.',
        'When a collective "we" narrator says "we told ourselves" -> expose communal complicity and self-soothing guilt.',
        'When bridging local analysis to whole-work meaning -> articulate the enduring human or social tension illuminated across the arc.',
      ],
      cautions: [
        'Never fabricate quotation marks on closed-book FRQ 3 essays.',
        'Do not replace textual analysis with real-world moral platitudes or personal anecdotes.',
        'Never end paragraphs mechanically with "This clearly relates back to the prompt."',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = APELIT_UNITS[spec.unit - 1];
    return {
      id: `ap-lit-ref-${String(spec.unit).padStart(2, '0')}`,
      unitId: unit.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      title: spec.title,
      purpose: spec.purpose,
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      references: unitReferences(spec.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP English Literature & Composition quick-reference study card; independent subject-expert review remains pending.',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    // Unit 1
    [1, 'Characterization', 'The textual means—actions, gestures, speech, possessions, and reactions—through which an author constructs a character\'s traits, values, and motives.'],
    [1, 'Social Setting', 'The cultural norms, class hierarchy, architectural cues, and historical conditions embedded in a narrative\'s time and place that pressure character choices.'],
    [1, 'Internal Conflict', 'A psychological or ethical struggle unfolding inside a single character torn between competing loyalties, duties, or desires.'],
    [1, 'Third-Person Limited POV', 'Narration told from outside the protagonist ("he/she/they") yet tethered strictly to one character\'s partial knowledge, perceptions, and blind spots.'],
    // Unit 2
    [2, 'Poetic Speaker', 'The constructed voice or dramatic persona uttering a poem, distinct from the biographical poet who authored the text.'],
    [2, 'Juxtaposition', 'Placing two contrasting images, stanzas, settings, or actions side by side so their friction generates implied thematic meaning.'],
    [2, 'Modified Refrain', 'A repeating line or phrase deliberately altered at a pivotal moment to break rhythmic expectation and dramatize shifting reality.'],
    [2, 'Multisensory Imagery', 'Concrete descriptive language appealing across sight, sound, touch, smell, or taste to evoke atmosphere and emotional resonance.'],
    // Unit 3
    [3, 'Dynamic Character', 'A character who undergoes meaningful internal transformation in perspective, values, or self-awareness across a work\'s arc.'],
    [3, 'Static Character', 'A character whose core beliefs or habits remain unchanged across a work, often sharpening thematic critique of rigidity or distrust.'],
    [3, 'Dramatic Subtext', 'Unspoken emotion, longing, or tension conveyed through silence, stage directions, or physical actions running beneath spoken dialogue.'],
    [3, 'Line of Reasoning', 'The logical, progressive chain linking an essay\'s defensible thesis through evolving claims, purposeful textual evidence, and analytical commentary.'],
    // Unit 4
    [4, 'Character Foil', 'A character whose contrasting temperament, values, or choices under parallel circumstances illuminate and complicate the protagonist.'],
    [4, 'Pathetic Fallacy', 'Aligning weather, light, or environmental atmosphere with human emotional tension to externalize inner conflict or shifting mood.'],
    [4, 'Free Indirect Discourse', 'Third-person narration that seamlessly absorbs a character\'s private idiom, bias, or anxious questions without quotation marks.'],
    [4, 'Narrative Distance', 'The temporal, emotional, or ironic space separating a narrator\'s telling perspective from the characters or events depicted.'],
    // Unit 5
    [5, 'Enjambment', 'Continuing a grammatical phrase across a poetic line break without terminal punctuation to create forward momentum or double meaning.'],
    [5, 'Caesura', 'A deliberate rhythmic pause inside a line of verse, marked by punctuation or syntax, often enacting hesitation, vigilance, or fracture.'],
    [5, 'Slant Rhyme', 'Near or imperfect acoustic chiming (such as "root/quiet") used purposefully to convey dissonance, unease, or restrained modernity.'],
    [5, 'Allusion', 'An intentional indirect reference to myth, history, scripture, or prior literature that compresses layered cultural resonance into brief wording.'],
    // Unit 6
    [6, 'In Medias Res', 'Opening a narrative directly amid ongoing crisis or action before stepping backward through exposition or flashback to trace causes.'],
    [6, 'Foreshadowing', 'Planting subtle early details, warnings, or props that quietly prepare readers for later conflict, reversal, or catastrophe.'],
    [6, 'Unreliable Narrator', 'A speaker whose biases, self-serving rationalizations, silences, or naive innocence create a gap between their claims and verifiable narrative truth.'],
    [6, 'Dynamic Symbol', 'A recurring object, space, or motif whose thematic significance evolves or inverts across a work as relationships and contexts change.'],
    // Unit 7
    [7, 'Epiphany', 'A sudden moment of piercing insight or self-recognition that disrupts a character\'s prior assumptions, often expressed through quiet restraint.'],
    [7, 'Open Ending', 'A deliberate closing that leaves a central dilemma suspended rather than neatly settled, preserving moral complexity beyond the final page.'],
    [7, 'Situational Irony', 'A sharp discrepancy between intended purpose or celebratory rhetoric and the starkly contradicting outcome that actually occurs.'],
    [7, 'Subordinate Concession', 'Opening a thesis or claim with a dependent clause ("Although...") acknowledging complicating tension before asserting the controlling interpretation.'],
    // Unit 8
    [8, 'Volta', 'A decisive structural, tonal, or logical turn in a poem—classic at Line 9 or the closing couplet of a sonnet, yet active across all lyric forms.'],
    [8, 'Paradox', 'A seemingly self-contradictory statement ("a polite war to keep peace") that compresses a sharp psychological or ethical truth.'],
    [8, 'Metaphysical Conceit', 'An inventive, intellectually intricate extended metaphor sustained across multiple linked details comparing two surprisingly dissimilar realms.'],
    [8, 'Productive Ambiguity', 'Intentional layering of two or more textually grounded meanings inside a single word or image whose tension enriches poetic resonance.'],
    // Unit 9
    [9, 'Moral Ambiguity', 'Characterization or thematic framing that resists clean hero/villain binaries by binding noble aims tightly to painful ethical trade-offs.'],
    [9, 'Split-Stage Juxtaposition', 'A dramatic technique presenting two simultaneous scenes side by side onstage to link distant institutional choices to immediate human cost.'],
    [9, 'Polyphonic Narration', 'Structuring a novel across multiple competing narrators without an omniscient referee, exposing how social position filters truth.'],
    [9, 'Meaning of the Work as a Whole', 'The overarching human tension, ethical question, or social insight illuminated across a complete novel or play\'s character arcs and structure.'],
  ];

  return entries.map(([unitNumber, term, definition], index) => {
    const unit = APELIT_UNITS[unitNumber - 1];
    const ch = chapters[unitNumber - 1];
    return {
      id: `ap-lit-gloss-${String(index + 1).padStart(2, '0')}`,
      term,
      definition,
      unitId: unit.id,
      chapterId: ch.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      references: unitReferences(unitNumber),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP English Literature & Composition glossary entry; independent subject-expert review remains pending.',
    };
  });
}

function buildMisconceptions(items) {
  const families = [
    {
      id: 'ap-lit-mf-01',
      title: 'Plot Summary Masquerading as Literary Claim & Commentary',
      domainIds: ['short-fiction-i', 'longer-fiction-or-drama-i', 'longer-fiction-or-drama-iii'],
      summary: 'Retelling what happens chronologically or paraphrasing quotations instead of asserting an arguable interpretation and unpacking how textual craft generates meaning.',
      trapPattern: 'Writing "In Chapter 3, Jonas burns the note and walks out" or "The setting is winter with lots of snow" without analyzing thematic significance.',
      correctionRule: 'Pass every claim through the Arguability Test and follow every concrete detail with commentary answering "How and why does this craft move shape thematic meaning?"',
    },
    {
      id: 'ap-lit-mf-02',
      title: 'Empty Device-Spotting Without Connotation Unpacking',
      domainIds: ['poetry-i', 'poetry-ii', 'poetry-iii'],
      summary: 'Naming literary terms ("uses metaphor, imagery, and enjambment effectively") without dissecting the exact associations carried by the quoted words or line breaks.',
      trapPattern: 'Writing "The poet uses a metaphor comparing winter to an editor, which makes the poem very vivid and effective."',
      correctionRule: 'Name the specific quoted words and trace the exact transfer of meaning—e.g., how "edits" and "bone" frame winter austerity as revealing essential underlying structure.',
    },
    {
      id: 'ap-lit-mf-03',
      title: 'Confusing Speaker/Narrator Voice with Literal Authorial Truth',
      domainIds: ['short-fiction-i', 'short-fiction-ii', 'longer-fiction-or-drama-ii'],
      summary: 'Taking a poem\'s speaker, an ironic narrator, or free indirect discourse at literal face value without spotting sarcasm, self-deception, naive innocence, or persona distance.',
      trapPattern: 'Assuming a narrator who boasts "I am the calmest tenant" or praises a "brighter horizon" over empty hills speaks sincerely and reliably.',
      correctionRule: 'Cross-check every narrator\'s self-description against reported actions, silenced opponents, and concrete sensory contrasts inside the passage.',
    },
    {
      id: 'ap-lit-mf-04',
      title: 'Treating Symbols, Settings, and Static Characters as Flat Labels',
      domainIds: ['longer-fiction-or-drama-i', 'longer-fiction-or-drama-ii', 'short-fiction-iii'],
      summary: 'Flattening rich elements into dictionary clichés ("keys = secrecy," "cold = sad") or assuming static characters and open endings signify weak craft.',
      trapPattern: 'Equating a recurring wall or compass to one static noun while ignoring how its meaning shifts across acts or chapters.',
      correctionRule: 'Trace evolution and tension: show how a symbol shifts across scenes, how setting pressures choices, and how stasis sharpens thematic critique.',
    },
    {
      id: 'ap-lit-mf-05',
      title: 'Ignoring Structural Turns, Shifts, and Complicating Stanzas',
      domainIds: ['poetry-i', 'poetry-ii', 'poetry-iii'],
      summary: 'Reading an entire poem or story through its opening mood alone while overlooking voltas, modified refrains, broken forms, or darker closing lines.',
      trapPattern: 'Claiming a poem is "purely nostalgic" by citing Stanzas 1-2 while omitting Stanza 3\'s widening frost cracks or ironic final couplet.',
      correctionRule: 'Map Before-the-Turn vs. After-the-Turn first, then anchor your thesis in subordinate qualification ("Although X, Y") supported by paired evidence.',
    },
    {
      id: 'ap-lit-mf-06',
      title: 'Fabricated Quotes or Platitudes in Whole-Work Arguments (FRQ 3)',
      domainIds: ['longer-fiction-or-drama-i', 'longer-fiction-or-drama-iii'],
      summary: 'Guessing quotation marks on closed-book essays or drifting into sweeping real-world moral lessons ("secrets are always harmful") detached from the chosen work.',
      trapPattern: 'Inventing dialogue quotes or concluding paragraphs mechanically with "This relates back to the prompt about loyalty."',
      correctionRule: 'Rely on specific, accurately recalled pivotal scenes, character foils, and structural echoes tied explicitly to the meaning of the work as a whole.',
    },
  ];

  const playbooks = families.map((family, idx) => {
    const linkedItems = items.filter((item) => family.domainIds.includes(item.domainId)).slice(0, 8).map((item) => item.id);
    const primaryUnitIdx = APELIT_UNITS.findIndex((u) => u.id === family.domainIds[0]);
    const unitNum = primaryUnitIdx >= 0 ? primaryUnitIdx + 1 : 1;
    return {
      id: `ap-lit-pb-${String(idx + 1).padStart(2, '0')}`,
      familyId: family.id,
      title: `Repair Playbook ${idx + 1}: ${family.title}`,
      domainIds: family.domainIds,
      linkedItemIds: linkedItems,
      stages: [
        { stage: 'recognize', label: 'Recognize the reading or writing trap', action: `Spot the signature flaw: ${family.trapPattern}` },
        { stage: 'repair', label: 'Apply the corrective close-reading rule', action: family.correctionRule },
        { stage: 'practice', label: 'Rework concrete textual evidence', action: 'Test the rule on two worked literary analysis tables from the linked chapter sections and revise one claim sentence.' },
        { stage: 'retry', label: 'Verify transfer on fresh items', action: `Complete ${linkedItems.length} linked diagnostic items and explain aloud why each distractor fails.` },
      ],
      references: unitReferences(unitNum),
      unscored: true,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP English Literature & Composition misconception remediation playbook; independent subject-expert review remains pending.',
    };
  });

  return { misconceptionFamilies: families, misconceptionRemediationPlaybooks: playbooks };
}

function buildApelitWorkshops() {
  // 9 Unscored FRQ Workshops: 3 FRQ 1 (Poetry Analysis), 3 FRQ 2 (Prose Fiction Analysis), 3 FRQ 3 (Literary Argument)
  // All stimuli are 100% original short poems, micro-prose excerpts, and synthetic prompt scenarios.
  const specs = [
    {
      unit: 1,
      topicIds: ['1.1', '1.2', '1.3', '1.4'],
      taskType: 'FRQ 2: Prose Fiction Analysis (Unscored Workshop)',
      title: 'Workshop 1 (FRQ 2 Prose Fiction): The Brass Scale & Cracked Mirror',
      prompt: 'Read the original short fiction excerpt carefully. Then outline an essay analyzing how the author uses concrete domestic details, setting, and narrative perspective to reveal the protagonist\'s complex attitude toward family pride and scarcity.',
      stimulus: 'Original Excerpt ("The Brass Scale"): Every Tuesday before unlocking the bakery grate, Nadira aligned the brass scale weights from heaviest to lightest along the marble lip, polishing away flour dust that only she could see. When her younger sister visited from the normal school and admired the parlor\'s gilt mirror, Nadira stepped smoothly between the tea tray and the glass, nudging a framed river timetable an inch left until its oak corner hid the jagged silver crack. "Everything looks prosperous here," her sister beamed, smoothing her new woolen cuffs. Nadira smiled, poured the pale second steeping into her own chipped cup, and handed her sister the intact porcelain saucer. Outside, rain drummed steadily against the tin awning whose seam had leaked since October, yet indoors Nadira kept her voice bright and measured, cataloging local weddings as though winter coal had never doubled in price.',
      taskParts: [
        'Draft a defensible thesis interpreting Nadira\'s complex attitude toward scarcity and sisterly care through specific literary elements.',
        'Select three concrete textual details (object gestures, setting contrasts, dialogue vs. action) and map analytical commentary for each.',
        'Draft one body-paragraph plan analyzing how the closing contrast between the leaking awning and Nadira\'s bright voice deepens theme.',
      ],
      planningFrame: [
        { label: 'Thesis & Tension', guidance: 'Hold Nadira\'s protective love and strained financial pride together in one subordinate-clause thesis.' },
        { label: 'Gesture & Object Proof', guidance: 'Unpack polishing invisible flour dust, sliding the timetable, and keeping the chipped cup for herself.' },
        { label: 'Setting Counterpoint', guidance: 'Connect the leaking tin awning and doubled coal price against her bright catalog of local weddings.' },
        { label: 'Commentary Bridge', guidance: 'Explain how silent generosity protects her sister\'s dignity while quietly isolating Nadira inside performance.' },
      ],
      successCriteria: [
        'Thesis makes an arguable interpretation of Nadira\'s mixed pride and tenderness rather than summarizing bakery chores.',
        'Evidence embeds short exact phrases ("pale second steeping," "invisible flour dust") rather than paraphrasing loosely.',
        'Commentary unpacks the emotional contradiction between outward prosperity performance and quiet self-denial.',
        'Line of reasoning progresses logically from opening ritual to sisterly encounter to closing interior-exterior contrast.',
      ],
      commonPitfalls: [
        'Summarizing what Nadira serves for tea without interpreting why she takes the chipped cup and pale second steeping.',
        'Misreading hiding the cracked mirror as petty dishonesty rather than protective dignity toward her sister.',
        'Listing generic terms ("imagery, setting, dialogue") without explaining the specific tension they build.',
        'Ignoring the closing rain and leaking awning that undercut her cheerful verbal performance.',
      ],
      sampleOutline: [
        'Thesis: Although Nadira maintains an appearance of effortless order to spare her sister worry, concrete domestic contrasts and restrained gestures reveal how protective family pride demands quiet, isolating self-denial.',
        'Body 1 (Ritual & Shielding): Polishing invisible flour dust and slipping the river timetable over the mirror crack show meticulous control directed outward as affection rather than vanity.',
        'Body 2 (Interior Performance vs. External Leak): Taking the chipped cup and "pale second steeping" while talking brightly beneath a leaking tin awning exposes the heavy personal cost of sustaining her sister\'s illusion of prosperity.',
      ],
    },
    {
      unit: 2,
      topicIds: ['2.1', '2.2', '2.3', '2.4'],
      taskType: 'FRQ 1: Poetry Analysis (Unscored Workshop)',
      title: 'Workshop 2 (FRQ 1 Poetry Analysis): The Orchard Wall in November',
      prompt: 'Read the original short poem carefully. Then plan a Poetry Analysis essay examining how the speaker uses sensory imagery, stanza contrast, and figurative language to convey a complex view of labor and generational memory.',
      stimulus: 'Original Poem ("Mending the North Wall"): "In August the stone fence disappears / under blackberry briars and loud bees, / easy to forget while baskets brim / with bruised sweet weight. // November edits the orchard down to bone: / frost pries three limestone shoulders loose, / and every gap invites the river wind / to test what summer spared. // My grandfather\'s gloved knuckles live inside these stones— / I fit one cold wedge back between its twins, / hearing across forty silent winters / the quiet click of two palms finding balance."',
      taskParts: [
        'Write a defensible Poetry Analysis thesis connecting seasonal contrast and figurative imagery to the speaker\'s view of memory.',
        'Plan paired evidence showing the shift from Stanza 1 (August abundance) through Stanza 2 (November austerity) to Stanza 3 (ancestral touch).',
        'Develop commentary unpacking two specific figurative moves ("edits... down to bone" and "gloved knuckles live inside these stones").',
      ],
      planningFrame: [
        { label: 'Dramatic Situation', guidance: 'Identify the speaker repairing frost-loosened orchard stones in late autumn and the tonal progression across three stanzas.' },
        { label: 'Seasonal Contrast', guidance: 'Contrast lush, distracting August abundance against bare, revealing November frost.' },
        { label: 'Figurative Unpacking', guidance: 'Dissect "edits... down to bone," "limestone shoulders," and "quiet click of two palms finding balance."' },
        { label: 'Thematic Synthesis', guidance: 'Explain how austere physical repair becomes intimate communion with ancestral craft rather than dreary chore.' },
      ],
      successCriteria: [
        'Thesis names concrete poetic moves (seasonal contrast, personification, tactile imagery) tied to a clear interpretation of generational continuity.',
        'Body outline tracks progression across all three stanzas instead of isolating one stanza alone.',
        'Commentary analyzes specific connotations of "edits," "bone," and bodily stone metaphors rather than device-spotting.',
        'Avoids confusing the speaker with biographical trivia outside the poem\'s text.',
      ],
      commonPitfalls: [
        'Writing "the poet uses imagery and personification effectively to describe a stone wall" with no interpretive claim.',
        'Summarizing August blackberries and November frost literally without linking seasonal stripping to deeper recognition.',
        'Overlooking the bodily metaphors ("shoulders," "knuckles," "palms") that turn cold stone into living human presence.',
        'Treating the final stanza\'s "quiet click" as merely a masonry sound rather than an image of reconciled kinship.',
      ],
      sampleOutline: [
        'Thesis: Moving from August\'s obscuring abundance to November\'s stark austerity and bodily stone imagery, the speaker reframes wall-mending from solitary seasonal chore into tactile communion with ancestral labor.',
        'Body 1 (Obscuring Summer vs. Revealing Frost): August\'s "loud bees" and brimming baskets conceal structural need, whereas personified November "edits the orchard down to bone," exposing what truly sustains the land.',
        'Body 2 (Embodied Memory in Repair): Transforming rocks into "limestone shoulders" holding a grandfather\'s "gloved knuckles" turns fitting one cold wedge into "two palms finding balance," proving craft preserves kinship across time.',
      ],
    },
    {
      unit: 3,
      topicIds: ['3.1', '3.2', '3.3', '3.4'],
      taskType: 'FRQ 3: Literary Argument (Unscored Workshop)',
      title: 'Workshop 3 (FRQ 3 Literary Argument): Inherited Spaces & Moral Independence',
      prompt: 'In many works of literature, a character\'s relationship with an inherited home, institution, or social space forces a decisive choice between loyalty to tradition and moral independence. Select a novel or play of literary merit (or use the original dramatic scenario below for structured practice) and plan a cohesive Literary Argument examining how that spatial tension illuminates the meaning of the work as a whole.',
      stimulus: 'Original Practice Drama Scenario ("The Harbor Foundry"): In a three-act play, Elena manages her late father\'s stone foundry beside a working waterfront. In Act I, the Governor offers to cancel municipal tax arrears—saving the ancestral building—if Elena signs a lease barring unionized dockworkers from using the foundry wharf. In Act II, Elena confronts the foundry\'s portrait gallery and her cautious uncle, who urges survival at any cost. In Act III, Elena declines the lease and opens the courtyard to displaced dockworkers to form a shared repair cooperative, risking the family deed while redefining what her father\'s legacy means.',
      taskParts: [
        'Formulate a defensible FRQ 3 thesis linking the character\'s choice regarding an inherited space to the meaning of the work as a whole.',
        'Select three pivotal moments (opening bond to space, turning-point pressure, closing redefinition) with zero chapter-by-chapter retelling.',
        'Draft conceptual transition sentences connecting each body paragraph along an evolving line of reasoning.',
      ],
      planningFrame: [
        { label: 'Whole-Work Thesis', guidance: 'Argue what the struggle over an inherited space reveals about integrity, community, or the cost of preservation.' },
        { label: 'Act I/Early Anchor', guidance: 'Establish what the inherited place initially symbolizes to the character and family.' },
        { label: 'Midpoint Complication', guidance: 'Analyze the coercive bargain or foil pressure exposing the gap between preserving walls and preserving ethics.' },
        { label: 'Resolution & Meaning', guidance: 'Show how redefining or leaving the space crystallizes the work\'s broader moral vision.' },
      ],
      successCriteria: [
        'Thesis advances a clear, arguable claim about the work\'s meaning as a whole rather than summarizing plot events.',
        'Evidence cites specific recalled scenes, foils, and spatial details rather than vague generalities or guessed quotes.',
        'Each body paragraph leads with an analytical claim and unpacks why the character\'s choice matters thematically.',
        'Transitions connect ideas causally ("Yet when institutional survival demands complicity...") instead of listing acts mechanically.',
      ],
      commonPitfalls: [
        'Retelling the entire plot chronologically from Act I to Act III with minimal thematic commentary.',
        'Drifting into generic life advice ("People should always stand up for what is right") disconnected from textual nuance.',
        'Ignoring the genuine emotional cost of risking an inherited home or family legacy.',
        'Fabricating quotation marks around imperfectly remembered lines on closed-book FRQ 3 essays.',
      ],
      sampleOutline: [
        'Thesis: By refusing to preserve her father\'s stone foundry at the price of silencing dockworkers, Elena demonstrates that true stewardship honors the ethical spirit of an inheritance rather than its bare physical walls.',
        'Body 1 (Weight of Lineage): Opening portraits and tax pressures reveal how deeply Elena reveres the foundry, establishing why rejecting the Governor\'s bailout carries genuine personal grief rather than easy defiance.',
        'Body 2 (Foil Pressure & Redefinition): Against her uncle\'s survival-first pragmatism, opening the wharf to a shared cooperative transforms ancestral property from guarded monument into living communal solidarity.',
      ],
    },
    {
      unit: 4,
      topicIds: ['4.1', '4.2', '4.3', '4.4'],
      taskType: 'FRQ 2: Prose Fiction Analysis (Unscored Workshop)',
      title: 'Workshop 4 (FRQ 2 Prose Fiction): The Courthouse Bunting & Free Indirect Doubt',
      prompt: 'Read the original short fiction excerpt carefully. Then plan a Prose Fiction Analysis essay examining how the narrator uses setting shifts, foil contrast, and free indirect discourse to portray a character\'s growing disillusionment with civic pageantry.',
      stimulus: 'Original Excerpt ("After the Ribbon Cutting"): At noon the courthouse lawn had looked brisk and promising beneath strings of paper bunting, and Deputy Clerk Harlan had straightened his lapel twice while Councilman Hale praised "our shared municipal triumph" in velvet tones. Surely thirty years of careful tax ledgers counted for something today—would Hale not at least name the archive staff before the cameras folded? By seven, however, drizzle flattened the paper flags against damp grass like wet laundry nobody claimed. Behind the marble colonnade, Hale\'s carriage rolled smoothly toward the club, while archivist Ruth quietly taped brown butcher paper over the leaking basement sill so next winter\'s deeds would not mildew. Watching Ruth\'s steady hands, Harlan slid his unopened commemorative program into the wastebasket and knelt beside the damp brick to hold the roll of tape.',
      taskParts: [
        'Write a defensible thesis connecting the noon-to-evening setting shift, foil contrast, and free indirect discourse to Harlan\'s quiet awakening.',
        'Identify and unpack the exact free indirect discourse sentence revealing Harlan\'s fragile initial hope.',
        'Contrast Councilman Hale\'s velvet pageantry with Ruth\'s quiet preservation work and explain Harlan\'s closing gesture.',
      ],
      planningFrame: [
        { label: 'Thesis & Arc', guidance: 'Trace Harlan\'s movement from craving official recognition to embracing quiet, unapplauded civic stewardship.' },
        { label: 'Free Indirect Voice', guidance: 'Analyze "Surely thirty years... would Hale not at least name..." to show anxious hope inside third-person prose.' },
        { label: 'Setting & Foil Shift', guidance: 'Pair noon bunting vs. "wet laundry nobody claimed" alongside Hale\'s departing carriage vs. Ruth\'s butcher paper.' },
        { label: 'Closing Gesture', guidance: 'Interpret discarding the commemorative program and kneeling beside damp brick as authentic moral realignment.' },
      ],
      successCriteria: [
        'Clearly identifies free indirect discourse without confusing Harlan\'s anxious question for the narrator\'s objective belief.',
        'Connects the setting reversal (brisk noon bunting to limp unclaimed laundry) directly to deflated civic illusion.',
        'Analyzes Ruth and Hale as contrasting moral foils shaping Harlan\'s final choice.',
        'Unpacks the symbolic weight of discarding the program and kneeling on damp brick.',
      ],
      commonPitfalls: [
        'Missing the free indirect discourse question and summarizing the excerpt as merely "Harlan was mad he was not named."',
        'Treating the rain and leaking basement as random weather details unrelated to institutional neglect.',
        'Ignoring the contrast between Hale\'s "velvet tones" / smooth carriage and Ruth\'s practical taping.',
        'Stopping at plot summary ("Harlan threw away his program and helped Ruth") without interpreting the value shift.',
      ],
      sampleOutline: [
        'Thesis: Through a deflating noon-to-dusk setting shift, anxious free indirect discourse, and the stark foil pairing of Hale and Ruth, the passage charts Harlan\'s quiet release from craving official applause toward grounded civic care.',
        'Body 1 (Illusion & Inner Hope): Harlan\'s straightened lapel and free indirect plea ("Surely thirty years... would Hale not at least name...") expose how deeply institutional pageantry tempts loyal workers to measure worth by public ceremony.',
        'Body 2 (Dusk Reversal & Ethical Realignment): As bunting wilts into "wet laundry nobody claimed" and Hale glides away, Ruth\'s quiet defense of mildewing deeds prompts Harlan to trade his unopened program for damp brick—choosing real stewardship over hollow display.',
      ],
    },
    {
      unit: 5,
      topicIds: ['5.1', '5.2', '5.3', '5.4'],
      taskType: 'FRQ 1: Poetry Analysis (Unscored Workshop)',
      title: 'Workshop 5 (FRQ 1 Poetry Analysis): The Borrowed Ledger & Penelope\'s Scarf',
      prompt: 'Read the original poem carefully. Then outline a Poetry Analysis essay explaining how the speaker employs line breaks, connotation, classical allusion, and domestic metaphor to explore quiet resilience under economic precarity.',
      stimulus: 'Original Poem ("Night Knitting"): "The office tower sheds its clerks at six / like winter hives shaking out cold bees / down tiled stairs. At home, my aunt / unravels by lamplight the wool scarf / she finished Tuesday—not waiting / for any returning king across salt water, / only buying one calm hour / before tomorrow\'s ledger knocks. / Count. Knit two. Purl one. Breathe. / Forgiveness—and rent—are no bright fireworks / above a cheering quay; / they are slow solder sealing a hairline seam / nobody stays to applaud."',
      taskParts: [
        'Draft a defensible thesis connecting diction, adapted classical allusion, caesura, and concluding metaphor to quiet endurance.',
        'Analyze how inverting the Penelope allusion ("not waiting / for any returning king") reshapes mythic patience for modern life.',
        'Examine how rhythmic caesuras ("Count. Knit two. Purl one. Breathe.") and the "slow solder" metaphor develop the closing theme.',
      ],
      planningFrame: [
        { label: 'Thesis & Claim', guidance: 'Link dehumanizing urban diction, inverted mythic allusion, and humble craft imagery to dignified daily survival.' },
        { label: 'Connotation & Enjambment', guidance: 'Unpack "sheds its clerks" and enjambment across "not waiting / for any returning king."' },
        { label: 'Rhythm & Caesura', guidance: 'Show how four crisp stops ("Count. Knit two. Purl one. Breathe.") enact disciplined self-steadying.' },
        { label: 'Contrasting Metaphor', guidance: 'Contrast rejected "bright fireworks" against unapplauded "slow solder sealing a hairline seam."' },
      ],
      successCriteria: [
        'Explains the specific twist on Penelope\'s unraveling rather than merely summarizing Homer\'s Odyssey.',
        'Analyzes connotative weight of "sheds" and personified "tomorrow\'s ledger knocks."',
        'Links prosody (caesura stops and enjambment) directly to psychological steadiness and precarity.',
        'Uses crisp active analytical verbs without vague praise ("very powerful imagery").',
      ],
      commonPitfalls: [
        'Spending half a paragraph retelling the Greek myth of Odysseus and Penelope instead of analyzing the aunt\'s modern reality.',
        'Missing the bitter wit of yoking abstract "Forgiveness" directly alongside literal "rent."',
        'Describing "Count. Knit two. Purl one. Breathe." merely as "short sentences" without linking cadence to emotional control.',
        'Ignoring the opening contrast between impersonal corporate hives and intimate lamplight resilience.',
      ],
      sampleOutline: [
        'Thesis: Juxtaposing impersonal corporate diction with an inverted Penelope allusion, measured caesuras, and a humble soldering metaphor, the speaker dignifies unglamorous daily survival as disciplined artistry.',
        'Body 1 (Alienation & Mythic Inversion): Opening with towers that "shed" clerks like cold bees establishes economic disposability, making the aunt\'s nightly unraveling—explicitly stripped of any "returning king"—an act of quiet self-preservation against knocking ledgers.',
        'Body 2 (Cadence & Quiet Craft): Four clipped caesuras ("Count. Knit two. Purl one. Breathe.") steady panic into rhythm before rejecting showy "fireworks" for "slow solder," reframing both mercy and solvency as unapplauded structural repair.',
      ],
    },
    {
      unit: 6,
      topicIds: ['6.1', '6.2', '6.3', '6.4'],
      taskType: 'FRQ 3: Literary Argument (Unscored Workshop)',
      title: 'Workshop 6 (FRQ 3 Literary Argument): Unreliable Memory, Secrecy & Evolving Symbols',
      prompt: 'Authors frequently use an unreliable narrator, a concealed past event, or an evolving symbolic object to expose how self-deception distorts family or community relationships. Select a novel or play of literary merit (or use the original novel scenario below for planning practice) and outline an argument showing how narrative unreliability or symbolic change illuminates the work\'s broader meaning.',
      stimulus: 'Original Practice Novel Scenario ("The Locked Compass"): Across Chapters 1-10, retired shipmaster Arthur narrates his estrangement from his late wife Clara, insisting she grew "cold and frugal" while he kept his cracked brass compass locked in a parlor drawer as an emblem of lost freedom. In Chapter 11, Arthur\'s daughter uncovers Clara\'s unedited bankbook and letters revealing Clara quietly worked nights for six years to pay off Arthur\'s secret harbor debts and had repaired his compass housing with copper wire before her illness. Forced to re-read his own comfortable grievance, Arthur unlocks the drawer in the closing chapter and places the mended compass on the kitchen table beside his daughter\'s sea charts.',
      taskParts: [
        'Draft a defensible FRQ 3 thesis linking Arthur\'s unreliable framing and the evolving brass compass to the novel\'s meaning as a whole.',
        'Map three analytical pillars: (1) early biased narration, (2) structural disruption via Clara\'s documents, and (3) symbolic transformation of the compass.',
        'Write one commentary model explaining why treating the compass as a dynamic symbol deepens the essay beyond a one-word label.',
      ],
      planningFrame: [
        { label: 'Whole-Work Thesis', guidance: 'Connect self-soothing narrative bias and the mended compass to how pride blinds people to quiet sacrifice.' },
        { label: 'Unreliability Analysis', guidance: 'Examine how Arthur\'s early complaint of Clara\'s "coldness" masks his own wounded vanity.' },
        { label: 'Delayed Exposition Turn', guidance: 'Show how Chapter 11\'s bankbook implicates both Arthur and readers in hasty misjudgment.' },
        { label: 'Dynamic Symbol Close', guidance: 'Trace the compass shifting from locked emblem of grievance to shared instrument of humility and continuity.' },
      ],
      successCriteria: [
        'Thesis articulates a clear thematic claim about self-deception and belated recognition across the whole work.',
        'Analyzes delayed exposition as an intentional structural device forcing retrospective re-reading.',
        'Tracks the brass compass dynamically across early, middle, and closing scenes.',
        'Relies on accurate, concrete scene analysis rather than vague generalities or fabricated quotes.',
      ],
      commonPitfalls: [
        'Reducing the compass to a flat static tag ("the compass symbolizes direction") without tracing its evolution.',
        'Retelling the plot twist without explaining how Arthur\'s earlier bias shapes the novel\'s moral critique.',
        'Treating Arthur purely as a heartless villain while overlooking his genuine closing humility.',
        'Generalizing about honesty in real life instead of grounding commentary in the narrative\'s architecture.',
      ],
      sampleOutline: [
        'Thesis: By pairing Arthur\'s self-serving early narration with delayed documentary revelation and a brass compass that evolves from locked grievance to shared repair, the novel exposes how wounded pride conceals others\' quiet devotion until truth compels humility.',
        'Body 1 (Curated Grievance): Arthur\'s insistence on Clara\'s "coldness" and his locked parlor drawer show how unreliable narrators convert personal shame into flattering victimhood.',
        'Body 2 (Documentary Reversal & Dynamic Symbol): Clara\'s hidden bankbook dismantles Arthur\'s lens retroactively, while placing the copper-mended compass beside his daughter\'s charts transforms an emblem of lost ego into earned gratitude and generational guidance.',
      ],
    },
    {
      unit: 7,
      topicIds: ['7.1', '7.2', '7.3', '7.4'],
      taskType: 'FRQ 2: Prose Fiction Analysis (Unscored Workshop)',
      title: 'Workshop 7 (FRQ 2 Prose Fiction): The Thimble, the Train Concourse & Open Closure',
      prompt: 'Read the original short fiction excerpt carefully. Then plan a Prose Fiction Analysis essay analyzing how the author deploys setting, layered symbolism, pacing, and an open ending to convey the protagonist\'s conflicted relationship to home and departure.',
      stimulus: 'Original Excerpt ("Platform Four"): Inside the vaulted concourse, departure boards clacked every thirty seconds and metallic announcements swallowed half of what her mother tried to say. Between them sat the canvas valise and, tucked inside Miriam\'s palm, her grandmother\'s brass thimble—worn satin-smooth along one flank from forty years of mending winter coats, yet creased inside its rim by a faint dent from the night the family packed in haste. "You will write before the frost," her mother began, then broke off as the express whistle trembled through the floor tiles. Miriam lifted her eyes to the arched clock. Five minutes. Four. She neither stepped onto the carriage step nor set the valise back down; instead, she slipped the warm thimble onto her mother\'s thumb for an instant, then closed her own fingers around the leather handle as the conductor raised his brass lantern.',
      taskParts: [
        'Craft a qualified ("Although...") thesis capturing Miriam\'s simultaneous pull toward inherited belonging and autonomous departure.',
        'Analyze how the noisy, ticking train concourse interacts with the hurried pacing ("Five minutes. Four.") to heighten emotional stakes.',
        'Unpack the layered brass thimble and the suspended closing gesture as complex literary craft rather than tidy resolution.',
      ],
      planningFrame: [
        { label: 'Qualified Thesis', guidance: 'Hold Miriam\'s deep familial tenderness in tension with her resolve to cross the threshold into departure.' },
        { label: 'Concourse & Pacing', guidance: 'Connect clacking boards, swallowed words, and terse countdown fragments to urgent, fractured farewell.' },
        { label: 'Layered Symbol', guidance: 'Unpack both halves of the brass thimble: smooth devotion (40 years of mending) + hurried dent (past upheaval).' },
        { label: 'Suspended Ending', guidance: 'Interpret touching the thimble to her mother\'s thumb before gripping the valise handle beneath the raised lantern.' },
      ],
      successCriteria: [
        'Thesis uses nuanced qualification to avoid flattening Miriam into either eager escape or guilty surrender.',
        'Commentary explicitly unpacks BOTH historical marks on the brass thimble (smooth wear and hurried dent).',
        'Links syntax ("Five minutes. Four.") and noisy concourse setting directly to emotional pressure.',
        'Analyzes the open closing image as deliberate preservation of human complexity.',
      ],
      commonPitfalls: [
        'Claiming Miriam definitely stayed home or definitely feels zero grief about leaving.',
        'Treating the thimble as a flat one-word symbol ("family") while overlooking the dent from hurried displacement.',
        'Ignoring the swallowed sentences and clacking departure boards as background station noise.',
        'Closing with a generic list of literary terms rather than synthesizing the balanced tension.',
      ],
      sampleOutline: [
        'Thesis: Although the relentless concourse countdown pressures Miriam toward decisive departure, the dual-scarred brass thimble and suspended closing gesture reveal that leaving home never severs the inherited love and upheaval carried within.',
        'Body 1 (Public Clamor & Compressed Time): Clacking departure boards swallowing maternal speech and terse fragments ("Five minutes. Four.") externalize the suffocating urgency of modern transit intruding on intimate farewell.',
        'Body 2 (Layered Heirloom & Balanced Threshold): The thimble\'s satin wear and hurried dent fuse devotion with displacement; briefly warming her mother\'s thumb before gripping her valise honors mutual tether without denying Miriam\'s imminent crossing.',
      ],
    },
    {
      unit: 8,
      topicIds: ['8.1', '8.2', '8.3', '8.4'],
      taskType: 'FRQ 1: Poetry Analysis (Unscored Workshop)',
      title: 'Workshop 8 (FRQ 1 Poetry Analysis): The Reclaimed Marsh & Volta Irony',
      prompt: 'Read the original poem carefully. Then plan a Poetry Analysis essay examining how the speaker uses verbal irony, structural turn, visual isolation, and figurative contrast to critique civic rhetoric and mourn ecological loss.',
      stimulus: 'Original Poem ("Reclaimed Land"): "The ribbon-cutting headline praised \'reclaimed land,\' / neat concrete squares gleaming where cattails leaned, / a \'brighter horizon\' scrubbed of mud and reeds / for commuters counting clean asphalt miles. // Yet every dusk three herons still wheel low / above the parking lamps, tilting their grey wings / as if consulting maps no surveyor inked— / uncertain who owned this water first. // One rusted sluice gate juts beside the curb. // Even our glass towers lean their shadows east / toward where the tide remembers."',
      taskParts: [
        'Write a defensible, qualified thesis interpreting how quoted civic clichés collide with avian imagery and structural fractures.',
        'Map Before-the-Turn (Stanza 1 civic rhetoric) against After-the-Turn (Stanza 2 "Yet" and Stanza 3 isolated single line).',
        'Analyze the verbal irony inside "\'reclaimed land\'" and the personified closing ambiguity ("where the tide remembers").',
      ],
      planningFrame: [
        { label: 'Thesis & Irony', guidance: 'Connect quoted bureaucratic slogans, the Line 5 volta, and isolated lineation to ecological dispossession and persistence.' },
        { label: 'Quoted Clichés', guidance: 'Interrogate "\'reclaimed land\'" and "\'brighter horizon\'"—how quotation marks expose euphemism.' },
        { label: 'Volta & White Space', guidance: 'Analyze "Yet" introducing circling herons plus Stanza 3\'s isolated rusted sluice gate standing starkly alone.' },
        { label: 'Closing Resonance', guidance: 'Unpack "glass towers lean their shadows east / toward where the tide remembers" for quiet enduring tension.' },
      ],
      successCriteria: [
        'Explains how quotation marks around civic slogans generate biting verbal irony against concrete imagery.',
        'Traces the exact structural turn at "Yet" and the visual impact of the lone single-line third stanza.',
        'Engages the subtle closing ambiguity—human concrete dominates visually, yet tidal memory persists underneath.',
        'Maintains tight, active analytical prose free of vague evaluative clichés.',
      ],
      commonPitfalls: [
        'Reading "\'brighter horizon\'" or "\'reclaimed land\'" literally without noticing the speaker\'s ironizing quotation marks.',
        'Overlooking Stanza 3\'s visual isolation ("One rusted sluice gate juts beside the curb") as a structural fracture.',
        'Turning the essay into an external environmental policy rant instead of analyzing poetic craft and diction.',
        'Missing the quiet personification of both circling herons ("consulting maps") and the remembering tide.',
      ],
      sampleOutline: [
        'Thesis: By setting quoted civic euphemisms against a sharp dusk volta, a visually isolated remnant, and quietly persistent tidal imagery, the speaker exposes how bureaucratic language disguises ecological erasure while hinting that natural memory outlasts concrete.',
        'Body 1 (Ironized Rhetoric): Placing "\'reclaimed land\'" and "\'brighter horizon\'" beside sterile "clean asphalt miles" strips away celebratory spin, questioning how paving wild habitat can be framed as rightful recovery.',
        'Body 2 (Volta, Fracture & Enduring Memory): Pivoting on "Yet," herons consulting unwritten maps and the lone isolated sluice-gate line enact physical disruption before the closing couplet turns glass towers themselves toward a tide that quietly remembers.',
      ],
    },
    {
      unit: 9,
      topicIds: ['9.1', '9.2', '9.3', '9.4'],
      taskType: 'FRQ 3: Literary Argument (Unscored Workshop)',
      title: 'Workshop 9 (FRQ 3 Literary Argument): Competing Voices & Unresolved Power',
      prompt: 'Many complex novels and plays examine how attaining power or civic success reshapes a character\'s conscience—often exposing a gap between public ceremony and private human cost. Choose a novel or play of literary merit (or use the original dramatic capstone scenario below) and outline a sophisticated Literary Argument analyzing how ambiguous arcs, structural juxtaposition, and competing voices illuminate the work\'s meaning as a whole.',
      stimulus: 'Original Practice Drama Scenario ("The Split Viaduct"): In a five-act tragedy, civil engineer Helena campaigns to preserve a century-old stone theater while expanding municipal transit. In Act I, she vows openly to protect working neighborhoods alongside cultural heritage. In Act III, facing imminent bankruptcy of the preservation trust, she signs a silent naming covenant with a luxury consortium whose towers displace three historic neighborhood bakeries. In Act IV, the playwright splits the stage: left, financiers toast Helena\'s gilded cornerstone; right, bakery families pack copper pans into wooden trunks. In Act V, the theater opens to thunderous applause, yet an epilogue shows Helena sitting alone beside an empty banquet chair reading an unsigned baker\'s ledger while rain darkens the marble steps.',
      taskParts: [
        'Compose a sophisticated whole-work thesis capturing Helena\'s moral ambiguity without reducing her to a flat villain or spotless hero.',
        'Plan three progressive body paragraphs covering (1) Act I idealism, (2) Act IV split-stage juxtaposition, and (3) Act V\'s qualified epilogue.',
        'Draft a brief counter-reading move acknowledging Helena\'s genuine preservation achievement before showing why the ending indicts institutional compromise.',
      ],
      planningFrame: [
        { label: 'Nuanced Thesis', guidance: 'Hold Helena\'s authentic love for civic culture together with the human displacement funded by her bargain.' },
        { label: 'Moral Arc', guidance: 'Trace how financial crisis narrows lofty Act I pledges into an agonizing institutional compromise.' },
        { label: 'Split-Stage Craft', guidance: 'Analyze simultaneous toasts and trunk-packing as structural proof that triumph and uprooting are indivisible.' },
        { label: 'Counter-Reading & Coda', guidance: 'Acknowledge the saved theater fairly, then show how the empty chair and baker\'s ledger deliver the play\'s sobering verdict.' },
      ],
      successCriteria: [
        'Thesis resists binary judgment, articulating a layered claim about how institutional bargains tangle preservation with harm.',
        'Analyzes dramatic structure (split-stage juxtaposition and quiet epilogue) rather than merely narrating plot.',
        'Engages a plausible alternative reading (preserving public art as a real good) while defending the tragic weight of the close.',
        'Synthesizes whole-work meaning with precise, authoritative literary prose.',
      ],
      commonPitfalls: [
        'Condemning Helena simplistically as greedy from Act I while ignoring her authentic preservation motive.',
        'Treating Act IV\'s split stage as two unrelated scenes instead of one unified ironic indictment.',
        'Omitting the Act V epilogue and claiming the opening-night applause resolves the play triumphantly.',
        'Using real-world urban-planning statistics instead of anchoring analysis strictly in dramatic scenes and structure.',
      ],
      sampleOutline: [
        'Thesis: Although Helena genuinely rescues a cherished civic landmark from ruin, the play\'s Act IV split-stage juxtaposition and stark Act V epilogue expose how institutional bargains bind cultural preservation to quiet human displacement, leaving victory hollowed by conscience.',
        'Body 1 (Idealism Under Scarcity): Act I\'s public vow establishes authentic civic devotion so that Act III\'s silent covenant reads not as simple greed, but as the tragic narrowing of ethical choices under financial crisis.',
        'Body 2 (Structural Indictment & Counter-Reading): While defenders might celebrate the saved theater\'s applause, cross-cutting champagne toasts with packed copper pans—and closing on Helena alone beside an empty chair and baker\'s ledger—insists that heritage bought by uprooting its living community preserves only an empty shell.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = APELIT_UNITS[spec.unit - 1];
    return {
      id: `ap-lit-ws-${String(spec.unit).padStart(2, '0')}`,
      unitId: unit.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      topicIds: spec.topicIds,
      taskType: spec.taskType,
      title: spec.title,
      prompt: spec.prompt,
      stimulus: spec.stimulus,
      taskParts: spec.taskParts,
      planningFrame: spec.planningFrame,
      successCriteria: spec.successCriteria,
      commonPitfalls: spec.commonPitfalls,
      sampleOutline: spec.sampleOutline,
      references: unitReferences(spec.unit),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: WORKSHOP_REVIEW_NOTE,
    };
  });
}

function buildFlashcards(chapters) {
  return chapters.flatMap((chapter, chIndex) =>
    chapter.sections.map((section, secIndex) => ({
      id: secIndex === 0
        ? `ap-lit-card-${String(chIndex + 1).padStart(2, '0')}`
        : `ap-lit-card-${String(chIndex + 1).padStart(2, '0')}-s${secIndex + 1}`,
      chapterId: chapter.id,
      sectionId: section.id,
      domainId: chapter.domainId,
      domain: chapter.domain,
      front: secIndex === 0
        ? `Unit ${chIndex + 1} Core Literature Focus: ${chapter.objectives[0]}`
        : `What core close-reading and analytical principles anchor ${section.heading}?`,
      back: `${(section.content || '').split('. ').slice(0, 2).join('. ').replace(/\.+$/, '')}.`,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: chapter.references.slice(),
      reviewNote: 'Original AP English Literature & Composition foundation study card; independent subject-expert review remains pending.',
    }))
  );
}

function buildMemoryAids(chapters) {
  const cues = [
    'Unit 1 (Short Fiction I): Read gestures beside speech; treat setting as social pressure, not wallpaper; ask what plot ordering DOES; every literary claim must pass the Arguability Test.',
    'Unit 2 (Poetry I): Separate speaker from poet (Who? To whom? Why now?); scan stanza shifts and broken refrains; unpack exact connotations of similes and metaphors rather than device-spotting.',
    'Unit 3 (Longer Fiction/Drama I): Read italicized stage directions for subtext; value static characters and parallel subplots as moral foils; build theses around pivotal scenes, never chapter retelling.',
    'Unit 4 (Short Fiction II): Spot velvet antagonism cloaked in manners; track noon-to-dusk setting shifts and slow suspense pacing; listen for free indirect discourse sneaking character anxiety into third-person prose.',
    'Unit 5 (Poetry II): Tie prosody (enjambment, caesura, slant->exact rhyme) straight to mood; explain how allusions get adapted or inverted; bridge every concise quote to meaning with active verbs.',
    'Unit 6 (Longer Fiction/Drama II): Watch reasonable foils under shared crisis; ask why flashbacks or delayed reveals occur right there; catch unreliable rationalizations and track dynamic symbols across scenes.',
    'Unit 7 (Short Fiction III): Honor restrained epiphanies and perceptual setting shifts; compare opening vs. closing sentences for ironic echoes; build nuanced theses with "Although..." concessions.',
    'Unit 8 (Poetry III): Map Before-the-Turn vs. After-the-Turn (voltas, pronoun/mood shifts, isolated lines); interrogate quoted official clichés; integrate complicating stanzas cleanly into qualified claims.',
    'Unit 9 (Longer Fiction/Drama III): Embrace morally ambiguous arcs, split-stage irony, and polyphonic voices; on closed-book FRQ 3, analyze accurately recalled pivotal scenes—never invent quotation marks.',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-lit-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'literary cue',
    title: `${APELIT_UNITS[index].shortLabel}: close-reading & essay anchor`,
    content: cues[index],
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP English Literature & Composition retrieval cue; independent subject-expert and accessibility validation remain pending.',
  }));
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = APELIT_UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
    chapter.sections.forEach((section, secIdx) => {
      const sectionTopics = unit.topics
        .map((t) => t.split(' ')[0])
        .filter((tid) => (unit.sectionMap[tid] ?? 0) === secIdx);
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const secItemIds = secItems.map((item) => item.id);
      const third = Math.max(1, Math.floor(secItemIds.length / 3));
      const fIds = secItemIds.slice(0, third);
      const dIds = secItemIds.slice(third, third * 2);
      const tIds = secItemIds.slice(third * 2);
      const card = flashcards.find((c) => c.sectionId === section.id);
      const check = chapter.knowledgeChecks[secIdx];
      const pb = playbooks[chIdx % playbooks.length];
      const routeId = `ap-lit-diagnostic-u${unit.number}-s${secIdx + 1}`;
      const primaryTopic = sectionTopics[0] || unit.topics[0].split(' ')[0];
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: primaryTopic,
        topicLabel: section.heading,
        frameworkTopicIds: sectionTopics.length ? sectionTopics : [primaryTopic],
        learningObjectiveId: `ap-lit-lo-${primaryTopic.replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation close-reading check',
            purpose: 'Verify core character, setting, speaker, and structural recognition skills.',
            sectionId: section.id,
            itemIds: fIds,
            secureAction: 'Continue to the depth set.',
            needsRepairAction: `Open ${pb.id} at the recognize/repair stage, review ${section.heading}, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-depth`,
            stage: 'depth',
            label: 'Depth craft and irony check',
            purpose: 'Apply figurative unpacking, pacing shifts, foils, and perspective analysis.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section literary table, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-transfer`,
            stage: 'transfer',
            label: 'Transfer argumentation and nuance check',
            purpose: 'Evaluate ambiguity, complex symbolism, and sophisticated literary commentary.',
            sectionId: section.id,
            itemIds: tIds.length ? tIds : secItemIds.slice(-1),
            secureAction: 'Record a reflection and advance to the next section route.',
            needsRepairAction: `Open ${pb.id} at the retry stage and re-check the transfer move for ${section.heading}.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
        ],
        requiredSetOrder: [`${routeId}-foundation`, `${routeId}-depth`, `${routeId}-transfer`],
        misconceptionBoundary: section.commonMisconceptions[0],
        studyMove: section.transferMove,
        remediationPlaybookId: pb.id,
        routingRules: [
          { signal: 'foundation-needs-repair', action: 'Complete recognize and repair steps, then retry the foundation set.' },
          { signal: 'depth-needs-repair', action: 'Rework the section literary analysis table and close-reading checkpoints, then retry.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and qualification check, then retry.' },
          { signal: 'set-secure', action: 'Advance to the next required set; after transfer, choose the next route.' },
        ],
        routingMode: 'learner-controlled-deterministic-formative',
        unscored: true,
        automatedScoring: false,
        officialScore: false,
        readinessInference: false,
        psychometricInference: false,
        reviewStatus: 'source-reviewed-editorial-pass',
        releaseEligible: false,
      });
    });
  });

  const studySessionPlans = chapters.map((chapter, idx) => {
    const unit = APELIT_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).slice(0, 12).map((item) => item.id);
    const refCard = quickReference[idx];
    const diagram = diagrams[idx];
    const pb = playbooks[idx % playbooks.length];
    return {
      id: `ap-english-literature-foundation-pilot-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Work through "${unit.label}" from close-reading framing and concept flow to worked literary tables, targeted MCQ drill, and misconception repair in 40 minutes.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItems,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" with its ordered text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Work through the literary tables and complete the three inline knowledge checks across "${unit.shortLabel}".` },
        { order: 4, id: 'targeted-drill', label: 'Targeted close-reading drill', durationMinutes: 10, action: `Complete ${unitItems.length} linked literary analysis items for "${unit.label}".` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and record one concrete reading or commentary rule.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const spiralOneSample = APELIT_UNITS.slice(0, 4).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 4).map((i) => i.id));
  const spiralTwoThreeSample = APELIT_UNITS.slice(4, 9).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 3).map((i) => i.id));
  studySessionPlans.push(
    {
      id: 'ap-english-literature-foundation-pilot-session-mixed-01',
      title: 'Units 1-4 Short Fiction, Poetry I & Extended Narrative Foundations',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave character subtext, social setting, poetic speaker/metaphor, dramatic turning points, and free indirect voice across a 45-minute block.',
      durationMinutes: 45,
      chapterId: chapters[0].id,
      itemIds: spiralOneSample,
      steps: [
        { order: 1, id: 'orient', label: 'Genre spiral sweep', durationMinutes: 5, action: 'Review the Arguability Test, speaker-vs.-poet distinction, and free indirect discourse markers.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 16 interleaved prose, poetry, and drama items spanning Units 1-4.' },
        { order: 3, id: 'repair', label: 'FRQ 1/2 planning', durationMinutes: 15, action: 'Audit missed items and outline either Workshop 1 (FRQ 2 Prose) or Workshop 2 (FRQ 1 Poetry).' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-english-literature-foundation-pilot-session-mixed-02',
      title: 'Units 5-9 Prosody, Unreliability, Voltas, Ambiguity & Capstone FRQ 3',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave poetic conceits, allusions, non-linear timelines, unreliable narrators, voltas, and whole-work synthesis across a 45-minute capstone session.',
      durationMinutes: 45,
      chapterId: chapters[8].id,
      itemIds: spiralTwoThreeSample,
      steps: [
        { order: 1, id: 'orient', label: 'Capstone craft sweep', durationMinutes: 5, action: 'Review unreliability red flags, dynamic symbol arcs, volta shifts, and qualified concession theses.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 15 interleaved items spanning Units 5-9 without unit hints.' },
        { order: 3, id: 'repair', label: 'Capstone FRQ 3 outline', durationMinutes: 15, action: 'Outline Workshop 9 (FRQ 3 Literary Argument) anchoring three recalled turning points to whole-work meaning.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    }
  );

  const spacedReviewPlans = chapters.map((chapter, idx) => {
    const unit = APELIT_UNITS[idx];
    return {
      id: `ap-english-literature-foundation-pilot-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed inline checks and trace the unit concept-flow diagram', completionEvidence: `Record one corrected close-reading or commentary rule for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve key literary craft terms and interpretive checks from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Draft a defensible thesis and 3-part outline for the unit\'s unscored FRQ workshop', completionEvidence: 'Produce a qualified thesis paired with concrete textual commentary.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Complete an interleaved prose, poetry, and drama set across adjacent units', completionEvidence: 'Confirm independent accuracy across mixed literary genres.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = APELIT_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-english-literature-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 12),
      purpose: `Consolidate "${unit.label}" across 3 lessons and ${unitItemIds.length} linked literary analysis items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 55).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 55).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 55).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-english-literature-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation character, setting, speaker, and defensible claims',
      studyMode: 'foundation',
      purpose: 'Build reliable fluency interpreting concrete character gestures, social setting, poetic persona, and arguable claims.',
      focus: ['Character & Setting', 'Poetic Speaker', 'Defensible Claims'],
      itemIds: foundationalIds.length ? foundationalIds : items.slice(0, 55).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-english-literature-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Foils, prosody, allusion, narrative distance, and evolving motifs',
      studyMode: 'depth',
      purpose: 'Strengthen analysis of pacing contrasts, free indirect discourse, allusions, extended metaphors, and dynamic symbols.',
      focus: ['Structure & Pacing', 'Figurative Language', 'Narration & Irony'],
      itemIds: moderateIds.length ? moderateIds : items.slice(55, 110).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-english-literature-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Ambiguity, voltas, polyphony, and capstone literary argumentation',
      studyMode: 'transfer',
      purpose: 'Master paradox, intricate conceits, morally ambiguous arcs, competing voices, and whole-work FRQ synthesis.',
      focus: ['Volta & Paradox', 'Moral Ambiguity', 'Whole-Work Synthesis'],
      itemIds: challengingIds.length ? challengingIds : items.slice(-55).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  // Build 3 balanced 55-item internal practice forms (matching official 55-MCQ Section I length)
  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 55; i += 3) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-english-literature-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP English Literature & Composition Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: APELIT_UNITS.map((u) => u.id),
      status: 'internal-practice-form',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApelitWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
