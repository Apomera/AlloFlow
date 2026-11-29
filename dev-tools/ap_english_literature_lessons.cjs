#!/usr/bin/env node
'use strict';

// Native AP English Literature & Composition chapters (9 units x 3 navigable sections = 27 sections),
// 27 warning-free inline knowledge checks (balanced [7,7,7,6], zero lexical leakage,
// zero asymmetric extremes, key < longest distractor, rationale >= 95 chars),
// and 9 accessible 4-node literary analysis concept-flow diagrams.

const APELIT_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Short fiction builds meaning quickly through compressed textual details: character gestures and motives, physical and social setting, plot sequence and conflict, and a narrator\'s selective point of view.',
    objective: 'Analyze character, setting, plot structure, and narration in short fiction and draft defensible, evidence-backed literary claims.',
    sections: [
      {
        heading: 'Character Perspective, Motives, and Physical/Social Setting',
        content: 'In short fiction, every concrete detail carries heavy weight. Authors reveal character perspective, values, and hidden motives through small actions, hesitations, possessions, and dialogue rather than direct moral labels. Equally, setting does far more than announce time and place: architecture, weather, domestic objects, and neighborhood layout encode social norms, class hierarchy, and psychological pressure that shape how characters speak and act.',
        keyTerms: ['characterization', 'character motive', 'social setting', 'atmosphere', 'character-setting interaction'],
        examples: [
          'A baker aligning brass weights by millimeter before dawn reveals a psychological need for order and control.',
          'A parlor kept dark in July to protect crimson carpet signals status anxiety triumphing over living warmth.',
          'A desert resident breathing in sagebrush beneath alkali dust shows rooted belonging that newcomers miss.',
        ],
        nonExamples: [
          'Summarizing "Tomas owns a bakery" misses the interpretive motive behind his exacting ritual.',
          'Calling a courthouse "a big marble building" ignores how monumental scale psychologically diminishes a character.',
          'Treating every friendly spoken line at face value overlooks contradictions between polite speech and guarded gestures.',
        ],
        misconception: 'Students often separate setting from character as decorative scenery; in literary fiction, setting actively tests values and mirrors or resists a character\'s inner state.',
        dataRows: [
          ['Character hides a mirror crack behind a humble ferry schedule.', 'Signals tactful pride protecting a loved one from embarrassment.', 'That hiding the crack proves dishonesty or fear of a landlord.'],
          ['Reading room chairs stand bolted beneath locked glass clocks.', 'Turns physical space into an emblem of rigid institutional control.', 'That oak chairs merely celebrate traditional local carpentry.'],
          ['Stern merchant overpays for a chipped sparrow matching his mother\'s cup.', 'Humanizes austerity by exposing hidden sentimental grief.', 'That the character forgot how commercial pricing works.'],
        ],
        retrieval: [
          'Explain how one concrete gesture can contradict and deepen a character\'s spoken words.',
          'Describe two ways physical architecture conveys social norms or class hierarchy.',
          'Distinguish mere physical location from character-setting interaction in prose analysis.',
          'Identify a textual detail that reveals motive without stating an emotion directly.',
        ],
        transfer: 'On Short Fiction MCQ sets, trace what a character DOES with physical objects inside the setting before choosing among motive options.',
        check: {
          prompt: 'Why do close readers inspect small physical gestures alongside spoken dialogue in short prose?',
          choices: [
            'Actions can expose private tensions that polite speech conceals',
            'Physical gestures are easier to memorize than quoted sentences during timed exam periods',
            'Spoken dialogue in literary narratives carries much less interpretive weight than furniture',
            'Writers insert minor body movements mostly to lengthen brief scenes between major events',
          ],
          answerIndex: 0,
          rationale: 'Comparing what a character does against what they say uncovers subtext, ambivalence, and hidden motives that surface dialogue alone often masks.',
        },
      },
      {
        heading: 'Plot Sequence, Inciting Disruptions, and Narrative Conflict',
        content: 'Plot is not merely a chronological list of happenings; it is the deliberate artistic ordering of events to generate tension, contrast, and insight. Opening with an aftermath before tracing causes redirects curiosity from "what happened" to "why it happened." Similarly, conflict—whether internal conscience, interpersonal friction, or institutional collision—forces characters to reveal competing values under pressure.',
        keyTerms: ['plot sequence', 'exposition', 'inciting disruption', 'internal conflict', 'structural contrast'],
        examples: [
          'Opening beside an empty trophy shelf shifts reader attention from victory to the motive behind forfeiting.',
          'Balancing a fellowship offer in one hand and unpaid family clinic bills in the other dramatizes internal conflict.',
          'Juxtaposing a town square brass band with workers silently packing toolboxes exposes the hidden cost of progress.',
        ],
        nonExamples: [
          'Reciting events from paragraph one to paragraph ten without explaining why the author ordered them that way.',
          'Labeling every conflict "person versus person" even when the central tension lies inside one character\'s conscience.',
          'Treating a sudden crisis—like a snapped bow mid-rehearsal—as random bad luck rather than a thematic turning point.',
        ],
        misconception: 'Learners sometimes equate plot analysis with plot summary; AP analysis asks what structural FUNCTION a sequence, pause, or juxtaposition accomplishes.',
        dataRows: [
          ['Story opens with outcome before tracing the preceding three weeks.', 'Redirects focus from suspenseful result to psychological motive.', 'That revealing an outcome early ruins narrative interest.'],
          ['Terse two-word telegram interrupts leisurely reflective letters.', 'Intensifies emotional shock through abrupt stylistic contrast.', 'That the writer rushed the ending to meet a word limit.'],
          ['Ferryman\'s river experience clashes with surveyor\'s printed chart.', 'Dramatizes lived local wisdom resisting rigid bureaucracy.', 'That the dispute is merely a petty personal grudge.'],
        ],
        retrieval: [
          'Explain how opening with an outcome changes what readers look for in subsequent scenes.',
          'Distinguish internal moral conflict from external social or institutional conflict.',
          'Describe how placing two contrasting scenes back to back creates implied commentary.',
          'State the difference between summarizing plot events and analyzing plot structure.',
        ],
        transfer: 'Whenever a question asks about plot ordering, ask what emotional or interpretive shift occurs because Event B follows Event A.',
        check: {
          prompt: 'What is the primary artistic effect when a short story begins with an aftermath and then traces earlier choices?',
          choices: [
            'It refocuses attention from outcomes onto underlying human motives',
            'It eliminates reader curiosity by revealing the final destination inside paragraph one',
            'It demonstrates that linear chronological storytelling feels outdated in contemporary fiction',
            'It proves the protagonist experienced zero meaningful growth prior to the opening scene',
          ],
          answerIndex: 0,
          rationale: 'Showing the result upfront shifts engagement from "what will happen?" to deeper psychological inquiry into how and why characters arrived there.',
        },
      },
      {
        heading: 'Narrator Point of View, Voice, and Defensible Literary Claims',
        content: 'Every narrative passes through a filter: first-person participants bring intimacy and blind spots, third-person limited narration aligns readers with one character\'s partial knowledge, and omniscient voices widen irony across multiple minds. When translating close reading into writing, a strong literary claim moves past summary ("the narrator sorts invoices") to an arguable interpretation ("fixating on invoices shields the narrator from unacknowledged dread") backed by smoothly embedded textual evidence.',
        keyTerms: ['point of view', 'retrospective narrator', 'third-person limited', 'defensible claim', 'embedded evidence'],
        examples: [
          'Filtering adult whispers through a nine-year-old\'s third-person limited lens turns household crisis into quiet suspense.',
          'Mock-grandiose diction ("our illustrious neighbor graced the sidewalk") signals sarcastic resentment without declaring anger.',
          'Embedding "a stubborn rib of cedar" inside an analytical sentence connects word choice directly to quiet endurance.',
        ],
        nonExamples: [
          'Assuming a first-person narrator is automatically identical to the author\'s own personal biography.',
          'Writing "The narrator uses diction and POV" without naming what perspective or tone those choices create.',
          'Dropping a standalone quoted sentence with no grammatical lead-in or interpretive explanation.',
        ],
        misconception: 'Students often confuse literal plot statements with literary claims; a valid claim must be arguable—something a careful reader must defend with textual evidence.',
        dataRows: [
          ['First-person narrator carries a bent attic key twenty winters later.', 'Marks retrospective distance paired with lingering hesitation.', 'That first-person voice automatically implies immediate real-time action.'],
          ['Draft says: "Clara sits in the parlor wearing a gray shawl."', 'Literal plot summary lacking any interpretive argument.', 'That accurate factual summary counts as an analytical claim.'],
          ['Draft says: "Her bow plus an unlatched gate unites politeness with defiance."', 'Defensible claim anchored to concrete contrasting textual proof.', 'That claims must avoid mentioning specific physical details.'],
        ],
        retrieval: [
          'Compare how third-person limited narration shapes suspense differently from omniscient narration.',
          'Explain how sarcastic diction reveals narrator attitude without explicit emotion words.',
          'Rewrite a literal plot summary sentence into a defensible literary claim.',
          'Demonstrate how to embed a short quoted phrase smoothly inside analytical syntax.',
        ],
        transfer: 'Apply the Arguability Test to every topic sentence: could a thoughtful reader need textual proof to accept this interpretation?',
        check: {
          prompt: 'How does an arguable literary claim differ from a literal factual statement about a narrative?',
          choices: [
            'It advances an interpretation requiring textual evidence and reasoning',
            'It avoids naming specific scenes so the essay sounds broader and more philosophical',
            'It summarizes every chronological event from opening paragraph through closing line accurately',
            'It expresses private personal liking without referring to phrasing inside the passage',
          ],
          answerIndex: 0,
          rationale: 'A literary claim proposes a debatable interpretation of meaning, motive, or craft that must be substantiated through concrete evidence and commentary.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Poetry concentrates voice, structure, sensory imagery, and figurative comparison inside tight rhythmic borders where every line break, stanza shift, and image builds layered meaning.',
    objective: 'Interpret poetic speakers, stanza contrasts, imagery, simile, and metaphor, and draft focused analytical claims with concrete textual proof.',
    sections: [
      {
        heading: 'Speaker Persona, Addressee, and Poetic Tone',
        content: 'Just as prose separates author from narrator, poetry separates poet from speaker. A poem\'s speaker occupies a specific dramatic situation, often addressing a silent listener ("Keep your gilded compass, captain") whose implied assumptions create instant dramatic tension. Tracking imperatives, diction shifts, and quiet domestic actions reveals complex tones—such as protective rebuke, humble self-affirmation, or strained courtesy—far richer than flat labels like "sad" or "happy."',
        keyTerms: ['poetic speaker', 'dramatic situation', 'implied addressee', 'tonal nuance', 'persona'],
        examples: [
          'A coastal mariner dismissing a gilded compass in favor of a "salt scar" asserts lived skill over shiny instruments.',
          'Folding a telegram tiny and pouring two cups "as though the train were merely late" enacts shock through domestic routine.',
          'Calling poems "small lanterns out of verbs" pairs humble self-deprecation with quiet pride in craft.',
        ],
        nonExamples: [
          'Referring to the poem\'s speaker automatically as "the poet" even when the voice belongs to a fictional persona.',
          'Describing tone simply as "negative" instead of precise adjectives like "wryly corrective" or "guardedly elegiac."',
          'Ignoring who is being addressed ("you," "captain," "child") when interpreting why the speaker chooses certain arguments.',
        ],
        misconception: 'Beginners often treat poems as diary entries written directly by the poet; always inspect dramatic cues to construct the speaker\'s persona and situation.',
        dataRows: [
          ['"Do not call this meadow empty / beneath frost, wild clover sleeps."', 'Creates quietly corrective, protective tone defending hidden life.', 'That an imperative opening automatically signals furious rage.'],
          ['"I praised the marble fountain while my shoes filled with sleet."', 'Pairs polite verbs with physical chill to expose strained endurance.', 'That the speaker genuinely loved the cold aristocratic party.'],
          ['Speaker contrasts kings\' fallen arches with a wren\'s lichen nursery.', 'Pivots from moralizing empire to delight in nature\'s quiet renewal.', 'That the speaker wishes birds would stay off historic ruins.'],
        ],
        retrieval: [
          'Explain why AP readers distinguish the poem\'s speaker from the biographical poet.',
          'Identify three precise tone adjectives to replace vague labels like "positive" or "sad."',
          'Describe how an implied addressee sharpens dramatic tension inside a short lyric.',
          'Show how everyday actions inside a poem can communicate grief without naming emotion.',
        ],
        transfer: 'Before answering any Poetry MCQ, ask three rapid questions: Who speaks? To whom? What specific moment triggered these words?',
        check: {
          prompt: 'Why should readers distinguish a poem\'s speaker from the author\'s real-world biography?',
          choices: [
            'Poets craft dramatic personas whose stances can diverge from personal views',
            'Biographical research is disallowed whenever readers interpret historic lyric traditions carefully',
            'Every dramatic lyric features a humorous fictional narrator mocking conventional civic customs',
            'Identifying an author\'s real name breaks standard university literary citation formatting guidelines',
          ],
          answerIndex: 0,
          rationale: 'A poet may inhabit an imagined voice, historical persona, or ironic mask; treating the speaker as a textual construct prevents biographical misreading.',
        },
      },
      {
        heading: 'Stanza Architecture, Refrains, and Structural Contrasts',
        content: 'In poetry, form is meaning made visible and audible. Poets divide stanzas, repeat or break refrains, deploy parallel syntax, and place contrasting images side by side to guide emotional progression. When a lush opening stanza abruptly shrinks to two spare lines, or when a repeating refrain fractures at a turning point, the structural disruption enacts the poem\'s thematic turn directly on the page.',
        keyTerms: ['stanza contrast', 'modified refrain', 'parallel syntax', 'juxtaposition', 'epigrammatic turn'],
        examples: [
          'Compressing Stanza 2 to two spare lines mirrors November stripping summer market awnings bare.',
          'Breaking the refrain "We swore the bridge would hold" into "We swore—until the timbers spoke" enacts collapsing certainty.',
          'Closing twelve lines of grievances with a couplet setting out two mugs pivots sharply toward quiet enduring affection.',
        ],
        nonExamples: [
          'Counting stanzas or naming rhyme schemes (ABAB) without explaining how form shapes tone or tension.',
          'Assuming a broken refrain or shorter stanza indicates writer fatigue or incomplete revision.',
          'Ignoring transition markers ("Yet," "outside," "by midnight") that hinge one poetic world against another.',
        ],
        misconception: 'Students frequently mention poetic structure as an afterthought ("it has three stanzas"); high-scoring analysis explains how stanza shifts, parallels, and pivots generate tension.',
        dataRows: [
          ['Daytime quarry drills set beside midnight rain holding the full moon.', 'Opposes industrial clamor with nocturnal stillness and reflection.', 'That the poem recommends nighttime shifts for stone workers.'],
          ['Locked greenhouse orchids set beside a dandelion splitting frozen curb.', 'Contrasts fragile sheltered luxury with tough, uninvited resilience.', 'That the speaker argues orchids are inferior greenhouse flowers.'],
          ['Parallel "not pausing... not slowing..." clauses drive rhythm forward.', 'Imitates relentless, disciplined motion of the flying weaver\'s shuttle.', 'That repeated negative phrasing slows the stanza into exhaustion.'],
        ],
        retrieval: [
          'Explain how altering one word in a repeating refrain creates sudden dramatic tension.',
          'Describe what juxtaposition accomplishes without requiring explicit moral preaching.',
          'Show how parallel syntax can mirror physical rhythm or emotional urgency.',
          'Identify three hinge words that commonly signal a structural pivot in poetry.',
        ],
        transfer: 'Scan every poem for visual shifts—shorter stanzas, indented lines, or hinge words like "Yet" and "But"—because AP questions cluster right at structural turns.',
        check: {
          prompt: 'What effect does modifying a previously established refrain near a poem\'s climax typically achieve?',
          choices: [
            'It fractures expected cadence to dramatize shifting reality or awareness',
            'It signals casual revision where the author overlooked earlier stanza phrasing',
            'It removes thematic continuity by introducing an unrelated secondary poetic subject',
            'It enforces calm predictability reassuring audiences that earlier beliefs remain intact',
          ],
          answerIndex: 0,
          rationale: 'Because repetition builds rhythmic and psychological expectation, deliberately breaking the refrain spotlights the exact moment certainty yields to change.',
        },
      },
      {
        heading: 'Imagery, Simile, Metaphor, and Evidence-Driven Poetry Claims',
        content: 'Figurative language shifts words from literal description to compressed interpretive insight. Multisensory imagery grounds abstract moods in texture, scent, and sound; similes ("like sealed letters") highlight shared qualities explicitly; metaphors ("grief is a thriftless landlord") fuse two domains to reshape how we understand an experience. In poetry essays, effective commentary unpacks the specific connotations of the vehicle rather than stopping at device identification.',
        keyTerms: ['multisensory imagery', 'simile', 'metaphor', 'literal vs. figurative', 'analytical commentary'],
        examples: [
          'Saying a bridge "stitches one torn cliff-edge to the next" transforms iron infrastructure into gentle healing.',
          'Calling grief a "thriftless landlord" conveys both relentless emotional billing and refusal to mend vulnerability.',
          'Pairing "fallen gold" with literal bruised pears rejected at market contrasts poetic richness against commercial value.',
        ],
        nonExamples: [
          'Writing "The poet uses a metaphor about silver plate, which makes the line very descriptive."',
          'Treating figurative comparisons literally—such as claiming buried gold coins lie beneath orchard pear trees.',
          'Citing evidence from only the first half of a poem when your claim argues that the speaker\'s tone shifts.',
        ],
        misconception: 'Device-spotting ("the poet uses imagery and simile effectively") earns minimal credit; always unpack WHAT specific connotations a comparison transfers onto its subject.',
        dataRows: [
          ['"Winter locks the pond in silver plate."', 'Links polished beauty with armored emotional distance and reserve.', 'That silver plate signals literal dining-room wealth.'],
          ['"Laughter crossed the parlor like a sparrow through a transom."', 'Captures sudden, endearing liveliness disarming solemn stiffness.', 'That the guest behaved rudely to insult solemn hosts.'],
          ['"Memory is no museum case... it is a tidal attic."', 'Rejects tidy chronology for fluid, jumbled emotional overlap.', 'That old letters should be stored away from coastal floods.'],
        ],
        retrieval: [
          'Unpack two distinct connotations embedded inside a single figurative verb like "stitches" or "locks."',
          'Explain why proving a tonal shift requires evidence from both before and after the turn.',
          'Contrast a weak device-spotting sentence with a strong meaning-focused commentary sentence.',
          'Show how juxtaposing literal and figurative meanings of one phrase generates irony.',
        ],
        transfer: 'In every poetry commentary sentence, complete the bridge: "By comparing [X] to [Y], the speaker emphasizes [specific quality/tension]..."',
        check: {
          prompt: 'Which approach makes analytical commentary on a poetic metaphor genuinely persuasive?',
          choices: [
            'Unpacking specific connotations of the comparison to clarify thematic meaning',
            'Defining the dictionary difference between similes and metaphors inside each paragraph',
            'Praising the comparison as highly creative without quoting exact surrounding words',
            'Paraphrasing the literal vehicle alone so readers picture everyday physical objects',
          ],
          answerIndex: 0,
          rationale: 'Strong commentary interrogates the exact associations carried by the metaphor\'s wording and links them directly to the poem\'s emotional or thematic claim.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Longer fiction and drama expand character arcs, social settings, and multi-act turning points across sustained time, requiring essays that trace evolving lines of reasoning rather than isolated moments.',
    objective: 'Analyze character development, social settings, and dramatic turning points in extended works, and construct defensible thesis statements with coherent reasoning.',
    sections: [
      {
        heading: 'Character Motives, Growth, Stasis, and Social Setting',
        content: 'Across a full novel or multi-act play, characters reveal core values not in one flash, but through accumulated choices under mounting social pressure. Dynamic characters grow through humbling disruption—like an arrogant apprentice finally listening to a shepherd in winter snow—while static characters expose how entrenched distrust or pride can outlive the crisis that caused it. Stage directions and recurring domestic spaces physically embody class norms, lineage, and hidden decline.',
        keyTerms: ['dynamic character', 'static character', 'stage subtext', 'social norms', 'domestic facade'],
        examples: [
          'Elena refusing a harbor lease ("a roof bought by silencing dockworkers leaks") asserts solidarity over safety.',
          'Lady Beatrice mocking sentiment aloud while quietly pocketing her daughter\'s torn ribbon creates poignant dramatic subtext.',
          'Whitewashing a front veranda rail while hidden backyard masonry crumbles exposes genteel pretense masking decline.',
        ],
        nonExamples: [
          'Assuming static characters are poorly written; refusal to change often delivers a tragedy\'s sharpest critique.',
          'Ignoring italicized stage directions in drama, where unspoken actions frequently contradict dialogue.',
          'Describing an aristocratic parlor without examining how locked cabinets and narrow windows enforce exclusion.',
        ],
        misconception: 'Students sometimes expect every protagonist to achieve tidy moral victory; static persistence or quiet compromise often communicates a work\'s deepest social insight.',
        dataRows: [
          ['Magistrate still bolts shutters after debts clear and council apologizes.', 'Shows how hardened distrust outlives the original injury.', 'That the apology never occurred or lacked sincerity.'],
          ['Young mireille tends one white geranium amid coal-soot whistles.', 'Asserts fragile individuality and beauty inside bleak labor.', 'That potted flowers can filter industrial coal dust.'],
          ['Returning traveler perceives unchanged village square as smaller.', 'Uses fixed setting as psychological scale measuring inner change.', 'That municipal crews secretly rebuilt the square smaller.'],
        ],
        retrieval: [
          'Explain why a static character can be just as thematically significant as a dynamic one.',
          'Describe how dramatic stage directions create subtext against spoken dialogue.',
          'Show how front-versus-back architectural details expose social hypocrisy.',
          'Explain how revisiting an unchanged setting later in a novel measures character growth.',
        ],
        transfer: 'In drama excerpts, always read italicized stage directions alongside spoken lines—irony often lives in the gap between hands and words.',
        check: {
          prompt: 'Why can a character who remains unchanged across an extended novel still carry major thematic weight?',
          choices: [
            'Fixed habits can expose how stubborn pride or trauma resists renewal',
            'Unchanging figures save authors time when drafting lengthy final resolution chapters',
            'Static personalities appear mostly in lighthearted comedies lacking serious moral stakes',
            'Readers expect secondary households to stay frozen so main plots remain simpler',
          ],
          answerIndex: 0,
          rationale: 'When circumstances heal yet a character stays defensive or rigid, that stasis dramatizes the enduring psychological cost of bitterness, pride, or conformity.',
        },
      },
      {
        heading: 'Extended Conflicts, Turning Points, and Parallel Subplots',
        content: 'Longer works orchestrate multiple movements: an inciting rupture escalates across acts, a midpoint revelation reverses loyalties, and secondary subplots echo or invert the main conflict. Placing a politician\'s solemn public vow at the close of Act I right beside a candlelit backroom deal opening Act II lets structural sequencing expose hypocrisy cleanly. Echoing an opening room or prop in the final act visually measures how far characters have traveled.',
        keyTerms: ['turning point', 'dramatic juxtaposition', 'parallel subplot', 'evolving conflict', 'structural echo'],
        examples: [
          'A clerk reading an unsigned deed midpoint shatters the protagonist\'s faith in his philanthropic patron.',
          'A household porter forgiving a clumsy apprentice provides a moral foil exposing his master\'s harshness.',
          'Staging an Act III reconciliation around the same cracked Act I teapot measures mended history.',
        ],
        nonExamples: [
          'Dismissing a minor subplot as wasted filler without checking how it mirrors or parodies the main conflict.',
          'Thinking conflict ends the instant a protagonist wins a surface prize, ignoring the deeper ethical test that follows.',
          'Treating Act breaks merely as intermission pauses rather than deliberate ironic juxtapositions.',
        ],
        misconception: 'Learners often view subplots as disconnected distractions; strong dramatists and novelists design subplots as thematic mirrors sharpening the central question.',
        dataRows: [
          ['Act I public oath cut immediately to Act II secret tavern bargain.', 'Generates instant dramatic irony indicting political hypocrisy.', 'That an accidental missing scene broke continuity.'],
          ['Three-decade novel divided into "Seed," "Frost," and "Harvest."', 'Links family struggle to organic cycles of patient endurance.', 'That the entire plot lasts strictly nine calendar months.'],
          ['Election winner faces donors lining up for quiet exemptions.', 'Escalates external race into deeper internal test of integrity.', 'That winning the vote cleanly concludes the novel\'s conflict.'],
        ],
        retrieval: [
          'Explain how a subplot involving minor characters can critique the main protagonist.',
          'Describe how an Act I/Act II sequence can expose hypocrisy without narrator commentary.',
          'Give an example of an external victory triggering a harder internal conflict.',
          'Explain why echoing an opening room and prop in the finale deepens emotional closure.',
        ],
        transfer: 'When tracking a long work for FRQ 3, map three pivot moments: Initial Illusion -> Midpoint Reversal -> Closing Echo.',
        check: {
          prompt: 'How does a parallel subplot featuring minor characters typically strengthen a multi-act drama?',
          choices: [
            'It refracts core moral tensions through contrasting social ranks or choices',
            'It gives leading actors essential backstage rest without affecting thematic development',
            'It resolves complex legal mysteries so the primary plot stays light',
            'It proves minor servants rarely share concerns with central aristocratic protagonists',
          ],
          answerIndex: 0,
          rationale: 'Mirroring or inverting the main dilemma in a secondary storyline creates a structural foil that deepens and complicates the play\'s central theme.',
        },
      },
      {
        heading: 'Defensible Theses and Sustained Lines of Reasoning',
        content: 'Writing effectively about a novel or play requires resisting chronological plot retelling. A defensible AP thesis connects specific narrative craft or turning points to an arguable interpretation of the work\'s meaning as a whole. Each body paragraph then advances that line of reasoning with purposeful evidence—two or three pivotal scenes showing development and complication—linked by conceptual transitions ("Yet this fierce idealism begins to fracture once...") rather than mechanical signposts ("Next, in Chapter 12...").',
        keyTerms: ['defensible thesis', 'line of reasoning', 'conceptual transition', 'purposeful evidence', 'commentary vs. summary'],
        examples: [
          'Thesis: "By trading estate ceremony for coastal surveying, the protagonist exposes how inherited status narrows human agency."',
          'Commentary: "Burning the promissory note frees both brothers from transactional resentment, redefining kinship as chosen grace."',
          'Transition: "Yet this fierce idealism fractures once budget cuts force Nora to weigh candor against keeping the clinic open."',
        ],
        nonExamples: [
          'Thesis: "Setting is very important in the novel because winter affects characters in many chapters."',
          'Body sentence: "After burning the note, Jonas brushes ashes off his sleeve and exits into the hall."',
          'Transition: "Moving on to my next paragraph, compromise is another major theme in literature."',
        ],
        misconception: 'Many writers fear omitting plot details and consequently retell entire chapters; AP readers already know the story—they evaluate your interpretive argument and selective proof.',
        dataRows: [
          ['"In this novel, the hero leaves his estate and surveys coasts."', 'Chronological summary; makes zero arguable interpretive claim.', 'That accurately naming plot actions suffices as a thesis.'],
          ['"Destroying the note shifts kinship from debt to chosen grace."', 'Analytical commentary linking action directly to thematic meaning.', 'That repeating what happened next proves the thesis.'],
          ['Selecting 2-3 pivotal scenes showing growth and complication.', 'Sustains coherent line of reasoning across the whole work.', 'That covering every single chapter guarantees a stronger essay.'],
        ],
        retrieval: [
          'Rewrite "Winter setting is very important in the novel" into a defensible AP thesis.',
          'Distinguish a plot-summary follow-up sentence from an analytical commentary sentence.',
          'Explain why conceptual transitions outperform mechanical markers like "Secondly."',
          'Describe how to select evidence across a 300-page novel without drifting into summary.',
        ],
        transfer: 'Check the first sentence of every body paragraph: does it make a mini-claim advancing your thesis, or merely announce the next chapter event?',
        check: {
          prompt: 'Which revision strategy best converts chronological plot retelling into a cohesive literary line of reasoning?',
          choices: [
            'Anchor paragraphs to evolving thematic claims backed by selected pivotal scenes',
            'Retell opening, middle, and final chapters thoroughly so readers verify every subplot',
            'Insert formal dictionary definitions whenever characters handle unfamiliar historical objects',
            'Begin every paragraph with numbered signposts listing chapter titles in exact order',
          ],
          answerIndex: 0,
          rationale: 'Organizing around progressive interpretive claims and selective turning points keeps commentary driving the essay rather than passive plot narration.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Short Fiction II deepens close reading by examining protagonist-antagonist foils, shifting atmospheres, deliberate pacing contrasts, and subtle gradations of narrative distance and reliability.',
    objective: 'Analyze character foils, atmospheric shifts, pacing contrasts, and free indirect discourse or narrative irony in short fiction.',
    sections: [
      {
        heading: 'Protagonists, Antagonists, and Nuanced Character Relationships',
        content: 'Sophisticated short fiction rarely draws heroes and villains in flat primary colors. An unsettling antagonist can speak in velvet tones and pour tea while signing eviction notices; a protagonist can feel a flash of selfish relief at a rival\'s slip before shame prompts generous applause. Reading relationships closely means noticing understated rituals—two separating partners silently placing the finest tool on each other\'s bench—that hold respect and grief together.',
        keyTerms: ['character foil', 'velvet antagonism', 'internal ambivalence', 'understated ritual', 'relational nuance'],
        examples: [
          'Apprentice Bina quietly slipping a loaf to an elderly weaver exposes shopkeeper Emil\'s loud, petty haggling.',
          'Archivist Helen sliding a box across without eye contact yet lingering at the door signals guarded vigilance.',
          'Two parting violin makers silently leaving their finest spruce plane on the other\'s bench honors enduring respect.',
        ],
        nonExamples: [
          'Expecting antagonists always to shout angrily rather than disguising harm behind polished bureaucratic courtesy.',
          'Reducing a character who feels fleeting competitive relief to a flat villain while ignoring her immediate shame.',
          'Misreading quiet, nonverbal family rituals (like silent Sunday chess and peppermints) as emotional coldness.',
        ],
        misconception: 'Students often assume silent or restrained interactions indicate hostility; inspect small caring gestures carefully to catch understated warmth or respect.',
        dataRows: [
          ['Councilor offers tea in velvet tones while clerk posts evictions.', 'Exposes chilling bureaucratic cruelty masked by civilized ritual.', 'That offering tea signals genuine compassion or cluelessness.'],
          ['Sonia exhales in relief at a rival\'s slip, blushes, applauds longest.', 'Captures conflicted conscience catching and correcting ambition.', 'That applauding longest proves calculated flattery of judges.'],
          ['Foreman counts storm hours while pilot reads gull wings and shoals.', 'Opposes commercial extraction against attentive sea stewardship.', 'That counting hours proves deeper weather expertise.'],
        ],
        retrieval: [
          'Explain why polite, composed antagonists often feel more unsettling than loud bullies.',
          'Describe how a rapid sequence of two emotions (relief followed by shame) deepens characterization.',
          'Identify a nonverbal ritual that communicates respect without explicit praise.',
          'Show how pairing two observers of the same storm establishes contrasting values.',
        ],
        transfer: 'Whenever an MCQ offers an extreme label ("complete hatred," "pure generosity"), re-check the excerpt for understated nuance or mixed feeling.',
        check: {
          prompt: 'What makes a courteous, soft-spoken antagonist particularly effective in literary realism?',
          choices: [
            'Polite decorum sharpens moral unease by disguising systemic harm cleanly',
            'Calm speech prevents readers from noticing that any conflict exists onstage',
            'Gentle manners prove the figure plans to reverse harmful policies soon',
            'Refined antagonists always provide humorous contrast against noisy civic settings',
          ],
          answerIndex: 0,
          rationale: 'Contrast between refined hospitality and destructive action exposes how institutional cruelty often operates smoothly behind respectable etiquette.',
        },
      },
      {
        heading: 'Setting Shifts, Atmosphere, Juxtaposition, and Pacing',
        content: 'Settings in short fiction are dynamic: a cheerful noon lawn under bunting turns hollow after dusk when flags hang like unclaimed wet laundry; a character who stiffens in city crowds relaxes instantly on his home ridge. Writers pair those spatial shifts with controlled pacing—stretching four pages over snow-shovel scrapes before delivering a five-word verdict—or slipping unannounced memories into polite tea to enact psychological intrusion.',
        keyTerms: ['setting shift', 'pathetic fallacy', 'narrative pacing', 'temporal compression', 'framing echo'],
        examples: [
          'Boardwalk carousel lights blinking off into gray drizzle transforms summer festivity into wistful abandonment.',
          'Compressing five apprenticeship years into two sentences before spending ten pages on one interview spotlights the crucible.',
          'Echoing "The ferry left without him" at the close as "This time, he watched the ferry leave" marks newfound agency.',
        ],
        nonExamples: [
          'Treating weather cooling beside a tense negotiation as random meteorological trivia rather than atmospheric mirroring.',
          'Assuming long descriptive buildup before a sharp revelation represents weak pacing or filler.',
          'Overlooking how a character\'s physical posture (pinned elbows versus lengthened stride) reacts to changing spaces.',
        ],
        misconception: 'Learners sometimes think fast pacing is always superior; deliberate deceleration right before a blow is one of fiction\'s strongest suspense engines.',
        dataRows: [
          ['Sleet taps library glass and hearth dies as talks grow tense.', 'Mirrors cooling trust and rising friction via atmosphere.', 'That servants neglected their duty to stack firewood.'],
          ['Italicized wartime memory cuts unannounced into parlor tea.', 'Enacts intrusive trauma fracturing surface domestic calm.', 'That the narrator accidentally confused calendar dates.'],
          ['Bunting cheerful at noon hangs like unclaimed wet laundry at dusk.', 'Deflates public pageantry into hollow anticlimax.', 'That committees need waterproof holiday decorations.'],
        ],
        retrieval: [
          'Explain how time-of-day shifts in one location can invert emotional mood.',
          'Describe why stretching mundane sensory details magnifies a concise closing reveal.',
          'Compare temporal compression ("five years in two lines") with scenic expansion ("twenty minutes in ten pages").',
          'Show how changing one syntactic subject in a closing echo measures inner growth.',
        ],
        transfer: 'Notice sudden changes in paragraph length or time speed—when an author slows down dramatically, examine every sensory detail for thematic stakes.',
        check: {
          prompt: 'Why might a writer linger for pages over minor household sounds immediately before a five-word verdict?',
          choices: [
            'Prolonged delay builds tension so the concise blow lands sharply',
            'Detailed sensory descriptions prove the verdict carries minor dramatic consequence',
            'Slow opening rhythms help fill standard anthology magazine length requirements',
            'Extended descriptions distract readers so they forget earlier plot conflicts',
          ],
          answerIndex: 0,
          rationale: 'Decelerating narrative time suspends anticipation, creating stark contrast that maximizes the emotional force of the brief revelation.',
        },
      },
      {
        heading: 'Narrative Distance, Free Indirect Discourse, and Perspective Shifts',
        content: 'How close a narrator stands to characters transforms meaning. Through free indirect discourse ("Surely no sensible committee could overlook thirty years—could they?"), third-person prose absorbs a character\'s anxious idiom without quotation marks. Elsewhere, temporal distance lets an older first-person narrator reinterpret teenage misjudgment, omniscient shifts expose unjust suspicion immediately, or self-contradicting boasts alert readers to comic unreliability.',
        keyTerms: ['narrative distance', 'free indirect discourse', 'syntactic shift', 'dramatic irony', 'unreliable boast'],
        examples: [
          'Shifting from flowing childhood clauses to five-word fragments after a factory closes enacts shock in sentence rhythm.',
          'An adult narrator sorting Uncle Sal\'s recital clippings corrects what "At seventeen I thought" was indifference.',
          'Calling oneself "the calmest tenant" while timing a neighbor\'s piano with a stopwatch exposes obsessive unreliability.',
        ],
        nonExamples: [
          'Confusing free indirect discourse with the author\'s personal opinion rather than the character\'s unfiltered anxiety.',
          'Reading sarcastic concessions ("Of course Cousin Gideon deserved the desk... brought half-stale biscuits") literally.',
          'Assuming clipped sentence fragments automatically indicate hurried drafting rather than deliberate tonal shock.',
        ],
        misconception: 'Students often miss free indirect discourse because quotation marks vanish; watch for character-specific adverbs ("Surely"), rhetorical questions, and sudden colloquial bias inside third-person narration.',
        dataRows: [
          ['"Surely no sensible committee could overlook thirty years—could they?"', 'Fuses third-person voice with character\'s anxious inner defense.', 'That an omniscient narrator personally sits on the board.'],
          ['Omniscient cut shows accused courier nursing frostbitten hands.', 'Generates immediate dramatic irony and reader sympathy.', 'That cutting scenes breaks narrative unity awkwardly.'],
          ['Narrator claims utter calm while leaving three stopwatch notes.', 'Triggers comic irony through glaring behavioral self-contradiction.', 'That the neighbor clearly broke daytime noise laws.'],
        ],
        retrieval: [
          'Identify two textual markers that signal free indirect discourse inside third-person prose.',
          'Explain how retrospective distance between younger self and older narrator deepens irony or tenderness.',
          'Describe how shifting from long periodic sentences to terse fragments enacts emotional shock.',
          'Spot the contradiction that reveals an unreliable narrator posing as calm and fair.',
        ],
        transfer: 'When a third-person passage suddenly sounds defensive, smug, or panicked, ask whether free indirect discourse is channeling a character\'s own mind.',
        check: {
          prompt: 'What key textual effect does free indirect discourse create inside a third-person narrative?',
          choices: [
            'It channels a character\'s immediate inner phrasing without quotation marks',
            'It locks readers permanently outside every figure\'s private fears and biases',
            'It signals that the author speaks directly as an objective historian',
            'It requires alternating first-person pronouns alongside formal courtroom dialogue transcripts',
          ],
          answerIndex: 0,
          rationale: 'Free indirect discourse weaves a character\'s idioms, hesitations, and biases seamlessly into third-person syntax, creating intimate proximity and subtle irony.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Poetry II investigates how closed and open forms, line breaks, sound patterns, connotations, allusions, extended metaphors, and personification construct layered meaning and demand analytical commentary.',
    objective: 'Analyze poetic form, connotation, allusion, extended conceits, and personification, and craft precise commentary linking craft to theme.',
    sections: [
      {
        heading: 'Closed vs. Open Poetic Form, Line Breaks, Caesura, and Sound',
        content: 'Closed forms (sonnets, villanelles, metered quatrains) establish audible rules—so when a poem obeys them tightly or breaks them suddenly, the choice speaks loudly. Open-form poems rely equally on precision: margin indentation separates voices spatially, enjambment pulls motion across line edges like river current, hard mid-line caesuras enact guarded vigilance, and sound shifts from harsh plosives to gentle liquids or from slant rhyme to exact chime mirror emotional arcs.',
        keyTerms: ['closed form', 'open form', 'enjambment', 'caesura', 'slant vs. exact rhyme'],
        examples: [
          'Tight ABAB quatrains loosening into unrhymed lines upon boarding a coastal train enact liberation from confinement.',
          'Breaking "pull our names / away" across a line edge visually pulls the eye downstream with the current.',
          'A sonnet moving from unsettled slant rhymes ("root/quiet") to one closing exact chime ("seed/need") lands on quiet acceptance.',
        ],
        nonExamples: [
          'Claiming open-form (free verse) poems have "no structure," ignoring indentation, pacing, and line-break control.',
          'Labeling slant rhymes as "failed rhymes" instead of hearing their deliberate acoustic unease.',
          'Writing "the poet uses enjambment to make the poem flow smoothly" without checking the specific broken words.',
        ],
        misconception: 'Students often think closed form feels restrictive while open form feels random; both require deliberate formal alignment between line architecture and thematic meaning.',
        dataRows: [
          ['"Stop. Count the spoons. Lock the latch." (three period stops)', 'Heavy caesuras plus monosyllables enact taut vigilance.', 'That brief imperatives create dreamy bedtime rhythm.'],
          ['Villanelle repeats "The cliff gives back one pebble to the tide."', 'Cyclical refrain mirrors relentless, incremental erosion.', 'That repeating lines prevent thematic development.'],
          ['Harsh plosives ("gate slammed shut") vs. soft liquids ("willow trailed").', 'Matches consonant force directly to abrupt finality vs. drift.', 'That phonetic texture has zero link to imagery.'],
        ],
        retrieval: [
          'Explain how breaking a strict metrical pattern near a poem\'s close reinforces theme.',
          'Contrast the rhythmic effect of enjambment with end-stopped caesura.',
          'Describe how slant rhyme shifting to exact rhyme mirrors emotional resolution.',
          'Show how open-form margin indentation can dramatize two distinct voices.',
        ],
        transfer: 'Whenever a poem breaks its own rhythmic, rhyme, or visual pattern, pause there—form shifts almost always mark emotional pivots.',
        check: {
          prompt: 'How do deliberate slant rhymes transitioning into a single exact closing rhyme shape a lyric\'s mood?',
          choices: [
            'Acoustic unease gradually settles into earned, hushed resolution at closure',
            'Imperfect matches reveal limited vocabulary corrected hastily in the final line',
            'Exact rhymes erase every painful image built across the opening stanzas',
            'Slant pairings prove the writer rejected poetic traditions completely throughout composition',
          ],
          answerIndex: 0,
          rationale: 'Off-key slant rhymes embody tension or grief while a lone exact chime at the close delivers restrained sonic grounding without artificial cheerfulness.',
        },
      },
      {
        heading: 'Connotation, Allusion, Extended Metaphor, and Personification',
        content: 'Poetic compression thrives on connotation and shared cultural memory. Saying office towers "shed" clerks casts human workers as disposable byproducts; contrasting "frugal," "parsimonious," and "remembering the drought" reveals how word choice encodes empathy versus judgment. Allusions (Icarus\'s wax wings, Penelope\'s unraveling scarf, "no Noah") import vast narrative resonance in a single line, while extended metaphors, conceits, and personification sustain a controlling lens across entire stanzas.',
        keyTerms: ['connotation', 'allusion', 'extended metaphor', 'conceit', 'personification'],
        examples: [
          'Invoking Icarus\'s gleaming wax wings warns a proud engineer that intoxicating height precedes sudden fall.',
          'Recasting Penelope\'s unraveling scarf to stall modern creditors translates mythic patience into economic survival.',
          'Personifying history tracking red mud across a parlor rug shows sweeping public upheaval staining private memory.',
        ],
        nonExamples: [
          'Explaining an allusion by reciting an entire mythology summary without analyzing what it does in THIS poem.',
          'Ignoring how a poem playfully inverts or negates an allusion (such as "no Noah" dignifying ordinary neighbors).',
          'Treating personification ("October leans its shoulder") as literal physical intrusion by a human trespasser.',
        ],
        misconception: 'Learners sometimes think an allusion only works if the poet agrees with the original myth; poets frequently invert or scale down allusions to create poignant modern irony.',
        dataRows: [
          ['"Our argument is a cellar stair with three loose treads we step over."', 'Sustained metaphor depicts normalized, unrepaired resentment.', 'That the speakers are disputing literal carpentry bills.'],
          ['"Illness is a slow cartographer... maps every grain of cedar light."', 'Conceit pairs painful narrowing with sharpened small wonder.', 'That indoor patients should study geographic mapmaking.'],
          ['"Forgiveness is no fireworks... it is slow solder sealing a seam."', 'Negation + craft metaphor defines quiet, unapplauded repair.', 'That forgiveness requires literal metalworking skill.'],
        ],
        retrieval: [
          'Explain how one verb\'s connotation ("shed" vs. "released") changes a poem\'s attitude toward modern work.',
          'Show how adapting a classical allusion to modern life generates either irony or quiet dignity.',
          'Distinguish a brief single-line metaphor from a sustained extended conceit.',
          'Explain how domesticating an abstract force (like history or grief) via personification deepens intimacy.',
        ],
        transfer: 'When spotting an allusion, ask two questions: What does the source story bring in, AND how does this specific poem bend or update it?',
        check: {
          prompt: 'Why do poets sometimes negate a well-known mythic reference—such as declaring "no Noah" beside a rising levee?',
          choices: [
            'To strip away grand rescue and dignify humble collective labor',
            'To demonstrate superior historical accuracy over ancient religious narratives',
            'To confuse readers unfamiliar with classic Western flood stories',
            'To argue that mythic figures never belong inside modern free-verse lyrics',
          ],
          answerIndex: 0,
          rationale: 'Invoking and immediately setting aside a heroic archetype sharpens focus on ordinary, unglamorous human solidarity standing in its place.',
        },
      },
      {
        heading: 'Developing Commentary That Connects Poetic Craft to Meaning',
        content: 'Strong Poetry Analysis essays build a visible bridge: Claim -> Concise Embedded Quote -> Specific Unpacking of Craft -> Link to Theme. Instead of declaring "the poet alludes to Odysseus effectively," effective commentary explains HOW casting a subway ride as Odysseus\'s voyage blends comic exaggeration with affectionate respect for daily grit. Likewise, when arguing a tonal progression, pair evidence from both endpoints and revise wordy filler into crisp active verbs.',
        keyTerms: ['craft-to-meaning bridge', 'paired shift evidence', 'active analytical verbs', 'concise integration', 'line of reasoning'],
        examples: [
          'Unpacking "Winter edits the orchard down to bone" links pruning precision ("edits") and essential structure ("bone").',
          'Pairing Stanza 1\'s "jackhammers bruising" with Stanza 4\'s "brakes exhaling in choir" proves an acoustic shift.',
          'Writing "Sustaining the clockmaker conceit allows the speaker to weigh grief as a gear slipping out of time" achieves crisp control.',
        ],
        nonExamples: [
          'Reciting who Odysseus was in Greek history instead of interpreting the subway commuter metaphor.',
          'Supporting a claim about tonal change with two quotations pulled exclusively from Stanza 1.',
          'Padding commentary with "basically shows," "very effective," or "makes readers think deeply."',
        ],
        misconception: 'Students often assume explaining what a device IS ("winter cannot literally edit") counts as commentary; true commentary explains what interpretive insight the device GENERATES.',
        dataRows: [
          ['"This metaphor compares grief to broken gears, showing sadness."', 'Restates literal comparison vaguely without thematic depth.', 'That paraphrasing a metaphor fulfills commentary expectations.'],
          ['"Jagged breaks beneath calm diction expose concealed hesitation."', 'Advances a form-centered topic claim bridging backward and forward.', 'That topic sentences should merely announce stanza numbers.'],
          ['Pairing harsh opening sound with musical closing sound.', 'Substantiates both halves of a transformation thesis cleanly.', 'That quoting one stanza alone proves a full-poem shift.'],
        ],
        retrieval: [
          'Rewrite "The allusion to Odysseus is very effective" into a meaning-driven commentary sentence.',
          'Explain why proving an evolution in a poem requires paired evidence across distinct stanzas.',
          'List four strong analytical verbs (e.g., reframes, ironizes, juxtaposes, enacts) to replace "shows."',
          'Trim a wordy passive analysis sentence into tight active prose.',
        ],
        transfer: 'Audit every body paragraph with the "So What?" check: after every quotation, did you unpack at least two specific words or structural moves?',
        check: {
          prompt: 'Which evidence selection best substantiates a thesis claiming a poem shifts from alienation toward belonging?',
          choices: [
            'Contrasting quoted imagery drawn from both opening and closing stanzas',
            'Three vivid quotations clustered tightly inside the poem\'s tense opening lines',
            'A complete chronological paraphrase summarizing every visual detail in the middle',
            'Outside biographical notes describing where the writer lived during winter seasons',
          ],
          answerIndex: 0,
          rationale: 'Proving a shift requires textual evidence establishing both the starting emotional state and the transformed closing state so commentary can analyze the arc.',
        },
      },
    ],
  },
  {
    unit: 6,
    summary: 'Longer Fiction or Drama II examines character foils and shifting alliances, non-linear timelines and foreshadowing, unreliable narration and dramatic irony, and evolving symbols and motifs.',
    objective: 'Analyze foils, non-linear plot mechanics, narrative reliability, and dynamic symbolism across extended novels and plays.',
    sections: [
      {
        heading: 'Foil Characters, Changing Alliances, and Moral Complexity',
        content: 'In multi-act plays and novels, foil pairings clarify values by putting contrasting philosophies under identical pressure: two farmers losing land in the same flood—one suing neighbors in isolation, the other building a cooperative—reveal that catastrophe exposes character rather than dictating it. Alliances also evolve dynamically as shared crises turn superficial rivals into loyal defenders or force faithful subordinates to choose candid dissent over silent complicity.',
        keyTerms: ['moral foil', 'evolving alliance', 'candid dissent', 'implicit bias', 'parallel crisis'],
        examples: [
          'Cautious Dr. Vance urging replacement pumps complicates idealistic Nadia\'s rush without turning Vance into a villain.',
          'Steward Martin handing a falsified wage ledger to the magistrate marks conscience overriding habitual obedience.',
          'Judge Calder softening his voice and skipping questions for a boyhood friend exposes bias beneath professed neutrality.',
        ],
        nonExamples: [
          'Treating every foil character as an evil opposite rather than a reasonable counterweight illuminating trade-offs.',
          'Overlooking subtle behavioral exceptions (like skipping two questions) when a character boasts of strict impartiality.',
          'Assuming early hostility between two characters remains frozen after they endure a shared crisis together.',
        ],
        misconception: 'Students often define a foil as "good guy versus bad guy"; the richest literary foils pair two understandable values—such as preservation versus renewal, or urgency versus prudence.',
        dataRows: [
          ['Margot wraps old postcards; Isabel sells heirlooms for tutoring.', 'Contrasts reverent archival memory with active community renewal.', 'That Isabel hates her family or steals antique heirlooms.'],
          ['Chancellor tells King "I owe you truth sharper than flattery."', 'Redefines loyalty as principled candor rather than obedience.', 'That the chancellor threatens rebellion or wants to quit.'],
          ['Two flood victims choose bitter lawsuits vs. shared cooperative.', 'Isolates moral character by placing both under identical loss.', 'That one victim cared less about losing family farmland.'],
        ],
        retrieval: [
          'Explain how a pragmatic foil deepens a play without becoming a caricature villain.',
          'Trace how shared danger can transform surface rivalry into loyal solidarity.',
          'Identify subtle behavioral evidence showing hidden bias inside an authority figure.',
          'Compare two characters facing the same catastrophe to articulate a thematic claim.',
        ],
        transfer: 'On FRQ 3 prompts involving relationships, select a foil pair whose contrasting reactions to one shared crisis anchor your thesis.',
        check: {
          prompt: 'How does pairing two reasonable characters with opposite responses to a shared crisis enrich a novel?',
          choices: [
            'It illuminates ethical trade-offs rather than reducing conflict to simple melodrama',
            'It proves both figures share identical blind spots and moral weaknesses',
            'It speeds plot pacing by allowing readers to skip minor chapters',
            'It prevents audiences from forming any reasoned judgment about either stance',
          ],
          answerIndex: 0,
          rationale: 'When a foil represents a credible competing value, readers must grapple with real human trade-offs instead of watching flat heroes defeat obvious villains.',
        },
      },
      {
        heading: 'Non-Linear Plots, Flashbacks, Foreshadowing, and Delayed Exposition',
        content: 'Extended narratives manipulate time purposefully. Opening in medias res amid a stormy harbor before flashing back six months pairs urgency with causal discovery; interrupting a pen-in-hand signing moment with a grandmother\'s heroic memory heightens emotional stakes; planting a sticking boiler gauge inside an Act I toast seeds understated foreshadowing; and withholding crucial exposition until late implicates readers in hasty judgment, forcing a rich re-reading of earlier chapters.',
        keyTerms: ['in medias res', 'strategic flashback', 'foreshadowing', 'frame narrative', 'delayed exposition'],
        examples: [
          'Alternating 1924 botanical letters with 1998 notes on the same pressed ferns lets past mystery illuminate present identity.',
          'Transforming Uncle Victor\'s comic locked trunk into unpaid charity pledges in Act III produces sharp dramatic reversal.',
          'Withholding why a protagonist went into exile until Chapter 22 forces readers to reinterpret earlier "coldness."',
        ],
        nonExamples: [
          'Complaining that a flashback "interrupts the plot" instead of asking why it was placed at that exact crisis.',
          'Treating an early mechanical warning or frame-narrative keepsake as meaningless background chatter.',
          'Assuming non-linear structure weakens unity when dual timelines converge around shared symbols or consequences.',
        ],
        misconception: 'Learners sometimes view delayed exposition as unfair trickery; when well-crafted, delayed reveals enact the work\'s own theme of misread appearances.',
        dataRows: [
          ['Act I toast casually mentions a boiler gauge needle sticking at 90.', 'Plants understated foreshadowing raising dread beneath celebration.', 'That the playwright inserted random steam-engine trivia.'],
          ['Frame opens with elderly archivist handing a burned program to youth.', 'Anchors past passion in elegiac hindsight and shared stewardship.', 'That the student doubts the archivist\'s truthfulness.'],
          ['Chapter 22 reveals noble motive behind 21 chapters of "coldness."', 'Implicates readers in hasty judgment, enacting theme directly.', 'That earlier chapters become irrelevant after the twist.'],
        ],
        retrieval: [
          'Explain why interrupting a decisive climax with a brief flashback raises rather than lowers stakes.',
          'Describe how an early casual detail functions as foreshadowing in drama.',
          'Show how dual timelines converging around one physical artifact deepen thematic resonance.',
          'Explain how delayed exposition makes the reader experience a theme firsthand.',
        ],
        transfer: 'Whenever a passage flashes back or opens in medias res, ask: What emotional question does this exact ordering plant in the reader\'s mind?',
        check: {
          prompt: 'Why might a novelist withhold the true motive for a character\'s apparent coldness until late in the book?',
          choices: [
            'To make readers experience hasty misjudgment and re-evaluate earlier scenes',
            'Because drafting chronological character explanations early proves difficult in long books',
            'To render opening chapters disposable once the surprise explanation arrives finally',
            'Because late secrets guarantee every reader will sympathize with villains automatically',
          ],
          answerIndex: 0,
          rationale: 'Delayed exposition turns readers\' own premature assumptions into part of the thematic lesson, enriching earlier scenes upon re-examination.',
        },
      },
      {
        heading: 'Unreliable Narration, Dramatic Irony, and Dynamic Symbols',
        content: 'Unreliable narrators reveal truth through the cracks in their own accounts: boasting of "modest generosity" while mentioning fleeing nephews, rationalizing theft as a "security test" until bridge luck turns, or never quoting an opponent\'s single word. Naive child narrators generate poignant dramatic irony when readers see peril beneath playful descriptions. Alongside voice, strong symbols and motifs evolve dynamically—a garden wall shifting from shaded sanctuary to spiked exclusion—refusing flat one-word labels.',
        keyTerms: ['unreliable narrator', 'naive narrator', 'dramatic irony', 'dynamic symbol', 'recurring motif'],
        examples: [
          'A seven-year-old calling a midnight escape from uniformed men a "picnic" produces heartbreaking dramatic irony.',
          'Pairing a diplomat\'s boast of harmony with a visible upstage messenger holding an URGENT dispatch creates stage irony.',
          'Tracking a cracked brass compass from untouched drawer to silent gift to copper-wired repair charts gradual healing.',
        ],
        nonExamples: [
          'Taking a narrator\'s phrase "as anyone fair-minded would agree" as proof of objective reliability.',
          'Equating a recurring symbol rigidly to one static word ("keys = secrecy") without tracing how it complicates.',
          'Ignoring contradicting documents (like Clara\'s unedited diary) that dismantle an earlier narrator\'s bias.',
        ],
        misconception: 'Students often reduce symbols to dictionary codes ("water = rebirth"); in literature, a symbol\'s meaning comes strictly from how THIS text develops, tests, and transforms it.',
        dataRows: [
          ['Narrator calls theft "borrowing" until his gambling luck turns.', 'Exposes self-serving rationalization masking moral guilt.', 'That the narrator genuinely sought stronger parish locks.'],
          ['Whistleblower walks past tilted founder portrait everyone straightens.', 'Turns recurring deference motif into visual declaration of independence.', 'That the whistleblower has poor eyesight or careless posture.'],
          ['Dust and flaking gilt appear whenever the governor praises "progress."', 'Undercuts lofty official slogans with quiet sensory decay.', 'That the narrator simply prefers spotless courtrooms.'],
        ],
        retrieval: [
          'List three textual red flags that expose a self-deceiving unreliable narrator.',
          'Distinguish a naive child narrator\'s irony from a manipulative adult narrator\'s unreliability.',
          'Explain how visual staging onstage can generate dramatic irony against spoken boasts.',
          'Show why tracking a symbol across beginning, middle, and end beats a one-word label.',
        ],
        transfer: 'To analyze a symbol cleanly, complete a two-step arc: "Initially [object] represents [X], yet by the close it transforms into [Y]..."',
        check: {
          prompt: 'Which textual clue most reliably signals an adult narrator\'s defensive self-deception?',
          choices: [
            'Flattering boasts clashed directly against concrete reported actions or omissions',
            'Consistent use of first-person pronouns when describing personal family memories',
            'Vivid sensory imagery detailing neighborhood streets and weather patterns accurately',
            'Recounting past mistakes candidly while acknowledging competing viewpoints with fairness',
          ],
          answerIndex: 0,
          rationale: 'Unreliability emerges from verifiable friction inside the text—when boasts of kindness or fairness collide with reported behaviors, rationalizations, or silenced voices.',
        },
      },
    ],
  },
  {
    unit: 7,
    summary: 'Short Fiction III masters subtle epiphanies, environmental reflections of inner crisis, open or ironic resolutions, layered symbols, and nuanced, qualified literary claims.',
    objective: 'Evaluate subtle character epiphanies, shifting settings, suspenseful or open endings, and complex symbolism to craft nuanced prose analysis.',
    sections: [
      {
        heading: 'Dynamic Epiphanies, Static Foils, and Interior Setting Shifts',
        content: 'In mature short fiction, transformation rarely arrives as thunderous triumph. A stern clerk quietly stamping "APPROVED" upon seeing his sister\'s trembling signature, or an aging maestro whispering "she was right," signals quiet psychological turning points that feel deeply earned. Setting tracks these internal shifts intimately: when anxious dread gives way to resolve, the protagonist stops hearing buzzing bulbs and notices bright sparrows on the ledge; clearing river fog mirrors dissolving estrangement.',
        keyTerms: ['epiphany', 'restrained change', 'perceptual setting shift', 'psychological realism', 'static contrast'],
        examples: [
          'Opening a curtained window two inches can mark a credible, moving crack in years of entrenched isolation.',
          'Carmen feeling hollow upon finally winning an apology exposes how anger had served as her last bridge to kin.',
          'Stepping from cardamom-scented home warmth into a gleaming glass lobby triggers Reza\'s tucked frayed cuffs.',
        ],
        nonExamples: [
          'Dismissing a quiet closing gesture as "no change" simply because the character does not deliver a dramatic speech.',
          'Assuming a literal environmental event (like sparrows landing) caused the epiphany rather than reflecting widened perception.',
          'Ignoring how silent hospitality (sliding the last roasted fig) expresses tenderness around unspeakable grief.',
        ],
        misconception: 'Students sometimes expect short-story epiphanies to solve every problem neatly; often an epiphany simply strips away an illusion and leaves the character facing hard truth honestly.',
        dataRows: [
          ['Widow rehearses old boundary grudges while neighbors rebuild roofs.', 'Static rigidity sharpens contrast against communal renewal.', 'That her street escaped storm damage completely.'],
          ['Farmer walks gently on dry clay until autumn rain restores his stride.', 'Portrays near-bodily empathetic kinship with the landscape.', 'That his boots had worn too thin for dry soil.'],
          ['Estranged brothers confront each other amid loud train announcements.', 'Clacking departures heighten time pressure and fractured speech.', 'That passing commuters will step in to resolve their feud.'],
        ],
        retrieval: [
          'Explain why a small behavioral shift often carries stronger realism than grand melodrama.',
          'Describe how an epiphany can bring unsettling self-knowledge rather than simple cheer.',
          'Show how changing which environmental details a character notices tracks inner conflict.',
          'Explain how a bustling public setting (like a train concourse) can intensify private alienation.',
        ],
        transfer: 'On Prose Fiction FRQ 2 passages, watch the final paragraph closely for one restrained physical gesture or perceptual shift signaling an inner turn.',
        check: {
          prompt: 'Why can a modest closing gesture—such as unbolting a shutter slightly—carry deep weight in short fiction?',
          choices: [
            'Restrained action respects psychological realism while signaling an authentic opening crack',
            'Short narratives lack enough room to portray decisive emotional turning points',
            'Small outward behaviors assure readers that lingering family conflicts have ended',
            'Subtle movements hide thematic claims so interpretations stay purely mysterious',
          ],
          answerIndex: 0,
          rationale: 'Entrenched habits seldom vanish overnight; a small, concrete shift honors human plausibility while unmistakably marking the beginning of inward change.',
        },
      },
      {
        heading: 'Suspenseful Pacing, Open Endings, and Ironic Reframing',
        content: 'Short-story endings derive much of their power from architectural control. Slowing down right at a literal doorknob intensifies suspense; shifting into clipped one-sentence paragraphs during a storm rescue accelerates urgency; repeating an opening truism ("The mail boat never missed Tuesday") over an empty dusk horizon inverts comfort into heartbreak. Open endings—holding both passport and garden shears at dawn—preserve authentic tension instead of imposing tidy formulas.',
        keyTerms: ['threshold suspense', 'open ending', 'circular ironic refrain', 'accelerated pacing', 'elegiac drop'],
        examples: [
          'Pausing two paragraphs on wallpaper and clock ticks while Miriam reaches for a doorknob stretches anticipation.',
          'Dropping from a thunderous choir crescendo to one unlit candle\'s grey smoke ribbon creates a hushed elegiac close.',
          'Nadia finding her grandfather\'s watch inside her own coat turns an external search into tender grief recognition.',
        ],
        nonExamples: [
          'Criticizing an ambiguous open ending as "unfinished" or claiming the author could not choose an outcome.',
          'Misreading an ironic closing repeat of the opening line as proof that nothing changed.',
          'Dismissing rapid "Then... Then..." fragments during crisis as repetitive student-level vocabulary.',
        ],
        misconception: 'Learners often assume a story must declare a winner or tidy moral lesson to be complete; deliberate suspension at the close invites readers to carry the dilemma forward.',
        dataRows: [
          ['Heroine holds passport and mother\'s garden shears equally at dawn.', 'Preserves balanced weight of ambition versus rooted home ties.', 'That she definitely threw her passport aside to stay.'],
          ['"The mail boat never missed Tuesday" repeated beside empty horizon.', 'Context inverts opening comfort into stark ironic disruption.', 'That the boat arrived safely shortly after sunset.'],
          ['Short breathless "Then..." paragraphs rush through storm rescue.', 'Accelerates syntactic tempo to enact urgent physical survival.', 'That repeated conjunctions signal weak prose craft.'],
        ],
        retrieval: [
          'Explain how stalling right at a physical doorway amplifies narrative suspense.',
          'Describe how repeating an identical opening sentence at the end can completely invert its tone.',
          'Show why an open ending with paired symbolic props enhances thematic complexity.',
          'Contrast the pacing effect of long reflective clauses against rapid one-sentence paragraphs.',
        ],
        transfer: 'Compare a short story\'s first sentence directly against its final sentence—echoes and inversions there frequently unlock the entire theme.',
        check: {
          prompt: 'What interpretive effect does an open ending balancing two opposing symbolic objects typically accomplish?',
          choices: [
            'It honors enduring complexity rather than forcing neat, artificial closure',
            'It proves the narrative lacked sufficient planning prior to final publication',
            'It confirms the central character abandoned both competing paths immediately',
            'It prevents essays from building a defensible, evidence-backed thesis statement',
          ],
          answerIndex: 0,
          rationale: 'Ending in calibrated suspension keeps competing human values alive, inviting readers to contemplate tension rather than reducing it to a simplistic resolution.',
        },
      },
      {
        heading: 'Complex Symbols, Situational Irony, and Nuanced Prose Arguments',
        content: 'Mature short fiction layers contradiction inside single objects and events: a worn brass thimble bearing forty years of smooth mending plus one dent from hurried flight fuses devotion and displacement; a bronze plaque honoring "the woods" atop faux-pine veneers built by clearing real forest delivers stinging situational irony. Sophisticated prose arguments mirror this nuance through subordinate concessions ("Although..."), dual-sided evidence, and synthesizing conclusions.',
        keyTerms: ['layered symbol', 'situational irony', 'subordinate concession', 'qualified claim', 'synthesizing conclusion'],
        examples: [
          'A caged canary hesitating at an open latch shows captivity rewiring instinct until safety mimics confinement.',
          'Thesis: "Although keeping the bookshop threatens financial independence, Mira\'s refusal exposes memory\'s non-market worth."',
          'Supporting "partial, fragile forgiveness" requires pairing one warm detail with one guarded detail from the closing scene.',
        ],
        nonExamples: [
          'Reducing a complex bird symbol to a flat equation ("canary = scared protagonist") without exploring paradox.',
          'Ending an essay with "In conclusion, the author used setting, diction, and symbolism effectively throughout."',
          'Omitting guarded or painful details so an essay can claim tidy, spotless reconciliation.',
        ],
        misconception: 'Students often think qualifying an interpretation makes a thesis sound weak; in AP Literary Argumentation, acknowledging textual tension ("Although X, Y") is a hallmark of sophistication.',
        dataRows: [
          ['Bronze plaque "HOMAGE TO THE WOODS" in faux-pine showroom.', 'Exposes biting situational irony between slogan and destruction.', 'That developers practiced sustainable forest conservation.'],
          ['"Although relief follows debt sales, guilt marks unpayable cost."', 'Subordinate concession captures nuanced emotional doubleness.', 'That qualified theses sit on the fence without taking a stance.'],
          ['Closing sentence weighs how loyalty both sustains and constrains.', 'Synthesizes thematic tension freshly without copying the intro.', 'That conclusions should paste earlier thesis phrasing verbatim.'],
        ],
        retrieval: [
          'Show how one physical object can carry two contrasting emotional histories simultaneously.',
          'Distinguish situational irony from verbal irony using an original literary example.',
          'Draft a subordinate-clause ("Although...") thesis capturing competing emotions in a story.',
          'Explain what evidence pairing is required to defend a qualified claim about partial healing.',
        ],
        transfer: 'Upgrade flat single-note theses with the tension frame: "Although [surface pressure/cost], [craft choice] reveals [deeper, competing human truth]."',
        check: {
          prompt: 'Why do nuanced literary theses frequently open with a subordinate concession such as "Although..."?',
          choices: [
            'To hold competing textual tensions together while advancing a clear claim',
            'To avoid committing to an arguable interpretation in ambiguous passages',
            'To satisfy mandatory grammatical formulas required across academic essays',
            'To lengthen opening paragraphs before introducing specific textual evidence later',
          ],
          answerIndex: 0,
          rationale: 'A subordinate concession acknowledges complicating evidence directly and positions the main clause to deliver a sharper, more authoritative interpretive synthesis.',
        },
      },
    ],
  },
  {
    unit: 8,
    summary: 'Poetry III tackles structural voltas and isolated-line fractures, paradox and verbal irony, intricate metaphysical conceits and complex symbols, and qualified interpretations handling poetic ambiguity.',
    objective: 'Analyze poetic turns, paradox, irony, intricate conceits, and ambiguity, and write qualified, concise poetry arguments.',
    sections: [
      {
        heading: 'Volta Turns, Pronoun/Mood Shifts, and Visual Isolation',
        content: 'Complex poems rarely hold one flat note from line one to the close. A classic sonnet volta at Line 9 ("Yet beneath the orchard fence...") turns autumn celebration toward February\'s stark memory; rhetorical questions give way to quiet rain tapping shingles; intimate second-person "you" cools into distant "the traveler"; or four orderly stanzas shatter into a single isolated line surrounded by white space as raw grief breaks composed restraint.',
        keyTerms: ['volta (turn)', 'pronoun shift', 'grammatical mood shift', 'alternating counterpoint', 'white-space isolation'],
        examples: [
          'Shifting from carpentry imperatives ("Measure... Square...") to subjunctive blessing ("May whoever shelters...") elevates craft to grace.',
          'Alternating gilded museum portraits with a smudged recipe thumbprint continuously dignifies everyday familial intimacy.',
          'Isolating "Your coat still holds the shape of your shoulders" on its own line strips away formal cushioning around grief.',
        ],
        nonExamples: [
          'Missing a quiet shift simply because the poem lacks an explicit conjunction like "However" or "Yet."',
          'Treating a pronoun shift from "you" to "the traveler" as careless grammatical inconsistency.',
          'Assuming a poem\'s opening mood automatically governs its closing stanza without tracking structural turns.',
        ],
        misconception: 'Students often look for a volta only in traditional fourteen-line sonnets; tonal, grammatical, and visual turns drive virtually every complex lyric poem.',
        dataRows: [
          ['Line 9 pivots from crisp apples to "how long February stays."', 'Executes classic volta reframing abundance under winter memory.', 'That Line 9 drifts accidentally into root-cellar trivia.'],
          ['Urgent rhetorical questions yield to "Rain taps one cedar shingle."', 'Surrenders anxious interrogation for humble sensory attention.', 'That the speaker forgot the opening stanza\'s questions.'],
          ['Child chalks crooked comet across war general\'s statue shadow.', 'Opposes rigid martial permanence with fleeting imaginative play.', 'That the poem argues for stricter monument policing.'],
        ],
        retrieval: [
          'Identify four kinds of structural turns a poem can execute (conjunction, question-to-observation, pronoun, visual break).',
          'Explain how moving from imperative commands to subjunctive blessing shifts tone.',
          'Describe the psychological effect of isolating one unadorned line amid white space.',
          'Explain why alternating stanzas between two worlds strengthens implied contrast.',
        ],
        transfer: 'Map every complex poem into "Before the Turn" and "After the Turn" in the margin before drafting a Poetry Analysis thesis.',
        check: {
          prompt: 'What shift in tone typically occurs when a lyric pivots from intimate second person ("you") to distanced third person?',
          choices: [
            'Immediate emotional closeness cools into detached or receding remembrance',
            'The speaker accidentally introduces an unrelated stranger mid-stanza carelessly',
            'Direct reunion restores warm conversation between estranged lifelong friends',
            'Formal grammar rules forbid using second-person pronouns inside closing couplets',
          ],
          answerIndex: 0,
          rationale: 'Stepping back from addressing "you" to naming "the traveler" grammatically enacts emotional withdrawal as vivid presence recedes into memory.',
        },
      },
      {
        heading: 'Paradox, Ambiguity, Verbal Irony, and Complex Conceits',
        content: 'Great poetry thrives on tension language cannot flatten: "declared a polite war on every honest question" (paradox), signing a parting letter "Yours" to mean both "still belonging" and "no longer mine" (productive ambiguity), or quoting "reclaimed land" beneath circling displaced herons (stinging verbal irony). Intricate conceits—such as comparing friendship to an antique astrolabe or language to a borrowed rope bridge—sustain surprising intellectual parallels that hold fragility and trust together.',
        keyTerms: ['paradox', 'productive ambiguity', 'verbal irony', 'metaphysical conceit', 'dual-edged symbol'],
        examples: [
          'Calling winter "kind" for leaving abundant leisure to count dwindling coal uses dry understatement against hardship.',
          'A blind piano tuner hearing a "hairline tremble" bright lamps miss reworks the classic sight-versus-insight paradox.',
          'An iron anchor saving a ship in Stanza 1 yet trapping a rusted hull in Stanza 3 embodies protective security turned inertia.',
        ],
        nonExamples: [
          'Dismissing paradoxical or ambiguous lines as "confusing" rather than analyzing the dual truth they compress.',
          'Reading wry political irony ("brighter horizon" revealing empty hills after a factory closes) as sincere praise.',
          'Treating a dual-edged symbol as an authorial contradiction instead of intentional thematic depth.',
        ],
        misconception: 'Learners sometimes think ambiguity means "anything goes"; true poetic ambiguity holds two specific, textually grounded meanings in deliberate tension.',
        dataRows: [
          ['"My father left me nothing / except stubborn patience..."', 'Paradox elevates moral legacy over material poverty.', 'That the speaker complains bitterly about zero estate.'],
          ['Headline calls drained marsh "reclaimed land" as herons circle.', 'Ironizes bureaucratic prefix "re-" exposing ecological seizure.', 'That the speaker applauds developers draining floods.'],
          ['"Like Sisyphus—except my boulder is a Tuesday laundry basket."', 'Scales myth wryly down, then redeems routine via sunset pause.', 'That household chores exceed ancient mythic torment.'],
        ],
        retrieval: [
          'Explain how a paradox uncovers a sharper psychological truth than a plain literal sentence.',
          'Distinguish productive textual ambiguity from unsupported reader guesswork.',
          'Trace how one symbol (like an anchor) can embody opposing meanings across two stanzas.',
          'Explain what distinguishes an intricate conceit from a passing one-word simile.',
        ],
        transfer: 'Whenever a poem puts quotation marks around an official phrase ("brighter horizon," "reclaimed land"), expect sharp irony interrogating that wording.',
        check: {
          prompt: 'What distinguishes a sustained poetic conceit from an ordinary passing comparison?',
          choices: [
            'It extends an unexpected, intricate parallel across several linked details',
            'It relies on familiar seasonal clichés recognizable within two brief words',
            'It avoids figurative transfer by reporting historical trades literally',
            'It eliminates emotional resonance in favor of purely humorous wordplay',
          ],
          answerIndex: 0,
          rationale: 'A conceit develops a surprising conceptual pairing—like friendship as an astrolabe—across multiple interconnected traits to illuminate complex thought and feeling.',
        },
      },
      {
        heading: 'Qualifying Poetic Readings and Polishing Analytical Economy',
        content: 'Advanced Poetry Analysis refuses to cherry-pick around inconvenient lines. If Stanzas 1-2 radiate nostalgia for a stone bridge while Stanza 3 notes widening frost cracks, a mature essay qualifies its thesis to unite reverence with sober awareness of decay. Similarly, recognizing when irony recoils onto the speaker himself, weighing two textually grounded readings of an ambiguous close, and trimming verbose passive padding into crisp active prose elevate writing from competent to compelling.',
        keyTerms: ['qualified interpretation', 'complicating detail', 'self-directed irony', 'textual ambiguity analysis', 'prose economy'],
        examples: [
          'Integrating frost cracks into a nostalgia essay shows tender affection coexisting with honest recognition of mortality.',
          'Contrasting a narrator\'s smirk at a slow watchmaker with his own inaccurate watch proves irony turns back on impatience.',
          'Revising "makes the choice to metaphorically describe" into "By recasting grief as a \'stubborn tide,\' the speaker..." sharpens authority.',
        ],
        nonExamples: [
          'Deleting or ignoring Stanza 3 because its darker detail complicates a neat "pure nostalgia" thesis.',
          'Claiming poetry is purely subjective so any personal guess works without quoting lines.',
          'Bloating commentary with "in order to show the reader that" and "really strong figurative comparison."',
        ],
        misconception: 'Students sometimes worry that discussing a complicating line undermines their essay; addressing tension directly makes an interpretation far more persuasive and resilient.',
        dataRows: [
          ['"While couplets suggest neat certainty, mid-line pauses expose strain."', 'Concession-claim structure unites contrasting formal signals.', 'That form essays must treat all devices as matching one mood.'],
          ['Weighing two evidence-backed readings of an ambiguous closing image.', 'Demonstrates mature literary judgment honoring textual richness.', 'That ambiguity forbids advancing any overarching thesis.'],
          ['"Recasting grief as a stubborn tide strips finality and honors return."', 'Tight active verbs deliver crisp, authoritative prose economy.', 'That longer, wordier sentences sound more academically sophisticated.'],
        ],
        retrieval: [
          'Explain how to integrate a darker third stanza into an essay about nostalgic longing.',
          'Describe how a poem can quietly direct irony back onto its own speaker.',
          'Show how to weigh two grounded interpretations without collapsing into "every guess is equal."',
          'Cut ten unnecessary words from a bloated analytical sentence while sharpening its verbs.',
        ],
        transfer: 'Before finishing any Poetry Analysis draft, hunt for the single line that resists your thesis—and weave it into your argument.',
        check: {
          prompt: 'How should an analytical essay respond when a poem\'s final stanza complicates its opening mood?',
          choices: [
            'Qualify the thesis to integrate both opposing signals into richer meaning',
            'Omit the final lines so earlier evidence remains neat and unified',
            'Abandon the opening stanzas and argue only the closing mood matters',
            'State that contradictory stanzas prevent readers from forming any reasoned claim',
          ],
          answerIndex: 0,
          rationale: 'Engaging complicating lines directly shows thorough close reading and yields a nuanced thesis that accounts for the entire poem rather than part of it.',
        },
      },
    ],
  },
  {
    unit: 9,
    summary: 'Longer Fiction or Drama III synthesizes everything across full-scale works: morally ambiguous arcs, split-stage or unresolved dramatic structures, polyphonic competing voices, and capstone FRQ 3 Literary Argument.',
    objective: 'Evaluate ambiguous character arcs, complex dramatic/novel structures, and competing narrative voices to compose sophisticated whole-work literary arguments.',
    sections: [
      {
        heading: 'Morally Ambiguous Arcs, Inherited Patterns, and Tragic Complexity',
        content: 'Capstone novels and plays resist easy heroes and tidy morals. A preservationist saves a beloved theater only by signing a deal that displaces neighboring shops; a father who swore never to resemble his stern parent freezes mid-turn locking his son\'s sketchbooks; a revolutionary who opened granaries ends by hiring guards while his sister quietly feeds strangers. Complex tragic figures remain compelling precisely because their failures spring from recognizable human loves, fears, and loyalties.',
        keyTerms: ['moral ambiguity', 'inherited pattern', 'role reversal', 'tragic complexity', 'qualified autonomy'],
        examples: [
          'A witness admitting "I broke one clean rule to keep a cleaner justice alive" holds legal guilt and moral equity in tension.',
          'Mother ("bend like reeds") versus Son ("reeds never built a levee") crystallizes generational survival ethics.',
          'Tessa choosing a modest mapmaking loft yet sometimes wondering what she gave up honors autonomy\'s honest cost.',
        ],
        nonExamples: [
          'Forcing an ambiguous protagonist into a simplistic "good hero" or "bad villain" binary.',
          'Claiming a character\'s lingering doubts prove she made a foolish mistake rather than capturing human honesty.',
          'Ignoring how power subtly transforms idealistic reformers across Acts I through V.',
        ],
        misconception: 'Students often assume moral ambiguity means a work has no ethical vision; on the contrary, exploring tangled trade-offs demands sharper moral inquiry than tidy fables.',
        dataRows: [
          ['Architect saves theater via deal displacing three bakeries.', 'Portrays tangled institutional trade-offs resisting spotless heroism.', 'That she secretly wished the theater demolished from Act I.'],
          ['Marcus freezes mid-turn locking away his son\'s sketchbooks.', 'Dramatizes painful recognition of unconsciously inherited control.', 'That he effortlessly escaped his father\'s parenting legacy.'],
          ['Revolutionary posts guards while once-cautious sister feeds travelers.', 'Uses crossed arcs to critique power corrupting grand ideals.', 'That both siblings shared identical authoritarian values.'],
        ],
        retrieval: [
          'Explain why morally flawed protagonists remain sympathetic in extended tragedies.',
          'Trace how a role reversal between two characters illustrates the corrupting weight of power.',
          'Describe how a generational dialogue can dramatize competing philosophies of survival.',
          'Show why an ending pairing chosen independence with quiet nostalgia feels nuanced.',
        ],
        transfer: 'For FRQ 3 prompts on ambition, loyalty, or idealism, choose a morally complex character whose strengths and blind spots grow from the same root.',
        check: {
          prompt: 'Why do complex tragic protagonists retain reader empathy despite committing serious ethical errors?',
          choices: [
            'Their failures grow organically from recognizable loyalties, fears, or hopes',
            'Extended tragedies shield central figures from suffering realistic moral consequences',
            'Serious mistakes occur mostly inside minor comic subplots offstage',
            'Readers naturally forgive any wrongdoing committed by charismatic aristocrats',
          ],
          answerIndex: 0,
          rationale: 'Rooting tragic flaws in deeply human motives—like protecting kin or guarding dignity—sustains compassionate understanding alongside clear-eyed critique.',
        },
      },
      {
        heading: 'Dramatic Structure, Subplots, Unresolved Endings, and Polyphony',
        content: 'Large-scale narrative architecture orchestrates multiple voices and spaces at once. Split-stage cross-cutting forces audiences to witness financiers toasting a merger alongside depot families packing trunks simultaneously; epilogues and codas qualify official victories (a signed treaty beside a still-mined border river) or temper tragedy with quiet continuity (a new apprentice sharpening a worn chisel). Polyphonic multi-narrator novels and collective "we" voices reveal how social position shapes memory and complicity.',
        keyTerms: ['split-stage juxtaposition', 'qualified epilogue', 'polyphonic narration', 'epistolary irony', 'collective voice'],
        examples: [
          'Bailiffs arguing comically over a stray umbrella parodies the main plot\'s stern legal battle over property.',
          'Bookending a five-act play around one dining table—bright homecoming to one empty angled chair—measures loss visually.',
          'A quiet archival footnote correcting a charismatic narrator\'s heroic date destabilizes self-mythologizing memory.',
        ],
        nonExamples: [
          'Dismissing a comic subplot or coda as tacked-on filler rather than thematic counterpoint.',
          'Assuming a multi-narrator novel with no omniscient referee is disorganized rather than purposefully dialogic.',
          'Reading a village\'s collective "we told ourselves she preferred solitude" as neutral fact rather than self-excusing guilt.',
        ],
        misconception: 'Learners sometimes expect final chapters to tie every loose thread; epilogues and unresolved endings often deliver the sharpest thematic challenge by looking past formal ceremonies.',
        dataRows: [
          ['Signed marble treaty followed by ferryman crossing mined river.', 'Qualifies state ceremony by spotlighting lingering ordinary peril.', 'That signing paper instantly cleared every border hazard.'],
          ['Uncle\'s smug letters paired with ward\'s countdown to twenty-one.', 'Creates stark epistolary irony exposing paternalistic blindness.', 'That postal clerks accidentally swapped unrelated envelopes.'],
          ['Chorus of Elders ("walls protect") vs. Messenger ("walls trap flood").', 'Frames genuine philosophical clash rather than simple villains.', 'That the exchange is casual weather small talk.'],
        ],
        retrieval: [
          'Explain how split-stage cross-cutting links distant institutional choices to domestic harm.',
          'Describe how a closing visual echo of Act I summarizes five acts of loss cleanly.',
          'Show how polyphonic narration compels readers to weigh situated perspectives.',
          'Explain how a collective "we" narrator exposes communal complicity.',
        ],
        transfer: 'In extended drama and multi-voice novels, ask WHOSE voice is heard, WHOSE is muted, and WHAT structural juxtaposition exposes the gap.',
        check: {
          prompt: 'What thematic function does a multi-narrator novel with no omniscient arbiter most strongly serve?',
          choices: [
            'It shows how social position and loyalty filter contested truth',
            'It proves every character fabricated events deliberately to mislead readers',
            'It prevents audiences from tracking basic chronology across major crises',
            'It elevates the opening speaker quickly as the sole trustworthy historian',
          ],
          answerIndex: 0,
          rationale: 'Placing competing situated accounts side by side without an all-knowing judge invites readers to weigh perspective, bias, and partial truth actively.',
        },
      },
      {
        heading: 'Synthesizing Whole-Work Literary Arguments (FRQ 3 Mastery)',
        content: 'The capstone AP English Literature skill is writing a cohesive Literary Argument without the book open beside you. Anchor your essay in a defensible, nuanced thesis tying a specific character struggle, setting, or structural pattern to the "meaning of the work as a whole." Support each body paragraph with accurately recalled pivotal scenes and symbolic shifts—never fabricated quotation marks—build evolving conceptual transitions, engage a plausible alternative reading when appropriate, and close with lucid thematic synthesis.',
        keyTerms: ['meaning of the work as a whole', 'accurate scene recall', 'conceptual progression', 'alternative reading', 'authoritative synthesis'],
        examples: [
          'Thesis: "Although concealment initially shields him from reprisal, secrecy corrodes trust until survival feels like exile."',
          'Evolution claim: "Once forged deeds appear inside those leather volumes, the library shifts from refinement to dispossession."',
          'Closing prose: "Letting the empty chair and dimming hearth carry the verdict: power won by silencing kin leaves only an echo."',
        ],
        nonExamples: [
          'Inventing quotation marks around guessed dialogue to look scholarly on a closed-book FRQ 3 essay.',
          'Substituting real-world moral platitudes ("secrets are always bad for people") for specific literary analysis.',
          'Ending paragraphs mechanically with "This relates back to the prompt about ambition."',
        ],
        misconception: 'Students sometimes panic on FRQ 3 because they cannot remember word-for-word quotations; vivid, accurately recalled scenes, interactions, and structural contrasts earn top evidence scores.',
        dataRows: [
          ['Fabricating quotes vs. analyzing specific recalled pivotal scenes.', 'Accurate concrete scene analysis builds trustworthy textual proof.', 'That unverified guessed quotes impress exam readers.'],
          ['Weighing whether an ending marks defeat or hard-won integrity.', 'Engaging credible counter-readings deepens interpretive rigor.', 'That acknowledging tension weakens your primary thesis.'],
          ['Linking a character\'s dilemma to broader institutional critique.', 'Connects local scenes to the meaning of the work as a whole.', 'That summarizing the next two chapters proves whole-work meaning.'],
        ],
        retrieval: [
          'Draft a two-clause FRQ 3 thesis connecting a character\'s choice to whole-work meaning.',
          'Explain why accurate scene recall beats guessed quotation marks on closed-book essays.',
          'Demonstrate how to engage a plausible alternative reading without abandoning your thesis.',
          'Revise a mechanical "relates back to the prompt" closing line into resonant synthesis.',
        ],
        transfer: 'Before writing FRQ 3, spend 5 minutes jotting: (1) Tension Thesis, (2) Early Scene, (3) Turning-Point Complication, (4) Closing Echo -> Whole-Work Meaning.',
        check: {
          prompt: 'What type of textual evidence works most reliably in a closed-book Literary Argument essay?',
          choices: [
            'Accurately recalled pivotal scenes, character shifts, and recurring symbols analyzed closely',
            'Reconstructed quotation marks around approximate dialogue memorized loosely months earlier',
            'Broad life maxims confirming that universal human struggles recur across centuries',
            'Exhaustive chapter lists naming minor household staff in strict sequential order',
          ],
          answerIndex: 0,
          rationale: 'Concrete, accurately recounted moments, turning points, and symbolic patterns supply verifiable textual proof without risking misquoted dialogue.',
        },
      },
    ],
  },
];

function buildApelitDiagrams(chapters) {
  const diagramSpecs = [
    {
      unit: 1,
      title: 'Short Fiction Close-Reading Flow: Details to Defensible Claim',
      subtitle: 'Tracing gesture, setting, sequence, and POV into an arguable claim',
      nodes: [
        { id: 'n1', label: '1. Concrete Details', detail: 'Spot revealing character gestures, possessions, and sensory setting cues.' },
        { id: 'n2', label: '2. Plot & Conflict', detail: 'Examine event ordering, inciting disruptions, and internal vs. social tension.' },
        { id: 'n3', label: '3. Narrative Filter', detail: 'Assess how POV, distance, and diction shape what readers see and judge.' },
        { id: 'n4', label: '4. Literary Claim', detail: 'Unite embedded evidence and commentary into an arguable interpretive thesis.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'grounds tension' },
        { from: 'n2', to: 'n3', label: 'filtered through voice' },
        { from: 'n3', to: 'n4', label: 'anchors claim' },
      ],
    },
    {
      unit: 2,
      title: 'Poetry I Reading Arc: Speaker, Form & Figurative Meaning',
      subtitle: 'Moving from dramatic voice through stanza structure to metaphor analysis',
      nodes: [
        { id: 'n1', label: '1. Dramatic Situation', detail: 'Identify speaker persona, implied addressee, and triggering occasion.' },
        { id: 'n2', label: '2. Structural Shifts', detail: 'Track stanza contrasts, broken refrains, parallel syntax, and pivot words.' },
        { id: 'n3', label: '3. Figurative Transfer', detail: 'Unpack connotations inside imagery, similes, and controlling metaphors.' },
        { id: 'n4', label: '4. Paired Evidence', detail: 'Prove shifts or tension with concise quotations from both sides of the turn.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'shapes pacing' },
        { from: 'n2', to: 'n3', label: 'sharpens imagery' },
        { from: 'n3', to: 'n4', label: 'proves interpretation' },
      ],
    },
    {
      unit: 3,
      title: 'Extended Work Arc: Motives, Turning Points & Line of Reasoning',
      subtitle: 'Mapping multi-act development into non-summary literary argument',
      nodes: [
        { id: 'n1', label: '1. Character & Setting', detail: 'Read motives, stage subtext, and spaces encoding social hierarchy.' },
        { id: 'n2', label: '2. Midpoint Reversal', detail: 'Locate pivotal disclosures and parallel subplots testing core loyalties.' },
        { id: 'n3', label: '3. Growth or Stasis', detail: 'Measure final transformation or entrenched rigidity against Act I echoes.' },
        { id: 'n4', label: '4. Line of Reasoning', detail: 'Connect 2-3 pivotal scenes via conceptual transitions rather than plot retelling.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'escalates stakes' },
        { from: 'n2', to: 'n3', label: 'tests values' },
        { from: 'n3', to: 'n4', label: 'builds thesis' },
      ],
    },
    {
      unit: 4,
      title: 'Short Fiction II Craft Matrix: Foils, Atmosphere & Distance',
      subtitle: 'Connecting relational contrast, pacing shifts, and free indirect voice',
      nodes: [
        { id: 'n1', label: '1. Foil & Subtext', detail: 'Contrast polished antagonism or silent rituals against spoken surface.' },
        { id: 'n2', label: '2. Atmospheric Shift', detail: 'Track time-of-day, weather, or spatial transitions mirroring mood.' },
        { id: 'n3', label: '3. Pacing & Syntax', detail: 'Note scenic expansion, compression, and framing sentence echoes.' },
        { id: 'n4', label: '4. Distance & Irony', detail: 'Spot free indirect discourse, hindsight shifts, and self-contradicting boasts.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'framed by space' },
        { from: 'n2', to: 'n3', label: 'timed for impact' },
        { from: 'n3', to: 'n4', label: 'reveals irony' },
      ],
    },
    {
      unit: 5,
      title: 'Poetry II Craft-to-Meaning Engine: Form, Allusion & Conceit',
      subtitle: 'Bridging prosody, connotation, and sustained metaphors into commentary',
      nodes: [
        { id: 'n1', label: '1. Formal Texture', detail: 'Analyze closed/open form, enjambment, caesura, and slant-to-exact rhyme.' },
        { id: 'n2', label: '2. Diction & Allusion', detail: 'Test connotation gradients and how modern poems adapt or invert myths.' },
        { id: 'n3', label: '3. Sustained Conceit', detail: 'Trace extended metaphors and domestic personification across stanzas.' },
        { id: 'n4', label: '4. Active Commentary', detail: 'Explain how specific wording generates thematic insight—zero device-spotting.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'focuses diction' },
        { from: 'n2', to: 'n3', label: 'extends comparison' },
        { from: 'n3', to: 'n4', label: 'drives analysis' },
      ],
    },
    {
      unit: 6,
      title: 'Extended Work II Architecture: Time, Reliability & Dynamic Symbols',
      subtitle: 'Tracking non-linear reveals, narrative bias, and evolving motifs',
      nodes: [
        { id: 'n1', label: '1. Ethical Foils', detail: 'Compare reasonable characters reacting divergently to identical crises.' },
        { id: 'n2', label: '2. Temporal Design', detail: 'Examine in medias res, flashbacks, foreshadowing, and delayed exposition.' },
        { id: 'n3', label: '3. Reliability Audit', detail: 'Detect self-serving excuses, silenced voices, and stage dramatic irony.' },
        { id: 'n4', label: '4. Dynamic Symbol', detail: 'Chart how a recurring object evolves across beginning, middle, and close.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'ordered across time' },
        { from: 'n2', to: 'n3', label: 'tested by bias' },
        { from: 'n3', to: 'n4', label: 'crystallizes motif' },
      ],
    },
    {
      unit: 7,
      title: 'Short Fiction III Mastery: Epiphany, Open Closure & Nuanced Claims',
      subtitle: 'Synthesizing restrained turns, situational irony, and concession theses',
      nodes: [
        { id: 'n1', label: '1. Subtle Epiphany', detail: 'Recognize small gestures and perceptual setting shifts signaling inner cracks.' },
        { id: 'n2', label: '2. Ending Mechanics', detail: 'Analyze threshold suspense, open paired props, and circular ironic echoes.' },
        { id: 'n3', label: '3. Layered Irony', detail: 'Unpack dual-history heirlooms and situational irony puncturing slogans.' },
        { id: 'n4', label: '4. Qualified Thesis', detail: 'Hold competing costs and values together via "Although..." framing.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'culminates in closure' },
        { from: 'n2', to: 'n3', label: 'deepens tension' },
        { from: 'n3', to: 'n4', label: 'yields nuance' },
      ],
    },
    {
      unit: 8,
      title: 'Poetry III Synthesis: Volta, Paradox, Ambiguity & Qualification',
      subtitle: 'Handling structural turns and dual meanings with concise precision',
      nodes: [
        { id: 'n1', label: '1. Structural Turn', detail: 'Locate voltas, pronoun/mood shifts, and isolated-line visual breaks.' },
        { id: 'n2', label: '2. Paradox & Irony', detail: 'Decode compressed contradictions and quoted clichés inverted by imagery.' },
        { id: 'n3', label: '3. Complex Conceit', detail: 'Track intricate comparisons and dual-edged symbols resisting flat labels.' },
        { id: 'n4', label: '4. Qualified Claim', detail: 'Integrate complicating lines cleanly and tighten prose with active verbs.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'pivots meaning' },
        { from: 'n2', to: 'n3', label: 'layers tension' },
        { from: 'n3', to: 'n4', label: 'refines argument' },
      ],
    },
    {
      unit: 9,
      title: 'Capstone Literary Argument Pipeline: Whole-Work Synthesis (FRQ 3)',
      subtitle: 'Uniting ambiguous arcs, multi-voice architecture, and closed-book proof',
      nodes: [
        { id: 'n1', label: '1. Ambiguous Arc', detail: 'Select a morally complex character shaped by tangled loyalties and cost.' },
        { id: 'n2', label: '2. Whole-Work Design', detail: 'Trace subplots, split-stage or epilogue echoes, and competing voices.' },
        { id: 'n3', label: '3. Recalled Scenes', detail: 'Anchor claims in specific recalled turning points without inventing quotes.' },
        { id: 'n4', label: '4. Meaning as a Whole', detail: 'Synthesize counter-readings and connect local crises to enduring themes.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'shaped by structure' },
        { from: 'n2', to: 'n3', label: 'proved by scenes' },
        { from: 'n3', to: 'n4', label: 'synthesizes theme' },
      ],
    },
  ];

  const diagrams = diagramSpecs.map((spec, idx) => {
    const ch = chapters[idx];
    return {
      id: `ap-lit-diagram-${String(spec.unit).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      subtitle: spec.subtitle,
      diagramType: 'concept-flow',
      spec: {
        nodes: spec.nodes,
        edges: spec.edges,
      },
      accessibility: {
        altText: `${spec.title}: four-step literary analysis flow from ${spec.nodes[0].label} through ${spec.nodes[3].label}.`,
        textEquivalent: spec.nodes.map((n) => `${n.label}: ${n.detail}`),
        fallbackMode: 'ordered-text-equivalent',
        requiredForComprehension: false,
      },
      references: ch.references.slice(),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP English Literature & Composition accessible concept-flow diagram; independent subject-expert and accessibility validation remain pending.',
    };
  });

  const diagramPlacements = diagrams.map((diagram, idx) => {
    const ch = chapters[idx];
    const targetSection = ch.sections[0];
    return {
      id: `ap-lit-placement-${String(idx + 1).padStart(2, '0')}`,
      diagramId: diagram.id,
      chapterId: ch.id,
      sectionId: targetSection.id,
      placement: 'after-core-explanation',
      fallbackMode: 'diagram-text-equivalent',
      requiredForComprehension: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return { diagrams, diagramPlacements };
}

module.exports = { APELIT_CHAPTER_SPECS, buildApelitDiagrams };
