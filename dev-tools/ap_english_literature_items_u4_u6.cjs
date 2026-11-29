#!/usr/bin/env node
'use strict';

// AP English Literature & Composition Foundation Pilot Items: Units 4-6 (81 items)
// Unit 4: Short Fiction II (27 items: 4.1=7, 4.2=7, 4.3=7, 4.4=6)
// Unit 5: Poetry II (27 items: 5.1=7, 5.2=7, 5.3=7, 5.4=6)
// Unit 6: Longer Fiction or Drama II (27 items: 6.1=7, 6.2=7, 6.3=7, 6.4=6)
// 100% original micro-prose, original stanzas, and original dramatic excerpts.

const APELIT_ITEMS_U4_U6 = [
  // ===================== UNIT 4: SHORT FICTION II (27 items) =====================
  // Topic 4.1 (7 items)
  {
    unit: 4, topicId: '4.1', practiceId: '1.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "While shopkeeper Emil haggled loudly over bruised apples to display shrewdness, his apprentice Bina quietly tucked an extra loaf beneath an elderly weaver\'s shawl." How do these contrasting characters function together?',
    answer: 'Bina\'s discreet generosity exposes the petty insecurity behind Emil\'s public bargaining',
    distractors: [
      'Bina\'s secret act proves she intends to ruin Emil\'s bakery out of spite',
      'Emil\'s loud bargaining demonstrates that he deeply admires Bina\'s silent kindness',
      'Both characters share an identical belief that charity should be advertised loudly',
    ],
    rationale: 'Setting Emil\'s theatrical penny-pinching directly beside Bina\'s unobtrusive compassion uses character contrast to highlight competing ethics of status versus quiet empathy.',
    wrongReasons: [
      'slipping a loaf to an elderly weaver reflects compassion rather than malicious sabotage.',
      'nothing suggests Emil even sees Bina\'s gesture or approves of giving away bread.',
      'Emil performs loudly for status while Bina acts discreetly, revealing opposite attitudes.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '1.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Whenever Detective Marsh entered the archive, archivist Helen slid the requested box across the oak counter without meeting his eyes, yet she lingered beside the doorway until he finished reading." What does this reveal about their relationship?',
    answer: 'Wary guardedness mixed with silent vigilance over what Marsh might uncover',
    distractors: [
      'Warm professional friendship forged through many shared archival investigations',
      'Complete indifference showing Helen barely notices when Marsh visits the room',
      'Comical shyness caused by Helen forgetting Detective Marsh\'s official surname',
    ],
    rationale: 'Avoiding eye contact while lingering watchfully by the door pairs cool distance with tense alertness, signaling an unspoken distrust or stake in Marsh\'s findings.',
    wrongReasons: [
      'refusing eye contact and standing guard contradict relaxed camaraderie or warm friendship.',
      'remaining at the doorway until he finishes proves keen attention rather than indifference.',
      'her guarded posture around an investigator suggests unease, not harmless forgetfulness.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '1.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "When her rival pianist faltered on a high arpeggio during auditions, Sonia exhaled in relief—then felt a sudden flush of shame and applauded longer than anyone else in the hall." What does this sequence reveal about Sonia?',
    answer: 'A conflicted conscience catching her own competitive impulse and overcorrecting with kindness',
    distractors: [
      'Cold calculation intended to draw judges\' attention toward her own gracious manners',
      'Genuine belief that the rival\'s faltering arpeggio was the finest performance heard',
      'Fear that the audition judges might disqualify her if she remained seated silently',
    ],
    rationale: 'Experiencing instant relief, feeling ashamed of that reflex, and applauding longest portrays psychological nuance as Sonia wrestles between ambition and fairness.',
    wrongReasons: [
      'the sudden "flush of shame" signals sincere self-reproach rather than calculated manipulation.',
      'she explicitly noticed the rival falter, so her applause reflects remorse rather than blind praise.',
      'nothing indicates any audition rule requiring applicants to applaud longest or face penalty.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '1.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Every Sunday, grandfather and grandson played chess without speaking; when the boy finally trapped the white rook, the old man smiled faintly and slid two peppermint drops across the board." What does this ritual reveal about their bond?',
    answer: 'Deep mutual respect expressed through understated tradition rather than verbal praise',
    distractors: [
      'Stubborn hostility preventing the two relatives from sharing a single friendly gesture',
      'The grandfather\'s frustration that his grandson learned to outplay him too soon',
      'The boy\'s resentment at being forced to spend quiet Sundays playing board games',
    ],
    rationale: 'Silent concentration rewarded by a faint smile and peppermint drops conveys quiet generational affection and pride communicated through shared ritual.',
    wrongReasons: [
      'the faint smile and peppermint reward demonstrate warmth rather than stubborn hostility.',
      'offering a quiet reward after losing a rook reflects pride rather than frustration.',
      'no textual clue implies coercion or resentment on the grandson\'s part.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '1.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Foreman Briggs judged every storm by how many shipping hours it cost the dock; pilot Rosa judged it by the pitch of the gulls\' wings and the color of the shoal water." How does this contrast function?',
    answer: 'It opposes extractive commercial measurement with attentive ecological intuition',
    distractors: [
      'It proves Briggs understands maritime weather patterns far better than Rosa does',
      'It shows that Rosa has no interest in whether ships arrive safely at port',
      'It establishes that gulls change feather color right before autumn trade winds',
    ],
    rationale: 'Contrasting Briggs\'s clock-and-profit ledger with Rosa\'s sensory reading of birds and water frames an underlying clash between commercial pressure and lived sea stewardship.',
    wrongReasons: [
      'measuring storms strictly in lost hours shows financial focus rather than weather mastery.',
      'reading subtle storm signs directly protects vessels rather than ignoring ship safety.',
      'the passage highlights contrasting ways of seeing nature rather than bird biology trivia.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Antagonist Councilor Hale spoke of \'civic efficiency\' in velvet tones, offering tea to displaced tenants even as his clerk posted eviction notices on their gates outside." What makes Hale an unsettling antagonist?',
    answer: 'His polished courtesy masks ruthless institutional harm behind civilized ritual',
    distractors: [
      'His uncontrolled shouting terrifies tenants whenever they visit municipal offices',
      'His ignorance of his clerk\'s actions shows he cannot manage simple office staff',
      'His genuine regret proves he plans to cancel every eviction notice by morning',
    ],
    rationale: 'Pairing velvet hospitality indoors with simultaneous evictions outside portrays bureaucratic cruelty rendered more chilling by polite decorum.',
    wrongReasons: [
      'he speaks in "velvet tones" and serves tea rather than shouting aggressively.',
      'the synchronized timing ("even as his clerk posted") implies complicity, not cluelessness.',
      'nothing suggests remorse or any plan to halt the eviction notices.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '1.D', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "After twenty years of partnership, the two violin makers divided their workshop tools in total silence, each quietly setting the finest spruce plane on the other\'s bench." What nuance defines their parting?',
    answer: 'Enduring mutual esteem persists even though their working alliance has broken',
    distractors: [
      'Neither craftsman recognizes which woodworking plane holds the highest market value',
      'Both partners secretly hope the other will trip over tools left on the bench',
      'Their silence proves that neither man feels any emotional weight about separating',
    ],
    rationale: 'Each craftsman silently yielding the finest tool to the other creates poignant dignity, showing that separation has not erased deep professional respect.',
    wrongReasons: [
      'twenty-year violin makers clearly know their finest spruce plane, making the gesture deliberate.',
      'placing a prized tool on a partner\'s bench expresses generosity rather than petty sabotage.',
      'restrained silence paired with reciprocal generosity signals deep feeling rather than apathy.',
    ],
  },
  // Topic 4.2 (7 items)
  {
    unit: 4, topicId: '4.2', practiceId: '2.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Once the carousel lights blinked off after Labor Day, the boardwalk\'s painted horses stared into gray drizzle while torn ticket stubs plastered themselves against shuttered booths." How does this setting shift shape the mood?',
    answer: 'It replaces festive energy with wistful abandonment and seasonal melancholy',
    distractors: [
      'It builds cheerful anticipation for an upcoming winter ice-skating festival',
      'It provides comical slapstick involving ticket sellers chasing blowing paper',
      'It reassures readers that coastal amusement parks thrive best in gray rain',
    ],
    rationale: 'Darkened lights, staring painted horses, gray drizzle, and pasted ticket stubs evoke the hollow stillness left behind when summer vitality departs.',
    wrongReasons: [
      'shuttered booths and wet debris signal ending and emptiness rather than winter festivity.',
      'the quiet desolate scene conveys melancholy rather than lively slapstick comedy.',
      'nothing in the bleak off-season description suggests commercial thriving in the rain.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Inside the cramped telegraph office, Jasper felt his chest tighten beneath the low ceiling; stepping onto the cedar wharf into salt wind, his shoulders dropped and he spoke clearly for the first time." How does the setting shift interact with Jasper?',
    answer: 'Moving from enclosed confinement to open coastal air unlocks his physical and verbal ease',
    distractors: [
      'Stepping outdoors causes Jasper to catch a chill that makes speaking difficult',
      'The telegraph office\'s warmth makes Jasper eager to return inside immediately',
      'Jasper pays no attention to either room because he is preoccupied with telegrams',
    ],
    rationale: 'Juxtaposing his tight chest under the low ceiling with dropped shoulders and clear speech on the windy wharf links physical space directly to psychological release.',
    wrongReasons: [
      'the excerpt explicitly states he speaks clearly for the first time outdoors, not hoarsely.',
      'his tight chest indoors and visible relief outdoors show aversion to confinement, not comfort.',
      'his immediate bodily relaxation proves the physical setting deeply affects his composure.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Candlewick smoke drifted beneath low stone arches where dampness had turned old hymnals wave-edged and brass candlesticks bore green collars of verdigris." Which atmospheric impression do these sensory details establish?',
    answer: 'Venerable age touched by damp stillness and quiet material erosion',
    distractors: [
      'Crisp modern efficiency inside a newly inaugurated civic auditorium',
      'Festive tropical warmth along a sunlit seaside promenade at midday',
      'Chaotic urgency during a sudden urban fire alarm in a busy office',
    ],
    rationale: 'Drifting candle smoke, low stone arches, damp curled pages, and verdigris on brass layer olfactory, visual, and tactile signs of quiet antiquity and slow decay.',
    wrongReasons: [
      'verdigris and damp old hymnals directly contradict bright, brand-new modern spaces.',
      'stone arches and damp chill evoke an old interior sanctuary rather than a sunny beach.',
      'gentle drifting candlewick smoke signals stillness rather than an emergency blaze.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "As the negotiations grew tenser across the mahogany table, sleet began tapping persistently against the library panes until the fire hissed down to pale ash." What function do the weather and hearth changes serve?',
    answer: 'They mirror the cooling trust and mounting friction inside the conversation',
    distractors: [
      'They prove that the estate servants neglected their duty to chop enough firewood',
      'They shift the story\'s genre suddenly into a wilderness survival adventure',
      'They distract both negotiators into ending their meeting amicably early',
    ],
    rationale: 'Aligning persistent sleet and dying embers with escalating verbal friction uses atmospheric pathetic fallacy to externalize chilling relationships.',
    wrongReasons: [
      'blaming absent servants misses the literary parallel between the dying fire and tense talks.',
      'an indoor negotiation beside a library window remains domestic drama, not wilderness adventure.',
      'nothing in the excerpt indicates the negotiators reached an amicable agreement.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "In the bustling city market, farmer Soren walked stiffly with elbows pinned to his ribs; back along his narrow limestone ridge at dusk, his stride lengthened and he hummed an old mowing tune." What does this contrast reveal?',
    answer: 'Soren\'s ease and identity are rooted in familiar rural terrain rather than urban crowds',
    distractors: [
      'Soren dislikes purchasing groceries because city produce prices are unfair',
      'Soren fears slipping on wet limestone ledges unless he hums aloud steadily',
      'Soren plans to widen the limestone ridge into a busy commercial marketplace',
    ],
    rationale: 'Contrasting rigid, self-protective posture in the city crowd with a relaxed stride and humming on his home ridge embodies emotional alignment with place.',
    wrongReasons: [
      'the excerpt focuses on bodily tension in crowds rather than complaints about market prices.',
      'lengthening his stride while humming signals relaxed confidence rather than fear of falling.',
      'his visible discomfort in crowds contradicts any wish to commercialize his quiet ridge.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "At noon the courthouse lawn looked cheerful under paper bunting; after sunset, the same flags hung limp over damp grass like wet laundry nobody claimed." How does this time-of-day shift function?',
    answer: 'It strips away celebratory illusion to expose an underlying mood of hollow anticlimax',
    distractors: [
      'It argues that civic committees should buy waterproof flags for holiday parades',
      'It celebrates how peacefully the town rests after an exhausting summer holiday',
      'It proves that rainstorms ruined the mayor\'s afternoon speech on the lawn',
    ],
    rationale: 'Transforming bright daytime bunting into unclaimed wet laundry at dusk uses a concrete visual reversal to deflate public pageantry.',
    wrongReasons: [
      'the simile "unclaimed wet laundry" conveys emotional deflation rather than shopping advice.',
      'limp, abandoned decorations evoke bleak anticlimax rather than contented rest.',
      'no mention of a mayor\'s speech or afternoon storm disruption appears in the passage.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "Although her studio overlooked a noisy freight yard, painter Clara refused a quieter uptown lease, insisting the clanking couplings gave her canvases their stubborn rhythm." What relationship between artist and setting emerges?',
    answer: 'Clara draws creative vitality from industrial dissonance that others treat as nuisance',
    distractors: [
      'Clara cannot afford uptown rent and invents artistic excuses to hide poverty',
      'Clara paints literal railway locomotives exclusively for freight company brochures',
      'Clara wishes to quiet the freight yard by petitioning municipal noise inspectors',
    ],
    rationale: 'Rejecting quiet comfort because clanking couplings feed her "stubborn rhythm" reveals an artist whose aesthetic vision thrives on gritty urban friction.',
    wrongReasons: [
      'the excerpt notes she actively refused an available lease for artistic reasons, not inability to pay.',
      'she credits the sound with giving her canvases rhythm rather than illustrating freight brochures.',
      'embracing the clanking directly contradicts any desire to silence the rail yard.',
    ],
  },
  // Topic 4.3 (7 items)
  {
    unit: 4, topicId: '4.3', practiceId: '3.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "On the left page of the family Bible stood seven neat columns of wedding dates; on the facing page, taped hastily with brown twine, hung a single faded train stub to Chicago." What does this juxtaposition highlight?',
    answer: 'A stark tension between rooted family continuity and solitary departure',
    distractors: [
      'A careful filing system for organizing nineteenth-century railroad timetables',
      'Proof that all seven married couples relocated together to Chicago',
      'The family\'s lack of interest in preserving important historical records',
    ],
    rationale: 'Placing orderly generations of weddings beside one hastily taped ticket stub visually contrasts collective permanence against a lone breakaway journey.',
    wrongReasons: [
      'a single hastily taped stub inside a Bible signals emotional rupture rather than a filing system.',
      'one solitary stub contrasts with the seven weddings rather than proving mass relocation.',
      'preserving both the wedding columns and the single stub shows intense attachment to memory.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "The story spends four pages lingering over every scrape of the snow shovel and every creak of the cellar steps, then delivers the long-awaited letter\'s verdict in a single five-word sentence." How does this pacing shift function?',
    answer: 'Prolonged slow buildup sharpens the sudden emotional blow of the concise verdict',
    distractors: [
      'The slow buildup indicates the writer struggled to begin the central conflict',
      'The short verdict proves the letter\'s news carried minor personal significance',
      'The pacing shows that snow shoveling is the story\'s primary thematic subject',
    ],
    rationale: 'Stretching mundane physical actions creates suspenseful delay so that the terse five-word revelation lands with stark, unforgettable impact.',
    wrongReasons: [
      'deliberate narrative deceleration before a blow is controlled suspense craft, not weak drafting.',
      'terse phrasing after lengthy anticipation intensifies shock rather than signaling triviality.',
      'the shovel scrapes build anticipatory dread around the letter rather than becoming the main theme.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Between paragraphs describing a polite parlor tea, the author inserts two italicized memories of the wartime rationing line, never explaining the jump aloud." What is the structural effect of these unannounced insertions?',
    answer: 'They mimic intrusive trauma breaking involuntarily through polished civilian normalcy',
    distractors: [
      'They confuse the timeline accidentally because the narrator forgets what year it is',
      'They confirm that the tea host served rations leftover from wartime stockpiles',
      'They serve as comic interruptions to brighten an overly serious historical scene',
    ],
    rationale: 'Allowing italicized memories to cut into polite tea without smooth transitions formally enacts how lingering hardship fractures surface domestic calm.',
    wrongReasons: [
      'unannounced memory flashes represent intentional modernist psychology rather than authorial error.',
      'the memories intrude mentally across time rather than describing literal tea-table leftovers.',
      'wartime rationing queues introduce somber weight rather than comic lightness.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Her brother\'s speech filled the auditorium with sweeping words about \'boundless futures,\' while outside the glass doors an usher quietly swept broken ribbon and plastic cups into a metal bin." What does this contrast convey?',
    answer: 'An ironic gap between lofty public rhetoric and mundane, transient aftermath',
    distractors: [
      'Proof that the usher admired the speech so deeply he stayed late voluntarily',
      'Evidence that the brother secretly criticized the auditorium\'s janitorial staff',
      'A reminder that auditorium audiences should recycle ribbons after graduations',
    ],
    rationale: 'Framing grand rhetoric about "boundless futures" alongside discarded party debris gently punctures inflated optimism with everyday transience.',
    wrongReasons: [
      'sweeping debris during the speech shows routine cleanup rather than emotional devotion.',
      'nothing in the excerpt suggests the speaker noticed or criticized the usher.',
      'reducing a sharp ironic juxtaposition to recycling etiquette misses the literary contrast.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "A short story compresses five years of quiet apprenticeship into two brisk sentences, then devotes ten pages to a single twenty-minute interview with the guild master." What does this narrative proportion reveal?',
    answer: 'It treats the twenty-minute interview as the decisive crucible testing years of preparation',
    distractors: [
      'It implies nothing worthwhile happened during the five years of apprenticeship',
      'It shows the author lacked enough historical facts about medieval guilds',
      'It indicates the apprentice failed the interview within the first two minutes',
    ],
    rationale: 'Expanding narrative time during a brief encounter signals thematic weight, magnifying every hesitation and exchange as the culmination of five years\' work.',
    wrongReasons: [
      'summarizing years briskly establishes groundwork efficiently rather than deeming them worthless.',
      'selective pacing reflects narrative emphasis rather than gaps in historical knowledge.',
      'devoting ten pages to twenty minutes intensifies drama without implying instant failure.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.F', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Every time Mei-Ling prepared to confess she had lost the heirloom compass, her aunt poured fresh jasmine tea and praised her reliability, sealing Mei-Ling\'s lips once more." How does this repeated pattern drive tension?',
    answer: 'The aunt\'s affectionate trust ironically deepens Mei-Ling\'s guilt and silence',
    distractors: [
      'The aunt\'s strict anger intimidates Mei-Ling into hiding the compass deliberately',
      'Mei-Ling realizes she no longer needs to confess because the compass is cheap',
      'The repeated tea pours show Mei-Ling cares more about jasmine tea than honesty',
    ],
    rationale: 'Rather than external hostility, it is warm maternal praise that makes confession harder, turning affection itself into an escalating engine of internal conflict.',
    wrongReasons: [
      'the aunt offers tea and praise rather than displaying anger or intimidation.',
      'her recurring urge to confess proves the heirloom and guilt weigh heavily on her.',
      'tea represents affectionate hospitality that triggers guilt rather than distracting appetite.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "The story opens with a clipped sentence—\'The ferry left without him.\'—and closes with an echoing variation—\'This time, he watched the ferry leave.\'" How does this framing structure shape meaning?',
    answer: 'It measures a shift from helpless abandonment to deliberate, self-possessed choice',
    distractors: [
      'It demonstrates that ferry timetables remained confusing throughout the entire week',
      'It proves the protagonist learned nothing and repeated his exact initial mistake',
      'It indicates the protagonist missed two boats solely because he walked slowly',
    ],
    rationale: 'Recasting the passive subject ("ferry left without him") into active agency ("he watched the ferry leave") uses structural symmetry to crystallize inward growth.',
    wrongReasons: [
      'the syntactic shift emphasizes personal agency rather than public transit schedules.',
      'choosing to watch the boat depart marks deliberate resolve rather than accidental error.',
      'the purposeful phrasing "This time, he watched" rules out mere slow walking.',
    ],
  },
  // Topic 4.4 (6 items)
  {
    unit: 4, topicId: '4.4', practiceId: '4.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Of course Cousin Gideon deserved the walnut desk—he had, after all, remembered to visit twice in ten years and brought a half-stale tin of biscuits on the second call." What narrative tone is created here?',
    answer: 'Dryly sarcastic, exposing the narrator\'s resentment beneath mock concession',
    distractors: [
      'Warmly grateful toward Gideon for his generous family devotion',
      'Objective and impartial, weighing inheritance claims with legal neutrality',
      'Nostalgically affectionate about sharing biscuits during childhood holidays',
    ],
    rationale: 'Combining mock agreement ("Of course," "after all") with damningly meager details ("twice in ten years," "half-stale") generates biting verbal irony.',
    wrongReasons: [
      'highlighting two rare visits and stale biscuits undercuts any sincere gratitude.',
      'biting sarcasm clearly signals personal grievance rather than legal neutrality.',
      'mentioning a single stale tin expresses annoyance rather than fond childhood nostalgia.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '4.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Using free indirect discourse, the third-person narrator remarks: \'Surely no sensible committee could overlook thirty years of ledger work—could they?\'" What effect does this narrative technique achieve?',
    answer: 'It blends third-person narration with the character\'s anxious inner voice',
    distractors: [
      'It proves the omniscient narrator personally sits on the decision committee',
      'It converts the story permanently into an impersonal legal transcript',
      'It distances readers so completely that the character\'s feelings stay invisible',
    ],
    rationale: 'Free indirect discourse slips the character\'s own defensive adverb ("Surely") and anxious tag question ("could they?") into third-person prose without quotation marks.',
    wrongReasons: [
      'the narrator channels the character\'s anxious perspective rather than becoming a committee member.',
      'the hesitant question introduces intimate subjectivity rather than impersonal legal prose.',
      'blending inner phrasing into narration pulls readers closer to anxiety rather than away.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '4.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Notice how the narrator shifts from long, flowing clauses when describing childhood summers by the millpond to abrupt, five-word fragments once the textile plant closes." What does this syntactic shift convey?',
    answer: 'The fractured sentences mirror emotional shock and the abrupt loss of security',
    distractors: [
      'The narrator grew hurried while finishing the draft before a publication deadline',
      'The short fragments indicate that the narrator remembers summer much less vividly',
      'The syntactic change proves that millponds are easier to describe than factories',
    ],
    rationale: 'Matching expansive, lyrical syntax to remembered ease and blunt fragments to economic collapse allows sentence rhythm itself to enact emotional constriction.',
    wrongReasons: [
      'contrasting long and fragmented syntax at a turning point reflects deliberate craft, not haste.',
      'sharp clipped fragments convey stunned immediacy rather than vague memory.',
      'the stylistic shift tracks emotional rupture rather than descriptive ease of subjects.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '4.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "At seventeen I thought Uncle Sal\'s silence meant indifference; now, sorting his neat clippings of every recital I ever played, I hear what his pride could not say aloud." How does narrative distance operate here?',
    answer: 'Retrospective maturity enables the narrator to reinterpret earlier youthful misjudgment',
    distractors: [
      'The narrator remains trapped in seventeen-year-old anger toward Uncle Sal',
      'An outside third-person observer criticizes both the narrator and Uncle Sal',
      'The passage demonstrates that youth always perceives family motives more accurately',
    ],
    rationale: 'Contrasting "At seventeen I thought" with "now, sorting... I hear" leverages temporal distance between experiencing self and narrating self to produce tender realization.',
    wrongReasons: [
      'recognizing Uncle Sal\'s silent pride replaces teenage hurt with adult understanding.',
      'first-person pronouns ("I," "my") confirm an intimate participant narrator, not an outsider.',
      'the excerpt shows the exact opposite: adult hindsight corrects youthful misreading.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '4.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "An omniscient narrator reveals first that the merchant believes his courier cheated him, and in the very next paragraph shows the courier soaking his frostbitten hands beside a broken wagon axle." What is the effect of this shift in access?',
    answer: 'It generates dramatic irony and sympathy by exposing the merchant\'s unjust suspicion',
    distractors: [
      'It proves the courier invented the broken axle to conceal deliberate theft',
      'It restricts readers to the merchant\'s assumptions until the final chapter',
      'It shows that the omniscient narrator shares the merchant\'s distrust of workers',
    ],
    rationale: 'Granting readers immediate access to the courier\'s frostbite and broken axle undercuts the merchant\'s suspicion right away, deepening moral irony and reader empathy.',
    wrongReasons: [
      'showing real frostbite and a broken axle disproves theft rather than supporting it.',
      'shifting immediately to the courier breaks out of the merchant\'s narrow viewpoint.',
      'exposing the courier\'s quiet suffering invites reader sympathy rather than endorsing distrust.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '4.D', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "I am the calmest tenant on Maple Street, which is why I timed Mrs. Okafor\'s piano scales with a stopwatch and slid three polite reminders under her door before noon." What effect does the narrator\'s unreliability produce?',
    answer: 'Comic and unsettling irony as self-contradicting details expose obsessive fixation',
    distractors: [
      'Complete reader agreement that Mrs. Okafor violated municipal daytime noise ordinances',
      'Sympathetic admiration for the narrator\'s relaxed, easygoing neighborhood spirit',
      'Proof that first-person narrators should avoid mentioning specific street names',
    ],
    rationale: 'Claiming to be "the calmest tenant" right before admitting to timing scales with a stopwatch and slipping three notes before noon lets the narrator unwittingly indict themselves.',
    wrongReasons: [
      'daytime piano practice paired with three stopwatch notes exposes the narrator\'s excess, not hers.',
      'obsessive timing and repeated notes directly contradict an easygoing temperament.',
      'the irony comes from behavioral self-contradiction rather than naming Maple Street.',
    ],
  },

  // ===================== UNIT 5: POETRY II (27 items) =====================
  // Topic 5.1 (7 items)
  {
    unit: 5, topicId: '5.1', practiceId: '3.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "A poem about a cramped boardinghouse uses tight, unvarying ABAB quatrains in strict iambic tetrameter until the final stanza breaks free into unrhymed, uneven lines when the speaker boards a coastal train." What is the function of this formal shift?',
    answer: 'Breaking strict meter and rhyme enacts the speaker\'s liberation from confinement',
    distractors: [
      'The shift proves the poet grew tired of counting syllables near the ending',
      'The uneven final lines show that the coastal train runs along rough tracks',
      'Strict ABAB quatrains are reserved strictly for poems describing urban architecture',
    ],
    rationale: 'Aligning boxed, predictable meter with boardinghouse confinement and loosening form upon departure lets poetic structure mirror emotional release.',
    wrongReasons: [
      'timed exactly to boarding the train, the formal release is purposeful craft, not fatigue.',
      'loosening rhyme and meter conveys psychological freedom rather than mechanical track noise.',
      'quatrains serve countless subjects; here their tightness specifically reinforces confinement.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '3.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "We leaned across the timber rail / to watch the current pull our names / away before we even spoke / the second syllable." How does the enjambment across "pull our names / away" function?',
    answer: 'It pulls the reader\'s eye past the line edge, mimicking the swift river current',
    distractors: [
      'It forces a full stop after "names" to celebrate permanent written monuments',
      'It shows that the speakers forgot how to pronounce each other\'s surnames',
      'It proves the poem follows strict heroic couplets with end-stopped closures',
    ],
    rationale: 'Splitting verb phrase "pull our names" from "away" across the line break visually and rhythmically enacts the water carrying sound swiftly downstream.',
    wrongReasons: [
      'enjambment resists pausing rather than imposing a static stop or permanence.',
      'losing "the second syllable" symbolizes swift transience rather than literal memory lapse.',
      'unrhymed enjambed lines directly contradict end-stopped heroic couplets.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Stop. Count the spoons. Lock the pantry latch. / Check the flue twice before the embers cool." How do heavy caesuras and crisp monosyllables shape this couplet?',
    answer: 'They create a clipped, guarded cadence mimicking anxious household vigilance',
    distractors: [
      'They produce a dreamy, lullaby-like flow soothing the speaker toward sleep',
      'They imitate the joyous, rapid chatter of guests arriving for a wedding',
      'They show that the speaker has misplaced all the kitchen silverware',
    ],
    rationale: 'Three hard period stops in the first line plus stressed monosyllabic imperatives ("Stop," "Count," "Lock," "Check") enact taut, repetitive caution.',
    wrongReasons: [
      'abrupt period halts and sharp imperatives create tension rather than soothing lullaby flow.',
      'locking latches and checking embers convey solitary guarding rather than wedding cheer.',
      'counting spoons reflects habitual anxiety over security rather than confirmed theft.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "In a villanelle about coastal erosion, the repeating line \'The cliff gives back one pebble to the tide\' recurs across five tercets before joining the closing couplet." What is the structural effect of this closed form?',
    answer: 'Its cyclical repetition mirrors the relentless, incremental persistence of sea erosion',
    distractors: [
      'Its repeating line proves coastal cliffs recover lost stone during high tides',
      'It prevents the speaker from developing any progression in thought or mood',
      'It guarantees that the poem must conclude with a triumphant human victory',
    ],
    rationale: 'A villanelle\'s returning refrains mimic recurring wave motion, allowing each repetition to accumulate deeper emotional weight around slow, unstoppable loss.',
    wrongReasons: [
      'giving pebbles back to the tide signifies gradual wearing away rather than stone recovery.',
      'refrains shift in nuance as surrounding lines evolve rather than freezing thought completely.',
      'closed poetic forms accommodate grief and acceptance as readily as triumph.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "An open-form poem indents every line spoken by an aging grandfather toward the right margin while anchoring the granddaughter\'s hurried questions flush left." What does this visual typography convey?',
    answer: 'Spatial distance between two generations alongside distinct conversational rhythms',
    distractors: [
      'A typographical printing error that should be corrected before classroom study',
      'Proof that the grandfather cannot hear questions coming from the left side',
      'A strict requirement of traditional Petrarchan sonnets written in English',
    ],
    rationale: 'Separating the two voices visually across left and right margins maps generational pacing and relational space directly onto the page.',
    wrongReasons: [
      'consistent margin alternation across two speakers is deliberate open-form craft, not an error.',
      'visual indentation expresses voice separation figuratively rather than literal hearing loss.',
      'Petrarchan sonnets use fixed fourteen-line rhyme schemes rather than open-form margin splits.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Compare two lines: Line A: \'The iron gate slammed shut behind our heels.\' Line B: \'The willow trailed slow ribbons through the dusk.\'" How do sound patterns distinguish their effects?',
    answer: 'Line A\'s harsh plosives enact abrupt finality, whereas Line B\'s liquids evoke gentle drift',
    distractors: [
      'Line A uses soft vowels to lull readers while Line B conveys explosive violence',
      'Both lines employ identical consonant clusters to maintain an unchanging mood',
      'Neither line\'s sound texture bears any connection to its visual imagery',
    ],
    rationale: 'Crisp plosive stops ("gate," "slammed," "shut") reinforce harsh closure, while flowing liquids and sibilants ("willow," "trailed," "slow," "ribbons") echo soft motion.',
    wrongReasons: [
      'this reverses the actual phonetic texture of both lines completely.',
      'hard stops and gentle liquids create contrasting soundscapes rather than identical clusters.',
      'poets match phonetic weight closely to action to heighten sensory resonance.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original poem excerpt: "A sonnet mourning a lost orchard uses slant rhymes (\'root/quiet,\' \'bough/hollow\') in its quatrains before closing on one exact chime (\'seed/need\') in the final couplet." What does this shift from slant to exact rhyme achieve?',
    answer: 'Unsettled acoustic dissonance gradually yields to quiet, grounded resolution at the close',
    distractors: [
      'The slant rhymes reveal the poet could not find dictionary rhymes for orchard words',
      'The closing exact rhyme erases all sorrow established across the preceding twelve lines',
      'Slant rhymes disqualify a fourteen-line poem from engaging with the sonnet tradition',
    ],
    rationale: 'Off-kilter slant rhymes embody bereavement\'s discord, while the final exact rhyme ("seed/need") lands with hushed acceptance and fragile continuity.',
    wrongReasons: [
      'deliberate slant rhymes serve tonal unease rather than signaling weak vocabulary.',
      'a resolved acoustic chime offers quiet continuity without erasing earlier grief.',
      'modern sonnets routinely adapt rhyme with slant pairings while honoring fourteen-line structure.',
    ],
  },
  // Topic 5.2 (7 items)
  {
    unit: 5, topicId: '5.2', practiceId: '5.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "My uncle kept no ledger of our debts, / yet every favor weighed an ounce of brass / inside his quiet glance." How do literal and figurative meanings work together here?',
    answer: 'Denying a literal ledger highlights the heavier figurative debt enforced through silent guilt',
    distractors: [
      'The speaker reveals that the uncle secretly collected brass coins from relatives',
      'The lines show that the uncle forgot every generous favor he performed',
      'The passage advises families to keep written accounting books for small loans',
    ],
    rationale: 'Contrasting the absence of paper bookkeeping with favors weighing "an ounce of brass" inside a glance exposes unspoken emotional obligation.',
    wrongReasons: [
      '"an ounce of brass / inside his quiet glance" operates figuratively rather than describing literal coins.',
      'remembering every favor with weighted glances shows sharp tallying, not forgetfulness.',
      'the poem diagnoses emotional manipulation rather than offering household accounting tips.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '5.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "At dusk the office towers shed their clerks / like crowded hives releasing winter bees / along the subway stairs." What connotation does the verb "shed" introduce?',
    answer: 'It portrays workers as disposable, impersonal byproducts of a vast corporate organism',
    distractors: [
      'It celebrates the warm, familial farewell managers give employees each evening',
      'It emphasizes each commuter\'s triumphant sense of individual artistic freedom',
      'It explains that subway staircases were constructed beside apiary gardens',
    ],
    rationale: 'Using "shed"—a verb associated with peeling skin or falling leaves—strips away individuality, casting evening commuters as routinely discarded units.',
    wrongReasons: [
      '"shed" conveys impersonal release rather than affectionate personal farewells.',
      'comparing commuters to swarming bees being shed diminishes rather than elevates individuality.',
      '"crowded hives" is a figurative simile describing office buildings, not literal beehives.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '6.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Do not build your glass tower higher still, / my proud engineer—remember the wax wings / that gleamed brightest one heartbeat before the sea." What is the function of this allusion?',
    answer: 'Invoking Icarus warns that intoxicating ambition invites sudden, hubristic collapse',
    distractors: [
      'Mentioning wax wings offers a historical lecture on ancient Mediterranean glue',
      'The allusion praises the engineer\'s glass tower as an indestructible triumph',
      'The speaker urges engineers to construct towers closer to coastal beaches',
    ],
    rationale: 'Alluding to Icarus\'s gleaming wax wings right before plunging into the sea compresses an entire mythic warning about dazzling hubris into two vivid lines.',
    wrongReasons: [
      'the mythic reference conveys ethical warning about pride rather than ancient adhesive history.',
      'opening with "Do not build" and recalling Icarus\'s fall warns against overreach, not triumph.',
      '"the sea" signifies fatal collapse from the Icarus myth rather than coastal zoning advice.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '5.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "While cousins called Aunt Ruth \'frugal,\' our neighbors whispered \'parsimonious,\' though Ruth herself simply called it \'remembering the drought of fifty-four.\'" How does this triad of terms function?',
    answer: 'It shows how connotation reflects each speaker\'s moral distance from lived scarcity',
    distractors: [
      'It proves that all three phrases share identical neutral emotional connotations',
      'It demonstrates that Ruth misunderstood the dictionary definition of drought',
      'It confirms that the neighbors knew Ruth\'s personal history better than her family',
    ],
    rationale: 'Shifting from family\'s mild "frugal" to outsiders\' judgmental "parsimonious" to Ruth\'s grounded memory of drought reveals how word choice encodes empathy versus censure.',
    wrongReasons: [
      '"frugal" implies prudence while "parsimonious" carries stingy censure, so they are not neutral.',
      'citing the 1954 drought shows sharp lived memory rather than lexical confusion.',
      'outsiders using a harsh label miss the historical trauma Ruth herself names.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '6.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Each dusk she unravels the scarf she knitted by day, / waiting for no returning ship—only buying one more morning / before the creditors knock." How does this reworking of the Penelope allusion function?',
    answer: 'It adapts mythic patience into a poignant portrait of modern economic survival',
    distractors: [
      'It proves the speaker expects a heroic warrior to sail into the harbor soon',
      'It mocks the woman for forgetting basic knitting stitches every evening',
      'It summarizes Homer\'s epic plot without adding any contemporary context',
    ],
    rationale: 'Echoing Penelope\'s nighttime unraveling while explicitly replacing returning ships with approaching creditors translates classical endurance into quiet domestic precarity.',
    wrongReasons: [
      'the line explicitly states she is "waiting for no returning ship," inverting Homer\'s rescue.',
      'unraveling intentionally buys time like Penelope rather than signaling poor craft skill.',
      'introducing modern "creditors" actively transforms the allusion for a fresh social reality.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '5.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "The mapmaker drew a neat blue border across the valley / and went home to supper; / the spring thaw, illiterate in ink, carried both banks together." What ironic contrast emerges here?',
    answer: 'Human cartographic divisions appear fragile beside nature\'s indifference to inked boundaries',
    distractors: [
      'The spring thaw demonstrates that mapmakers should use waterproof blue ink',
      'The valley\'s residents angrily destroyed the mapmaker\'s paper drawings',
      'Calling the thaw "illiterate" criticizes rural education rates along the river',
    ],
    rationale: 'Punning on "illiterate in ink" contrasts neat literal map lines with an unstoppable natural flood that erases arbitrary human partitions.',
    wrongReasons: [
      'the poem critiques the artificiality of borders rather than debating stationery supplies.',
      'nature\'s spring thaw—not angry residents—merges both riverbanks.',
      'personifying spring snowmelt as "illiterate in ink" mocks human borders, not rural schools.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '6.D', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original poem excerpt: "We stood on the gravel levee holding lanterns, / no Noah with blueprints in his coat, / only neighbors passing sandbags down a muddy chain." What is the effect of this negative allusion ("no Noah")?',
    answer: 'It strips away mythic rescue to dignify ordinary, unheroic communal solidarity',
    distractors: [
      'It condemns the townspeople for failing to construct a wooden wooden ark earlier',
      'It asserts that flooding along gravel levees is far worse than biblical deluges',
      'It shows the speaker feels bitter that no architect lived in the valley',
    ],
    rationale: 'Rejecting the grand solitary savior figure ("no Noah") spotlights humble, shared human labor ("neighbors passing sandbags") as its own quiet heroism.',
    wrongReasons: [
      'the stanza admires collective sandbagging rather than blaming neighbors for lacking an ark.',
      'the contrast centers on mythic rescue versus local effort, not comparing flood heights.',
      '"blueprints" refers figuratively to divine foresight rather than resentment toward architects.',
    ],
  },
  // Topic 5.3 (7 items)
  {
    unit: 5, topicId: '5.3', practiceId: '6.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "October leans its shoulder against the barn door, / testing every rusted hinge / and whispering dry straw across the sill." What does this personification accomplish?',
    answer: 'It gives autumn wind deliberate, probing agency that heightens quiet anticipation',
    distractors: [
      'It reveals that a neighborhood trespasser is trying to break into the barn',
      'It argues that wooden barn doors should be painted red before October arrives',
      'It conveys cheerful summer warmth lingering gently inside the farmyard',
    ],
    rationale: 'Giving October a leaning shoulder, testing fingers, and a whispering voice turns seasonal change into a quiet, persistent visitor probing the barn\'s defenses.',
    wrongReasons: [
      '"October" is explicitly the grammatical subject, marking figurative personification, not a burglar.',
      'the sensory image evokes seasonal encroachment rather than offering farm maintenance advice.',
      'rusted hinges and dry straw whisper of encroaching chill rather than summer warmth.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '6.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Our argument is a cellar stair / with three loose treads we both step over / without once fetching hammer or nails." How does this extended metaphor illuminate the speakers\' conflict?',
    answer: 'It portrays a chronic, familiar grievance both partners avoid repairing directly',
    distractors: [
      'It shows that the speakers are arguing over who broke the wooden basement steps',
      'It suggests their disagreement erupted suddenly over a missing toolbox',
      'It proves that the speakers intend to remodel the entire cellar together soon',
    ],
    rationale: 'Sustaining the image of stepping habitually over loose treads without fetching tools vividly captures how couples normalize unresolved resentment rather than mending it.',
    wrongReasons: [
      '"Our argument is a cellar stair" establishes an explicit metaphor rather than literal carpentry.',
      'stepping effortlessly over known loose treads implies longstanding habit, not a sudden quarrel.',
      'explicitly noting they never fetch hammer or nails contradicts any plan for repair.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '6.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "The old courthouse clock clears its brass throat at midnight, / scolding the empty square / for staying awake past curfew." What tone does this personification create?',
    answer: 'Gently wry and atmospheric, casting civic authority as a fussy nocturnal guardian',
    distractors: [
      'Terrifying and apocalyptic, predicting the immediate collapse of the courthouse',
      'Bitterly tragic, mourning a town destroyed by a recent historical battle',
      'Purely scientific, measuring acoustic vibrations inside brass clock chimes',
    ],
    rationale: 'Imagining the clock clearing its throat and "scolding" an empty square playfully domesticates institutional sternness into an affectionate, slightly pompous caricature.',
    wrongReasons: [
      'clearing its throat to scold an empty square is playfully wry rather than apocalyptic.',
      'no imagery of devastation or mourning appears in the lighthearted midnight scene.',
      'attributing human vocal scolding to brass is whimsical poetry, not acoustic physics.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '6.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Long illness is a slow cartographer: / it shrinks the province of a city block / down to the armchair\'s armrest, / yet maps every grain of cedar light across the floor." How does this conceit evolve?',
    answer: 'It pairs painful spatial narrowing with heightened, intimate attentiveness to small beauty',
    distractors: [
      'It proves that patients recovering indoors should study geographic mapmaking',
      'It depicts illness solely as mindless boredom devoid of sensory perception',
      'It claims city blocks physically shrink when viewed through armchair windows',
    ],
    rationale: 'Developing the mapmaker conceit across shrinking territory ("province" to "armrest") and newly fine-grained charting ("grain of cedar light") holds loss and sharpened perception together.',
    wrongReasons: [
      '"cartographer" operates as a sustained figurative conceit for perception, not a hobby suggestion.',
      'mapping every grain of light reveals keen sensory awakening rather than numb boredom.',
      'the shrinking province expresses restricted mobility metaphorically, not literal urban change.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '5.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Across three generations the copper kettle / kept its soot-dark belly and bright spout— / passed from coal stove to gas ring to silent shelf / while tongues changed accent round the table." What does the kettle symbolize?',
    answer: 'Durable family continuity persisting across migration, modernization, and generational change',
    distractors: [
      'The family\'s inability to purchase modern electric appliances over several decades',
      'A warning that copper cookware darkens permanently if placed over coal fires',
      'Proof that younger generations rejected their elders\' culinary traditions completely',
    ],
    rationale: 'Enduring from coal stove to gas ring to shelf while accents evolve turns the battered, bright kettle into an emblem of resilient familial heritage.',
    wrongReasons: [
      'passing the kettle deliberately as stoves modernize shows treasured heirloom value, not poverty.',
      'noting soot alongside a bright spout conveys lived history rather than a cleaning warning.',
      'keeping the kettle displayed round the table honors continuity rather than total rejection.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '6.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Forgiveness is no fireworks display / flaring brief gold across a crowd; / it is the slow solder sealing a hairline seam / nobody applauds." How does this contrasting metaphor define forgiveness?',
    answer: 'As quiet, unglamorous repair work rather than dramatic public spectacle',
    distractors: [
      'As an impossible task that metalworkers handle better than ordinary families',
      'As a thrilling holiday celebration witnessed by cheering community crowds',
      'As an unstable bond bound to shatter whenever anyone looks closely',
    ],
    rationale: 'Rejecting showy "fireworks" in favor of "slow solder" on an unapplauded seam reframes forgiveness as patient, modest structural mending.',
    wrongReasons: [
      'solder serves as a figurative vehicle for patient healing rather than claiming literal difficulty.',
      'the opening clause explicitly negates fireworks ("no fireworks display") rather than endorsing them.',
      'sealing a hairline seam conveys careful reinforcement rather than guaranteed shattering.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '6.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original poem excerpt: "History does not knock before entering the parlor; / it tracks red mud across the linen rug, / rearranges the framed cousins, / and leaves its damp coat on the chair." What is the effect of domesticating history through this extended personification?',
    answer: 'It portrays sweeping historical forces as uninvited, indelible intruders inside private homes',
    distractors: [
      'It reduces major world events to harmless jokes about impolite dinner guests',
      'It advises homeowners to place heavy welcome mats outside parlor doors',
      'It argues that private families remain safely insulated from historical upheaval',
    ],
    rationale: 'Imagining history tracking mud, rearranging family portraits, and leaving its damp coat shows public upheaval permanently altering intimate domestic memory.',
    wrongReasons: [
      'rearranging framed cousins evokes unsettling disruption and loss rather than harmless comedy.',
      'mud on linen represents lasting historical imprint rather than housekeeping instructions.',
      'history walking uninvited straight into the parlor disproves domestic insulation completely.',
    ],
  },
  // Topic 5.4 (6 items)
  {
    unit: 5, topicId: '5.4', practiceId: '7.C', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'A student quotes the line "Winter edits the orchard down to bone" in a Poetry Analysis essay. Which commentary best links the metaphor to thematic meaning?',
    answer: 'Casting winter as an editor stripping limbs "to bone" shows austerity revealing core structure',
    distractors: [
      'This line uses personification and metaphor because winter cannot literally edit trees like a writer',
      'Orchard trees lose their green leaves every November when temperatures fall below freezing',
      'The word "bone" sounds slightly scary and helps make the poem feel much more serious',
    ],
    rationale: 'Unpacking both "edits" (deliberate pruning for clarity) and "bone" (essential underlying framework) connects specific figurative diction directly to thematic insight.',
    wrongReasons: [
      'proving winter cannot literally edit merely defines personification without interpreting meaning.',
      'stating a seasonal botanical fact summarizes nature rather than analyzing the poet\'s metaphor.',
      'vague emotional impressions ("slightly scary," "more serious") lack analytical specificity.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '7.D', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'Thesis: "Through contrasting acoustic imagery, the poem transforms city noise from an overwhelming assault into an unexpected rhythm of belonging." Which pair of quoted details best proves this progression?',
    answer: 'Stanza 1\'s "jackhammers bruising the morning air" paired with Stanza 4\'s "brakes exhaling in choir along our avenue"',
    distractors: [
      'Stanza 1\'s "jackhammers bruising the morning air" paired with Stanza 2\'s "sirens tearing past brick corners"',
      'Stanza 2\'s "brick corners wet with rain" paired with Stanza 3\'s "streetlamps reflecting pale gold"',
      'Stanza 3\'s "buses stopping at Fourth Street" paired with Stanza 4\'s "evening clouds drifting eastward"',
    ],
    rationale: 'Pairing violent early sound ("bruising") with communal, musical closing sound ("exhaling in choir along our avenue") directly verifies the claimed transformation.',
    wrongReasons: [
      'both "bruising" and "tearing" document harsh assault without proving the shift toward belonging.',
      'wet bricks and pale streetlamps are visual details that miss the acoustic contrast entirely.',
      'neutral transit movement and drifting clouds do not prove sonic assault or musical belonging.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '7.B', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which thesis statement establishes the clearest line of reasoning for a poem that compares teaching a child to swim with letting go of parental control?',
    answer: 'Shifting from clenched verbs to open-water imagery traces a turn from anxious control to trust',
    distractors: [
      'In this poem about swimming, the speaker uses verbs, imagery, and metaphors to express feelings about parenting',
      'Learning to swim at a public lake requires careful supervision, calm breathing, and steady kicking practice',
      'The speaker first holds the child\'s waist, then steps back two paces, and finally watches the child float',
    ],
    rationale: 'Identifying a concrete craft progression (clenched verbs to buoyant imagery) and tying it to an emotional shift (anxious guardianship to trust) sets up a focused analytical arc.',
    wrongReasons: [
      'naming broad devices plus "express feelings" offers no defensible, specific interpretation.',
      'giving general swimming safety advice steps completely outside literary analysis.',
      'listing sequential actions produces literal summary rather than an interpretive thesis.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Student draft: "The poet alludes to Odysseus when the commuter navigates the crowded terminal. This allusion is very effective." Which revision best develops strong analytical commentary?',
    answer: 'Framing a commute as Odysseus\'s voyage blends wry fatigue with respect for daily perseverance',
    distractors: [
      'Odysseus was a famous ancient Greek king who wandered across the Mediterranean Sea for ten long years',
      'Many readers recognize Odysseus from high school mythology classes, which helps them enjoy the poem',
      'The poet includes this allusion in line seven right before mentioning delayed express trains',
    ],
    rationale: 'Explaining the mock-heroic effect—simultaneously comic exaggeration and affectionate dignity—shows exactly how the allusion generates complex tone and meaning.',
    wrongReasons: [
      'reciting textbook Greek mythology background fails to explain what the allusion does inside this poem.',
      'guessing what readers recognize from school discusses audience trivia instead of textual meaning.',
      'citing line placement notes location without interpreting the allusion\'s tonal impact.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '7.A', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which topic sentence best launches a second body paragraph examining how a poem\'s irregular line breaks complicate its outwardly calm tone?',
    answer: 'Beneath the speaker\'s composed diction, jagged line breaks expose the hesitation she tries to conceal',
    distractors: [
      'Second, the poem also has several irregular line breaks scattered across the middle stanza',
      'Line breaks are one of the main features distinguishing poetry from standard prose paragraphs',
      'In the middle stanza, the speaker mentions folding laundry beside the kitchen table',
    ],
    rationale: 'Linking backward to "composed diction" while advancing a defensible formal claim about jagged breaks exposing concealed hesitation establishes clear paragraph focus.',
    wrongReasons: [
      'merely reporting that irregular line breaks exist states a surface observation without a claim.',
      'offering a general definition of poetry versus prose wastes the topic sentence on textbook basics.',
      'summarizing a household action narrates content without making an interpretive argument.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which sentence demonstrates the sharpest control of literary analysis prose when explaining a poem\'s conceit?',
    answer: 'Sustaining the clockmaker conceit casts grief not as sudden ruin, but as a gear slipping imperceptibly out of time',
    distractors: [
      'The poem has a clockmaker conceit in all three stanzas, and it basically shows that grief feels bad like broken gears',
      'By using the extended metaphor of a clockmaker, the poet makes readers think deeply about time and sadness throughout the piece',
      'Clockmakers repair tiny gears, so this metaphor is used nicely by the author to illustrate emotional pain in the stanzas',
    ],
    rationale: 'Precise active verbs ("Sustaining," "weigh") and a sharp conceptual contrast ("not as sudden ruin, but as an intricate gear slipping imperceptibly") deliver rigorous, lucid commentary.',
    wrongReasons: [
      'colloquial filler ("basically shows that grief feels bad") flattens nuanced figurative meaning.',
      'vague praise ("makes readers think deeply about time and sadness") lacks concrete analytical claim.',
      'wordy passive syntax ("is used nicely by the author") weakens authority and interpretive clarity.',
    ],
  },

  // ===================== UNIT 6: LONGER FICTION OR DRAMA II (27 items) =====================
  // Topic 6.1 (7 items)
  {
    unit: 6, topicId: '6.1', practiceId: '1.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "Throughout the play, idealistic young doctor Nadia insists on publishing contaminated-well data immediately, while her cautious mentor Dr. Vance urges waiting until the town council secures replacement pumps." How does Dr. Vance function as a foil?',
    answer: 'His pragmatic caution sharpens Nadia\'s moral urgency while exposing the trade-offs of hasty action',
    distractors: [
      'His disagreement proves he secretly profits from selling contaminated well water',
      'His calm personality exists solely to provide comic pauses between heated scenes',
      'His advice confirms Nadia lacks genuine medical knowledge about waterborne illness',
    ],
    rationale: 'A strong foil illuminates both sides: Vance\'s procedural foresight highlights Nadia\'s fearless urgency while complicating a simple hero-versus-villain framing.',
    wrongReasons: [
      'wanting replacement pumps ready reflects pragmatic concern for residents rather than corrupt profit.',
      'a serious ethical debate over public health carries dramatic gravity, not comic filler.',
      'the disagreement centers on timing and strategy rather than disputing Nadia\'s medical science.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '1.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel summary: "Early in the novel, apprentices Theo and Caleb mock each other\'s accents; after surviving a winter foundry fire side by side, Theo quietly defends Caleb\'s design patent before the board." What does this shift reveal?',
    answer: 'Shared crisis transforms superficial rivalry into loyal, principled solidarity',
    distractors: [
      'Theo defends the patent solely to claim half of Caleb\'s future wages',
      'Both apprentices realize they dislike metalworking and leave the foundry immediately',
      'Caleb still resents Theo\'s accent and refuses to accept help before the board',
    ],
    rationale: 'Moving from petty teasing to public defense of a rival\'s intellectual credit marks an authentic relational transformation forged under shared danger.',
    wrongReasons: [
      'no mention of financial kickbacks or self-interest undercuts Theo\'s quiet defense.',
      'defending a foundry design patent confirms continuing commitment to their craft.',
      'nothing in the summary indicates Caleb rejected Theo\'s support.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '1.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "In Act I, steward Martin boasts that obedience keeps a household safe; in Act III, after witnessing his employer falsify a sailor\'s wage book, Martin hands the original ledger to the harbor magistrate." What is the function of Martin\'s transformation?',
    answer: 'It shows conscience overriding institutional loyalty once complicity becomes undeniable',
    distractors: [
      'It proves Martin was secretly spying for the harbor magistrate since Act I',
      'It demonstrates that Martin misunderstood how shipping wage books operate',
      'It indicates Martin expects the magistrate to appoint him owner of the fleet',
    ],
    rationale: 'Martin\'s arc from complacent deference to principled whistleblowing dramatizes the moral tipping point where silent obedience becomes active injustice.',
    wrongReasons: [
      'his Act I praise of obedience establishes genuine earlier belief, not undercover espionage.',
      'spotting a falsified ledger proves acute bookkeeping competence rather than confusion.',
      'handing over evidence risks his own livelihood without promising fleet ownership.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '1.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Sister Margot preserves every tattered postcard in tissue paper; Sister Isabel throws open every window and sells unneeded heirlooms to fund neighborhood tutoring." What thematic tension do these foil sisters embody?',
    answer: 'Reverent preservation of family memory versus active renewal serving the living present',
    distractors: [
      'A criminal dispute over who illegally stole antique postcards from the attic',
      'Proof that Margot loves her deceased ancestors while Isabel hates her family',
      'A practical debate about the best brand of tissue paper for archiving ink',
    ],
    rationale: 'Pairing Margot\'s tender archival care with Isabel\'s outward-looking generosity dramatizes two legitimate but competing ways of honoring inheritance.',
    wrongReasons: [
      'their contrasting habits reflect differing philosophies of heritage rather than criminal theft.',
      'funding community tutoring shows generous vitality rather than hatred of family.',
      'tissue paper is a concrete detail symbolizing preservation rather than a shopping debate.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '1.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "KING: Have I not raised you from clerk to chancellor? / CHANCELLOR: And therefore I owe you truth sharper than flattery, even if it costs me the seal." How does the chancellor redefine their alliance?',
    answer: 'He argues that authentic loyalty requires candid dissent rather than servile agreement',
    distractors: [
      'He threatens to seize the royal crown if the king ignores his tax proposal',
      'He denies that the king played any role in promoting him from clerk',
      'He resigns immediately because he prefers working quietly as a clerk again',
    ],
    rationale: 'Reframing gratitude ("therefore I owe you truth") as the very reason to speak uncomfortable candor elevates their bond from patronage to principled counsel.',
    wrongReasons: [
      'accepting loss of the seal shows willing self-sacrifice rather than a coup threat.',
      'his reply "And therefore" explicitly acknowledges the king\'s patronage before reframing duty.',
      'saying "even if it costs me" signals courage under risk rather than eager resignation.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Though Judge Calder prides himself on fearless impartiality, he softens his voice and skips two cross-examination questions whenever his boyhood friend takes the witness stand." What does this subtle action reveal?',
    answer: 'Unconscious personal bias quietly compromises his professed judicial neutrality',
    distractors: [
      'Calder forgot his remaining questions because the courtroom afternoon grew warm',
      'Calder proves that lifelong friendship improves strict legal impartiality',
      'Calder intends to announce his immediate retirement before the verdict arrives',
    ],
    rationale: 'Juxtaposing Calder\'s vocal pride in impartiality with softened tones and omitted questions exposes human favoritism operating beneath institutional ideals.',
    wrongReasons: [
      'specifically skipping questions for his boyhood friend points to bias, not heat fatigue.',
      'omitting cross-examination weakens impartiality rather than strengthening it.',
      'nothing in the excerpt suggests Calder plans to resign or even admits his lapse.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '1.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original drama summary: "Both protagonists lose their inherited farms in the same flood: Aaron spends Acts II and III suing every neighbor in bitter isolation, while Esther helps establish a shared highland cooperative." What thematic insight does this foil pairing advance?',
    answer: 'Shared loss does not dictate fate; moral character appears in how people respond',
    distractors: [
      'Aaron\'s legal background gave him better flood insurance than Esther received',
      'Esther cared far less about her family\'s ancestral land than Aaron did',
      'Highland cooperatives guarantee permanent protection against every future flood',
    ],
    rationale: 'Subjecting two characters to the exact same disaster isolates their divergent moral choices—litigious bitterness versus communal rebuilding—as the play\'s ethical core.',
    wrongReasons: [
      'suing neighbors in bitterness signals grievance rather than superior insurance coverage.',
      'rebuilding with neighbors reflects resilience after shared grief rather than apathy.',
      'the contrast centers on ethical responses to loss rather than engineering guarantees.',
    ],
  },
  // Topic 6.2 (7 items)
  {
    unit: 6, topicId: '6.2', practiceId: '3.A', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Original novel summary: "Chapter 1 begins in medias res as rescue lanterns bob across a stormy harbor; Chapters 2 through 4 flash back six months to trace how the lighthouse keeper\'s faulty signal log began." How is the plot structured?',
    answer: 'Non-linearly, opening amid crisis before using flashback to reveal underlying causes',
    distractors: [
      'Strictly chronologically from the lighthouse keeper\'s birth to his retirement',
      'As a collection of unrelated nautical essays lacking any continuing characters',
      'In reverse daily order moving backward one hour per chapter until dawn',
    ],
    rationale: 'Starting in the middle of the stormy rescue ("in medias res") and stepping back six months uses non-linear ordering to pair immediate urgency with causal inquiry.',
    wrongReasons: [
      'flashing back six months after a crisis opening explicitly breaks strict chronology.',
      'tracing one keeper\'s signal log establishes a unified narrative rather than unrelated essays.',
      'jumping back six months to move forward differs from moving backward hour by hour.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '3.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "In Act I, while characters toast their new steamboat, a minor carpenter casually notes that the boiler gauge needle sticks at ninety whenever the brass casing heats." What is the structural function of this brief detail?',
    answer: 'It plants understated foreshadowing that raises dread before a later mechanical crisis',
    distractors: [
      'It proves the playwright wished to write a technical manual on steam engines',
      'It resolves the play\'s central romantic triangle before Act I concludes',
      'It reassures the audience that the steamboat will complete every voyage safely',
    ],
    rationale: 'Slipping a warning about a sticking pressure gauge into a celebratory toast embeds classic foreshadowing, letting the audience anticipate disaster beneath festive optimism.',
    wrongReasons: [
      'a brief warning embedded in celebration serves dramatic suspense rather than engineering instruction.',
      'a sticking boiler gauge relates to impending physical peril, not romantic closure.',
      'a malfunctioning pressure gauge signals danger rather than guaranteeing safe passage.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '3.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel structure: "Halfway through the novel, just as the protagonist is about to sign away her family\'s shipyard, an extended flashback recounts her grandmother rowing through winter ice to save its first hull." Why is the flashback placed at this exact juncture?',
    answer: 'It illuminates the emotional weight of ancestral sacrifice at the peak of her dilemma',
    distractors: [
      'It stalls the plot randomly because the author wanted a longer middle section',
      'It proves the grandmother disapproved of modern metal shipbuilding techniques',
      'It confirms that the protagonist has already forgotten her grandmother\'s name',
    ],
    rationale: 'Interrupting the pen-in-hand moment with ancestral grit heightens suspense and clarifies why selling the yard feels like more than a financial transaction.',
    wrongReasons: [
      'placing a heritage flashback right at the signing crisis maximizes stakes rather than padding length.',
      'saving the first hull through ice dramatizes resilience rather than opposing modern steel.',
      'recalling the vivid memory right before signing proves deep awareness, not forgetfulness.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel structure: "Two alternating timelines—1924 letters from a botanical illustrator and 1998 notes from her great-niece cataloging the same pressed ferns—converge in the final chapter." What does this dual-timeline structure achieve?',
    answer: 'It reveals hidden echoes across generations so past mysteries illuminate present identity',
    distractors: [
      'It proves that botanical pressing techniques changed drastically between 1924 and 1998',
      'It keeps both stories permanently separate so neither character affects the other',
      'It eliminates all narrative suspense by summarizing the ending on page one',
    ],
    rationale: 'Interweaving two eras around shared pressed specimens lets readers trace quiet emotional inheritance and see how uncovering buried history reshapes the living heir.',
    wrongReasons: [
      'the specimens link human legacies across generations rather than teaching herbarium methods.',
      'the summary explicitly states both timelines converge in the final chapter.',
      'gradual convergence across chapters builds discovery and resonance rather than spoiling the end.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '3.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "Throughout Acts I and II, the family casually jokes about Uncle Victor\'s locked mahogany trunk; when Victor opens it in Act III to reveal stacks of unpaid charity pledges, the room falls silent." How does this delayed reveal function?',
    answer: 'It converts a running comic prop into a devastating reversal of family self-image',
    distractors: [
      'It confirms the family\'s humorous suspicion that Victor hid pirate gold inside',
      'It demonstrates that mahogany trunks preserve paper better than cedar chests',
      'It weakens Act III by contradicting everything established in earlier scenes',
    ],
    rationale: 'Transforming a familiar joke into proof of hollow philanthropy creates a sharp peripeteia (reversal) that forces the household to confront its curated illusions.',
    wrongReasons: [
      'unpaid charity pledges shatter playful fantasy rather than confirming hidden treasure.',
      'the trunk functions as a dramatic symbol of hypocrisy rather than furniture preservation advice.',
      'planting the trunk across Acts I-II sets up the Act III reveal seamlessly rather than contradicting it.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '3.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel structure: "A frame narrative opens with an elderly archivist showing a student a burned concert program, then hands the floor to the archivist\'s sixty-year-old memory before returning to the archive at dusk." What is the function of this frame?',
    answer: 'It grounds past events in reflective hindsight and highlights how memory survives through retelling',
    distractors: [
      'It proves that the student does not believe a single word of the archivist\'s story',
      'It removes all emotional connection to the concert by burying it inside library rules',
      'It shows that the concert program survived the fire without any visible charring',
    ],
    rationale: 'Framing the central tale with an artifact handed to a younger listener foregrounds stewardship of memory and gives past passions elegiac perspective.',
    wrongReasons: [
      'no skepticism or disbelief from the student appears in the frame description.',
      'presenting a cherished burned keepsake deepens intimacy rather than imposing dry rules.',
      'the summary explicitly describes the artifact as a "burned concert program."',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '3.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original novel structure: "The novel withholds the true reason for the protagonist\'s exile until Chapter 22, forcing readers to reassess twenty-one chapters of quiet gestures they earlier took for coldness." What is the structural impact of this delayed exposition?',
    answer: 'It implicates readers in hasty judgment, enacting the novel\'s theme of misread appearances',
    distractors: [
      'It reveals a serious structural flaw requiring readers to stop reading at Chapter 21',
      'It proves the protagonist enjoyed deceiving neighbors purely for personal amusement',
      'It makes Chapters 1 through 21 irrelevant once the true explanation arrives',
    ],
    rationale: 'Withholding crucial motive until late makes readers experience their own premature misjudgment firsthand, turning retrospective re-evaluation into thematic power.',
    wrongReasons: [
      'purposeful delayed revelation is a classic narrative strategy for dramatic reinterpretation, not a flaw.',
      'reinterpreting apparent coldness as protective exile contradicts malicious amusement.',
      'the twist enriches earlier gestures with fresh meaning rather than erasing them.',
    ],
  },
  // Topic 6.3 (7 items)
  {
    unit: 6, topicId: '6.3', practiceId: '4.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Everyone in town envied my modest generosity, though ungrateful clerks kept resigning without notice and my own nephew crossed the street whenever he saw my carriage." How does this narrator\'s unreliability work?',
    answer: 'His self-flattering claim clashes directly with concrete behaviors showing people avoid him',
    distractors: [
      'His accurate observation confirms that townspeople genuinely admired his kindness',
      'His nephew crosses the street solely because carriage horses frighten small pedestrians',
      'His clerks resigned exclusively because higher-paying railways opened nearby',
    ],
    rationale: 'Allowing the narrator to boast of "modest generosity" while inadvertently reporting mass resignations and his nephew\'s flight signals classic self-deluded unreliability.',
    wrongReasons: [
      'fleeing relatives and quitting clerks plainly undercut his boast of universal admiration.',
      'pairing the nephew\'s avoidance with quitting clerks reveals personal aversion, not traffic safety.',
      'no rival railway wages are mentioned; the clues point squarely to his own unpleasantness.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "A seven-year-old narrator cheerfully reports that \'Father is playing hide-and-seek with the uniformed men at the gate, and Mother packed our silver spoons for a midnight picnic.\'" What effect does this naive narrator produce?',
    answer: 'Poignant dramatic irony as readers perceive grave danger beneath childish innocence',
    distractors: [
      'Lighthearted comedy confirming the family is enjoying an actual summer picnic',
      'Harsh condemnation of the child for telling deliberate falsehoods to readers',
      'Total confusion preventing readers from sensing any tension in the household',
    ],
    rationale: 'Filtering flight from authorities through innocent games ("hide-and-seek," "midnight picnic") makes readers recognize urgent peril while deepening tenderness for the child.',
    wrongReasons: [
      'uniformed men at the gate and packed silver spoons at midnight clearly signal flight, not leisure.',
      'a naive child misinterprets genuinely out of innocence rather than lying maliciously.',
      'the sharp mismatch between playful labels and menacing details makes the tension unmistakable.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "I merely borrowed three gold sovereigns from the parish box to prove how carelessly the warden guarded it—and I certainly meant to return them once my bridge luck turned." What bias drives this narrator\'s unreliability?',
    answer: 'Self-serving rationalization disguising theft as a noble security test',
    distractors: [
      'Genuine civic devotion aimed at improving parish treasury locks for everyone',
      'Severe memory loss causing him to forget where the parish box stood',
      'Impartial legal reporting describing someone else\'s financial misconduct',
    ],
    rationale: 'Calling theft "borrowing" to test security—while slipping in the giveaway about "bridge luck"—exposes transparent moral self-justification.',
    wrongReasons: [
      'gambling with stolen funds until "bridge luck turned" destroys any pretense of civic service.',
      'he recalls both the exact sum and motive clearly, ruling out amnesia.',
      'first-person confessions ("I merely borrowed") show personal culpability, not detached reporting.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "While the diplomat assures the gallery that \'treaty harmony reigns,\' the playwright leaves a messenger standing visibly upstage holding a torn dispatch marked URGENT." What form of irony operates here?',
    answer: 'Dramatic irony, because the audience sees looming crisis that the confident speaker ignores',
    distractors: [
      'Verbal irony, because the diplomat intends his audience to laugh at his speech',
      'Situational comedy, because the messenger accidentally dropped his own lunch',
      'Historical accuracy, because ancient messengers stood silently behind every podium',
    ],
    rationale: 'Granting the theater audience visual knowledge of the urgent torn dispatch while the diplomat boasts of harmony generates textbook dramatic irony.',
    wrongReasons: [
      'the diplomat speaks complacently without realizing a crisis waits behind him, not joking.',
      'a torn dispatch marked URGENT signals political emergency rather than slapstick food humor.',
      'staging a visible urgent dispatch behind a boast is deliberate ironic contrast, not trivia.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel summary: "In Chapters 1-10, narrator Arthur insists his wife Clara was \'cold and unfeeling\'; in Chapter 11, readers encounter Clara\'s unedited diary revealing she quietly paid Arthur\'s secret debts for six years." How does this shift impact the narrative?',
    answer: 'It dismantles Arthur\'s biased perspective and forces a complete re-reading of earlier scenes',
    distractors: [
      'It proves Clara forged her own diary entries to deceive future historians',
      'It confirms Arthur\'s early portrait of Clara as completely accurate and fair',
      'It shows that diaries contain less emotional truth than spoken recollections',
    ],
    rationale: 'Introducing Clara\'s corroborating document exposes Arthur\'s blind self-centeredness, illustrating how unreliable narration conceals other characters\' quiet sacrifices.',
    wrongReasons: [
      'no clue suggests forgery; the diary supplies corrective evidence against Arthur\'s bias.',
      'secretly covering his debts for six years directly refutes his label "cold and unfeeling."',
      'the diary reveals concealed devotion that Arthur\'s biased narration suppressed.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Why might an author choose a deeply biased first-person narrator rather than an objective third-person narrator in a novel about political conformity?"',
    answer: 'To let readers observe from the inside how self-deception rationalizes complicity',
    distractors: [
      'To ensure readers never question or challenge the narrator\'s political claims',
      'Because third-person narrators cannot describe political settings or public speeches',
      'To eliminate every trace of irony or ambiguity from the central conflict',
    ],
    rationale: 'Placing readers inside a compromised mind turns the act of reading into active moral detection as readers spot the fissures in the narrator\'s excuses.',
    wrongReasons: [
      'unreliable narration invites active skepticism rather than passive agreement.',
      'third-person narration handles political worlds fluently; first-person specifically targets interior bias.',
      'biased first-person voice amplifies irony and ambiguity rather than eliminating them.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.D', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original novel excerpt: "Notice how narrator Silas repeatedly adds \'as anyone fair-minded would agree\' whenever recounting quarrels with his sister, yet never quotes a single sentence she actually spoke." What narrative clue should alert careful readers?',
    answer: 'Claiming universal fairness while silencing his sister signals defensive bias',
    distractors: [
      'His courteous phrasing proves his sister never spoke aloud during family quarrels',
      'Omitting dialogue demonstrates Silas possesses an unusually concise writing style',
      'Appealing to fair-minded readers confirms Silas won every disagreement objectively',
    ],
    rationale: 'Pressuring readers to endorse his side while denying his opponent any quoted speech reveals manipulative framing designed to control sympathy.',
    wrongReasons: [
      'silencing her voice reflects narrative suppression rather than proving literal muteness.',
      'selective omission during disputes points to bias rather than neutral stylistic economy.',
      'insisting "anyone fair-minded would agree" is a classic red flag of special pleading.',
    ],
  },
  // Topic 6.4 (6 items)
  {
    unit: 6, topicId: '6.4', practiceId: '5.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel summary: "Throughout a novel about an estranged father and daughter, a cracked brass compass reappears: untouched in a drawer in Chapter 2, handed over silently in Chapter 10, and repaired with copper wire in Chapter 19." What does the evolving symbol represent?',
    answer: 'Their damaged sense of moral direction and gradual, imperfect effort toward reconciliation',
    distractors: [
      'A literal technical flaw common to nineteenth-century maritime navigation instruments',
      'Proof that the daughter dislikes copper wire compared with polished brass',
      'The father\'s plan to open a watch-and-compass repair shop after retirement',
    ],
    rationale: 'Tracking how the compass shifts from neglected to shared to visibly mended maps the arc of an imperfect yet actively repaired relationship.',
    wrongReasons: [
      'recurring at key relational milestones gives the compass symbolic weight beyond nautical trivia.',
      'mending it with copper wire signals loving repair rather than aesthetic complaint.',
      'nothing suggests a commercial repair business; the repair embodies personal healing.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '5.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "Across all three acts, every character who enters the mayor\'s parlor pauses to adjust a slightly tilted oil portrait of the city\'s founder—except the whistleblower in Act III, who walks past it without looking." What does this motif symbolize?',
    answer: 'Deference to curated civic mythology, which the whistleblower finally refuses to perform',
    distractors: [
      'Poor carpentry inside the mayor\'s parlor causing picture hooks to slip repeatedly',
      'The whistleblower\'s poor eyesight preventing her from spotting wall paintings',
      'Universal artistic admiration for the portrait painter\'s brushwork across town',
    ],
    rationale: 'Turning a repeated reflex of straightening the founder\'s portrait into an emblem of conformity makes the whistleblower\'s indifference a sharp visual declaration of independence.',
    wrongReasons: [
      'treating the repeated gesture as loose hardware ignores its pointed contrast with the whistleblower.',
      'no hint of failing vision appears; walking past it signifies ideological freedom.',
      'compulsively adjusting the founder\'s frame signals institutional deference, not art criticism.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A student writes: "The recurring motif of locked iron keys in the novel symbolizes secrecy." Which revision best deepens this into sophisticated AP thematic commentary?',
    answer: 'Hoarding iron keys meant for safety exposes how secrecy traps guardians inside mutual mistrust',
    distractors: [
      'Iron keys appear in Chapters 1, 5, 9, and 17, proving the author remembered to repeat the symbol',
      'Keys are metal objects used to lock doors, so they naturally symbolize secrets in almost every book',
      'Therefore, secrecy is a huge motif that makes the novel very mysterious and entertaining to read',
    ],
    rationale: 'Moving beyond a one-word equation ("keys = secrecy") to analyze the ironic reversal—guardians trapping themselves through mistrust—builds genuine thematic insight.',
    wrongReasons: [
      'counting chapter appearances documents repetition without interpreting its thematic consequence.',
      'relying on a cliché dictionary association misses how this specific novel complicates the symbol.',
      'calling a motif "huge" and "entertaining" substitutes vague praise for literary analysis.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '5.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Whenever the governor speaks of \'progress,\' the narrator notes dust motes drifting across unwashed courtroom glass or dry paint flaking off the gilded crest." How does this recurring imagery pattern function?',
    answer: 'It quietly undercuts official optimism by linking rhetoric to neglected material decay',
    distractors: [
      'It shows the narrator is distracted from politics by obsessive housecleaning habits',
      'It proves the governor delivered speeches exclusively inside abandoned warehouses',
      'It praises the charming antique character of historic municipal architecture',
    ],
    rationale: 'Pairing lofty speeches about "progress" with flaking gilt and dusty glass builds an ironic sensory counterpoint exposing institutional rot behind polished slogans.',
    wrongReasons: [
      'strategic placement during speeches about progress signals ironic commentary, not housekeeping fussiness.',
      'the excerpt explicitly places the scene in an active courtroom with a gilded crest.',
      'dust and flaking gilt undercut institutional vanity rather than celebrating quaint charm.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Claim: "In the play, the recurring garden wall evolves from a symbol of protective sanctuary into an emblem of suffocating exclusion." Which evidence pair best proves this evolution?',
    answer: 'Act I\'s shaded storytelling stones paired with Act III\'s defensive iron spikes atop the wall',
    distractors: [
      'Act I noting the wall\'s limestone blocks paired with Act II noting ivy growing along its mortar',
      'Act II showing a gardener sweeping leaves paired with Act III noting autumn wind along the street',
      'Act I praising the mason\'s skill paired with Act III noting the wall remained structurally sturdy',
    ],
    rationale: 'Juxtaposing safe childhood community in Act I with defensive iron spikes in Act III provides direct textual proof of both ends of the symbol\'s shift.',
    wrongReasons: [
      'limestone and ivy describe physical appearance without capturing sanctuary turning into exclusion.',
      'sweeping leaves and autumn wind establish season rather than exclusionary change.',
      'praising sturdiness in both acts proves continuity rather than symbolic transformation.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '7.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why is a literary symbol typically stronger in analytical commentary when treated as dynamic rather than fixed to a single static label?',
    answer: 'Because tracking how a symbol shifts across scenes reveals evolving character perspectives and thematic complexity',
    distractors: [
      'Because authors rarely remember what an object originally represented in Chapter 1',
      'Because single-word symbol labels are forbidden by formal university composition handbooks',
      'Because dynamic symbols allow essays to skip citing concrete scenes from the middle of a work',
    ],
    rationale: 'Objects in novels and plays gather contradictory meanings as characters change; tracing that evolution illuminates tension and growth rather than reducing art to a flat code.',
    wrongReasons: [
      'evolving symbolism reflects deliberate literary layering rather than authorial forgetfulness.',
      'handbooks discourage oversimplification for analytical depth, not because of an arbitrary ban.',
      'tracing symbolic change actually requires citing scenes across beginning, middle, and end.',
    ],
  },
];

module.exports = { APELIT_ITEMS_U4_U6 };
