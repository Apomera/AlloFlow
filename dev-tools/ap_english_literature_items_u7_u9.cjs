#!/usr/bin/env node
'use strict';

// AP English Literature & Composition Foundation Pilot Items: Units 7-9 (78 items)
// Unit 7: Short Fiction III (26 items: 7.1=7, 7.2=7, 7.3=6, 7.4=6)
// Unit 8: Poetry III (26 items: 8.1=7, 8.2=7, 8.3=6, 8.4=6)
// Unit 9: Longer Fiction or Drama III (26 items: 9.1=7, 9.2=7, 9.3=6, 9.4=6)
// 100% original short literary excerpts, original poems, and original dramatic scenes.

const APELIT_ITEMS_U7_U9 = [
  // ===================== UNIT 7: SHORT FICTION III (26 items) =====================
  // Topic 7.1 (7 items)
  {
    unit: 7, topicId: '7.1', practiceId: '1.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "For twenty years Clerk Denton had sneered at handwritten petitions as messy sentiment; reading his own sister\'s trembling signature on the flood-relief roll, he quietly inked \'APPROVED\' before anyone looked." What moment occurs here?',
    answer: 'A quiet epiphany breaking Denton\'s bureaucratic detachment through personal recognition',
    distractors: [
      'A sudden lapse in judgment proving Denton forgot county filing procedures',
      'A humorous realization that his sister has neat penmanship compared with others',
      'A rigid refusal to change his lifelong habits despite seeing familiar names',
    ],
    rationale: 'Encountering his sister\'s trembling signature punctures Denton\'s clinical scorn, prompting a quiet, humane act that marks genuine inner transformation.',
    wrongReasons: [
      'knowingly stamping "APPROVED" shows deliberate moral awakening rather than clerical error.',
      'the phrase "trembling signature" evokes vulnerability and emotion rather than comic neatness.',
      'approving the petition quietly reverses his twenty-year contempt rather than preserving it.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '1.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Even as her neighbors rebuilt their roofs together after the gale, Widow Hargrove sat behind bolted shutters reciting old boundary disputes to an empty parlor." What is the function of Widow Hargrove remaining static?',
    answer: 'Her unchanging rigidity contrasts with communal resilience, underscoring self-inflicted isolation',
    distractors: [
      'Her silence proves the gale caused no physical damage anywhere on her street',
      'Her boundary recitations show she intends to donate timber to every neighbor',
      'Her static characterization signals the author forgot to develop her final scene',
    ],
    rationale: 'Keeping Hargrove locked indoors rehearsing grievances while neighbors rebuild side by side makes her refusal to change a pointed thematic foil to collective renewal.',
    wrongReasons: [
      'neighbors rebuilding roofs explicitly confirms storm damage across the street.',
      'rehearsing boundary disputes behind bolted shutters signals grievance, not generosity.',
      'deliberate static characterization sharpens thematic contrast rather than marking authorial neglect.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "When her estranged student won the conservatory prize, Maestro Lin neither rushed backstage nor dismissed the triumph; she simply folded the program neatly and whispered, \'She kept the tempo I warned her against—and she was right.\'" What does this moment reveal?',
    answer: 'Humbling self-awareness as Lin concedes her rigid authority was surpassed',
    distractors: [
      'Bitter jealousy prompting Lin to plan a harsh public critique in tomorrow\'s paper',
      'Total indifference showing Lin barely paid attention during the concert performance',
      'Triumphant pride that the student obeyed every technical rule Lin demanded',
    ],
    rationale: 'Quietly admitting "she was right" after a former student defied her rule reveals dignified, painful growth from dogmatic mastery toward honest humility.',
    wrongReasons: [
      'conceding privately that the student was right contradicts malicious jealousy.',
      'tracking the exact contested tempo proves intense focus rather than indifference.',
      'the line explicitly notes the student broke Lin\'s tempo warning rather than obeying it.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '1.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "At the story\'s start, apprentice courier Leo measures manhood by never admitting fatigue; at the close, seeing a younger boy trembling under a salt crate, Leo stops first to rest and invites him to sit." What kind of change occurs?',
    answer: 'Leo redefines strength from stoic endurance into compassionate, protective leadership',
    distractors: [
      'Leo loses physical stamina and decides to quit courier work before evening',
      'Leo pretends to be tired strictly to trick the younger boy into carrying more',
      'Leo mocks the younger boy\'s weakness by resting loudly beside the road',
    ],
    rationale: 'Choosing to rest first so a struggling child can sit without shame marks an internal shift from performative toughness to generous maturity.',
    wrongReasons: [
      'pausing specifically after noticing the trembling child signals empathy rather than quitting.',
      'nothing suggests deceit; Leo creates social permission for the younger boy to rest.',
      'inviting the boy to sit gently protects dignity rather than mocking weakness.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "After winning the apology she had demanded for five years, Carmen felt neither triumph nor relief—only an unexpected hollowness as she realized anger had been her sole bridge back to her brother." What psychological complexity emerges?',
    answer: 'Carmen sees her long grievance had kept a painful emotional tether she fears losing',
    distractors: [
      'Carmen realizes her brother\'s spoken apology was legally invalid without witnesses',
      'Carmen decides she enjoys winning arguments more than maintaining peace with anyone',
      'Carmen forgets why she originally quarreled with her brother five years earlier',
    ],
    rationale: 'Experiencing hollowness at the moment of vindication exposes the paradox of grief-fueled resentment: anger kept a painful bond alive when reconciliation felt unfamiliar.',
    wrongReasons: [
      'her hollowness reflects emotional attachment rather than concern for legal formality.',
      'recognizing anger as a "bridge back to her brother" signals longing, not petty argumentativeness.',
      'five years of seeking this apology show sharp memory rather than forgetfulness.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '1.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Throughout dinner, neither father nor daughter mentioned the unsold orchard; instead, he slid the last roasted fig onto her plate, and she refilled his glass before it reached halfway." What does this silent choreography convey?',
    answer: 'Protective tenderness operating delicately around a shared grief neither dares voice aloud',
    distractors: [
      'Hostile avoidance proving both relatives secretly blame each other for poor harvests',
      'Shallow table manners distracting them from noticing their financial hardship',
      'Cheerful celebration marking a profitable sale of the orchard earlier that day',
    ],
    rationale: 'Small attentive offerings across unspoken loss reveal mutual care trying to cushion shared sorrow when direct words feel too raw.',
    wrongReasons: [
      'giving the last fig and refilling the glass communicate quiet affection, not mutual blame.',
      'their deliberate avoidance of the "unsold orchard" shows acute awareness rather than shallow distraction.',
      'the excerpt explicitly calls the orchard "unsold," ruling out a profitable sale.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '1.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "When an epiphany in short fiction leads not to grand triumph, but merely to a character opening a curtained window by two inches, why can such restrained change feel more compelling?"',
    answer: 'Modest outward gestures honor psychological realism while signaling a genuine first crack in habit',
    distractors: [
      'Because short stories lack enough pages to depict any meaningful character transformation',
      'Because small physical gestures guarantee the character will never face setbacks again',
      'Because literary critics reject every story in which protagonists make decisive life changes',
    ],
    rationale: 'Subtle behavioral shifts avoid melodrama, showing how entrenched defenses loosen incrementally through credible, human-scale turning points.',
    wrongReasons: [
      'short fiction regularly portrays profound shifts through concentrated symbolic gestures, not length limits.',
      'opening a window two inches signals tentative beginning rather than permanent immunity to struggle.',
      'critics value earned plausibility whether a change is quiet or bold, not a blanket rule against action.',
    ],
  },
  // Topic 7.2 (7 items)
  {
    unit: 7, topicId: '7.2', practiceId: '2.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "While Tomas rehearsed his resignation speech, the office radiator clanked relentlessly and fluorescent bulbs buzzed overhead; the instant he tore up the draft and chose to stay and fight the policy, he noticed bright sparrows hopping across the ledge." How does setting reflect internal conflict?',
    answer: 'His shift from anxious entrapment to resolved agency transforms which environmental details register',
    distractors: [
      'Tearing paper startled the sparrows into landing outside the office window suddenly',
      'The building engineer turned off the noisy radiator right as Tomas ripped the page',
      'Tomas realized he preferred birdwatching over participating in workplace policy debates',
    ],
    rationale: 'Moving from irritating mechanical noise to noticing lively sparrows mirrors Tomas\'s internal shift from claustrophobic dread to purposeful clarity.',
    wrongReasons: [
      'nothing indicates paper tearing attracted birds; rather, his newfound resolve widens perception.',
      'no building engineer appears; the shift reflects psychological focus rather than mechanical repair.',
      'deciding to stay and contest the policy confirms active engagement rather than distraction.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '2.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Across the story, the river fog lifts slowly from blinding white opacity in paragraph one to thin silver ribbons revealing the far ferry landing just as the sisters finish speaking." How does this setting progression function?',
    answer: 'Clearing fog parallels the gradual lifting of misunderstanding between the two sisters',
    distractors: [
      'It offers an exact meteorological timeline for how coastal fog evaporates at noon',
      'It signals that the ferry boat sank somewhere in the middle of the channel',
      'It indicates that the sisters stopped speaking before reaching any mutual clarity',
    ],
    rationale: 'Synchronizing thinning mist and the emerging far shore with the end of their conversation uses environmental clarity to reinforce emotional understanding.',
    wrongReasons: [
      'tying atmospheric clearing directly to dialogue progress serves symbolic resonance, not meteorology.',
      'revealing the far ferry landing signals visible direction rather than a sunken vessel.',
      'thinning fog paired with the visible landing implies clearer vision rather than breakdown.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '2.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "In his childhood kitchen, everything smelled reassuringly of cardamom and woodsmoke; stepping into the gleaming glass lobby of the law firm, Reza caught himself tucking his frayed cuffs into his sleeves." What does this transition of settings expose?',
    answer: 'Class self-consciousness sparked by moving from home warmth into polished space',
    distractors: [
      'Reza\'s irritation that the law firm refuses to burn firewood inside its lobby',
      'Reza\'s pride that his frayed coat cuffs display vintage fashion craftsmanship',
      'Reza\'s decision to quit law school immediately and open a neighborhood bakery',
    ],
    rationale: 'Moving from sensory home warmth ("cardamom and woodsmoke") to sterile "gleaming glass" triggers Reza\'s defensive gesture hiding frayed cuffs, dramatizing class vulnerability.',
    wrongReasons: [
      'the sensory contrast captures emotional belonging versus institutional scrutiny, not heating preferences.',
      'tucking frayed cuffs out of sight signals embarrassment rather than proud display.',
      'feeling brief self-consciousness in a lobby does not announce abandoning his career.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Though the veranda looked unchanged since last July, the swing\'s rope had frayed to grey hairs and three wasp nests clung beneath the eaves where laughter used to echo." What thematic idea do these setting alterations convey?',
    answer: 'Quiet domestic neglect registers the lingering absence left behind by family estrangement or loss',
    distractors: [
      'Summer wasps prefer building nests exclusively near painted wooden porch swings',
      'The homeowner purposefully bred wasps to keep neighborhood visitors off the porch',
      'Nothing meaningful changed between last July and the present evening',
    ],
    rationale: 'Fraying rope and wasp nests replacing remembered laughter turn subtle physical decay into silent testimony of abandonment.',
    wrongReasons: [
      'highlighting abandoned nests where "laughter used to echo" is elegiac imagery, not entomology.',
      'frayed ropes and encroaching nests signify neglect rather than intentional security traps.',
      'the stark contrast between "laughter used to echo" and current decay marks deep change.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '2.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Between rows of identical cinderblock dormitories, a single chalk hopscotch grid curved stubbornly around a storm drain, its bright blue squares still vivid after drizzle." What effect does this focal setting detail produce?',
    answer: 'It introduces fragile human playfulness resisting dreary institutional uniformity',
    distractors: [
      'It proves municipal drainage pipes leaked blue dye onto the dormitory courtyard',
      'It confirms that dormitory administrators painted recreational grids on every sidewalk',
      'It establishes an ominous sense of imminent urban flooding during storms',
    ],
    rationale: 'Setting vivid hand-drawn chalk squares curving "stubbornly" amid gray identical cinderblock walls captures resilient human spirit inside rigid surroundings.',
    wrongReasons: [
      'the excerpt identifies the vivid squares explicitly as a "chalk hopscotch grid," not leaked dye.',
      'curving playfully around a drain suggests spontaneous childhood chalk, not official uniformity.',
      'bright chalk surviving light drizzle conveys endurance rather than impending flood catastrophe.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '2.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "When the drought cracked the pasture clay, farmer Owen walked slower as if every bootstep hurt the ground; once autumn rains softened the ditch banks, he stepped briskly again." What relationship between character and landscape is shown?',
    answer: 'Owen experiences ecological distress and renewal almost bodily as an extension of himself',
    distractors: [
      'Owen wears thin boots that make walking on dry clay physically painful',
      'Owen avoids checking his fences during summer droughts out of laziness',
      'Owen prefers muddy ditches because mud hides old bootprints from neighbors',
    ],
    rationale: 'Stepping gently "as if every bootstep hurt the ground" until rain restores his brisk pace reveals profound empathetic kinship with the land.',
    wrongReasons: [
      'the simile "as if every bootstep hurt the ground" indicates tenderness for the earth, not thin soles.',
      'walking his drought-cracked fields carefully demonstrates devotion rather than laziness.',
      'returning to a brisk pace after rain reflects relieved vitality rather than hiding tracks.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '2.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "At the story\'s climax, two estranged brothers finally confront each other inside a crowded train concourse where departure boards clack every thirty seconds and announcements swallow half their sentences." How does this setting heighten the conflict?',
    answer: 'Public clamor and ticking departures mirror urgent time pressure and fractured communication',
    distractors: [
      'The crowded concourse guarantees nearby commuters will mediate their family quarrel',
      'Loudspeakers prevent the reader from understanding why the brothers are traveling',
      'The train station exists merely to show both men can afford rail tickets',
    ],
    rationale: 'Clacking schedules and announcements drowning half their words physically dramatize how little time remains and how hard clear reconciliation proves amid modern rush.',
    wrongReasons: [
      'rushing strangers and loud announcements intensify isolation rather than offering mediation.',
      'interrupted speech dramatizes communication difficulty rather than obscuring plot comprehension.',
      'the ticking concourse amplifies urgency and fragility rather than showcasing ticket wealth.',
    ],
  },
  // Topic 7.3 (6 items)
  {
    unit: 7, topicId: '7.3', practiceId: '3.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Just as Miriam reaches for the brass doorknob behind which her missing sister may wait, the narrator pauses for two paragraphs to describe the chipped floral wallpaper and the ticking hallway grandfather clock." How does this pacing choice function?',
    answer: 'It stretches narrative time at a threshold moment to intensify reader suspense',
    distractors: [
      'It indicates Miriam lost interest in finding her sister and studied interior decor',
      'It proves the author misplaced the next page of dialogue between the sisters',
      'It resolves all narrative tension before Miriam ever turns the brass doorknob',
    ],
    rationale: 'Slowing down right at a literal threshold—magnifying ticks of a clock and small visual details—suspends action to make anticipation nearly palpable.',
    wrongReasons: [
      'pausing narration heightens breathless awareness rather than signaling boredom or distraction.',
      'strategic delay before a reveal is deliberate suspense pacing, not a drafting error.',
      'delaying the turn of the knob builds tension rather than resolving it.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '3.E', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "After spending the whole afternoon searching for her grandfather\'s lost pocket watch, Nadia discovers it inside her own coat lining—and realizes she had tucked it there the morning he entered the hospital." What is the structural role of this discovery?',
    answer: 'It serves as an emotional climax shifting an external search into painful self-confrontation',
    distractors: [
      'It functions as minor exposition introducing the story\'s basic setting and characters',
      'It proves Nadia\'s coat pocket had a manufacturing defect requiring careful mending',
      'It turns the story into a detective thriller investigating a household burglary',
    ],
    rationale: 'Finding the watch tucked inside her own coat collapses the surface mystery into a tender realization about grief and unconscious protective holding.',
    wrongReasons: [
      'a culminating revelation after an afternoon\'s search marks climax, not opening exposition.',
      'focusing on coat stitching ignores the emotional weight of the hospital morning.',
      'realizing she placed it there herself closes any burglary suspicion in favor of grief.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Rather than answering whether the protagonist accepts the overseas fellowship, the short story ends with her holding both her passport and her mother\'s garden shears as dawn breaks over the fence." What is the effect of this open ending?',
    answer: 'It preserves the enduring weight of her dilemma instead of forcing neat, artificial closure',
    distractors: [
      'It proves the author could not decide how to conclude the manuscript before print',
      'It confirms she definitely threw the passport away and remained in the garden',
      'It demonstrates that garden shears are required for international customs inspections',
    ],
    rationale: 'Ending in balanced suspension—holding both emblems of departure and rooted devotion at dawn—invites readers to inhabit the moral complexity beyond the final page.',
    wrongReasons: [
      'deliberate ambiguity using paired symbolic props reflects nuanced craft, not indecision.',
      'holding both objects equally resists choosing either certainty for the reader.',
      'the shears symbolize rooted home ties figuratively rather than travel logistics.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "In the penultimate paragraph, the choir\'s anthem swells to a thunderous crescendo; in the final paragraph, a single unlit candle trails one thin ribbon of grey smoke toward the vault." What structural effect does this closing contrast create?',
    answer: 'It drops from public grandeur to quiet transience, leaving a lingering elegiac hush',
    distractors: [
      'It indicates the church janitor blew out candles rudely before the song ended',
      'It builds explosive suspense suggesting the candle smoke will trigger a fire alarm',
      'It proves the choir performed poorly and embarrassed the congregation',
    ],
    rationale: 'Moving abruptly from thunderous collective sound to one fragile ribbon of smoke turns closure into meditative stillness about fleeting triumph.',
    wrongReasons: [
      'no rude janitor appears; the quiet visual image functions as elegiac tonal contrast.',
      'a single thin ribbon of smoke evokes stillness and fading rather than emergency panic.',
      'a "thunderous crescendo" conveys soaring fullness rather than a poor performance.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '3.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "During the storm rescue, the narrator shifts from leisurely reflective paragraphs into rapid one-sentence paragraphs linked by \'Then... Then... And then...\' until the boat clears the breakwater." How does this structural change function?',
    answer: 'Short, breathless paragraphs accelerate pacing to mirror urgent physical crisis',
    distractors: [
      'The short paragraphs slow reading speed so readers can study maritime knots carefully',
      'Repeating "Then" demonstrates weak vocabulary unsuitable for literary prose',
      'The abrupt formatting indicates the narrator fainted before reaching the breakwater',
    ],
    rationale: 'Compressing paragraphs and chaining brisk temporal beats speeds reading rhythm, enacting adrenaline and split-second survival inside prose architecture.',
    wrongReasons: [
      'rapid one-sentence paragraphs accelerate momentum rather than slowing for technical study.',
      'deliberate polysyndetic repetition mimics urgent breathless sequence rather than poor vocabulary.',
      'tracing the boat all the way past the breakwater confirms continuous narration, not fainting.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "A short story repeats the exact opening sentence—\'The mail boat never missed Tuesday\'—as its closing line, right after the protagonist watches an empty horizon past sunset." How does repeating the line transform its meaning?',
    answer: 'What began as comforting certainty returns as stark irony registering irrevocable disruption',
    distractors: [
      'It reassures readers that the mail boat actually arrived safely five minutes later',
      'It confirms that Tuesdays remained completely ordinary throughout the entire narrative',
      'It proves the narrator mistakenly copied paragraph one onto the final page',
    ],
    rationale: 'Re-stating an opening truism against an empty dusk horizon makes the identical words resonate with heartbreak, showing how context inverts certainty into loss.',
    wrongReasons: [
      'watching an empty horizon past sunset directly contradicts any safe late arrival.',
      'the missed boat shatters the Tuesday routine rather than confirming ordinariness.',
      'circular ironic refrain is a classic short-story device rather than accidental copying.',
    ],
  },
  // Topic 7.4 (6 items)
  {
    unit: 7, topicId: '7.4', practiceId: '5.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Her grandmother\'s brass thimble sat worn smooth on one side from forty years of mending coats, yet inside its rim lay a faint hairline dent from the night they packed in haste." What layered meaning does this symbol carry?',
    answer: 'Patient generational care intertwined with the quiet scar of sudden displacement',
    distractors: [
      'A consumer warning that thin brass thimbles dent far too easily during travel',
      'Proof that the grandmother disliked sewing winter coats for her family',
      'A humorous family anecdote about misplacing sewing supplies before holidays',
    ],
    rationale: 'Uniting smooth wear from forty years of mending with a single dent from hurried flight allows one tiny heirloom to hold devotion and trauma simultaneously.',
    wrongReasons: [
      'the paired marks carry deep biographical resonance rather than product durability advice.',
      'forty years of steady mending testifies to devoted care rather than dislike.',
      'packing "in haste" invokes upheaval and gravity rather than lighthearted humor.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '5.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "After selling off the last timber stand to build a showroom of faux-pine veneers, the developer unveiled a bronze plaque titled \'HOMAGE TO THE WOODS.\'" What form of irony sharpens this scene?',
    answer: 'Situational irony, as the plaque honors the very forest destroyed to erect the building',
    distractors: [
      'Warm nostalgia celebrating sustainable forestry partnerships across the county',
      'Dramatic irony, because the developer does not realize the showroom sells wood',
      'Gentle understatement minimizing the high financial cost of bronze plaques',
    ],
    rationale: 'Celebrating "the woods" in bronze atop fake wood veneers built by clearing real timber exposes bitter situational irony between commemorative rhetoric and destructive action.',
    wrongReasons: [
      'clear-cutting the last stand for faux veneer directly contradicts sustainable stewardship.',
      'the developer knowingly built the showroom; the clash lies between words and outcome.',
      'the biting phrase "HOMAGE TO THE WOODS" relies on ironic contradiction, not bronze pricing.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '7.B', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which thesis statement best articulates a nuanced, complex interpretation of a short story whose protagonist inherits a failing neighborhood bookshop?',
    answer: 'Although keeping the shop strains Mira financially, her refusal shows memory outweighs market logic',
    distractors: [
      'Mira inherits a dusty bookshop from her aunt and has to decide whether to sell it or keep it open',
      'This story uses symbols, setting, and internal conflict to make readers care about Mira\'s bookshop',
      'Small independent bookshops are always better for neighborhoods than modern online warehouses',
    ],
    rationale: 'Using a subordinate concession ("Although...") to hold real economic cost alongside non-market communal value creates a complex, defensible AP thesis.',
    wrongReasons: [
      'recounting Mira\'s inheritance and decision summarizes plot without making an interpretive claim.',
      'listing generic literary elements ("symbols, setting, conflict") states no thematic argument.',
      'a sweeping policy claim about real-world bookstores steps outside interpreting this specific story.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'In an essay on a short story featuring a caged canary that refuses to fly out even when its latch opens, which commentary sentence best avoids reductive oversimplification?',
    answer: 'The bird\'s hesitation shows how long confinement rewires instinct until safety mimics captivity',
    distractors: [
      'The canary is simply a symbol for the protagonist, proving the protagonist is scared to leave home',
      'Canaries raised indoors often stay near their seed cups because they cannot find insects outside',
      'This scene shows that leaving cage doors open is an interesting plot twist near the story\'s end',
    ],
    rationale: 'Exploring the psychological paradox—how prolonged captivity subtly rewires a character\'s sense of safety—yields rich, nuanced, non-reductive thematic commentary.',
    wrongReasons: [
      'reducing the bird to a flat one-to-one equation ("simply... scared") misses the deeper paradox.',
      'offering literal pet-care biology ignores the literary meaning of the character\'s parallel choice.',
      'calling the scene an "interesting plot twist" evaluates casually instead of interpreting meaning.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'When an analytical claim argues that a short story treats forgiveness as "partial and fragile rather than complete," what combination of textual evidence best supports the qualification?',
    answer: 'One warm detail paired with lingering guardedness inside the same closing scene',
    distractors: [
      'Three details proving both characters argued angrily throughout the opening chapter',
      'Two details showing both characters laughing warmly with zero remaining tension',
      'A brief summary of the author\'s own family biography taken from an outside interview',
    ],
    rationale: 'Substantiating a qualified claim ("partial and fragile") requires evidence of both halves of the tension coexisting in the text.',
    wrongReasons: [
      'citing only early anger proves initial conflict without addressing partial forgiveness at the close.',
      'showing seamless harmony contradicts the claimed fragility and partiality.',
      'biographical trivia cannot substitute for textual evidence inside the short story itself.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which concluding sentence for a Prose Fiction Analysis essay best synthesizes complexity without merely repeating the introduction word for word?',
    answer: 'Ultimately, the narrator\'s threshold pause refuses neat triumph, weighing how home both sustains and constrains the self',
    distractors: [
      'In conclusion, as I proved above, the author used setting, diction, and symbolism effectively throughout this passage',
      'To sum up, this short story is a timeless masterpiece that reminds every human being to appreciate family',
      'Therefore, the protagonist stands on the porch holding a suitcase at the very end of the final paragraph',
    ],
    rationale: 'Synthesizing the balanced tension ("both sustain and constrain") through the closing threshold image widens thematic resonance with fresh, lucid prose.',
    wrongReasons: [
      'reciting a checklist ("setting, diction, symbolism effectively") is formulaic and repetitive.',
      'sweeping cliché praise ("timeless masterpiece... every human being") replaces analysis with platitude.',
      'restating a literal closing action ends on plot summary instead of interpretive synthesis.',
    ],
  },

  // ===================== UNIT 8: POETRY III (26 items) =====================
  // Topic 8.1 (7 items)
  {
    unit: 8, topicId: '8.1', practiceId: '3.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Lines 1-8 praise autumn\'s brisk clarity—crisp apples, bright maples, clean frost. Line 9 pivots: \'Yet beneath the orchard fence, / the root cellar remembers how long February stays.\'" What structural feature occurs at Line 9?',
    answer: 'A volta (turn) shifting the speaker\'s focus from autumn\'s beauty to winter\'s sobering endurance',
    distractors: [
      'An exposition introducing an unrelated agricultural topic about root vegetables',
      'A refrain repeating the exact joyful tone established across the opening octave',
      'A typographical break proving two different poems were printed together accidentally',
    ],
    rationale: 'Signaled by the contrastive hinge "Yet" at Line 9 (classic sonnet turn position), the volta reframes bright October abundance under the looming weight of winter.',
    wrongReasons: [
      'the cellar deepens the seasonal arc rather than drifting into an unrelated topic.',
      'invoking February\'s long chill darkens the opening celebration rather than echoing joy.',
      'a deliberate tonal pivot at Line 9 is an intentional structural volta, not a printing mistake.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '3.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Stanza 1 depicts a marble statue of a general pointing westward above a dry plaza. / Stanza 2 depicts a child chalking a crooked comet across the pedestal\'s shadow." What does this juxtaposition achieve?',
    answer: 'It opposes rigid martial permanence with fleeting, imaginative human play',
    distractors: [
      'It argues that city police should guard public monuments against chalk drawings',
      'It proves the general originally studied astronomy before entering military service',
      'It shows that marble statues cast longer shadows during winter afternoons',
    ],
    rationale: 'Placing a stern, static war monument directly against a child\'s crooked comet quietly elevates playful imagination over solemn official power.',
    wrongReasons: [
      'the poetic contrast invites thematic reflection rather than advocating municipal policing.',
      'the comet belongs to the child\'s free imagination rather than the general\'s biography.',
      'the shadow serves as a symbolic canvas rather than a lesson in solar geometry.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Three stanzas pose urgent rhetorical questions (\'Who keeps the ledger of vanished sparrows? / Who answers the dry cistern?\'); the fourth stanza answers only with quiet observation: \'Rain taps one cedar shingle, then another.\'" How does this structural turn function?',
    answer: 'It abandons anxious human interrogation for humble, quiet attention to renewal',
    distractors: [
      'It proves the speaker forgot what questions were asked in the first three stanzas',
      'It supplies a scientific rainfall forecast predicting flood levels by morning',
      'It intensifies anger by blaming cedar roofs for leaking during summer storms',
    ],
    rationale: 'Replacing insistent questions with simple sensory listening enacts a spiritual or emotional release—finding quiet answer in nature\'s small return rather than human control.',
    wrongReasons: [
      'shifting from questions to quiet observation is an intentional tonal resolution, not forgetfulness.',
      'rain tapping two shingles conveys sensory hush rather than hydrological forecasting.',
      'gently tapping rain following a "dry cistern" signals relief rather than anger at roofs.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "In the first half, the speaker addresses an absent friend in intimate second person (\'you\'); in the final stanza, the pronoun shifts to distant third person (\'the traveler who once sat here\')." What does this shift convey?',
    answer: 'Growing emotional distance as present longing hardens into receding memory',
    distractors: [
      'Grammatical confusion showing the speaker forgot the friend\'s proper name',
      'Joyful reunion confirming the friend walked back through the front doorway',
      'A sudden change of subject to an unfamiliar tourist passing along the road',
    ],
    rationale: 'Stepping back from direct "you" to distanced "the traveler" grammatically enacts detachment and the painful transition from living presence to historical memory.',
    wrongReasons: [
      'a deliberate pronoun shift marks emotional framing rather than grammatical carelessness.',
      'retreating to third person increases distance rather than celebrating reunion.',
      '"who once sat here" confirms it is the same person viewed from further emotional remove.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "A poem opens with imperative commands (\'Measure the oak. Square the beam. Plane the edge.\') and ends in gentle subjunctive wonder (\'May whoever shelters here hear wind without fear.\')." How does this shift in grammatical mood shape meaning?',
    answer: 'It elevates disciplined physical labor into a generous blessing for future inhabitants',
    distractors: [
      'It reveals the carpenter abandoned construction halfway through framing the roof',
      'It mocks builders who take precise measurements before cutting expensive oak',
      'It warns future inhabitants that the oak beams will collapse in strong winds',
    ],
    rationale: 'Moving from crisp carpentry imperatives to an expansive benediction ("May whoever...") transforms technical craft into an act of quiet care for strangers yet unseen.',
    wrongReasons: [
      'blessing future inhabitants presupposes a sturdy finished house rather than abandoned work.',
      'honoring precise craft first lays the foundation for shelter rather than mocking measurements.',
      'wishing shelter "without fear" expresses confidence and protection, not structural warning.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Every even stanza catalogs grand museum portraits in gilded frames; every odd stanza returns to a smudged thumbprint pressed inside a kitchen recipe card." What does this alternating structure emphasize?',
    answer: 'Intimate, uncredited domestic labor holds deeper living resonance than official portraiture',
    distractors: [
      'Kitchen recipe cards ought to be cleaned thoroughly before museum exhibitions',
      'Museum curators refused to hang portraits of families who enjoyed home cooking',
      'Alternating stanzas prevent readers from comparing the two settings effectively',
    ],
    rationale: 'Braiding gilded official art against a humble smudged thumbprint invites continuous comparison that dignifies everyday familial touch over polished prestige.',
    wrongReasons: [
      'the "smudged thumbprint" serves as an emblem of living intimacy rather than a cleaning flaw.',
      'nothing suggests an actual museum dispute over culinary portraits.',
      'alternation directly heightens contrast rather than hindering comparison.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original poem excerpt: "In an elegy, the first four stanzas maintain calm, orderly four-line regularity; Stanza 5 fractures into a single isolated line standing alone on the page: \'Your coat still holds the shape of your shoulders.\'" What is the structural impact of Stanza 5?',
    answer: 'Visual isolation breaks composed restraint, mirroring sudden, unguarded grief breaking through',
    distractors: [
      'The single line confirms the speaker has finished donating all winter garments',
      'Dropping three lines shows the speaker ran out of memories worth recording',
      'The isolated line introduces humorous relief after four solemn opening stanzas',
    ],
    rationale: 'Surrounding one unadorned line with white space breaks the poem\'s protective symmetry, allowing raw physical absence to land starkly without rhetorical cushioning.',
    wrongReasons: [
      'noticing the lingering shoulder shape emphasizes vivid absence rather than routine donations.',
      'stark poetic brevity concentrates emotional shock rather than indicating depleted memory.',
      'an empty coat preserving a loved one\'s shape is deeply poignant rather than humorous.',
    ],
  },
  // Topic 8.2 (7 items)
  {
    unit: 8, topicId: '8.2', practiceId: '5.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "To keep the peace inside our house, / we declared a polite war on every honest question." What literary device intensifies this line?',
    answer: 'Paradox, exposing how artificial calm relies on silent suppression of truth',
    distractors: [
      'Literal historical reporting about a military battle fought indoors',
      'Simple simile comparing family members to uniformed cavalry soldiers',
      'Pure comic hyperbole celebrating lively, cheerful dinner-table debates',
    ],
    rationale: 'Pairing "keep the peace" with "polite war" constructs a pointed paradox revealing that superficial household harmony actually enforces quiet hostility against honesty.',
    wrongReasons: [
      '"polite war on every honest question" operates figuratively rather than recounting armed combat.',
      'no "like" or "as" simile appears; the tension is an oxymoronic paradox.',
      'suppressing honest questions signals tense restraint rather than cheerful debate.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '5.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "After the factory shuttered, the mayor promised a \'brighter horizon,\' / and indeed, with the smokestack gone, / we could finally see how empty the hills stood." How does verbal irony operate here?',
    answer: 'The speaker twists the mayor\'s optimistic cliché literally to expose economic desolation',
    distractors: [
      'The speaker praises the mayor enthusiastically for improving regional mountain views',
      'The speaker confirms that new employers reopened the factory the following week',
      'The speaker dislikes hills and prefers staring at tall brick smokestacks daily',
    ],
    rationale: 'Echoing "brighter horizon" with "and indeed" before pointing to bare hills turns political spin inside out through biting literalization.',
    wrongReasons: [
      'calling the cleared view "how empty the hills stood" signals bleak irony rather than praise.',
      'the shuttered factory and vanished smokestack point to ongoing loss, not reopening.',
      'the irony targets the mayor\'s hollow optimism rather than aesthetic affection for soot.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '5.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "My father left me nothing / except the stubborn patience to mend what breaks / and a voice that does not flinch." How does this paradoxical statement work?',
    answer: 'It contrasts material poverty ("nothing") with an invaluable moral inheritance',
    distractors: [
      'It complains bitterly that the father squandered a large family fortune',
      'It proves the speaker possesses neither physical possessions nor inner resilience',
      'It states literally that the father left no advice or personal example behind',
    ],
    rationale: 'Opening with stark negation ("left me nothing") and pivoting on "except" redefines wealth, elevating character and courage above material estate.',
    wrongReasons: [
      'praising patience and an unflinching voice expresses deep gratitude rather than resentment.',
      'the "except" clause explicitly affirms rich inward resilience despite material modesty.',
      'naming patience and steadiness directly credits the father\'s lasting moral example.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '5.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "She signed the parting letter \'Yours,\' / a word that meant both \'still belonging\' / and \'no longer mine to keep.\'" How does poetic ambiguity enrich the closing line?',
    answer: 'It holds lingering devotion and painful release inside one conventional word',
    distractors: [
      'It proves she used the wrong polite sign-off by careless epistolary habit',
      'It weakens the poem by refusing to tell readers which single meaning is right',
      'It demonstrates that formal letters should omit closing signatures completely',
    ],
    rationale: 'Unpacking a routine closing ("Yours") into two opposing emotional truths captures the bittersweet doubleness of parting far better than one flat emotion.',
    wrongReasons: [
      'the speaker explicitly reflects on both layered meanings rather than treating it as an error.',
      'productive ambiguity deepens literary resonance rather than signaling weak writing.',
      'the stanza meditates on heartbreak inside language rather than giving letter-writing rules.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '4.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "How kind of winter to simplify our calendar— / canceling the river ferry, locking the orchard gate, / and leaving us abundant leisure to count our remaining coal." What tone dominates this stanza?',
    answer: 'Wry, understated irony masking quiet hardship beneath mock gratitude',
    distractors: [
      'Sincere relief that winter freed the household from exhausting farm chores',
      'Furious outrage demanding that town officials clear ice from the river immediately',
      'Dreamy nostalgia reminiscing about joyful sleigh rides across frozen fields',
    ],
    rationale: 'Calling isolation and dwindling fuel "kind" and "abundant leisure" uses dry understatement to face harsh scarcity with grim, stoic wit.',
    wrongReasons: [
      'counting dwindling coal while trapped indoors undercuts any genuine delight in leisure.',
      'the speaker uses cool, wry composure rather than furious civic demands.',
      'counting scarce coal conveys stark survival pressure rather than joyful nostalgia.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '5.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "In the dark cellar, the blind tuner hears / what our brightest lamps overlook: / the hairline tremble waiting inside the spruce." What paradox underpins these lines?',
    answer: 'Darkness and blindness sharpen perceptual clarity that bright lamps overlook',
    distractors: [
      'Electric cellar lamps generate loud humming noise that spoils piano strings',
      'Spruce soundboards always crack whenever stored inside dark basement rooms',
      'Sighted people cannot learn how to tune stringed musical instruments accurately',
    ],
    rationale: 'Contrasting "brightest lamps overlook" with the blind tuner\'s acute hearing draws on the classic paradox separating mere surface sight from attentive discernment.',
    wrongReasons: [
      'the contrast centers on metaphorical attention versus oversight, not electric lamp hum.',
      'the "hairline tremble" highlights subtle acoustic resonance rather than cellar storage damage.',
      'the image elevates deep listening figuratively rather than making an absolute claim about tuners.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '5.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original poem excerpt: "The headline called the vanished marsh \'reclaimed land,\' / though the herons circling overhead / seemed uncertain who had owned it first." How does the speaker interrogate the phrase "reclaimed land"?',
    answer: 'By exposing how bureaucratic diction disguises ecological seizure as rightful recovery',
    distractors: [
      'By praising local developers for rescuing flooded acreage from dangerous tides',
      'By arguing that circling herons lack the legal paperwork required to own marshes',
      'By confirming that the marsh originally belonged to downtown office builders',
    ],
    rationale: 'Quoting "reclaimed land" beside displaced, circling herons sharply ironizes the prefix "re-," asking how draining a wild habitat can be framed as taking back what was never human property.',
    wrongReasons: [
      'the bewildered herons cast draining the marsh as dispossession rather than rescue.',
      'the birds\' quiet bewilderment ironizes human property claims rather than citing legal deeds.',
      'questioning "who had owned it first" challenges human priority rather than affirming it.',
    ],
  },
  // Topic 8.3 (6 items)
  {
    unit: 8, topicId: '8.3', practiceId: '6.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Our friendship is an antique astrolabe: / its brass rings turn on separate planes, / yet tilt them rightly toward one star / and both still measure true." What makes this comparison a conceit?',
    answer: 'It develops a surprising, intellectually intricate comparison across multiple linked details',
    distractors: [
      'It relies on an ordinary, everyday cliché comparing friends to sunny weather',
      'It proves both friends worked professionally as medieval astronomers at court',
      'It consists of a single two-word adjective without any further elaboration',
    ],
    rationale: 'Mapping separate brass rings, alignment, and true measurement onto diverging friends who share a guiding value sustains an ingenious, multi-layered metaphysical conceit.',
    wrongReasons: [
      'an antique astrolabe with tilted rings is inventive and intricate rather than a cliché.',
      'the instrument functions as a figurative vehicle rather than biographical occupation.',
      'the comparison extends across four lines of linked mechanics rather than a single word.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '5.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "In Stanza 1, the iron anchor keeps a wooden hull safe from jagged reefs; in Stanza 3, the same iron anchor holds a rusted vessel trapped while newer ships catch the morning tide." How does this complex symbol function?',
    answer: 'It embodies a dual truth—security that protects in storm can harden into weight preventing growth',
    distractors: [
      'It proves iron anchors work safely only during evening tides rather than mornings',
      'It shows the speaker changed topics accidentally between Stanza 1 and Stanza 3',
      'It argues that sailors should discard all anchors permanently before leaving port',
    ],
    rationale: 'Letting one emblem signify shelter first and stagnation second captures the nuanced tension between grounding stability and self-limiting inertia.',
    wrongReasons: [
      'the shift contrasts protective grounding with stagnation rather than morning versus evening tides.',
      'revisiting the exact same anchor deliberately creates thematic counterpoint, not topic drift.',
      'acknowledging its early saving role preserves balance rather than urging total abandonment.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '6.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Like Sisyphus—except my boulder is a laundry basket / hauled up three narrow flights each Tuesday— / I pause on the landing just to catch the sunset." How does the speaker adapt the classical allusion?',
    answer: 'Pairing mythic futility with chores, then redeeming toil via a quiet sunset',
    distractors: [
      'By claiming household laundry is a far harsher punishment than ancient mythology',
      'By expressing total despair that prevents the speaker from noticing the sunset',
      'By proving that ancient Greek myths originated as lessons about apartment stairs',
    ],
    rationale: 'Scaling Sisyphus down to Tuesday laundry adds wry self-mockery, while pausing for the sunset transforms endless routine into chosen mindfulness.',
    wrongReasons: [
      'the playful tone ("except my boulder is a laundry basket") is self-aware and wry, not boastful.',
      'pausing specifically to catch the sunset injects quiet grace rather than total despair.',
      'applying a classical myth humorously to modern life does not claim literal historical origin.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '6.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Silence sits politely at the breakfast table, / folding its linen napkin / while two spoons clink louder than court gavels." How do personification and hyperbole interact here?',
    answer: 'Together they turn quiet tension into an oppressive courtroom presence',
    distractors: [
      'Together they depict a cheerful family breakfast before a holiday parade',
      'Together they prove the family forgot to invite a real guest sitting quietly',
      'Together they explain why silverware echoes loudly inside tiled dining rooms',
    ],
    rationale: 'Casting silence as a stiffly mannered guest while magnifying spoon clinks into "court gavels" dramatizes quiet domestic estrangement charged with mutual judgment.',
    wrongReasons: [
      'courtroom gavels and stiff silence evoke strained tension rather than holiday cheer.',
      'personifying "Silence" renders an emotional state vivid rather than describing a literal visitor.',
      'comparing spoons to gavels conveys emotional accusation rather than room acoustics.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '5.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Ash settles like grey flour on the greenhouse glass; / inside, one crimson pepper hangs intact, / a small stubborn ember refusing the frost." How does the contrasting imagery deepen thematic resonance?',
    answer: 'Setting sterile grey ash against a crimson "ember" honors fragile vitality',
    distractors: [
      'Comparing ash to flour proves the greenhouse stood directly beside a village bakery',
      'Calling the pepper an ember warns that ripe peppers can ignite dry greenhouse wood',
      'The imagery shows that winter frost killed every single plant inside the glasshouse',
    ],
    rationale: 'Setting cold monochromatic ash against a living red pepper recast as a stubborn "ember" turns visual color contrast into an emblem of defiant endurance.',
    wrongReasons: [
      '"like grey flour" is a visual-tactile simile for fine ash texture, not proximity to a bakery.',
      '"ember" metaphorically evokes warmth and glowing color rather than a literal fire hazard.',
      'one crimson pepper hanging "intact" explicitly survives the frost rather than perishing.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '6.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original poem excerpt: "Language is a borrowed bridge / whose planks shift slightly under every footstep; / still we cross, trusting the ropes / knotted by voices we never met." What vision of language does this sustained metaphor convey?',
    answer: 'Despite inherent instability, language remains an inherited collective bond enabling human connection',
    distractors: [
      'Language is so dangerously unstable that speakers should avoid trusting any spoken words',
      'Ancient bridge builders invented spoken grammar while constructing rope crossings',
      'Every individual must invent an entirely private vocabulary from scratch to communicate',
    ],
    rationale: 'Acknowledging shifting planks yet affirming "still we cross" on ropes knotted by past voices balances linguistic imperfection with grateful communal inheritance.',
    wrongReasons: [
      '"still we cross, trusting the ropes" affirms reliance despite imperfection rather than total rejection.',
      'the bridge serves as an extended metaphor for speech rather than a literal history of grammar.',
      '"borrowed" and "knotted by voices we never met" emphasize shared legacy, not private invention.',
    ],
  },
  // Topic 8.4 (6 items)
  {
    unit: 8, topicId: '8.4', practiceId: '7.B', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'For a poem where a speaker feels both pride and quiet guilt upon selling an heirloom farmstead, which thesis best captures the poem\'s tonal complexity?',
    answer: 'Although debt relief brings ease, elegiac orchard imagery reveals abiding guilt over selling ancestral land',
    distractors: [
      'The speaker feels completely happy about selling the old farmstead because farming is difficult work',
      'In this poem, the speaker has mixed feelings about selling a farm, which is a relatable experience',
      'The poem uses rhyme, metaphor, and stanza breaks to talk about selling an inherited piece of land',
    ],
    rationale: 'Balancing relief ("Although...") against elegiac imagery and "unpayable cost" articulates the exact internal tension rather than flattening the poem to one side.',
    wrongReasons: [
      'claiming pure happiness erases the quiet guilt that defines the poem\'s emotional tension.',
      'saying the speaker has "mixed feelings" is vague and offers no interpretive claim about craft.',
      'listing broad formal features without stating an interpretation fails to build a thesis.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A classmate argues that a poem praising an old stone bridge is "purely nostalgic," ignoring Stanza 3\'s mention of "frost cracks widening beneath every cart." How should an AP writer address this complicating detail?',
    answer: 'Qualify the claim to show that tender reverence coexists with sober recognition of gradual decay',
    distractors: [
      'Omit Stanza 3 from the essay entirely so the nostalgia thesis appears neat and spotless',
      'Claim that frost cracks symbolize joyful spring blossoms rather than structural wear',
      'Abandon analysis of Stanzas 1 and 2 and argue the speaker secretly hates the bridge',
    ],
    rationale: 'Integrating complicating evidence—honoring both nostalgic affection and honest awareness of decay—deepens sophistication instead of distorting or hiding lines.',
    wrongReasons: [
      'cherry-picking around inconvenient lines weakens credibility and misses the poem\'s real tension.',
      'forcing a cheerful meaning onto widening frost cracks contradicts textual evidence.',
      'swinging to the opposite extreme ("secretly hates") erases the genuine admiration in Stanzas 1-2.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Claim: "Rather than mocking the aging watchmaker, the poem\'s irony turns gently toward the impatient younger narrator himself." Which evidence best proves this self-directed irony?',
    answer: 'Pairing the narrator\'s early smirk with his closing admission that his own watch ran slow',
    distractors: [
      'Quoting Line 1\'s description of brass gears lined neatly across a velvet cloth',
      'Noting that the watchmaker wore round spectacles while tightening a small spring',
      'Summarizing the narrator\'s opening complaint about waiting five minutes at the counter',
    ],
    rationale: 'Pairing the narrator\'s early smirk with his own flawed, hurried timepiece directly proves that the poem\'s ironic edge recoils onto youthful impatience.',
    wrongReasons: [
      'neatly arranged gears establish setting without revealing irony aimed at the narrator.',
      'physical details of spectacles characterize the watchmaker neutrally without turning irony inward.',
      'citing only the opening impatience misses the ironic reversal at the close.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which analytical move best demonstrates literary sophistication when addressing an ambiguous closing image in a Poetry Analysis essay?',
    answer: 'Weigh two textually grounded readings of the image and explain how their tension enriches the poem\'s meaning',
    distractors: [
      'Declare that poetry has no verifiable meaning so every guess is equally valid without evidence',
      'Insist dogmatically that only one flat paraphrase could ever fit the closing line',
      'Skip the final stanza and focus solely on easier literal descriptions from Stanza 1',
    ],
    rationale: 'Holding two evidence-backed interpretations in productive dialogue shows mature close reading without collapsing into unsupported relativism.',
    wrongReasons: [
      'claiming any unsupported guess works abandons textual evidence and literary argumentation.',
      'forcing a single reductive paraphrase flattens intentional poetic ambiguity.',
      'ignoring the closing stanza misses where poetic shifts and thematic synthesis culminate.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.A', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which paragraph claim best integrates a concession while advancing a focused argument about poetic form?',
    answer: 'While neat rhyming couplets suggest poise, repeated mid-line pauses expose faltering calm',
    distractors: [
      'The poem uses rhyming couplets and also uses some pauses in the middle of lines',
      'Rhyming couplets are an old poetic structure that poets sometimes pair with punctuation',
      'Although the poem is fourteen lines long, it is a very emotional poem about parting',
    ],
    rationale: 'Using "While..." to contrast surface metrical neatness against fracturing caesuras crafts an arguable, form-centered claim with clear interpretive stakes.',
    wrongReasons: [
      'merely listing couplets and pauses states surface features without explaining their tension.',
      'stating a textbook generality fails to make an interpretive claim about this specific poem.',
      'calling a poem "very emotional" offers vague impressionism instead of structural analysis.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which sentence demonstrates the highest precision and economy in revising a wordy Poetry Analysis draft?',
    answer: 'By recasting grief as a "stubborn tide," the speaker strips sorrow of dramatic finality and honors its cyclical return',
    distractors: [
      'When the speaker makes the choice to metaphorically describe grief as being like a "stubborn tide," it is clear that grief comes back repeatedly',
      'The poet uses the metaphor "stubborn tide" in order to show the reader that sadness does not go away forever but keeps coming back again and again',
      'In this line, the quote "stubborn tide" is a really strong figurative comparison about grief returning like ocean waves do',
    ],
    rationale: 'Tight active syntax ("recasting," "strips," "honors") eliminates redundant filler while articulating a crisp conceptual contrast between finality and cyclicality.',
    wrongReasons: [
      'wordy phrasing ("makes the choice to metaphorically describe... as being like") bloats a simple insight.',
      'repetitive padding ("does not go away forever... keeps coming back again and again") dilutes impact.',
      'casual praise ("really strong figurative comparison") replaces analytical sharpness with filler.',
    ],
  },

  // ===================== UNIT 9: LONGER FICTION OR DRAMA III (26 items) =====================
  // Topic 9.1 (7 items)
  {
    unit: 9, topicId: '9.1', practiceId: '1.E', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "Architect Helena saves a historic neighborhood theater from demolition, yet does so by signing an exclusive naming deal with a developer whose luxury towers displace three neighboring bakeries." How does this arc complicate Helena?',
    answer: 'It makes her morally ambiguous—both dedicated preserver and agent of displacement',
    distractors: [
      'It proves Helena secretly wanted the neighborhood theater demolished from Act I',
      'It shows Helena achieved a spotless triumph free of any ethical compromise',
      'It demonstrates that theater preservation has no connection to urban economics',
    ],
    rationale: 'Achieving a noble goal through a damaging bargain refuses tidy heroism, illuminating how institutional trade-offs entangle even principled characters.',
    wrongReasons: [
      'her whole effort focused on saving the theater, even at painful collateral cost.',
      'displacing three neighboring bakeries explicitly introduces serious ethical compromise.',
      'linking theater funding to luxury development spotlights urban economics directly.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '1.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel summary: "After spending twenty chapters vowing never to resemble his stern father, Marcus catches himself locking his own son\'s sketchbooks in a cabinet \'until exams finish\'—and freezes with the key mid-turn." What does this moment signify?',
    answer: 'A painful recognition of inherited patterns forcing a decisive test of self-awareness',
    distractors: [
      'Proof that Marcus successfully escaped every trace of his father\'s parenting style',
      'Evidence that Marcus dislikes art because his son draws poorly during study hours',
      'Confirmation that Marcus intends to throw the locked cabinet key into the river',
    ],
    rationale: 'Freezing mid-turn as he replicates the exact control he once resented creates a vivid crisis of recognition where unconscious inheritance meets conscious choice.',
    wrongReasons: [
      'locking away the sketchbooks shows he nearly repeated his father\'s pattern rather than escaping cleanly.',
      'citing "until exams finish" reflects anxious academic control rather than art criticism.',
      'freezing mid-turn captures stunned self-awareness rather than a melodramatic plan.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "PROSECUTOR: You lied to protect an innocent apprentice. / WITNESS: I broke one clean rule to keep a cleaner justice alive—now judge which stain weighs heavier." What complexity defines the witness?',
    answer: 'She accepts legal culpability while challenging the court to weigh rigid law against moral equity',
    distractors: [
      'She denies under oath that she ever spoke an untruth during the trial',
      'She claims all written courtroom laws should be abolished permanently across the city',
      'She blames the apprentice for pressuring her into giving false testimony',
    ],
    rationale: 'Admitting "I broke one clean rule" yet posing a moral challenge ("which stain weighs heavier") portrays a lucid, ethically conflicted figure rather than a naive rebel.',
    wrongReasons: [
      'she openly admits breaking the rule rather than denying her falsehood.',
      'calling the law a "clean rule" respects legal order even while contesting a hard case.',
      'she takes full personal agency for her choice rather than shifting blame onto the apprentice.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '1.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel summary: "In the final chapters, the revolutionary leader who began by opening locked granaries ends by hiring guards to watch the courtyard, while his once-cautious sister quietly opens her kitchen to stranded travelers." How does this role reversal function?',
    answer: 'It traces how power can corrupt grand ideals while modest private mercy preserves them',
    distractors: [
      'It proves that revolutions improve grain harvests during severe winter droughts',
      'It shows the sister joined the guards to protect the courtyard granaries',
      'It confirms both siblings shared an identical authoritarian philosophy from Chapter 1',
    ],
    rationale: 'Crossing their trajectories—the liberator turning defensive guardian while the cautious sister practices open generosity—dramatizes the moral hazards of institutional power.',
    wrongReasons: [
      'hiring guards around granaries comments on power and fear rather than crop yields.',
      'welcoming travelers into her kitchen contrasts directly with posting armed guards.',
      'their divergent endings highlight opposing transformations rather than static agreement.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '1.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "MOTHER: I taught you to bend like reeds so storms would spare you. / SON: Yet reeds never built a levee, Mother—and we are still standing ankle-deep in floodwater." What generational tension emerges here?',
    answer: 'Survival through cautious accommodation clashes with a younger demand for structural change',
    distractors: [
      'A botanical disagreement over whether riverside reeds prevent shoreline erosion',
      'The son\'s refusal to acknowledge that his mother cared about his physical safety',
      'The mother\'s demand that her son move inland away from coastal storms',
    ],
    rationale: 'Contrasting "bend like reeds" (protective endurance) with "built a levee" (collective resistance) encapsulates two competing survival philosophies across generations.',
    wrongReasons: [
      'reeds and levees serve as political-moral metaphors for compliance versus structural action.',
      'his reply critiques the limits of bending without denying her protective intent.',
      'she urges adaptive endurance rather than relocating inland.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Why do complex protagonists in longer tragedies often remain compelling even after committing serious ethical failures?"',
    answer: 'Because their flaws grow organically from recognizable human desires like loyalty, pride, or fear of loss',
    distractors: [
      'Because tragic novels always excuse protagonists from facing any real consequences',
      'Because audiences prefer reading about characters who make zero understandable motives',
      'Because ethical failures occur solely in minor subplots outside the main character\'s arc',
    ],
    rationale: 'Rooting fatal mistakes in deeply human needs—protecting loved ones, guarding dignity, fearing ruin—sustains empathy alongside moral scrutiny.',
    wrongReasons: [
      'tragedies typically confront protagonists with severe consequences rather than excusing them.',
      'incomprehensible motives alienate readers rather than sustaining tragic engagement.',
      'tragic arcs center squarely on the protagonist\'s own consequential choices.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '1.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original novel summary: "At the close of a 400-page bildungsroman, protagonist Tessa declines both the wealthy suitor\'s estate and her father\'s shipping firm, renting a modest mapmaking loft where she still wakes occasionally wondering what she gave up." What makes this ending nuanced?',
    answer: 'It affirms hard-won autonomy while honestly acknowledging the lingering ache of foregone paths',
    distractors: [
      'It proves Tessa made a foolish choice she will immediately reverse in a sequel',
      'It demonstrates that true independence erases all nostalgia or second thoughts completely',
      'It shows Tessa lacked the education needed to manage either an estate or a firm',
    ],
    rationale: 'Pairing chosen independence with quiet moments of wondering honors the full emotional cost of self-determination without turning maturity into simplistic triumph.',
    wrongReasons: [
      'occasional reflection conveys human honesty rather than proving her choice was foolish.',
      'the excerpt explicitly shows lingering wonder coexisting with genuine autonomy.',
      'declining both offers reflects deliberate values rather than educational inadequacy.',
    ],
  },
  // Topic 9.2 (7 items)
  {
    unit: 9, topicId: '9.2', practiceId: '3.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "While the main plot follows a town judge wrestling with whether to pardon a desperate trespasser, a recurring comic subplot shows two bailiffs arguing absurdly over who owns a stray umbrella." How does this subplot function structurally?',
    answer: 'It offers brief tonal relief while playfully parodying rigid obsession with property claims',
    distractors: [
      'It fills empty stage time with random dialogue unconnected to the play\'s themes',
      'It proves the judge cares more about umbrellas than courtroom justice',
      'It resolves the trespasser\'s legal verdict before the final act opens',
    ],
    rationale: 'Echoing the main plot\'s weighty clash over property and mercy in miniature comic form deepens thematic unity while modulating dramatic intensity.',
    wrongReasons: [
      'mirroring property disputes comically ties the subplot directly to the central theme.',
      'the bailiffs—not the judge—quarrel over the umbrella.',
      'the comic mirror intensifies thematic reflection without deciding the main legal verdict.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.E', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel summary: "In the final act of the novel, the long-sought treaty is signed in a grand marble hall, yet the epilogue follows a lone ferryman crossing the still-mined border river at dawn." What effect does this epilogue create?',
    answer: 'It qualifies official political resolution by highlighting lingering danger in ordinary lives',
    distractors: [
      'It confirms that signing the treaty immediately cleared every hazard from the river',
      'It introduces an unrelated minor character to start a brand-new adventure story',
      'It proves the diplomats accidentally signed the wrong province\'s name on paper',
    ],
    rationale: 'Setting a grand official ceremony against a lone worker navigating unresolved hazards resists tidy closure and underscores the gap between state paper and lived safety.',
    wrongReasons: [
      'the phrase "still-mined border river" explicitly contradicts instant safety.',
      'the ferryman anchors the thematic aftermath of the treaty rather than launching a random plot.',
      'the tension arises from enduring material danger rather than a clerical typo.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "Act I opens with a family gathered round a brightly lit dining table celebrating a homecoming; Act V ends with the same table half-cleared, one chair angled empty, and a single pendant lamp burning." How does this visual arc function?',
    answer: 'Symmetrical staging measures the quiet toll of conflict by turning abundance into stark absence',
    distractors: [
      'It signals that the family moved into a much smaller apartment between Acts I and V',
      'It demonstrates that theater lighting designers forgot to turn on the remaining bulbs',
      'It confirms the absent character stepped briefly into the kitchen for dessert',
    ],
    rationale: 'Bookending the play with the same table stripped down to one empty chair and lone lamp lets stage composition summarize five acts of emotional loss without extra exposition.',
    wrongReasons: [
      'returning to the exact same dining table measures emotional stripping, not moving homes.',
      'reducing light to a single pendant lamp is classic expressive stagecraft, not technical error.',
      'an angled empty chair beside a half-cleared table in Act V visually conveys lasting loss.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel structure: "The novel postpones the confrontation between two estranged political rivals until the penultimate chapter, devoting the middle third to separate journeys through the same drought-stricken villages." Why does this structural delay work?',
    answer: 'Shared exposure to human suffering strips away abstract rivalry before they finally speak face to face',
    distractors: [
      'It shows the author struggled to keep both rivals in the same room early on',
      'It proves neither rival noticed the drought affecting local farming villages',
      'It eliminates all suspense because readers forget both characters\' early grievances',
    ],
    rationale: 'Sending both antagonists through identical scenes of devastation reshapes their consciences independently so their eventual meeting carries earned moral gravity.',
    wrongReasons: [
      'parallel journeys through shared crisis represent purposeful thematic design, not awkward plotting.',
      'structuring the middle third around those villages centers their impact directly on both men.',
      'deepening stakes through parallel hardship heightens rather than erases anticipation.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.F', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "When the play ends without revealing whether the city council will vote to preserve the wetland, the protagonist nonetheless lays down her survey stakes in the morning mist." How does this unresolved ending shape conflict?',
    answer: 'It shifts emphasis from uncertain institutional victory to steadfast personal commitment',
    distractors: [
      'It confirms the city council already voted secretly to drain the wetland overnight',
      'It shows the protagonist gave up conservation work out of total exhaustion',
      'It proves unresolved endings fail to communicate any clear character values',
    ],
    rationale: 'Keeping the political outcome open while showing her steady morning labor asserts that ethical persistence matters independently of guaranteed institutional applause.',
    wrongReasons: [
      'the summary explicitly states the council\'s vote remains unrevealed.',
      'laying down survey stakes at dawn embodies active persistence rather than surrender.',
      'refusing tidy victory highlights principled resolve precisely because success is unassured.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "In Act IV, the playwright intercuts two simultaneous conversations across a split stage: on the left, financiers toast a railway merger; on the right, depot families pack keepsakes into trunks." What is the structural impact of split-stage cross-cutting?',
    answer: 'It forces audiences to experience corporate triumph and domestic uprooting as one indivisible event',
    distractors: [
      'It confuses viewers by blending two unrelated plays performed on the same evening',
      'It proves the financiers personally packed trunks alongside the depot families',
      'It minimizes the families\' grief by placing louder toast speeches onstage simultaneously',
    ],
    rationale: 'Placing both rooms inside the audience\'s simultaneous field of vision eliminates comfortable distance, directly linking executive decisions to immediate human cost.',
    wrongReasons: [
      'both scenes spring from the exact same railway merger, creating tight thematic unity.',
      'split-stage juxtaposition emphasizes geographic and moral separation, not joint packing.',
      'contrasting champagne toasts against quiet packing sharpens empathy rather than erasing grief.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original novel summary: "After a tragic climax claims the mentorship bond at the heart of the novel, the final chapter skips forward one spring to show a new apprentice sharpening the same worn chisel." What is the function of this coda?',
    answer: 'It tempers elegiac loss with quiet continuity, suggesting craft and legacy endure beyond individuals',
    distractors: [
      'It erases the earlier tragedy by implying the lost mentor was easily replaceable',
      'It criticizes the new apprentice for refusing to purchase brand-new workshop tools',
      'It proves the novel belongs strictly to the genre of lighthearted farce',
    ],
    rationale: 'Ending a spring later with a fresh hand tending the worn chisel honors grief while affirming how lived mentorship ripples forward across time.',
    wrongReasons: [
      'preserving the worn chisel honors an irreplaceable legacy rather than treating the mentor casually.',
      'sharpening the inherited tool signifies reverent continuity rather than thriftiness.',
      'a tender elegiac coda after tragedy deepens poignancy rather than turning to farce.',
    ],
  },
  // Topic 9.3 (6 items)
  {
    unit: 9, topicId: '9.3', practiceId: '4.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel structure: "Each chapter recounts the same contested harbor strike from a different narrator—a crane operator, a shipowner\'s daughter, and a local shopkeeper—without an omniscient voice declaring who is right." What effect does this polyphonic narration produce?',
    answer: 'It compels readers to weigh competing loyalties and recognize how social position shapes truth',
    distractors: [
      'It proves that none of the three narrators actually witnessed the harbor strike',
      'It makes the strike\'s sequence impossible to follow by hiding every shared date',
      'It confirms that the shipowner\'s daughter holds the sole objective viewpoint',
    ],
    rationale: 'Removing a single authoritative arbiter places readers inside a chorus of partial truths, revealing how class, livelihood, and memory filter the same crisis.',
    wrongReasons: [
      'divergent accounts reflect situated perspectives rather than proving total absence from events.',
      'anchoring three viewpoints to one shared event lets readers triangulate causes clearly.',
      'withholding an omniscient verdict explicitly avoids crowning any single voice as sole authority.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel structure: "In an epistolary novel, Uncle Martin writes cheerful letters boasting of his \'beloved ward\'s complete contentment,\' while the ward\'s parallel letters to a schoolmate describe counting days until she turns twenty-one." What does juxtaposing these voices achieve?',
    answer: 'Sharp epistolary irony exposing how paternalistic power misreads quiet endurance as happiness',
    distractors: [
      'Proof that postal clerks accidentally swapped envelopes between two different households',
      'Confirmation that the ward genuinely enjoys every aspect of living with Uncle Martin',
      'Evidence that Uncle Martin secretly reads and edits his ward\'s schoolmate letters',
    ],
    rationale: 'Setting Martin\'s smug reports directly beside his ward\'s private countdown exposes his blind complacency without requiring an external narrator to comment.',
    wrongReasons: [
      'contrasting two correspondents describing the same home is intentional epistolary irony, not mail error.',
      'counting days until legal majority directly refutes his boast of "complete contentment."',
      'her candid letters to a friend show private honesty he neither reads nor recognizes.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "CHORUS OF ELDERS: Caution built these stone walls; rashness breaks them. / YOUNG MESSENGER: Yet walls that bar the river also trap the flood inside." How do these competing dramatic voices function?',
    answer: 'They frame the conflict as a genuine ethical clash rather than tidy heroes',
    distractors: [
      'They prove the young messenger disrespects masonry craftsmanship in the valley',
      'They show the elders want the town to flood deliberately during spring rains',
      'They serve as casual weather small talk before the play\'s true conflict opens',
    ],
    rationale: 'Giving both sides vivid, reasoned aphorisms—walls as protection versus walls as trap—elevates dramatic debate into genuine ideological tension.',
    wrongReasons: [
      'the stone wall operates metaphorically for civic rigidity rather than literal masonry critique.',
      'the elders value protective caution rather than wishing for destruction.',
      'competing maxims about walls and floods crystallize the play\'s core thematic struggle.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Although the novel uses third-person narration, Chapters 1-12 stay closely tethered to Judge Harlan\'s austere perspective before Chapter 13 abruptly enters the kitchen maid\'s anxious consciousness during his banquet." What is the effect of this sudden viewpoint pivot?',
    answer: 'It punctures elite insulation by showing unseen labor sustaining Harlan\'s poise',
    distractors: [
      'It indicates the author accidentally forgot Harlan\'s character arc at Chapter 13',
      'It proves the kitchen maid intends to poison the banquet guests during dinner',
      'It eliminates all narrative focus by switching randomly to a passerby outside',
    ],
    rationale: 'Breaching twelve chapters of elite interiority to step into the servant\'s anxious perspective abruptly widens the novel\'s social conscience and ironic lens.',
    wrongReasons: [
      'timed deliberately to Harlan\'s banquet, the shift critiques social invisibility rather than showing forgetfulness.',
      'anxious consciousness during formal service reflects workplace stress, not criminal poisoning.',
      'the maid works directly inside Harlan\'s banquet, anchoring the contrast tightly to his world.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "A collective \'we\' narrator speaks for an entire coastal village (\'We watched her shutters stay closed all winter; we told ourselves she preferred solitude\')." What does this communal first-person plural voice expose?',
    answer: 'Shared neighborhood complicity and self-soothing rationalizations masking collective neglect',
    distractors: [
      'Strict objective accuracy proving every single villager held identical generous motives',
      'A grammatical error caused by forgetting which lone character was telling the story',
      'Heroic community solidarity rescuing an isolated neighbor during harsh winter months',
    ],
    rationale: 'The phrase "we told ourselves" turns plural narration into a quiet confession of how communities manufacture comfortable excuses to avoid reaching out.',
    wrongReasons: [
      'rationalizing closed shutters ("we told ourselves") exposes bias rather than objective generosity.',
      'first-person plural ("we") is a classic literary device for communal voice, not a grammar slip.',
      'leaving her shutters untouched all winter reveals passive neglect rather than rescue.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.D', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original novel summary: "Near the end of a multi-narrator novel, a quiet archivist\'s footnote subtly corrects a date that the charismatic opening narrator insisted proved his heroism." How does this tiny structural counterpoint function?',
    answer: 'It punctures charismatic mythmaking, prompting readers to ask who shapes memory',
    distractors: [
      'It proves typographical proofreading errors commonly survive into published novels',
      'It confirms the opening narrator never spoke a single truthful word about anything',
      'It shows footnotes belong strictly in chemistry textbooks rather than literary fiction',
    ],
    rationale: 'Using a quiet archival date correction to puncture a grand personal legend brilliantly dramatizes how fragile, curated, and contested memory really is.',
    wrongReasons: [
      'a deliberate date discrepancy inside a multi-voice novel is narrative design, not a typo.',
      'undercutting a heroic boast introduces selective doubt without proving every other fact is false.',
      'literary fiction frequently deploys footnotes playfully to layer competing voices and irony.',
    ],
  },
  // Topic 9.4 (6 items)
  {
    unit: 9, topicId: '9.4', practiceId: '7.B', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'For an FRQ 3 Literary Argument prompt asking how a character\'s pursuit of secrecy shapes a work\'s meaning as a whole, which thesis statement best sets up a sophisticated essay?',
    answer: 'Although secrecy initially shields the hero from harm, habitual concealment erodes trust until survival mimics exile',
    distractors: [
      'Secrecy is a very common theme in literature, and this novel shows that keeping secrets causes many problems',
      'In this novel, the protagonist hides a forged passport, lies to his brother, and moves to another harbor town',
      'Secrets are always harmful in human relationships because people should tell the truth in every situation',
    ],
    rationale: 'Holding protective origin ("Although...") in tension with eventual spiritual cost ("survival... indistinguishable from exile") builds a nuanced thesis spanning the work as a whole.',
    wrongReasons: [
      'observing that secrecy causes "many problems" is vague and makes no specific interpretive claim.',
      'listing three plot actions produces summary rather than an arguable thematic thesis.',
      'a sweeping real-world moral maxim ("always harmful") ignores textual nuance and complexity.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'In an FRQ 3 Literary Argument essay, how does a writer best move from a solid body paragraph about a character\'s dilemma to a deeper claim about "the meaning of the work as a whole"?',
    answer: 'Link the character\'s specific crisis to the broader human tension illuminating the whole arc',
    distractors: [
      'Retell the next two chapters in detail so the reader never loses track of minor subplots',
      'Insert a broad personal anecdote about a time the writer faced a similar school decision',
      'Conclude every paragraph with the identical sentence "This clearly relates to the prompt"',
    ],
    rationale: 'Linking concrete character choices and structural patterns to larger thematic insights (e.g., how ambition strains kinship or institutions) anchors commentary to whole-work meaning.',
    wrongReasons: [
      'expanding plot retelling crowds out interpretive commentary instead of elevating it.',
      'personal anecdotes shift focus away from textual evidence and literary interpretation.',
      'repeating a mechanical formulaic sentence asserts relevance without explaining it.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'When writing an FRQ 3 Literary Argument essay without the text in front of you, which form of evidence is strongest and most defensible?',
    answer: 'Specific recalled scenes, interactions, recurring objects, and turning points analyzed closely',
    distractors: [
      'Invented quotation marks surrounding guessed dialogue to make the essay look scholarly',
      'Vague references noting that "something tense happens near the middle of the book"',
      'A complete chronological list of every minor character\'s job title and hometown',
    ],
    rationale: 'Accurate, vivid recall of pivotal scenes, contrasts, and symbolic details—without fabricating quotations—builds rigorous, trustworthy evidence for Literary Argument essays.',
    wrongReasons: [
      'fabricating quotations compromises accuracy; concrete paraphrased scenes are far more reliable.',
      'vague hand-waving ("something tense") provides zero substantive proof for a claim.',
      'cataloging minor trivia substitutes surface inventory for purposeful, thesis-driven evidence.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '7.A', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which body-paragraph claim best advances a cohesive line of reasoning after an earlier paragraph showed how an estate\'s grand library symbolizes inherited privilege?',
    answer: 'Yet once forged deeds surface inside its leather volumes, the library shifts from privilege to dispossession',
    distractors: [
      'Another important room in the novel is the kitchen, where servants also talk about the family',
      'Next, in Chapter 14, the protagonist walks into the library and reads several old books',
      'Furthermore, libraries are important settings in many classic novels about wealthy families',
    ],
    rationale: 'Building directly on the previous paragraph\'s meaning ("emblem of refinement") and charting its ironic reversal ("evidence of dispossession") propels an evolving argument.',
    wrongReasons: [
      'shifting abruptly to another room with "Another important..." breaks logical progression.',
      'recounting Chapter 14\'s movement summarizes plot instead of making an analytical claim.',
      'generalizing about classic novels drifts outside the specific work\'s line of reasoning.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'How can acknowledging a plausible alternative interpretation strengthen an AP English Literature argument essay?',
    answer: 'By engaging textual tension and showing why the qualified reading fits the close best',
    distractors: [
      'By filling extra word count so the essay reaches a longer total page length quickly',
      'By abandoning the essay\'s thesis halfway through to agree with an opposing view',
      'By dismissing every other possible reading as ridiculous without citing any textual details',
    ],
    rationale: 'Engaging a credible counter-reading—for example, whether an ending signals defeat or hard-won integrity—and answering it with evidence demonstrates mature literary judgment.',
    wrongReasons: [
      'counter-readings add intellectual rigor, not mere padding for page count.',
      'reversing your own thesis creates incoherence rather than nuanced qualification.',
      'mocking other views without textual proof weakens analytical ethos and reasoning.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which revision demonstrates the most persuasive, mature literary prose for an essay examining a tragic drama\'s closing silence?',
    answer: 'Refusing a closing monologue, the empty chair and dimming hearth render the verdict: silencing kin leaves only an echo to rule',
    distractors: [
      'At the very end of the play, the writer does not put any speech in, and instead uses a chair and fireplace to show the king is lonely now',
      'The closing silence is very symbolic and deep, proving that the author is a great playwright who understands how power ruins families',
      'In Act V Scene IV, the curtain falls silently, which relates back to the prompt about how ambition affects relationships throughout the play',
    ],
    rationale: 'Active verbs ("Refusing," "carry"), sharp visual grounding ("empty chair," "dimming hearth"), and a resonant epigrammatic colon deliver lucid, college-level analytical authority.',
    wrongReasons: [
      'colloquial phrasing ("does not put any speech in... lonely now") flattens tragic resonance.',
      'vague evaluative praise ("very symbolic and deep," "great playwright") replaces analysis with acclaim.',
      'mechanical prompt-echoing ("relates back to the prompt") tells instead of interpreting.',
    ],
  },
];

module.exports = { APELIT_ITEMS_U7_U9 };
