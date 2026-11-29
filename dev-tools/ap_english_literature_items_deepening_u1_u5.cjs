#!/usr/bin/env node
'use strict';

// Deepening Wave 2 — 65 brand-new original AP English Literature & Composition items:
// Unit 1: Short Fiction I (13 items: 1.1=3, 1.2=3, 1.3=3, 1.4=4) -> 40 total
// Unit 2: Poetry I (13 items: 2.1=3, 2.2=3, 2.3=3, 2.4=4) -> 40 total
// Unit 3: Longer Fiction or Drama I (13 items: 3.1=3, 3.2=3, 3.3=3, 3.4=4) -> 40 total
// Unit 4: Short Fiction II (13 items: 4.1=3, 4.2=3, 4.3=3, 4.4=4) -> 40 total
// Unit 5: Poetry II (13 items: 5.1=3, 5.2=3, 5.3=3, 5.4=4) -> 40 total
// 100% original synthetic micro-prose, original poems/stanzas, and original dramatic scenes.

const APELIT_ITEMS_DEEPENING_U1_U5 = [
  // ================= UNIT 1: SHORT FICTION I (+13: 1.1=3, 1.2=3, 1.3=3, 1.4=4) =================
  {
    unit: 1, topicId: '1.1', practiceId: '1.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "When the auctioneer lifted his grandmother\'s tarnished samovar, Elias kept his paddle flat against his knee, though his thumb wore a pale crease into the wood." What do these details most clearly convey?',
    answer: 'He restrains outward longing while feeling acute private attachment',
    distractors: [
      'He intends to outbid every collector seated inside the crowded auction room',
      'He feels delighted that the tarnished urn is finally leaving his attic',
      'He cannot hear the auctioneer\'s voice from the back row of wooden chairs',
    ],
    rationale: 'Holding the paddle flat while pressing a pale crease into the wood dramatizes silent self-restraint: Elias hides emotional grief behind an outwardly composed refusal to bid.',
    wrongReasons: [
      'keeping his bidding paddle flat against his knee shows deliberate refusal to bid, not eagerness to outbid.',
      'his tense thumb pressing into the wood signals strained attachment rather than cheerful relief.',
      'reacting immediately as the samovar is lifted proves he follows the auction closely.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "At every family dinner, Aunt Marisol praised her nieces\' modest sketches loudly while slipping her own prize-winning botanical watercolors face-down beneath the sideboard linen." What motive emerges here?',
    answer: 'She downplays her own mastery to give younger relatives unshadowed room',
    distractors: [
      'She secretly fears her nieces will steal her botanical brushes after dessert',
      'She believes her award-winning paintings are too badly damaged to display',
      'She dislikes receiving praise from family members during holiday meals',
    ],
    rationale: 'Enthusiastically celebrating her nieces while quietly hiding her own prize-winning work reveals generous self-effacement aimed at nurturing the girls\' confidence without competition.',
    wrongReasons: [
      'nothing in the passage hints at suspicion, theft, or protectiveness over painting supplies.',
      'the watercolors are explicitly described as prize-winning rather than damaged or defective.',
      'her gesture centers on elevating her nieces\' budding pride rather than resenting family compliments.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.E', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Darius boasted that the small coastal town held nothing for an ambitious draftsman, yet he sketched the harbor\'s crooked breakwater on the back of every train schedule he bought." What complexity does this reveal?',
    answer: 'His restless ambition coexists with an unspoken devotion to home',
    distractors: [
      'He sketches the breakwater strictly to sell tourist postcards at the station',
      'He forgot how to draw urban skyscrapers after living beside the harbor',
      'He intends to sabotage the town\'s stone seawall before boarding his train',
    ],
    rationale: 'Repeatedly drawing the hometown breakwater right on the train schedules meant to carry him away exposes a poignant contradiction between conscious restlessness and deep rootedness.',
    wrongReasons: [
      'doodling on train schedules expresses involuntary preoccupation rather than a postcard business plan.',
      'nothing suggests declining technical skill or inability to draft city buildings.',
      'sketching a familiar harbor landmark reflects emotional attachment rather than hostile sabotage.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Brass doorplates gleamed along the upper avenue, where manicured hedges hid every porch; two streets downhill, laundry snapped between fire escapes above open stoop chessboards." What social contrast does this setting convey?',
    answer: 'Guarded affluent privacy set sharply against lively working-class sociability',
    distractors: [
      'Identical architectural customs shared equally across every block of the hillside',
      'Rapid industrial pollution forcing wealthy residents to abandon upper avenues',
      'Seasonal autumn storms damaging hedges and fire escapes on both streets',
    ],
    rationale: 'Juxtaposing hidden porches behind manicured hedges with communal stoop chessboards and snapping laundry uses physical details to map distinct class values and neighborhood rhythms.',
    wrongReasons: [
      'the hillside deliberately contrasts closed-off upper porches with open downhill stoop life.',
      'gleaming brass and trimmed hedges indicate thriving upper-avenue upkeep rather than abandonment.',
      'nothing in the excerpt describes storm damage or severe autumn weather.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Inside the watchmaker\'s cellar, forty pendulums ticked in staggered rhythm, making every pause in Nora\'s confession sound like a courtroom countdown." How does the setting function here?',
    answer: 'The relentless ticking heightens Nora\'s psychological pressure and dread',
    distractors: [
      'The cellar workshop offers Nora calm musical solace while she speaks',
      'The forty clocks prove the watchmaker ignores mechanical precision completely',
      'The passage shifts focus away from Nora\'s confession to clockmaking history',
    ],
    rationale: 'Comparing staggered pendulums to a "courtroom countdown" turns ambient setting noise into an active emotional amplifier, intensifying guilt and urgency during Nora\'s silences.',
    wrongReasons: [
      'likening ticking clocks to a courtroom countdown conveys tension and scrutiny, not peaceful solace.',
      'maintaining forty ticking pendulums signals dedicated craftsmanship rather than mechanical neglect.',
      'the setting directly serves Nora\'s confession rather than digressing into horological history.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Though the desert sun bleached every painted fence white, Mateo kept watering a single stubborn rosemary bush beside his porch until its dark needles smelled sharper than rain." What does this character-setting bond suggest?',
    answer: 'Mateo asserts quiet persistence and care against a harsh landscape',
    distractors: [
      'Mateo refuses to acknowledge that the surrounding desert climate is arid',
      'The desert heat makes rosemary impossible to cultivate anywhere near porches',
      'Mateo waters the bush solely to impress passing municipal water inspectors',
    ],
    rationale: 'Nurturing one fragrant dark rosemary plant amid sun-bleached fences characterizes Mateo through active resistance—carving vitality and dignity out of an unforgiving environment.',
    wrongReasons: [
      'careful daily watering shows intimate awareness of desert aridity rather than denial.',
      'the thriving, sharp-scented dark needles prove his persistent care succeeds.',
      'nothing in the excerpt mentions municipal inspectors or performative display.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.A', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'A short story opens in the middle of a tense argument over a torn will, then only in the third page reveals the quiet week of caretaking that preceded the uncle\'s death. What structural technique is the opening using?',
    answer: 'In medias res, launching straight into conflict before supplying backstory',
    distractors: [
      'Strict chronological exposition beginning years before any tension arises',
      'Circular epilogue repeating the closing scene before any dialogue occurs',
      'Omniscient summary resolving every family dispute in the opening sentence',
    ],
    rationale: 'Beginning directly inside an active dispute (in medias res) hooks reader attention immediately and makes the later caretaking backstory resonate with sharper irony and context.',
    wrongReasons: [
      'starting mid-argument and backtracking on page three departs deliberately from chronological order.',
      'an epilogue follows the main resolution rather than launching the opening dispute.',
      'opening amid a torn-will argument escalates conflict rather than resolving it upfront.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In a story about two rival pianists, the author places their quiet shared tea during a blackout right BEFORE the championship recital. What structural function does this placement serve?',
    answer: 'It humanizes their rivalry so the ensuing competition carries deeper emotional stakes',
    distractors: [
      'It eliminates all musical competition before either pianist steps onstage',
      'It interrupts the recital with unrelated trivia about electrical grid repairs',
      'It proves both pianists intend to withdraw from the championship together',
    ],
    rationale: 'Sequencing an intimate moment of unexpected camaraderie right before the contest complicates simple victory-or-defeat tension, giving the recital richer psychological resonance.',
    wrongReasons: [
      'sharing tea complicates emotional stakes without canceling the upcoming championship recital.',
      'the blackout serves as an intimate catalyst for character connection rather than grid trivia.',
      'nothing indicates that either competitor plans to forfeit the recital.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.F', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "If Priya reports the cracked kiln seam, her ceramic collective misses the festival deadline; if she fires the bowls anyway, half the glaze work may shatter." What conflict drives this moment?',
    answer: 'An ethical dilemma pitting craft integrity against collective deadline pressure',
    distractors: [
      'A purely external storm threatening to flood the ceramic studio basement',
      'A personal grudge between Priya and an unnamed rival festival judge',
      'A trivial technical choice carrying zero consequences for the collective',
    ],
    rationale: 'Forcing Priya to choose between honest craft safety (missing the festival) and risky expediency (shattered work) builds an internal moral and practical conflict with clear stakes.',
    wrongReasons: [
      'the excerpt centers on a human decision over a cracked kiln rather than external weather.',
      'no rival judge or personal animosity appears anywhere in the passage.',
      'both missing the festival and risking shattered bowls represent major stakes for the collective.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '4.A', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Original fiction excerpt: "Sora watched her father fold the telegram twice, wondering whether his calm jaw masked relief or quiet ruin, though she dared not ask." Which point of view governs this sentence?',
    answer: 'Third-person limited anchored inside Sora\'s perceptions and uncertainty',
    distractors: [
      'First-person participant narration told directly in Sora\'s own "I" voice',
      'Third-person omniscient revealing the father\'s unspoken private thoughts freely',
      'Second-person direct address instructing the reader how to fold telegrams',
    ],
    rationale: 'Using third-person pronouns ("Sora," "she") while restricting interior access strictly to Sora\'s guesses about her father\'s hidden feelings defines third-person limited narration.',
    wrongReasons: [
      'first-person narration would use "I" rather than referring to Sora in the third person.',
      'Sora\'s uncertainty ("wondering whether") proves the narrator withholds the father\'s inner thoughts.',
      'second-person narration addresses the reader as "you," which does not appear here.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '4.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why might an author choose a child\'s first-person perspective to narrate a tense wartime border crossing rather than an adult historian\'s omniscient view?',
    answer: 'Limited innocent observation sharpens reader dread by letting adults\' fear show indirectly',
    distractors: [
      'Child narrators automatically provide comprehensive military strategy maps and dates',
      'First-person child voices prevent readers from sensing any danger at checkpoints',
      'Adult omniscient narrators are incapable of describing historical travel settings',
    ],
    rationale: 'A child\'s concrete sensory focus—noticing trembling hands or hushed whispers without grasping geopolitics—creates powerful dramatic irony and emotional immediacy.',
    wrongReasons: [
      'narrow personal perspective deliberately withholds broad strategic overviews in favor of immediacy.',
      'adult fear filtered through an innocent eye intensifies rather than erases tension for readers.',
      'omniscient narrators can readily depict history; the child lens is a distinct stylistic choice.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '7.A', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which sentence offers a defensible literary-analysis claim backed by concrete textual detail rather than bare plot summary?',
    answer: 'By keeping Elias\'s bidding paddle flat while his thumb creases the wood, the story reveals grief held in check.',
    distractors: [
      'In the story, Elias attends an auction where an auctioneer lifts his grandmother\'s tarnished samovar.',
      'The author writes a very interesting passage about an old family object being sold at auction.',
      'Samovars are traditional metal urns historically used to heat water for tea across many regions.',
    ],
    rationale: 'Connecting specific gestures (flat paddle, creased wood) directly to an interpretive judgment (grief held in check) builds an arguable literary claim rather than summarizing events.',
    wrongReasons: [
      'merely recounting what happened at the auction stays at plot summary without interpretation.',
      'vague praise ("very interesting passage") makes no concrete interpretive argument.',
      'supplying general historical background on samovars avoids analyzing the text\'s craft.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '7.D', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A student claims a story\'s narrator quietly judges the town\'s wealthy host, then cites only: "The dinner table held silver candlesticks." Why is this evidence insufficient on its own?',
    answer: 'Neutral physical inventory fails to show ironic diction or critical perspective',
    distractors: [
      'Silver candlesticks can never appear in stories about wealthy hosts',
      'Short quotations are prohibited inside AP English Literature body paragraphs',
      'Narrative judgment can be proven only by citing the story\'s final sentence',
    ],
    rationale: 'Proving narrative judgment requires textual clues of attitude—such as ironic adjectives, pointed contrasts, or mocking tone—rather than a plain neutral object description.',
    wrongReasons: [
      'candlesticks fit the setting naturally, yet on their own they carry zero critical tone.',
      'concise embedded quotations are encouraged when they carry genuine interpretive weight.',
      'evidence of narrator attitude can appear anywhere tone or diction reveals bias.',
    ],
  },

  // ================= UNIT 2: POETRY I (+13: 2.1=3, 2.2=3, 2.3=3, 2.4=4) =================
  {
    unit: 2, topicId: '2.1', practiceId: '4.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Keep your gilded compass, captain— / I read the cove by salt-rust iron / and the pull of drowned oak pilings." What distinguishes this poetic speaker?',
    answer: 'Confident vernacular familiarity pitted against formal authority',
    distractors: [
      'Timid deference apologizing for lacking an expensive brass compass',
      'Detached academic interest in nineteenth-century shipwright metallurgy',
      'Joyful gratitude thanking the captain for gifting a gleaming instrument',
    ],
    rationale: 'Dismissing the "gilded compass" in favor of intimate local markers ("salt-rust iron," "drowned oak pilings") crafts a proud, experienced speaker rooted in lived coastal knowledge.',
    wrongReasons: [
      'telling the captain "Keep your gilded compass" conveys defiant confidence rather than apology.',
      'intimate tactile navigation cues express lived pride rather than academic metallurgy.',
      'the speaker rejects the gilded compass pointedly instead of thanking the captain.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '4.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "I sweep the porch at dusk, / not hoping you will turn the lane, / yet leaving the lantern trimmed and dry." What speaker tension emerges from these lines?',
    answer: 'Conscious denial of hope undermined by quiet, persistent longing',
    distractors: [
      'Bitter anger demanding the absent listener never visit the house again',
      'Practical indifference focused strictly on conserving kerosene lamp oil',
      'Amused relief that evening chores can finally finish before nightfall',
    ],
    rationale: 'Claiming "not hoping" while tending the lantern "trimmed and dry" exposes gentle self-deception: the speaker\'s tender preparation betrays lingering expectation.',
    wrongReasons: [
      'trimming a welcoming porch lantern contradicts bitter rejection or hostility.',
      'preparing the lantern specifically for dusk contradicts indifferent oil conservation.',
      'the deliberate "not hoping... yet leaving" pivot signals poignant yearning, not amused relief.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '1.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why must close readers of poetry distinguish carefully between the poem\'s "speaker" and the historical biography of the poet?',
    answer: 'Poets often adopt invented personas whose voices and beliefs differ from their own',
    distractors: [
      'Poets are legally forbidden from ever writing autobiographical lyric poems',
      'Every poetic speaker must be an inanimate object rather than a human voice',
      'Identifying a speaker automatically eliminates the need to analyze imagery',
    ],
    rationale: 'Like dramatic actors, poets construct personas—sometimes ironic, historical, or flawed—so attributing every claim directly to the poet risks serious misreading.',
    wrongReasons: [
      'poets may draw on personal life, yet treating every poem as literal diary biography is a fallacy.',
      'most poetic speakers are human personas, though dramatic monologues vary widely.',
      'speaker analysis works hand in hand with diction, structure, and imagery.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '3.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem structure: Stanza 1 catalogs noisy summer orchard harvests in flowing unpunctuated lines; Stanza 2 consists of three brief, end-stopped lines describing a bare frozen bough. What structural purpose does this shift serve?',
    answer: 'Abrupt brevity and pauses enact winter stillness against summer abundance',
    distractors: [
      'Shorter lines prove the poet ran out of vocabulary for winter fruit',
      'End-stopped lines accelerate tempo faster than unpunctuated summer lines',
      'The stanza break hides any relationship between summer and winter imagery',
    ],
    rationale: 'Pairing lush enjambed summer lines against sparse end-stopped winter lines uses form as meaning—letting rhythm itself contract into frostbound quiet.',
    wrongReasons: [
      'deliberate rhythmic contraction is a classic poetic craft choice, not a lack of words.',
      'end-stopped pauses slow and halt momentum rather than accelerating tempo.',
      'juxtaposing the two stanzas highlights—rather than hides—seasonal contrast.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "In noon\'s brass glare the quarry looks all stone; / at moonrise every ledge leaks silver rain." How does this couplet\'s contrast function?',
    answer: 'Contrasting light reveals hidden beauty beneath harsh daytime austerity',
    distractors: [
      'It proves moonlight physically turns dry granite boulders into liquid rain',
      'It argues that quarry laborers prefer working strictly during summer noon',
      'It shows both midday and midnight produce identical barren impressions',
    ],
    rationale: 'Opposing "noon\'s brass glare" ("all stone") against "moonrise" ("silver rain") demonstrates how shifting perception transforms stark terrain into luminous grace.',
    wrongReasons: [
      '"leaks silver rain" is visual metaphor for moonlight sheen, not literal stone liquefaction.',
      'nothing in the couplet discusses quarry shifts or labor preferences.',
      'the entire couplet pivots on stark transformation from harsh stone to shimmering silver.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an original two-stanza poem about reconciliation, the refrain "We set two cups beside the sink" ends Stanza 1 amid icy silence and ends Stanza 2 after a tearful apology. What effect does repeating the exact refrain create?',
    answer: 'Identical domestic words register emotional healing through changed context',
    distractors: [
      'Repeating one line proves neither character\'s feelings altered at all',
      'The refrain distracts readers from noticing the tearful apology in Stanza 2',
      'Refrains serve strictly decorative musical rhythm without thematic weight',
    ],
    rationale: 'Incremental repetition gains power from context: the same quiet household act shifts from strained habit in Stanza 1 to tender renewal in Stanza 2.',
    wrongReasons: [
      'the emotional shift between icy silence and tearful apology transforms the refrain\'s resonance.',
      'echoing the exact cups magnifies the apology\'s quiet domestic significance rather than distracting.',
      'refrains routinely anchor thematic evolution as surrounding stanzas change meaning.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '6.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "The old ledger snaps shut like a winter trap, / sealing three seasons of unpaid flour inside." How does the simile function in these lines?',
    answer: 'Comparing the closing book to a winter trap casts debt as harsh captivity',
    distractors: [
      'It suggests the baker hunts wild animals behind the flour mill',
      'It softens financial anxiety into lighthearted seasonal cheer',
      'It proves the leather binding was manufactured during a snowstorm',
    ],
    rationale: 'Equating the ledger\'s snap with a "winter trap" imbues ordinary bookkeeping with cold menace, framing accumulated debt as inescapable confinement.',
    wrongReasons: [
      'the simile links debt figuratively to a trap rather than describing literal hunting.',
      'winter trap imagery sharpens bleak dread rather than creating cheerful relief.',
      'nothing in the lines refers to when the bookbinding leather was crafted.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '5.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Chalk dust hangs pale in the slant of four o\'clock sun; / ink dries crusted on the desk\'s carved initials." What atmosphere does this visual imagery establish?',
    answer: 'Hushed, lingering nostalgia in an emptied classroom after hours',
    distractors: [
      'Frantic mid-morning panic during an unannounced fire drill',
      'Bitter satire mocking school architecture for poor ventilation',
      'Triumphant celebration of graduation speeches inside a crowded hall',
    ],
    rationale: 'Suspended chalk dust, late-afternoon slanting light, and dried ink over carved initials evoke quiet stillness and the faint permanence of departed students.',
    wrongReasons: [
      'motionless dust in late sun evokes quiet after-hours pause rather than frantic alarm.',
      'the tactile classroom details convey wistful reverence rather than bitter satire.',
      'empty desks and crusted ink signal solitude rather than a crowded ceremony.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '6.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Her patience thinned like ice on an April pond, / clear enough to show every stone beneath." What double insight does this simile convey?',
    answer: 'Fragility nearing fracture paired with startling emotional transparency',
    distractors: [
      'Unbreakable winter hardness freezing all conversation permanently',
      'Joyful anticipation of warm summer swimming weather in April',
      'Complete opacity hiding her feelings from everyone beside her',
    ],
    rationale: 'April pond ice is both precariously thin (about to crack) and glass-clear (revealing the stones below), capturing vulnerability and unmistakable clarity simultaneously.',
    wrongReasons: [
      'thinning April ice signals imminent breaking rather than solid winter permanence.',
      'thinning patience conveys strained tension rather than lighthearted swimming joy.',
      '"clear enough to show every stone" explicitly signals transparency, not opacity.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '7.A', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which student sentence states an arguable poetry-analysis claim paired with textual proof rather than mere device spotting?',
    answer: 'Calling unpaid debt a "winter trap" turns routine bookkeeping into cold captivity.',
    distractors: [
      'The poet uses a simile in line one when comparing a ledger to a winter trap.',
      'This poem is about a ledger that has three seasons of flour written inside.',
      'Similes use the words "like" or "as" to compare two different objects clearly.',
    ],
    rationale: 'Moving beyond naming "simile" to argue HOW "winter trap" reframes bookkeeping as captivity creates a defensible, evidence-grounded literary claim.',
    wrongReasons: [
      'merely identifying that a simile appears in line one stops at device labeling without interpretation.',
      'paraphrasing that flour is written in a ledger stays purely at literal summary.',
      'defining what a simile is offers textbook trivia rather than analyzing this poem.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A student quotes the poetic line "I sweep the porch at dusk... yet leaving the lantern trimmed and dry," then writes: "This shows the speaker has feelings." Which commentary revision provides real analytical depth?',
    answer: 'Tending the trimmed lantern despite disavowing hope exposes a quiet ache left unspoken.',
    distractors: [
      'The speaker sweeps the porch and leaves a lantern sitting dry outside at dusk.',
      'This line contains very descriptive imagery that makes the reader feel many emotions.',
      'Lanterns require dry wicks and regular trimming before evening darkness settles outside.',
    ],
    rationale: 'Pinpointing the exact contradiction between verbal denial ("not hoping") and tender action ("trimmed and dry") unpacks psychological complexity rather than settling for vague praise.',
    wrongReasons: [
      'restating the porch sweeping and lantern in prose merely paraphrases the quote.',
      'generic claims about "descriptive imagery" and "many emotions" analyze zero specific meaning.',
      'explaining practical lamp upkeep treats a poetic gesture as a literal hardware manual.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'When embedding poetic quotations inside a literary-analysis paragraph, which integration choice best preserves analytical flow and precision?',
    answer: 'Weave crisp 2–5 word phrases ("salt-rust iron," "drowned oak pilings") directly into your own sentences.',
    distractors: [
      'Copy the entire twenty-line poem as a single block quote before writing one closing sentence.',
      'Summarize the poem broadly without quoting a single word of the poet\'s actual diction.',
      'Alter the poet\'s wording silently so rhymes match your own paragraph\'s rhythm.',
    ],
    rationale: 'Embedding brief, resonant phrases syntactically lets commentary stay laser-focused on exact connotations without surrendering half the paragraph to unanalyzed block quotes.',
    wrongReasons: [
      'dumping an entire twenty-line poem crowds out analytical commentary completely.',
      'omitting all textual language prevents close reading of diction and figurative connotations.',
      'silently changing a poet\'s words violates textual fidelity and quotation conventions.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Which revision eliminates vague "device-listing" prose ("The poet uses diction, imagery, and contrast to show mood") in favor of crisp literary argumentation?',
    answer: 'Juxtaposing harsh daytime stone with luminous silver moonlight charts how quiet observation softens bleakness.',
    distractors: [
      'The poem features strong diction, effective imagery, great contrast, and a very powerful mood.',
      'Many poetic devices appear across both lines of this short two-line rhyming couplet.',
      'Mood is an important literary element that poets build using contrast and descriptive imagery.',
    ],
    rationale: 'Naming the concrete images ("daytime stone" vs. "silver moonlight") and their interpretive arc ("quiet observation softens bleakness") replaces empty buzzwords with genuine insight.',
    wrongReasons: [
      'stacking adjectives ("strong," "effective," "great," "powerful") adds zero interpretive specificity.',
      'counting devices across two lines says nothing about what the poem actually communicates.',
      'defining mood generally reads like a glossary note rather than an analysis of the poem.',
    ],
  },

  // ================= UNIT 3: LONGER FICTION OR DRAMA I (+13: 3.1=3, 3.2=3, 3.3=3, 3.4=4) =================
  {
    unit: 3, topicId: '3.1', practiceId: '1.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Across a three-act original drama, shipyard clerk Arthur begins by obeying his director\'s flawed cargo manifests without question; by Act III, he lays the true ballast log openly before the port board. What does his arc dramatize?',
    answer: 'A dynamic shift from timid compliance to principled moral courage',
    distractors: [
      'Static stubbornness refusing to alter workplace habits across three acts',
      'Sudden carelessness forgetting how to balance basic shipping weights',
      'Comic relief distracting audiences from the shipyard\'s safety crisis',
    ],
    rationale: 'Moving from silent obedience to public truth-telling despite personal risk traces a classic dynamic character arc rooted in growing ethical conscience.',
    wrongReasons: [
      'reversing his obedience publicly in Act III marks major change rather than static immobility.',
      'producing the true ballast log shows accuracy and integrity rather than carelessness.',
      'confronting safety fraud before a port board carries grave dramatic tension, not comic relief.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "SOPHIE: Tell the tenants the roof holds until spring. (Alone, she pulls two buckets from the pantry and sets them beneath the nursery rafters.)" How do Sophie\'s words and stage action interact?',
    answer: 'Private preparation exposes anxious dread beneath her confident public front',
    distractors: [
      'Setting buckets proves she truly believes the roof will stay watertight',
      'The stage direction shows she enjoys deceiving tenants for cruel amusement',
      'Her pantry gesture shifts the play\'s focus strictly to household plumbing',
    ],
    rationale: 'Dramatic subtext thrives on gap between speech and solitary action: reassuring tenants while quietly placing buckets under the nursery reveals protective panic and constrained choices.',
    wrongReasons: [
      'placing buckets beneath the rafters proves she expects leaks rather than trusting the roof.',
      'her anxious protection of the nursery signals quiet desperation, not cruel amusement.',
      'the leaking roof symbolizes financial and moral strain rather than mundane plumbing trivia.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '1.B', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an extended novel, a proud magistrate remains utterly unchanged from Chapter 1 to Chapter 20 even after his rigid verdicts fracture his own family. What interpretive purpose can a STATIC central character serve?',
    answer: 'His refusal to bend exposes the destructive cost of institutional pride',
    distractors: [
      'A static character always proves the novelist failed to finish character development',
      'Remaining unchanged guarantees the magistrate wins readers\' unqualified admiration',
      'Static characters appear exclusively in brief fairy tales, never in novels',
    ],
    rationale: 'Static characterization is often deliberate tragic craft: when everyone else suffers and adapts while the magistrate stays rigid, his immobility becomes the novel\'s sharpest critique.',
    wrongReasons: [
      'purposeful stasis frequently anchors tragedy and social satire rather than signaling weak writing.',
      'clinging to pride while fracturing his family typically alienates rather than wins admiration.',
      'major novels and dramas regularly center on famously unyielding, static protagonists.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '2.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "In Highbridge Manor, portraits of past judges lined the stair from floor to landing, their painted eyes angled slightly downward at every guest ascending to ask a favor." What cultural value does this setting materialize?',
    answer: 'Inherited authority designed to humble petitioners before they speak',
    distractors: [
      'Warm democratic hospitality welcoming neighbors as social equals',
      'Aesthetic neglect leaving the manor\'s grand staircase bare and dusty',
      'Rebellious rejection of legal tradition among the manor\'s owners',
    ],
    rationale: 'Lining the stair with downward-gazing judicial portraits turns interior architecture into a silent instrument of hierarchy, intimidating visitors before an interview even starts.',
    wrongReasons: [
      'staring downward at favor-seekers conveys intimidating hierarchy rather than warm equality.',
      'carefully hung ancestral portraits signal proud preservation rather than physical neglect.',
      'displaying generations of judges glorifies rather than rejects inherited legal authority.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In a play set during a winter guild strike, Act I unfolds inside a sunlit guildhall banquet while Act II unfolds in a dim coal-yard shed. How does this contrast in setting reinforce thematic conflict?',
    answer: 'Spatial disparity makes class privilege and worker scarcity unmistakable onstage',
    distractors: [
      'Moving outdoors proves the playwright disliked indoor theater lighting',
      'Both locations symbolize shared prosperity uniting masters and laborers',
      'The dim shed hides the strike\'s economic stakes from the audience',
    ],
    rationale: 'Contrasting a sunlit banquet hall with a dim coal-yard shed translates ideological and economic division directly into visual theatrical space.',
    wrongReasons: [
      'shifting from banquet warmth to coal-yard cold serves thematic meaning, not lighting dislike.',
      'the stark gap between sunlit feast and dim shed exposes division rather than shared wealth.',
      'placing strikers inside a cold shed dramatizes—rather than hides—material hardship.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '2.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama note: "Whenever Clara enters her father\'s formal drawing room, she keeps her coat buttoned to the chin and perches on the edge of the velvet sofa." What does her interaction with this setting reveal?',
    answer: 'She feels like an unwelcome outsider inside her own family\'s domestic sphere',
    distractors: [
      'She intends to inherit and redecorate the velvet drawing room promptly',
      'She is casually comfortable lingering for hours beside the hearth',
      'She forgot to remove her wool coat simply because she arrived breathless',
    ],
    rationale: 'Keeping her coat buttoned and perching ready to stand turns posture within the formal room into visible alienation—marking home as guarded territory rather than refuge.',
    wrongReasons: [
      'remaining dressed to leave signals emotional estrangement rather than ownership plans.',
      'perching on the sofa edge in a buttoned coat conveys tense readiness to flee, not comfort.',
      'recurring habit ("Whenever Clara enters") marks persistent discomfort, not one hurried arrival.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '3.E', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Midway through a four-act drama, a minor courier accidentally delivers a sealed letter to the protagonist\'s daughter instead of the banker, reversing every alliance in Acts III and IV. What structural role does this event play?',
    answer: 'A pivotal turning point (peripeteia) redirecting character loyalties and stakes',
    distractors: [
      'Static background exposition introducing initial family names peacefully',
      'An irrelevant comic digression leaving the central plot unaltered',
      'A closing denouement tying up every loose thread calmly after conflict ends',
    ],
    rationale: 'Because the misdelivered letter permanently alters knowledge and reverses alliances across the second half of the play, it functions as the drama\'s decisive turning point.',
    wrongReasons: [
      'triggering a mid-play reversal of alliances is active turning-point escalation, not calm exposition.',
      'reshaping every alliance in Acts III and IV proves the event is central, not irrelevant.',
      'the event ignites new complications midway rather than calming conflict in a closing denouement.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '3.F', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an extended novel, why do intersecting conflicts—a town\'s fight over a dam alongside two brothers\' rift over the family mill—often generate richer thematic weight than a single isolated dispute?',
    answer: 'Personal estrangement mirrors public upheaval, showing how broad change tests private bonds',
    distractors: [
      'Adding a second conflict prevents readers from identifying the main protagonist',
      'Family arguments automatically invalidate the historical realism of public dam debates',
      'Multiple conflicts exist purely to lengthen chapters without thematic connection',
    ],
    rationale: 'Braiding public and domestic conflict lets each layer illuminate the other: the brothers\' mill dispute gives intimate emotional stakes to the community\'s broader modernization crisis.',
    wrongReasons: [
      'interlocking subplots deepen rather than obscure the central character\'s dilemma.',
      'intimate family stakes enhance historical realism by grounding policy shifts in lived bonds.',
      'parallel conflicts reinforce shared themes rather than serving as disconnected filler.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '3.B', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an original tragedy, Act II ends at a jubilant wedding feast right after the audience privately hears the rival steward poison the vineyard wells. How does sequencing celebration directly beside secret betrayal work?',
    answer: 'Sharp dramatic irony intensifies foreboding as joyful toasts unfold over hidden ruin',
    distractors: [
      'The festive wedding cancels the steward\'s earlier treachery before Act III',
      'Pairing feast and betrayal confuses viewers about who poisoned the wells',
      'Happy scenes eliminate suspense completely until the closing curtain falls',
    ],
    rationale: 'Giving the audience crucial knowledge withheld from celebrating characters turns every cheerful toast into a chill of dramatic irony and mounting tragic suspense.',
    wrongReasons: [
      'celebrating in ignorance makes the coming fallout more devastating rather than canceling it.',
      'the audience explicitly witnessed the steward\'s act, so knowledge is sharp, not confused.',
      'watching doomed characters toast unknowingly maximizes rather than erases suspense.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '7.B', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'For an FRQ 3 Literary Argument prompt on how loyalty conflicts with conscience in a longer work, which draft thesis is most defensible and analytically rich?',
    answer: 'Arthur\'s shift from silent obedience to exposing falsified logs shows how blind loyalty corrodes civic duty.',
    distractors: [
      'In the play, Arthur works as a shipyard clerk who eventually brings a ballast log to a port board.',
      'Loyalty and conscience are two very important themes that appear in many famous plays and novels.',
      'Arthur is a good character who does the right thing in Act III because honesty is always best.',
    ],
    rationale: 'Connecting a specific character trajectory (silent obedience -> exposing falsified logs) to a nuanced thematic claim about institutional loyalty and civic duty yields a strong FRQ 3 thesis.',
    wrongReasons: [
      'recounting Arthur\'s job and Act III action summarizes plot without staking a thematic claim.',
      'noting generally that loyalty appears in many books makes no claim about a specific work.',
      'relying on a flat moral platitude ("honesty is always best") lacks interpretive subtlety.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In an essay on a longer work, a student writes: "Clara keeps her coat buttoned in her father\'s parlor. This shows she feels uncomfortable." How can the student elevate this commentary for AP Literature?',
    answer: 'Explain how wearing outdoor armor inside an opulent parlor turns family wealth into a barrier against intimacy.',
    distractors: [
      'Add two more sentences summarizing what color buttons were sewn on Clara\'s wool coat.',
      'State that every daughter in nineteenth-century fiction disliked sitting on velvet sofas.',
      'Replace the parlor evidence with a broad dictionary definition of the noun "comfort."',
    ],
    rationale: 'Interpreting the buttoned coat as protective armor against opulent formality bridges concrete dramatic detail directly to thematic meaning (wealth alienating familial intimacy).',
    wrongReasons: [
      'inventing button details adds surface description without deepening thematic interpretation.',
      'sweeping generalizations about all nineteenth-century daughters drift away from Clara\'s text.',
      'dictionary definitions waste analytical space instead of unpacking dramatic subtext.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Why does choosing THREE varied, pivotal scenes from early, middle, and late acts outperform summarizing the entire plot chronologically in an FRQ 3 Literary Argument essay?',
    answer: 'Curated pivotal moments trace evolving theme cleanly while leaving space for deep commentary',
    distractors: [
      'AP readers forbid mentioning any event that occurs in the middle chapters of a novel',
      'Focusing on three scenes guarantees you never need to state a thesis statement',
      'Chronological retelling is impossible unless the student memorizes page numbers',
    ],
    rationale: 'Selecting specific anchor scenes across the arc lets a writer prove transformation or tension analytically instead of wasting minutes retelling every plot twist.',
    wrongReasons: [
      'middle turning points are often essential evidence; the goal is selective curation over retelling.',
      'curated evidence still depends on a clear thesis and cohesive line of reasoning.',
      'the drawback of chronological summary is shallow analysis, not missing page numbers.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Which topic sentence best transitions from a paragraph on Arthur\'s early compliance to a paragraph on his Act III defiance while maintaining a cohesive line of reasoning?',
    answer: 'Yet once falsified weights threaten a crew, Arthur\'s quiet deference turns defiant.',
    distractors: [
      'Another thing that happens later in the play is Act III at the port board meeting.',
      'Second, defiance is a major literary theme that shows Arthur changed his mind.',
      'In contrast, Arthur remained completely silent through every act of the drama.',
    ],
    rationale: 'Naming the exact catalyst ("threaten a winter crew\'s survival") and bridging backward ("quiet deference") to forward ("public defiance") sustains causal literary momentum.',
    wrongReasons: [
      'announcing "Another thing that happens" slips into flat plot narration rather than argument.',
      'mechanical numbering plus vague theme labeling weakens analytical cohesion.',
      'claiming Arthur stayed silent contradicts the actual Act III turning point.',
    ],
  },

  // ================= UNIT 4: SHORT FICTION II (+13: 4.1=3, 4.2=3, 4.3=3, 4.4=4) =================
  {
    unit: 4, topicId: '4.1', practiceId: '1.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "While Julian measured every guest\'s wine glass to the half-ounce, his cousin Mireille laughed, topped off chipped mugs to the brim, and pulled extra stools from the porch." How does this character contrast operate?',
    answer: 'Mireille\'s spontaneous warmth highlights Julian\'s anxious rigidity',
    distractors: [
      'Both cousins share identical obsession with formal dining measurements',
      'Julian\'s careful pouring proves Mireille dislikes hosting family guests',
      'The contrast shows neither cousin cares about hospitality conventions',
    ],
    rationale: 'Setting Mireille\'s effortless generosity right beside Julian\'s half-ounce measuring uses foil contrast to sharpen each character\'s underlying temperament immediately.',
    wrongReasons: [
      'chipped mugs filled to the brim directly oppose Julian\'s half-ounce precision.',
      'pulling extra stools and laughing demonstrate Mireille\'s enthusiastic warmth toward guests.',
      'Julian cares anxiously about exact appearances while Mireille prioritizes lively welcome.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '1.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "For ten years the two watchmakers worked back-to-back without speaking, yet whenever one coughed in winter, a mug of ginger tea appeared silently on his bench." What nuance characterizes their relationship?',
    answer: 'Stubborn outward estrangement tempered by quiet, enduring care',
    distractors: [
      'Bitter mutual hatred hoping the other craftsman fails during winter',
      'Effortless verbal intimacy marked by lively daily conversation',
      'Purely commercial rivalry driven strictly by competing clock sales',
    ],
    rationale: 'Pairing a decade of spoken silence with unspoken winter ginger tea captures complex relational ambiguity—pride blocking reconciliation while affection persists in gesture.',
    wrongReasons: [
      'silently bringing warm ginger tea directly contradicts mutual hatred or hostility.',
      'working ten years back-to-back without speaking rules out lively daily conversation.',
      'tending each other\'s winter colds reflects intimate human loyalty rather than commercial rivalry.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '1.C', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an original short story, the antagonist is not a wicked villain but an exhausted town treasurer who blocks the protagonist\'s youth theater strictly to keep fire trucks funded. How does this grounded antagonist deepen the story?',
    answer: 'Competing legitimate values elevate the plot from simple melodrama into ethical tension',
    distractors: [
      'Making the antagonist reasonable removes all conflict from the narrative',
      'An ethical antagonist proves the protagonist\'s youth theater deserves no empathy',
      'Complex antagonists prevent readers from tracing cause and effect in plot',
    ],
    rationale: 'Pitting two worthy civic priorities (youth arts vs. emergency safety) against each other complicates simple heroes-and-villains formulas and invites deeper thematic reflection.',
    wrongReasons: [
      'scarce-budget conflict between two worthy goals actually sharpens dramatic tension.',
      'sympathizing with fire-truck funding still allows readers to mourn the endangered youth theater.',
      'clear, grounded motives make plot causation more believable rather than harder to follow.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "At noon the carnival midway blared with brass bells and candy steam; at midnight, lone paper cups scraped across wet gravel beneath one buzzing bulb." What mood shift does this setting change produce?',
    answer: 'Sensory exuberance dissolves into hollow, eerie desolation',
    distractors: [
      'Quiet morning calm escalates into cheerful holiday warmth',
      'Wet gravel proves carnival games operate more safely after midnight',
      'Both scenes evoke identical bustling celebration and crowd energy',
    ],
    rationale: 'Contrasting midday brass and steam with scraping litter under a single buzzing bulb uses sensory stripping to evoke sudden loneliness and disenchantment.',
    wrongReasons: [
      'the progression moves from bustling daytime noise to bleak midnight emptiness, not calm to warmth.',
      'lonely scraping cups create atmospheric mood rather than commenting on carnival safety.',
      'deserted wet gravel sharply opposes the earlier crowded midway.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Fog rolled off the estuary until the ferry pier ended in blank white air, erasing the distant shore where Theo\'s brother waited." How does the weather serve the story\'s emotional conflict?',
    answer: 'The blinding fog mirrors Theo\'s uncertainty and emotional distance from his brother',
    distractors: [
      'The fog functions solely as a neutral marine weather forecast for boat captains',
      'Blank white air signals joyful clarity resolving the brothers\' disagreement',
      'Erasing the shore proves Theo\'s brother never actually came to the ferry pier',
    ],
    rationale: 'Obscuring the opposite shore right as Theo faces reunion converts estuary fog into an objective correlative for emotional estrangement and hesitation.',
    wrongReasons: [
      'linking erased sightlines directly to the waiting brother gives weather symbolic emotional force.',
      'blinding white fog evokes obscurity and hesitation rather than joyful clarity.',
      'the passage explicitly states the brother waits across the fog rather than being absent.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Inside the hushed archive where scholars whispered in wool sweaters, Rosa\'s bright yellow raincoat squeaked loudly against the oak chair, drawing six reproving glances." What does this moment highlight?',
    answer: 'Rosa\'s vivid, unpolished energy clashes with the archive\'s solemn decorum',
    distractors: [
      'Rosa wears a yellow coat deliberately to mock historical preservation',
      'The archive bans visitors from carrying umbrellas during summer heat',
      'Six scholars applaud Rosa\'s cheerful disruption of their quiet research',
    ],
    rationale: 'Contrasting a squeaky yellow raincoat against wool-clad whispering scholars dramatizes immediate social friction between outsider vitality and guarded institutional norms.',
    wrongReasons: [
      'nothing suggests deliberate mockery; the friction arises naturally from clashing sensibilities.',
      'the scene centers on quiet academic decorum rather than summer umbrella rules.',
      '"six reproving glances" explicitly marks silent disapproval rather than applause.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A short story cuts directly from a lavish banquet toast praising "unbroken prosperity" to a dish-room worker wrapping leftover bread rolls inside wax paper for his night bus ride. What does this juxtaposition accomplish?',
    answer: 'Stark proximity exposes economic inequity without requiring explicit preaching',
    distractors: [
      'It proves the banquet speaker personally gave bread to every commuter',
      'It softens social contrast by showing both rooms enjoy identical abundance',
      'It shifts the story abruptly into a culinary recipe guide for wax paper',
    ],
    rationale: 'Placing hollow celebration right beside quiet scarcity lets readers feel the ironic gap directly—achieving pointed social critique through structural cut alone.',
    wrongReasons: [
      'wrapping leftovers in the dish room reflects quiet worker need, not the speaker\'s charity.',
      'the sharp cut highlights stark disparity rather than shared abundance.',
      'wax paper signals frugal preservation of leftover food, not culinary instruction.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During a story\'s climactic rescue on a frozen river, the narrator slows from summarizing three weeks in two sentences to describing a single five-second rope toss across two full pages. Why does this pacing shift matter?',
    answer: 'Dilating time magnifies physical peril and emotional suspense at the decisive instant',
    distractors: [
      'Slowing down signals that the rope toss matters far less than the earlier weeks',
      'Two-page scene expansion proves the narrator lost track of chronological order',
      'Authors must keep every story event proportional to its exact clock minutes',
    ],
    rationale: 'Narrative pacing signals importance: compressing routine weeks while stretching five perilous seconds forces readers to inhabit the heartbeat of the climax.',
    wrongReasons: [
      'expanding a five-second action across two pages signals peak importance, not insignificance.',
      'controlled temporal dilation is deliberate suspense craft rather than accidental confusion.',
      'literary fiction constantly compresses routine spans and stretches pivotal moments.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.D', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "On Monday morning she mailed the resignation letter; by Monday evening she was alphabetizing her successor\'s supply cabinet with furious care." How does the internal contrast sharpen characterization?',
    answer: 'Obsessive organizing right after quitting reveals lingering pride and reluctance to let go',
    distractors: [
      'Alphabetizing supplies proves she never mailed the resignation letter at all',
      'Her careful tidying demonstrates total apathy toward her former workplace',
      'The contrast shows she prefers clerical filing over every other life pursuit',
    ],
    rationale: 'Juxtaposing decisive departure with "furious care" for her replacement\'s cabinet exposes tangled emotions—professional devotion and quiet grief wrestling beneath resolve.',
    wrongReasons: [
      'the opening clause explicitly establishes that she already mailed her resignation.',
      '"furious care" signifies intense emotional investment rather than calm apathy.',
      'the urgency stems from parting attachment to her role rather than generic fondness for filing.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '4.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Our esteemed committee chair—who had never once ridden the 5:15 shuttle—declared the route \'amply punctual for working folk.\'" Which narrative tone emerges from this diction?',
    answer: 'Cutting irony exposing the chair\'s detached, out-of-touch complacency',
    distractors: [
      'Sincere admiration celebrating the chair\'s faithful commuter ridership',
      'Objective neutrality withholding every judgment about bus punctuality',
      'Affectionate nostalgia fondly recalling early-morning transit conversations',
    ],
    rationale: 'Pairing mock-honorific "esteemed" with the parenthetical jab ("never once ridden") and quoted condescension ("working folk") delivers crisp satirical irony.',
    wrongReasons: [
      'the parenthetical fact directly undercuts "esteemed," revealing irony rather than admiration.',
      'pointed sarcasm and mock praise clearly register sharp critical judgment.',
      'the passage critiques bureaucratic detachment rather than celebrating nostalgic commutes.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '4.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An older narrator looks back thirty years on a childhood lie: "At nine I felt victorious hiding the cracked violin; today I see how my silence taught my brother not to trust me." How does temporal narrative distance shape meaning?',
    answer: 'Mature hindsight overlays childhood pride with aching moral self-awareness',
    distractors: [
      'Adult reflection proves the nine-year-old child understood the long-term fallout fully',
      'Looking back erases any emotional sting connected to the cracked violin',
      'Temporal distance turns the story into an objective third-person report',
    ],
    rationale: 'Splitting the "experiencing self" (victorious at nine) from the "narrating self" (remorseful thirty years later) creates dual perspective rich with regret and hard-won wisdom.',
    wrongReasons: [
      'the explicit contrast between "At nine" and "today I see" proves the child lacked that insight.',
      'recognizing lost brotherly trust deepens remorse rather than erasing emotional sting.',
      'using "I" and "my" keeps the narration firmly retrospective first-person, not third-person.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '4.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "He had only borrowed the boat. Anyone would have borrowed it, really—the oars were practically begging on the dock." What technique lets the third-person narrator slip directly into the character\'s self-justifying voice?',
    answer: 'Free indirect discourse blending character rationalization into third-person prose',
    distractors: [
      'Direct stage dialogue enclosed cleanly inside double quotation marks',
      'Formal epistolary narration presented strictly as signed legal letters',
      'Detached objective camera narration refusing all access to mental excuses',
    ],
    rationale: 'Free indirect discourse absorbs a character\'s conversational hedges ("only," "really," "practically begging") into third-person past tense, exposing self-deception with subtle ironic distance.',
    wrongReasons: [
      'no quotation marks or spoken dialogue tags appear anywhere in the excerpt.',
      'nothing in the excerpt takes the form of letters or epistolary correspondence.',
      'echoing the character\'s flimsy excuse clearly enters his biased interior perspective.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '4.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Midway through a short story, the perspective shifts smoothly from a stern piano teacher\'s inner impatience to her nervous student\'s trembling hands and longing to please. What interpretive effect does this shift create?',
    answer: 'Widening sympathy exposes how mutual misunderstanding fuels their silent tension',
    distractors: [
      'Switching perspectives proves the teacher feels zero dedication to music',
      'Entering the student\'s mind cancels every impression formed in the first half',
      'Perspective shifts serve solely as accidental editing slips in short fiction',
    ],
    rationale: 'Revealing both interiors turns one-sided friction into tragicomic human cross-purposes—letting readers see both the teacher\'s high hopes and the student\'s earnest fear.',
    wrongReasons: [
      'impatience can coexist with fierce devotion to craft rather than disproving dedication.',
      'the second viewpoint complicates and enriches—rather than erasing—the opening half.',
      'deliberate focalization shifts are a sophisticated narrative device in modern short fiction.',
    ],
  },

  // ================= UNIT 5: POETRY II (+13: 5.1=3, 5.2=3, 5.3=3, 5.4=4) =================
  {
    unit: 5, topicId: '5.1', practiceId: '3.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "My grandfather\'s hands / never hurried a mortise joint; / he let cedar / speak its own grain." How does the enjambment across "he let cedar / speak" reinforce meaning?',
    answer: 'The gentle line-break pause enacts the craftsman\'s unhurried attentiveness',
    distractors: [
      'Breaking the phrase mid-clause creates violent chaos imitating splintering wood',
      'Enjambment forces a rigid rhyming couplet at the end of every sentence',
      'The pause proves the speaker forgot the verb needed to finish the line',
    ],
    rationale: 'Letting "cedar" hover briefly before "speak" slows the eye in quiet patience—aligning poetic cadence directly with the woodworker\'s attentive listening to grain.',
    wrongReasons: [
      'the calm cadence mirrors careful craftsmanship rather than chaotic splintering.',
      'these free-verse lines have no rhyming couplet scheme.',
      'deliberate enjambment shapes pacing and emphasis rather than indicating a forgotten verb.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why might a poet choose a tight fourteen-line sonnet form—complete with rhyme and regular meter—to explore overwhelming grief rather than loose open verse?',
    answer: 'Strict formal boundaries can mirror the speaker\'s struggle to contain unruly sorrow',
    distractors: [
      'Sonnets are historically restricted strictly to cheerful romantic comedies',
      'Regular meter eliminates emotional intensity by turning grief into math',
      'Open free verse is incapable of expressing personal loss or remembrance',
    ],
    rationale: 'Poetic form often works through productive tension: pressing turbulent grief inside disciplined meter and rhyme dramatizes the mind\'s effort to impose order on pain.',
    wrongReasons: [
      'sonnets have centuries-long traditions addressing mortality, doubt, politics, and elegiac grief.',
      'tight formal pressure frequently intensifies emotional power rather than neutralizing it.',
      'both closed and open forms convey grief powerfully through distinct rhythmic strategies.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an original metered ballad maintaining steady iambic rhythm for twelve lines, line thirteen abruptly opens with three heavy stressed syllables ("Break, cold lock!"). What effect does this metrical disruption produce?',
    answer: 'The jarring rhythmic jolt enacts sudden exertion and breaks passive restraint',
    distractors: [
      'It indicates the poet miscounted syllables while drafting line thirteen',
      'Three heavy stresses lull the reader into drowsy musical predictability',
      'Metrical variation carries zero interpretive weight inside formal verse',
    ],
    rationale: 'When a poem establishes a smooth metrical expectation, crashing into clustered stresses ("Break, cold lock!") physically jolts the ear at the exact instant of forceful action.',
    wrongReasons: [
      'deploying spondaic stress right on an imperative command ("Break, cold lock!") is deliberate craft.',
      'clustered heavy beats disrupt—rather than soothe—predictable rhythmic flow.',
      'controlled metrical departures are among formal poetry\'s strongest expressive tools.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '5.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Years after the mill closed, the whistle still rings / inside my father\'s shoulder blades at six." How do literal and figurative meanings operate here?',
    answer: 'An absent factory whistle figures bodily habit and lingering working-class memory',
    distractors: [
      'A miniature brass steam whistle is literally lodged inside the father\'s back',
      'The closed mill accidentally reopened its morning shift without telling workers',
      'The father enjoys listening to recordings of factory horns every morning',
    ],
    rationale: 'Recognizing that no physical whistle sounds inside the body unlocks the figurative truth: decades of dawn labor remain imprinted in physical posture, ache, and memory.',
    wrongReasons: [
      'reading "rings inside his shoulder blades" literally misses the poem\'s somatic metaphor.',
      'the opening clause explicitly states the mill closed years earlier.',
      'early-morning muscular memory evokes involuntary bodily strain, not leisure listening.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '6.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Each dusk she unravels the budget\'s neat rows, / a quiet Penelope stalling the auctioneer\'s knock." What layered meaning does the classical allusion to Penelope contribute?',
    answer: 'It elevates nightly financial ingenuity into patient, heroic endurance under siege',
    distractors: [
      'It implies she weaves literal linen shrouds for ancient Greek suitors',
      'It mocks her bookkeeping as timid procrastination lacking real resolve',
      'It proves the speaker studied mythology solely to obscure everyday poverty',
    ],
    rationale: 'Linking a household\'s nightly effort to stave off foreclosure with Penelope\'s famous nightly unweaving dignifies quiet domestic resourcefulness with mythic stature.',
    wrongReasons: [
      'allusions transfer thematic resonance (patient stalling under pressure) rather than literal Greek looms.',
      'Penelope\'s stratagem represents clever fidelity and endurance, not timid weakness.',
      'the allusion clarifies and elevates everyday struggle rather than obscuring it.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '5.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "The heirloom silver does not shine—it broods / in velvet vaults no weekday thumb disturbs." Why is the verb "broods" far more revealing than "rests"?',
    answer: '"Broods" charges unused wealth with sullen isolation and wasted purpose',
    distractors: [
      '"Broods" indicates the silver spoons are hatching live birds inside velvet',
      '"Broods" conveys cheerful hospitality inviting daily family dinners',
      'Both "broods" and "rests" carry identical calm, neutral connotations',
    ],
    rationale: 'Replacing neutral "rests" with moody "broods" personifies locked-away silver as resentful and sterile—critiquing hoarded status objects cut off from lived human warmth.',
    wrongReasons: [
      'the emotional connotation of "broods" (sullen dwelling) governs here, not literal avian hatching.',
      'sullen brooding inside undisturbed vaults directly opposes cheerful daily hospitality.',
      '"broods" introduces dark psychological tension entirely absent from gentle "rests."',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '6.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "November leans its damp shoulder against the barn door / and counts every loose nail with patient fingers." What effect does this personification create?',
    answer: 'Casting winter as a persistent intruder makes seasonal decay feel watchful and deliberate',
    distractors: [
      'It proves an actual neighbor named November is repairing loose barn nails',
      'It transforms harsh autumn rain into warm summer comfort',
      'It removes all physical tension between weather and the aging wooden barn',
    ],
    rationale: 'Giving November a leaning shoulder and counting fingers turns impersonal weather into a patient adversary testing every weakness in the structure.',
    wrongReasons: [
      'personification attributes human gestures figuratively to the month rather than naming a carpenter.',
      'damp leaning pressure and testing loose nails evoke chilly encroachment, not summer warmth.',
      'turning weather into a testing adversary heightens rather than removes tension.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '6.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Forgiveness is no sudden hinge swung wide— / it is dry-stone masonry, fitted cold by cold / until rough edges hold without mortar." How does this extended metaphor shape the poem\'s view of forgiveness?',
    answer: 'It portrays forgiveness as patient, imperfect labor built slowly from rough realities',
    distractors: [
      'It argues that true forgiveness happens instantaneously like opening a door',
      'It claims emotional reconciliation requires hiding every past hurt beneath thick plaster',
      'It suggests stone walls prevent neighbors from ever speaking honestly again',
    ],
    rationale: 'Rejecting the easy "sudden hinge" for dry-stone masonry—fitted stone by stone without smooth mortar—reframes forgiveness as slow, tactile craft accepting rough scars.',
    wrongReasons: [
      'line one explicitly rejects "no sudden hinge swung wide" as a false picture of forgiveness.',
      '"without mortar" emphasizes honest unmasked edges rather than hiding flaws under plaster.',
      'the masonry image celebrates durable structural holding together, not silence or division.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '6.C', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "The abandoned depot still holds its breath / whenever freight thunders past without slowing, / then exhales dust onto empty wooden benches." What emotional resonance does this personification evoke?',
    answer: 'Lonely expectancy and quiet resignation in a town bypassed by progress',
    distractors: [
      'Hostile anger plotting to derail passing freight trains off the track',
      'Lively economic revival welcoming bustling commuters back to the benches',
      'Purely architectural reporting measuring dust accumulation per square foot',
    ],
    rationale: 'Imagining the empty station holding its breath in hope and exhaling dust as trains rush past projects wistful human longing onto neglected civic architecture.',
    wrongReasons: [
      'holding breath and exhaling dust express quiet wistfulness rather than violent hostility.',
      'trains rushing past empty benches emphasize bypass and decline, not lively revival.',
      'attributing breath to a building creates lyrical empathy rather than clinical dust measurement.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '7.C', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A student analyzing the "dry-stone masonry" forgiveness poem writes: "The poet uses a metaphor comparing forgiveness to stones." Which sentence supplies strong AP-level commentary explaining WHY that metaphor matters?',
    answer: 'Likening forgiveness to mortarless stonework implies healing holds rough scars rather than erasing them.',
    distractors: [
      'Dry-stone walls are famous in rural pastures and are built without using wet mortar.',
      'Metaphors are direct comparisons between two unlike things without using "like" or "as."',
      'This comparison makes the poem sound very poetic and keeps readers engaged throughout.',
    ],
    rationale: 'Translating concrete imagery ("mortarless," "rough edges hold") into conceptual meaning (enduring balance without erasing scars) delivers true interpretive commentary.',
    wrongReasons: [
      'stating agricultural facts about stone walls explains masonry rather than the poem\'s argument.',
      'defining "metaphor" recites textbook terminology instead of interpreting the poem.',
      'calling a passage "very poetic" praises vaguely without analyzing how meaning is built.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '7.B', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which thesis statement establishes the sharpest line of reasoning for an FRQ 1 Poetry Analysis essay on the "abandoned depot" poem?',
    answer: 'Through wistful personification and freight-vs-dust contrast, the poem elegizes towns bypassed by speed.',
    distractors: [
      'In this poem, an old abandoned train station watches freight trains go past without stopping.',
      'The poet uses personification, sound imagery, and dust to convey a sad mood about trains.',
      'Many small towns once relied on passenger rail depots before modern highways were built.',
    ],
    rationale: 'Linking exact craft moves (wistful personification, auditory contrast of thunder vs. dust) to an arguable thematic insight ("elegizes communities bypassed by speed") anchors a cohesive essay.',
    wrongReasons: [
      'describing trains passing an old depot stays at literal summary without an analytical thesis.',
      'listing generic terms ("personification," "sad mood") lacks specific interpretive nuance.',
      'offering historical transit background omits any claim about the poem itself.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Why is analyzing a single rich verb ("broods" in "The heirloom silver... broods in velvet vaults") often more persuasive than listing six loosely connected poetic terms in one paragraph?',
    answer: 'Unpacking one loaded word\'s exact connotations proves how language generates theme directly',
    distractors: [
      'AP poetry essays may mention at most one figurative device across the entire essay',
      'Long lists of unanalyzed terms automatically earn higher commentary scores',
      'Single verbs carry zero connotative nuance compared with whole stanzas',
    ],
    rationale: 'Close reading rewards depth over inventory: showing how "broods" fuses wealth with sullen sterility demonstrates genuine literary insight far better than rapid term-dropping.',
    wrongReasons: [
      'strong essays weave multiple devices across paragraphs while unpacking each one deeply.',
      'listing terms without connotation-level commentary is a classic trap that stalls essays in summary.',
      'precise verbs are often the sharpest engines of tone and meaning in lyric poetry.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Which revision turns choppy, repetitive poetry commentary ("The poet shows patience. The poet uses enjambment. The poet talks about cedar wood") into fluid, authoritative prose?',
    answer: 'By suspending "cedar" across an unhurried line break, the poem lets syntax enact the woodworker\'s patience.',
    distractors: [
      'Patience is shown, enjambment is used, and cedar wood is talked about by the poet.',
      'The poet uses enjambment on cedar wood, which is a poetic technique showing patience nicely.',
      'In line three cedar appears, and then in line four speak appears, which shows patience.',
    ],
    rationale: 'Subordinating the textual craft move ("By suspending \'cedar\'...") to its active thematic verb ("lets syntax enact") achieves concise precision and mature analytical cadence.',
    wrongReasons: [
      'converting three choppy clauses into passive voice keeps monotony while weakening active force.',
      'tacking on "which is a poetic technique showing patience nicely" remains wordy and vague.',
      'merely reporting line numbers three and four narrates placement without explaining rhythmic effect.',
    ],
  },
];

module.exports = { APELIT_ITEMS_DEEPENING_U1_U5 };
