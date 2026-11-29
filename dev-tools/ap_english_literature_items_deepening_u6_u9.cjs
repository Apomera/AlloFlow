#!/usr/bin/env node
'use strict';

// Deepening Wave 2 — 55 brand-new original AP English Literature & Composition items:
// Unit 6: Longer Fiction or Drama II (13 items: 6.1=3, 6.2=3, 6.3=3, 6.4=4) -> 40 total
// Unit 7: Short Fiction III (14 items: 7.1=3, 7.2=3, 7.3=4, 7.4=4) -> 40 total
// Unit 8: Poetry III (14 items: 8.1=3, 8.2=3, 8.3=4, 8.4=4) -> 40 total
// Unit 9: Longer Fiction or Drama III (14 items: 9.1=3, 9.2=3, 9.3=4, 9.4=4) -> 40 total
// Total deepening = 65 + 55 = 120 items -> 360 total AP Eng Lit items (120 SF / 120 Poetry / 120 LF-Drama).

const APELIT_ITEMS_DEEPENING_U6_U9 = [
  // ================= UNIT 6: LONGER FICTION OR DRAMA II (+13: 6.1=3, 6.2=3, 6.3=3, 6.4=4) =================
  {
    unit: 6, topicId: '6.1', practiceId: '1.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In an original family saga, ambitious architect Leo tears down old brick annexes to build glass towers, while his twin sister Ruth specializes in stabilizing sagging timber eaves. What structural role does Ruth play relative to Leo?',
    answer: 'A character foil whose patient stewardship throws Leo\'s relentless ambition into relief',
    distractors: [
      'A silent background bystander who exerts zero contrast against Leo\'s choices',
      'An identical twin sharing Leo\'s exact impatience with older buildings',
      'A comic trickster whose sole purpose is mocking engineering blueprints',
    ],
    rationale: 'Placing twins with sharply opposing philosophies of preservation versus demolition creates a vivid foil relationship that illuminates both characters\' values.',
    wrongReasons: [
      'Ruth\'s contrasting career directly highlights Leo\'s ethos rather than staying passive.',
      'preserving sagging timber directly opposes demolishing old brick for glass towers.',
      'specialized structural stewardship reflects serious craft values rather than comic mockery.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '1.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "MARCUS: You backed my charter in May! / HELENA: I backed a ferry for schoolkids, Marcus, not a casino pier—do not confuse partnership with silence." What relational shift occurs in this exchange?',
    answer: 'A principled boundary fractures an earlier alliance once shared goals diverge',
    distractors: [
      'Helena apologizes meekly for questioning Marcus\'s commercial pier plans',
      'Marcus immediately cancels the casino pier to preserve Helena\'s friendship',
      'Both characters discover they misread the municipal ferry timetable in May',
    ],
    rationale: 'Helena\'s sharp distinction between "partnership" and "silence" shows that their political alliance rested on ethical conditions—exposing a principled rupture as motives diverge.',
    wrongReasons: [
      'firmly rejecting the casino pier demonstrates principled defiance, not meek apology.',
      'nothing in the dialogue shows Marcus backing down from his commercial plans.',
      'their clash stems from conflicting civic values rather than misreading a ferry schedule.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: '1.D', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Across a five-act drama, two estranged siblings slowly unite to save their father\'s print shop, only to split anew in Act V over whether to modernize the presses. What does this shifting alliance reveal?',
    answer: 'Shared crisis can forge fragile solidarity without erasing deeper ideological rifts',
    distractors: [
      'Saving the print shop permanently heals every philosophical difference between them',
      'The siblings never genuinely cooperated during the middle acts of the play',
      'Act V abandons character consistency purely to confuse theater audiences',
    ],
    rationale: 'Tracking an alliance that forms under external threat and fractures once survival is secured reflects realistic human complexity rather than tidy storybook harmony.',
    wrongReasons: [
      'splitting again in Act V directly proves the crisis did not resolve deeper disagreements.',
      'uniting to save the print shop demonstrates real—though temporary—cooperation.',
      'returning to clashing values once danger passes shows sharp psychological consistency.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '3.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A novel opens with an elderly composer burning an unlabeled score in winter, then moves backward through three decades to trace how that manuscript broke his closest friendship. How does this non-linear structure shape reading?',
    answer: 'Knowing the fiery ending charges every hopeful early chapter with tragic foreboding',
    distractors: [
      'Revealing the burned score early eliminates all curiosity about why he burned it',
      'Moving backward prevents readers from understanding who composed the music',
      'Non-linear chronology proves the composer imagined his friendship completely',
    ],
    rationale: 'Front-loading the irreversible loss shifts suspense from "what happens?" to "how and why did devotion turn to ashes?"—infusing early scenes of camaraderie with poignant irony.',
    wrongReasons: [
      'knowing the dramatic outcome heightens curiosity about the hidden emotional causes behind it.',
      'opening with the composer burning his score clearly establishes authorship right away.',
      'retrospective framing deepens psychological realism without implying the friendship was imaginary.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '3.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Act I of a domestic drama, a daughter casually remarks that the attic window latch "never catches in a north gale." In Act III, a storm blows that exact sash open, scattering hidden ledgers across the yard. What structural device operates here?',
    answer: 'Foreshadowing planting an organic physical detail that pays off at the climax',
    distractors: [
      'Flashback transporting Act III backward into the daughter\'s distant infancy',
      'Deus ex machina inventing an unexplained miracle out of thin air in Act III',
      'Comic aside breaking the fourth wall to quiz audience members on carpentry',
    ],
    rationale: 'Seeding the loose attic latch casually in Act I earns the Act III revelation naturally—preventing the storm-scattered ledgers from feeling like a contrived coincidence.',
    wrongReasons: [
      'a flashback returns to past events, whereas this detail anticipates a future turning point.',
      'planting the faulty latch in Act I specifically avoids an unearned deus ex machina.',
      'the casual remark operates naturally inside dialogue rather than breaking the fourth wall.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: '3.B', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A novel interleaves present-day courtroom testimony with brief flashbacks of the witness\'s childhood flood evacuation. Why might the novelist alternate timelines instead of placing the whole childhood memory in Chapter 1?',
    answer: 'Intercutting shows directly how past trauma reshapes each courtroom answer in real time',
    distractors: [
      'Alternating chapters hides any connection between the flood and the testimony',
      'Placing flashbacks mid-trial proves the witness is fabricating legal evidence',
      'Interleaved timelines serve solely to imitate daily newspaper columns',
    ],
    rationale: 'Juxtaposing courtroom questions directly beside erupting memories demonstrates psychological continuity—showing why certain legal phrases trigger sudden hesitation or protective loyalty.',
    wrongReasons: [
      'direct juxtaposition makes the causal link between memory and testimony unmistakable.',
      'intrusive memories reveal emotional vulnerability rather than proving deliberate perjury.',
      'parallel timelines deepen inner character resonance rather than mimicking journalism.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Everyone at the conservatory envied my effortless humility; indeed, I kindly corrected the conductor\'s tempo twice during rehearsal merely to spare him public embarrassment." What signals narrator unreliability here?',
    answer: 'Self-congratulatory arrogance directly contradicts his claim of "effortless humility"',
    distractors: [
      'Correcting a conductor twice proves the narrator possesses supreme modest grace',
      'Mentioning rehearsal tempos demonstrates objective, unbiased reporting',
      'First-person narrators can never exhibit irony or blind self-flattery',
    ],
    rationale: 'Boasting of "effortless humility" while patronizing the conductor exposes stark dramatic irony—inviting readers to read past the speaker\'s vain self-image.',
    wrongReasons: [
      'boasting about "kindly" correcting the conductor betrays pompous vanity, not modest grace.',
      'framing every rival as "envious" shows deeply biased self-flattery rather than objectivity.',
      'classic unreliable first-person voices thrive precisely on unconscious self-contradiction.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Throughout a mystery novel, the first-person narrator omits mentioning his own unpaid debts to the victim until a neighbor\'s letter surfaces in Chapter 14. How does this selective omission affect reader interpretation?',
    answer: 'It forces readers to re-evaluate earlier scenes with sharp skepticism toward his motives',
    distractors: [
      'It confirms that every prior summary the narrator gave was completely transparent',
      'It proves the neighbor\'s letter must be skipped as irrelevant secondary gossip',
      'It converts the mystery immediately into a third-person omniscient chronicle',
    ],
    rationale: 'Discovering a major self-serving omission fractures narrator trust retroactively, compelling readers to inspect earlier alibis and judgments for hidden bias.',
    wrongReasons: [
      'concealing personal debts to the victim directly disproves full transparency.',
      'the neighbor\'s letter provides crucial external evidence exposing the narrator\'s evasion.',
      'exposing first-person unreliability preserves the "I" voice while sharpening ironic distance.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: '4.D', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why is an unreliable narrator often MORE illuminating for a novel\'s theme than a wholly trustworthy narrator?',
    answer: 'Watching a mind rationalize its own blind spots dramatizes human self-deception firsthand',
    distractors: [
      'Unreliable narrators guarantee readers never need to examine textual details closely',
      'Trustworthy narrators are prohibited from exploring moral ambiguity in fiction',
      'Unreliable voices work only when the narrator commits violent crimes',
    ],
    rationale: 'Rather than merely telling readers that pride or denial distorts truth, an unreliable narrator lets readers experience self-justification from inside—activating critical scrutiny.',
    wrongReasons: [
      'decoding an unreliable voice demands closer textual scrutiny, not less.',
      'reliable narrators can also explore ambiguity; unreliability simply dramatizes blind spots directly.',
      'quiet domestic bias, grief, or vanity frequently create compelling unreliable narration without crime.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '5.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In an original novel spanning three generations, an iron orchard gate hangs gleaming and latched in Part I, rusted wide open in Part II, and mended with cedar timber in Part III. How does this recurring symbol function?',
    answer: 'Its changing condition tracks the family\'s arc from rigid pride to neglect and renewal',
    distractors: [
      'It proves iron metallurgy degrades identically in every literary setting',
      'Its sole role is reminding readers where the farm driveway meets the road',
      'The gate stays symbolically identical across all three parts of the saga',
    ],
    rationale: 'Tracking a recurring object through distinct physical states turns the orchard gate into a dynamic motif measuring evolving generational attitudes toward heritage.',
    wrongReasons: [
      'pairing physical changes with three family eras gives the gate thematic meaning beyond metallurgy.',
      'elevating a recurring landmark across three parts signals symbolic design, not mere directions.',
      'shifting from latched iron to rusted openness to cedar repair explicitly charts symbolic evolution.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '5.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama note: "Across three acts, characters repeatedly misplace, polish, or pawn a pocket compass that no longer points north." What thematic motif does the broken compass most clearly embody?',
    answer: 'Misplaced faith in inherited guides that no longer orient present choices',
    distractors: [
      'Unwavering confidence in modern magnetic navigation instruments',
      'A purely comic running gag about characters losing small coins',
      'Scientific proof that magnetic north shifted overnight during Act I',
    ],
    rationale: 'Polishing or pawning a compass that cannot point north turns a broken navigation tool into an ironic emblem of clinging to outdated traditions or moral illusions.',
    wrongReasons: [
      'a compass that fails to point north critiques—rather than celebrates—reliable navigation.',
      'repeating the broken compass across three acts weaves serious thematic irony, not slapstick.',
      'the malfunction symbolizes moral disorientation rather than a literal geophysical shift.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A student writes about the broken pocket compass: "The compass symbolizes guidance." How should the student revise this sentence to achieve strong AP Literature commentary?',
    answer: 'Explain how clinging to a compass refusing north exposes nostalgia for certainties long gone.',
    distractors: [
      'Write that a compass is a small round instrument hikers carry inside backpacks.',
      'State that the playwright uses symbolism repeatedly to make the drama deeper.',
      'Remove every mention of the compass so the essay avoids figurative analysis.',
    ],
    rationale: 'Moving past a one-word equation ("compass = guidance") to unpack the exact ironic flaw ("refuses north") yields sophisticated, nuanced thematic commentary.',
    wrongReasons: [
      'explaining hiking gear supplies everyday definition rather than dramatic interpretation.',
      'saying symbolism makes a play "deeper" asserts vague value without explaining meaning.',
      'skipping the central recurring motif misses one of the drama\'s richest interpretive engines.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: '7.D', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'When tracking a recurring motif (such as water or keys) in an FRQ 3 essay, what distinguishes strong synthesis of evidence from a shallow scavenger hunt?',
    answer: 'Showing how the motif\'s meaning shifts across pivotal turning points to advance your thesis',
    distractors: [
      'Counting how many times the word "key" appears without discussing context',
      'Quoting one early appearance and assuming its meaning never evolves later',
      'Claiming every door or lock in the novel carries an identical rigid meaning',
    ],
    rationale: 'Mature literary argumentation traces evolution: showing how a key shifts from emblem of exclusion to shared trust proves how structure and motif build theme together.',
    wrongReasons: [
      'tallying word frequency without contextual commentary produces mechanical inventory, not analysis.',
      'stopping at one early scene misses the dynamic development that makes a motif meaningful.',
      'forcing one rigid allegorical label onto every mention flattens literary complexity.',
    ],
  },

  // ================= UNIT 7: SHORT FICTION III (+14: 7.1=3, 7.2=3, 7.3=4, 7.4=4) =================
  {
    unit: 7, topicId: '7.1', practiceId: '1.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Watching his daughter patiently mend the torn kite with grocery twine instead of demanding a new one, Sam suddenly saw how often he had mistaken buying things for showing up." What narrative turning point occurs here?',
    answer: 'An understated epiphany piercing Sam\'s long-held emotional blind spot',
    distractors: [
      'A sudden external disaster destroying the family\'s backyard garden',
      'Static stubbornness confirming Sam will buy an even pricier kite tomorrow',
      'Comic exaggeration mocking the daughter\'s humble repair skills',
    ],
    rationale: 'An ordinary, quiet gesture (mending a kite with twine) triggers sudden moral clarity—illuminating Sam\'s mistaken equation of material spending with presence.',
    wrongReasons: [
      'the breakthrough is quiet internal self-recognition rather than external physical disaster.',
      'Sam\'s painful recognition directly challenges his past habit of buying substitutes.',
      'the daughter\'s patient mending is portrayed with tender respect, not comic mockery.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Even after winning the scholarship she had prayed for, Maya felt a sudden cold dread at the thought of leaving her mother alone with the bakery\'s dawn ovens." What complexity does Maya\'s reaction reveal?',
    answer: 'Triumph over personal ambition clashes painfully with filial guilt and loyalty',
    distractors: [
      'Maya applied for the scholarship strictly by mistake and dislikes studying',
      'Her mother forbade Maya from ever reading books inside the bakery',
      'Winning the award erases every emotional tie Maya felt toward home',
    ],
    rationale: 'Pairing longed-for achievement ("prayed for") with "cold dread" captures bittersweet emotional ambivalence—showing growth often carries real relational loss.',
    wrongReasons: [
      'having prayed for the scholarship confirms deep desire rather than accidental application.',
      'nothing in the excerpt indicates maternal hostility toward Maya\'s studies.',
      'Maya\'s sudden dread proves how powerful her loyal attachment to home remains.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: '1.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'In an original short story, a jealous violinist experiences a brief flash of shame after hiding a rival\'s sheet music, yet walks onstage anyway without returning it. Why might an author end on an INCOMPLETE change rather than tidy redemption?',
    answer: 'Showing conscience stir without triumphing captures a harsher, more realistic moral ambiguity',
    distractors: [
      'An incomplete change proves the author forgot how to resolve a short story',
      'Characters in literary fiction are required to stay completely unrepentant or angelic',
      'Walking onstage erases the momentary flash of shame completely from meaning',
    ],
    rationale: 'Modern short fiction often resists neat moralizing: letting shame surface yet yield to ambition creates haunting psychological realism.',
    wrongReasons: [
      'withholding easy redemption is a deliberate modernist choice rather than authorial forgetfulness.',
      'literary fiction thrives specifically in the gray space between saintliness and villainy.',
      'the clash between felt shame and chosen betrayal is precisely what sharpens the ending\'s sting.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '2.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "When Owen first returned to the quarry cottage, the low beams felt like a bruised ribcage; by July, after he cleared the brambles from the sill, the same low roof felt like cupped palms." What does this perceptual shift reveal?',
    answer: 'Owen\'s evolving inner peace transforms a claustrophobic refuge into genuine shelter',
    distractors: [
      'Carpenters secretly raised the cottage ceiling by four feet during July',
      'Clearing brambles proves Owen plans to demolish the stone cottage in autumn',
      'Setting perception never reflects a character\'s changing psychological state',
    ],
    rationale: 'The physical beams stay unchanged while Owen\'s figurative lens shifts from "bruised ribcage" (confinement, pain) to "cupped palms" (care, safety), charting quiet internal healing.',
    wrongReasons: [
      'the sentence explicitly calls it "the same low roof," proving the shift is perceptual, not structural.',
      'tending the sill and feeling sheltered point toward belonging rather than demolition.',
      'projected emotional response onto unchanged space is a classic tool of psychological fiction.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'As a couple avoids discussing an impending move, a storm slowly knocks out the kitchen lights until they sit illuminated only by the blue clock dial on the stove. How does this setting shift mirror their conflict?',
    answer: 'Encroaching darkness and a ticking clock dramatize unspoken avoidance running out of time',
    distractors: [
      'The power outage provides cheerful romantic candlelight resolving every worry',
      'A blue stove dial shifts the story into a technical essay on kitchen appliances',
      'The storm proves neither character cares whether they relocate next month',
    ],
    rationale: 'Stripping away ordinary room light down to a cold blue clock face externalizes emotional silence and mounting deadline pressure without melodramatic speeches.',
    wrongReasons: [
      'cold blue digital light in silence evokes stark tension rather than warm romantic ease.',
      'the glowing dial functions symbolically for passing time, not appliance commentary.',
      'heavy silence amid encroaching dark underscores intense unspoken stakes rather than apathy.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: '2.C', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an original short story, a retired lighthouse keeper moves into a sleek tenth-floor city apartment whose sealed glass windows never rattle in wind—and finds he cannot sleep. What irony binds character and setting?',
    answer: 'Engineered urban comfort deprives him of the weathered turbulence that gave his life bearings',
    distractors: [
      'Sealed glass windows prove modern city apartments are louder than coastal gales',
      'His insomnia indicates he disliked working at the coastal lighthouse for forty years',
      'The apartment\'s height eliminates any contrast between sea and city living',
    ],
    rationale: 'Finding sleek silence unsettling after decades of rattling coastal gales exposes the ironic truth that identity often clings to the very hardships we thought we sought to escape.',
    wrongReasons: [
      'the passage explicitly notes the windows "never rattle," making eerie quiet the trigger.',
      'missing familiar wind sounds reveals deep attachment to the lighthouse, not dislike.',
      'moving from a coastal lighthouse to a sealed tenth-floor flat sets up stark environmental contrast.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '3.E', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A short story spends six pages building suspense as Elena prepares to confront her estranged mentor at a gallery opening, then ends the instant they lock eyes across the room without speaking a word. What effect does this open ending create?',
    answer: 'Halting at the charged threshold lets readers weigh unresolved tension without neat closure',
    distractors: [
      'Ending without dialogue proves the mentor never actually attended the gallery',
      'An abrupt threshold ending eliminates all suspense built across the opening pages',
      'Short stories are grammatically required to conclude with spoken apologies',
    ],
    rationale: 'An open-ended (ambiguous) resolution preserves the fragile electric stakes of recognition—respecting real human estrangement where a single look carries more honesty than pat speeches.',
    wrongReasons: [
      'locking eyes across the room directly confirms the mentor\'s physical presence.',
      'halting at peak mutual recognition sustains lingering tension rather than erasing it.',
      'literary short fiction frequently closes on resonant silence or ambiguity rather than tidy speeches.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '3.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original short story structure: A narrator recounts a summer boating trip in long, languid sentences until a sudden hull leak reduces Paragraph 7 to five staccato fragments. How does syntactic pacing mirror plot structure?',
    answer: 'Abrupt syntactic compression mimics sudden panic shattering leisurely summer calm',
    distractors: [
      'Short fragments slow the rescue scene down into drowsy afternoon boredom',
      'Long opening sentences prove the narrator disliked the earlier boating trip',
      'Sentence length operates independently of suspense or narrative action',
    ],
    rationale: 'Shifting abruptly from flowing sentences to clipped staccato fragments aligns prose rhythm directly with racing adrenaline when calm gives way to emergency.',
    wrongReasons: [
      'staccato fragments accelerate urgency and breathless alarm rather than creating boredom.',
      'long languid syntax reflects relaxed immersion before the sudden leak strikes.',
      'syntactic pacing is a primary structural tool for shaping reader tempo and suspense.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '3.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why might an author place a brief, quiet moment of domestic trivia—like brewing tea or folding laundry—immediately AFTER a story\'s shattering climax?',
    answer: 'Ordinary routine underlines how everyday life persists indifferently beside private grief',
    distractors: [
      'Domestic chores prove the preceding climax never truly mattered to the character',
      'Brewing tea erases emotional trauma instantly before the final paragraph',
      'Post-climax quiet violates short-fiction structure by lowering volume too gently',
    ],
    rationale: 'A restrained denouement grounded in ordinary routine deepens pathos: the stark gap between inward devastation and mundane habits rings truer than loud melodrama.',
    wrongReasons: [
      'contrasting quiet routine with fresh shock heightens—rather than dismisses—emotional weight.',
      'performing small automatic tasks reflects numb endurance rather than instant erasure of pain.',
      'understated falling action is a celebrated hallmark of modern literary short fiction.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: '3.F', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'In a story where a tenant finally wins a long dispute with a landlord yet feels hollow watching movers pack the courtyard she fought to keep, what ironic twist reshapes the resolution?',
    answer: 'Victory arrives too late to preserve the lived community that motivated the struggle',
    distractors: [
      'Winning the legal dispute proves the tenant secretly wanted the courtyard emptied',
      'The hollow feeling shows legal victories never involve emotional irony',
      'Watching movers pack confirms the landlord actually won every point of the case',
    ],
    rationale: 'A pyrrhic or ironic resolution complicates simple triumph—exposing how prolonged conflict can outlast the fragile human attachments it set out to defend.',
    wrongReasons: [
      'mourning the emptied courtyard shows deep devotion to community rather than wanting it gone.',
      'hollow victory is a textbook example of situational irony in literary resolution.',
      'the prompt explicitly states the tenant won the dispute even as lived community dispersed.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '5.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "When her grandfather\'s brass pocket watch stopped at 4:10, Lin refused to have it oiled, carrying its silent weight in her coat pocket through every university exam." What complex symbolic value does the stopped watch acquire?',
    answer: 'Grief-held devotion that anchors Lin\'s memory while tethering her to a frozen moment',
    distractors: [
      'Practical frustration because Lin needs an accurate stopwatch during timed exams',
      'Indifference toward family keepsakes left forgotten inside winter coats',
      'Literal proof that university exam halls forbid functional wristwatches',
    ],
    rationale: 'Carrying a deliberately unmended, stopped watch blends comfort with lingering stasis—symbolizing both cherished lineage and reluctance to move past loss.',
    wrongReasons: [
      'refusing to oil the watch proves Lin treasures its frozen memory rather than needing timekeeping.',
      'carrying it faithfully into every exam demonstrates deep devotion rather than indifference.',
      'nothing in the passage mentions exam-hall rules against working watches.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '7.B', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which thesis statement best captures the nuanced complexity of an original story in which Sam realizes through his daughter\'s twine-mended kite that buying gifts substituted for emotional presence?',
    answer: 'Beside a mended kite, Sam\'s epiphany shows how gifts mask distance until humility restores care.',
    distractors: [
      'Sam watches his daughter fix a torn kite with twine and feels bad about buying toys.',
      'This story uses symbolism and epiphany to show that family relationships are complicated.',
      'Parents should always spend less money on kites and more time tying grocery twine.',
    ],
    rationale: 'Linking the exact symbolic catalyst (twine-mended kite + epiphany) to a sharp thematic tension (generosity masking distance vs. humble presence) builds an incisive FRQ 2 thesis.',
    wrongReasons: [
      'recounting the kite repair and Sam feeling bad remains thin plot summary.',
      'calling family relationships "complicated" via generic device names lacks concrete claim.',
      'turning literary interpretation into literal parenting advice misses the story\'s craft.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '5.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Why is treating a complex literary symbol—like Lin\'s stopped brass watch—as carrying multiple overlapping meanings stronger than assigning it one flat textbook equation ("watch = death")?',
    answer: 'Rich symbols hold emotional tensions (comfort alongside stasis) that simple labels flatten',
    distractors: [
      'Literary symbols never connect to mortality, time, or family remembrance',
      'Assigning conflicting meanings means readers may invent claims unsupported by text',
      'Symbols only appear in poetry and never function inside realistic short fiction',
    ],
    rationale: 'A complex symbol resonates precisely because it sustains competing truths simultaneously—here honoring grandfatherly love while registering the heaviness of refusing time\'s forward turn.',
    wrongReasons: [
      'mortality and memory are clearly part of the watch\'s resonance—just not the whole reductive story.',
      'nuanced multiple layers must still stay tightly anchored in concrete textual evidence.',
      'realistic short fiction relies heavily on everyday objects charged with layered symbolic weight.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: '7.C', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'In an FRQ 2 Prose Fiction essay on the lighthouse keeper\'s sealed city apartment, which commentary sentence best connects situational irony to broader thematic meaning?',
    answer: 'Making engineered quiet cause sleeplessness suggests security stripped of struggle feels like exile.',
    distractors: [
      'The lighthouse keeper moves to a tenth-floor city apartment and struggles to sleep.',
      'Situational irony occurs whenever an outcome differs from what characters expect.',
      'Sealed glass windows block outside wind noise very effectively on high floors.',
    ],
    rationale: 'Tracing how engineered quiet ironically breeds sleeplessness directly unlocks the passage\'s thematic core—showing how identity resists comfortable displacement.',
    wrongReasons: [
      'repeating that he moved and could not sleep summarizes plot without analytical insight.',
      'reciting a glossary definition of situational irony avoids analyzing this specific text.',
      'stating an acoustic fact about glass windows misses the psychological irony entirely.',
    ],
  },

  // ================= UNIT 8: POETRY III (+14: 8.1=3, 8.2=3, 8.3=4, 8.4=4) =================
  {
    unit: 8, topicId: '8.1', practiceId: '3.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original sonnet excerpt (lines 8–9): "...all winter long we hoarded frost and blame. / Yet look—beneath the slate, one crocus splits the thaw." What structural turn occurs at line 9?',
    answer: 'A volta pivoting from winter resentment toward fragile, unexpected renewal',
    distractors: [
      'A closing couplet summarizing earlier blame without any tonal shift',
      'An introductory exposition setting up twelve more lines of frosty grievance',
      'A purely grammatical error separating two identical negative claims',
    ],
    rationale: 'Signaled by "Yet look" at line 9, this classic sonnet volta pivots sharply from hoarded resentment to a solitary crocus—reversing both visual and emotional direction.',
    wrongReasons: [
      'line 9 introduces a dramatic turning point rather than repeating blame in a closing couplet.',
      'the sharp pivot breaks winter grievance instead of extending it across new exposition.',
      '"Yet look" marks intentional rhetorical contrast rather than a grammatical mistake.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Upstairs the chandelier tallies crystal wealth; / downstairs the scullery kettle hums a cracked, stubborn hymn." How does this spatial juxtaposition shape meaning?',
    answer: 'Contrasting sterile upper luxury with resilient working warmth elevates humble endurance',
    distractors: [
      'Calling the kettle "cracked" proves downstairs labor holds zero dignity',
      'Both floors share identical gleaming elegance and quiet abundance',
      'The stanza describes lighting fixtures strictly as an architectural catalog',
    ],
    rationale: 'Setting cold accounting ("tallies crystal wealth") against musical endurance ("hums a cracked, stubborn hymn") uses structural contrast to honor dignity amid scarcity.',
    wrongReasons: [
      'pairing "cracked" with "stubborn hymn" dignifies resilient grace rather than dismissing labor.',
      'stark upstairs-downstairs opposition highlights class divergence rather than shared abundance.',
      'loaded verbs like "tallies" and "hums a hymn" infuse architectural spaces with moral critique.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an original free-verse elegy, Stanzas 1–3 use past tense to recall a lively workshop, while Stanza 4 shifts abruptly into present-tense imperatives ("Lift the plane. Sight the edge. Begin."). What does this shift achieve?',
    answer: 'Transitioning from past memory to present command transforms grief into living inheritance',
    distractors: [
      'Switching verb tenses proves the speaker forgot the craftsman passed away',
      'Imperative verbs reject the workshop memories celebrated in earlier stanzas',
      'Short commands slow the ending into passive, helpless paralysis',
    ],
    rationale: 'Moving from retrospective past tense to crisp present imperatives enacts agency—showing memory carried forward through active physical craft.',
    wrongReasons: [
      'continuing the craft honors loss intentionally rather than forgetting bereavement.',
      'lifting the plane directly inherits and extends the remembered workshop rather than rejecting it.',
      'three crisp imperatives ("Lift," "Sight," "Begin") inject purposeful forward resolve, not paralysis.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '5.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "To keep the orchard whole, / we wound each branch with winter shears." What figurative tension animates this paradox?',
    answer: 'Seeming contradiction reveals how disciplined cutting enables healthier future growth',
    distractors: [
      'Logical confusion proving the speaker misunderstands basic fruit pruning',
      'Cruel hostility intending to kill every apple tree before spring arrives',
      'Literal claim that shears mend broken wood automatically without scars',
    ],
    rationale: 'Pairing "keep... whole" with "wound" creates a resonant paradox: temporary loss or hard discipline is precisely what sustains lasting vitality.',
    wrongReasons: [
      'winter pruning intentionally strengthens orchards, grounding the paradox in real horticultural truth.',
      'the explicit goal ("To keep the orchard whole") directly refutes destructive hostility.',
      'the paradox hinges on purposeful wounding enabling future growth, not magical instant mending.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '5.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "He left her only his clear name— / light enough to carry, / heavy enough to bend a spine." How does ambiguity in "clear name" and "light/heavy" deepen the lines?',
    answer: 'Honor feels simultaneously freeing in poverty and burdensome as an inherited duty',
    distractors: [
      'The speaker cannot decide how many pounds a legal document physically weighs',
      'The lines prove the father left a large hidden fortune of gold coins',
      'Contradictory adjectives erase all clear meaning from the inheritance',
    ],
    rationale: 'Balancing weightlessness (no material baggage) against spine-bending gravity (moral expectation) lets paradox capture the bittersweet double edge of family honor.',
    wrongReasons: [
      '"light" and "heavy" operate metaphorically for emotional and ethical weight, not literal pounds.',
      '"only his clear name" emphasizes absence of material wealth rather than hidden gold.',
      'paired opposites generate layered emotional precision rather than erasing meaning.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: '5.B', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "How graciously the marble statue smiles / above the square where bread lines curve through rain." What ironic attitude governs the adverb "graciously"?',
    answer: 'Bitter verbal irony exposing the cold indifference of monumental power to hunger',
    distractors: [
      'Warm gratitude celebrating the statue\'s generous civic philanthropy',
      'Neutral stone-carving commentary evaluating Renaissance facial anatomy',
      'Playful humor suggesting the rain makes the marble statue shiver comically',
    ],
    rationale: 'Juxtaposing a "graciously" smiling monument directly over rain-soaked bread lines turns polite diction razor-sharp—exposing gilded public tribute mocking living need.',
    wrongReasons: [
      'placing a smiling stone figure above rain-drenched bread lines undercuts literal gratitude sharply.',
      'the contrast is moral and social critique rather than detached anatomical art review.',
      'hunger in pouring rain establishes austere social bitterness rather than playful humor.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '6.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original metaphysical conceit excerpt: "Our letters cross the winter strait like twin ferrymen / hauling coal and silence between estranged piers, / keeping the channel ice-free though neither lands." What makes this a conceit?',
    answer: 'An elaborate, unexpected sustained comparison unpacking strained devotion in sharp detail',
    distractors: [
      'A brief one-word dead cliché repeated casually in everyday speech',
      'A literal maritime schedule listing municipal coal-barge departure times',
      'A single rhyming pun abandoned immediately after the opening phrase',
    ],
    rationale: 'Extending an unlikely comparison (correspondence = twin coal-hauling ferrymen keeping winter ice broken without landing) across multiple lines exemplifies a classic poetic conceit.',
    wrongReasons: [
      'the extended maritime image is inventive and complex rather than a worn everyday cliché.',
      '"hauling coal and silence" clearly signals figurative emotional correspondence, not barge logs.',
      'the image develops systematically across three lines rather than ending after a quick pun.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '6.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Even Icarus, before the wax gave way, / knew one fierce minute when the sea looked small." What nuanced reinterpretation of the Icarus myth does this allusion offer?',
    answer: 'It honors daring aspiration\'s fleeting thrill rather than reducing the myth to folly',
    distractors: [
      'It claims Icarus landed safely across the sea without melting his wings',
      'It warns readers never to attempt any ambitious goal or creative flight',
      'It uses the Greek name randomly with zero connection to flight or ambition',
    ],
    rationale: 'Focusing on the "one fierce minute" before the wax melts complicates simple cautionary moralizing—acknowledging both the fatal cost and the luminous beauty of daring.',
    wrongReasons: [
      '"before the wax gave way" explicitly preserves the myth\'s tragic fall rather than erasing it.',
      'celebrating the "fierce minute" complicates pure caution rather than preaching timid fear.',
      'wax, sea, and altitude weave the allusion seamlessly into the speaker\'s meditation on daring.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '5.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Three keys hang on the pantry hook: / brass for the parlor no one enters, / iron for the shed, and bent tin / for the latch that still yields at a touch." How do these three keys operate symbolically?',
    answer: 'They map contrasting realms of stiff status, daily utility, and accessible intimacy',
    distractors: [
      'They serve solely as a locksmith\'s inventory checking metal alloy prices',
      'They show the household lost every lock inside the entire house',
      'All three keys symbolize identical formal wealth and parlor elegance',
    ],
    rationale: 'Graduating from unused brass parlor pomp to hardworking iron to yielding bent tin uses humble household symbols to rank lived warmth above untouched prestige.',
    wrongReasons: [
      'linking each metal to who enters and yields turns keys into emotional emblems, not metallurgy.',
      'hanging three distinct keys on the pantry hook shows preserved access, not lost locks.',
      'the poem sharply differentiates unused brass from yielding bent tin rather than equating them.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: '6.D', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an original poem about coastal resilience, the speaker calls an old grandmother\'s patchwork quilt "our quiet Ark riding sixty winters of floodwater." What resonance does the biblical Ark allusion add?',
    answer: 'It elevates domestic handwork into a sacred vessel preserving lineage across catastrophe',
    distractors: [
      'It suggests the grandmother literally built a wooden cargo ship indoors',
      'It mocks family quilts as fragile relics incapable of surviving winter cold',
      'It confines the poem strictly to ancient Mesopotamian flood archaeology',
    ],
    rationale: 'Invoking the Ark transforms stitched cloth into an emblem of shelter, survival, and generational continuity enduring sixty winters of hardship.',
    wrongReasons: [
      'calling a quilt "our quiet Ark" transfers protective survival symbolism rather than literal shipbuilding.',
      '"riding sixty winters" celebrates durable shelter rather than mocking fragility.',
      'the allusion enriches contemporary family memory rather than turning into archaeology.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.B', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which qualified thesis best captures the tension inside the "Icarus" couplet ("Even Icarus, before the wax gave way, / knew one fierce minute when the sea looked small")?',
    answer: 'While noting Icarus\'s inevitable fall, the poem honors daring aspiration\'s fleeting transcendence.',
    distractors: [
      'The poem proves that Icarus was completely foolish and deserved zero sympathy for flying.',
      'This short two-line poem mentions Icarus, melting wax, and a small sea below him.',
      'Icarus is a famous character from Greek mythology who flew too close to the sun.',
    ],
    rationale: 'Holding both halves of the paradox in balance ("While acknowledging... inevitable fall, ... celebrates fleeting transcendence") produces a sophisticated, defensible thesis.',
    wrongReasons: [
      'calling Icarus purely foolish ignores the admiring phrase "one fierce minute" entirely.',
      'listing Icarus, wax, and sea summarizes surface nouns without making an interpretive claim.',
      'retelling the general Greek myth overlooks how this specific poem reinterprets it.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A student notes that one reader might see the "crocus" sonnet as naïve optimism, then writes: "Although the lone crocus cannot erase a winter of blame instantly, its verb \'splits\' implies fragile courage can still fracture stubborn silence." What skill is demonstrated?',
    answer: 'Qualifying an interpretation by engaging an alternative reading through exact diction analysis',
    distractors: [
      'Abandoning the essay\'s main thesis halfway through the body paragraph',
      'Dismissing alternative readings rudely without citing a single word of poetry',
      'Proving that poems can hold strictly one literal botanical meaning',
    ],
    rationale: 'Anticipating the "naïve optimism" objection and grounding the rebuttal in the forceful verb "splits" exemplifies sophisticated AP Literature qualification and close reading.',
    wrongReasons: [
      'acknowledging limits ("cannot erase... instantly") refines rather than abandons the thesis.',
      'citing the verb "splits" anchors the counter-response directly in textual diction.',
      'exploring tension between fragility and force honors rich figurative ambiguity.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'In an FRQ 1 essay analyzing a poem with a sharp volta, why is pairing evidence from BOTH before and after the turn essential to support a complex claim?',
    answer: 'Contrasting opening and closing evidence proves how the speaker\'s attitude actually evolves',
    distractors: [
      'Lines before a sonnet volta never contain useful diction or imagery',
      'Quoting only line 14 is always sufficient to map a fourteen-line poem\'s arc',
      'Pairing before-and-after evidence makes an essay lose focus on structure',
    ],
    rationale: 'A structural shift exists strictly in relation to what precedes it: setting early winter grievance beside post-volta renewal makes the psychological turn demonstrable.',
    wrongReasons: [
      'opening lines establish the exact emotional baseline that makes the volta meaningful.',
      'quoting only the final line hides the arc and tension that earned the conclusion.',
      'tracking movement across the pivot sharpens structural focus rather than weakening it.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Which closing sentence for an FRQ 1 Poetry Analysis essay synthesizes complexity cleanly without slipping into repetitive summary?',
    answer: 'Holding weightlessness and duty inside one clear name, the poet honors the bittersweet cost of integrity.',
    distractors: [
      'In conclusion, this poem uses ambiguity, paradox, and imagery to show feelings about inheritance.',
      'To sum up, the father left a clear name that was both light and heavy to carry.',
      'Therefore, every reader should always treasure their family\'s good name above money.',
    ],
    rationale: 'Distilling the central paradox into a resonant thematic insight ("refuses easy consolation and honors the bittersweet cost of integrity") delivers authoritative analytical closure.',
    wrongReasons: [
      'reciting a generic list of literary devices ("ambiguity, paradox, imagery") produces flat closure.',
      're-paraphrasing light and heavy merely repeats the poem without elevating thematic insight.',
      'switching to a moralizing life lesson drifts away from analyzing the poet\'s craft.',
    ],
  },

  // ================= UNIT 9: LONGER FICTION OR DRAMA III (+14: 9.1=3, 9.2=3, 9.3=4, 9.4=4) =================
  {
    unit: 9, topicId: '9.1', practiceId: '1.E', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In an original novel, idealistic physician Dr. Mireya exposes a factory\'s contaminated well—knowing the closure will cost her own brother\'s livelihood. How does this conflicted choice deepen characterization?',
    answer: 'Refusing painless heroism shows moral courage demanding painful personal sacrifice',
    distractors: [
      'It proves Mireya harbors secret hostility toward her brother\'s household',
      'It suggests the contaminated well posed no genuine medical hazard to neighbors',
      'It flattens Mireya into a flawless figure untouched by family grief',
    ],
    rationale: 'Forcing Mireya to choose public health at direct familial cost turns abstract virtue into lived tragic complexity, illuminating both her integrity and her ache.',
    wrongReasons: [
      'acting out of medical duty despite loving her brother reflects moral conflict, not hostility.',
      'taking such a costly stand confirms the contamination hazard is grave and urgent.',
      'enduring familial fallout humanizes Mireya through genuine pain rather than flattening her.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Across a long drama, an aging playwright burns his bitter rival\'s lost manuscript in Act II, then secretly funds the rival\'s widow anonymously for ten years. What makes such an ambiguous character compelling?',
    answer: 'Coexisting malice and quiet remorse refuse tidy moral boxes, exposing tangled conscience',
    distractors: [
      'Funding the widow erases the Act II destruction as if it never occurred',
      'The contradiction proves the dramatist changed the character\'s name accidentally',
      'Ambiguous characters prevent readers from forming any defensible interpretation',
    ],
    rationale: 'Holding ruthless envy and lifelong secret guilt inside one figure mirrors messy human psychology—inviting rich interpretive debate over penance versus evasion.',
    wrongReasons: [
      'secret payments cannot restore a burned manuscript, keeping moral tension acutely alive.',
      'guilt following a ruthless act represents deep psychological causality, not an accidental slip.',
      'character ambiguity generates the richest, most defensible AP literary arguments.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: '1.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'At the end of a coming-of-age novel, the protagonist returns to the town she vowed to escape—not defeated, yet no longer certain her earlier pride was wholly right. What kind of arc does this represent?',
    answer: 'Nuanced maturation replacing youthful certainty with humbled, complex self-knowledge',
    distractors: [
      'Total circular failure proving the protagonist learned nothing during her travels',
      'Complete static refusal to revise a single youthful assumption about home',
      'Abrupt comedic reversal erasing all emotional stakes of her departure',
    ],
    rationale: 'Returning neither crushed nor triumphantly smug—instead questioning her own youthful arrogance—marks a mature arc grounded in humility and nuanced perspective.',
    wrongReasons: [
      're-examining earlier pride demonstrates hard-won wisdom rather than learning nothing.',
      'questioning her youthful vow proves meaningful interior growth rather than stasis.',
      'quiet self-reckoning deepens emotional gravity rather than turning the story comedic.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In an original five-act play, the main plot follows a mayor negotiating a regional water treaty while a comic subplot follows two tavern keepers haggling stubbornly over one shared well. How does the subplot enrich the drama?',
    answer: 'It mirrors grand political stubbornness in miniature, sharpening satire on pride',
    distractors: [
      'It proves tavern water wells are completely unrelated to municipal treaties',
      'It exists purely to give the lead actor extra costume-change minutes backstage',
      'It resolves the regional water treaty before the mayor enters Act IV',
    ],
    rationale: 'A parallel subplot echoes central themes in a different key: watching two tavern keepers re-enact the mayor\'s pride over a single well exposes petty ego across every rank.',
    wrongReasons: [
      'the shared-well haggling directly parallels and illuminates the regional water dispute.',
      'thematic mirroring serves artistic unity far beyond practical backstage scheduling.',
      'the subplot reflects and comments on the treaty crisis without resolving it directly.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why might a modern playwright end a drama about generational reconciliation with two estranged relatives setting out coffee cups in hesitant silence rather than delivering a grand tearful monologue?',
    answer: 'Restrained gesture honors how fragile healing begins tentatively, not all at once',
    distractors: [
      'Silence proves neither relative wishes to repair their damaged bond',
      'Modern drama prohibits spoken monologues in every closing act',
      'Setting out coffee cups removes all emotional ambiguity from their future',
    ],
    rationale: 'Ending on a tentative shared ritual honors authentic emotional pacing—offering earned, ambiguous hope without falsifying years of hurt through sudden melodrama.',
    wrongReasons: [
      'setting out two cups together signals a genuine, cautious opening toward reconnection.',
      'monologues remain valid tools; quiet restraint is a purposeful tonal choice here.',
      'hesitant silence deliberately preserves delicate ambiguity about what comes next.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A novel uses a frame narrative: an archivist in 2025 annotates a 1920s sea captain\'s weathered journal, occasionally flagging gaps where pages were torn out. What structural effect does this frame create?',
    answer: 'It foregrounds how history is mediated through selective memory and missing evidence',
    distractors: [
      'The frame guarantees the 1920s journal provides 100% complete objective truth',
      'Archival notes distract readers needlessly without connecting to the captain\'s story',
      'Framing a journal prevents the novel from exploring the captain\'s character',
    ],
    rationale: 'Placing a contemporary archivist outside the captain\'s torn pages turns storytelling itself into a theme—asking what survives, what gets erased, and who shapes the record.',
    wrongReasons: [
      'flagging torn-out pages explicitly exposes gaps rather than certifying complete objectivity.',
      'the archivist\'s notes weave memory and omission directly into the novel\'s central inquiry.',
      'examining what the captain recorded—and tore out—deepens characterization sharply.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In an original epistolary novel, three siblings write letters describing the exact same stormy family dinner from sharply conflicting viewpoints. What does this multi-perspective structure reveal?',
    answer: 'Memory and loyalty filter shared events into competing personal truths',
    distractors: [
      'At least two of the three siblings never attended the dinner at all',
      'Multiple letters guarantee readers find one neat, unanimous verdict',
      'Epistolary structure eliminates bias by removing personal voice entirely',
    ],
    rationale: 'Letting three siblings narrate one evening exposes how wounded pride, birth order, and private fears reshape identical moments into radically different accounts.',
    wrongReasons: [
      'conflicting accounts stem from subjective interpretation and bias, not physical absence.',
      'competing viewpoints deliberately complicate—rather than simplify—verdicts for readers.',
      'letters are intensely personal voices that spotlight individual bias rather than removing it.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "CHORUS OF MERCHANTS: Our harbor thrives on silence and swift ships! / DOCKWATCHER (aside): Swift enough to outrun every inspector\'s lantern." How does the aside interact with the merchants\' claim?',
    answer: 'It punctures celebratory public rhetoric with wry, grounded insider irony',
    distractors: [
      'It enthusiastically echoes the merchants\' pride in civic transparency',
      'It proves the dockwatcher cannot hear the merchants speaking onstage',
      'It shifts the play\'s tone toward formal royal tragedy without irony',
    ],
    rationale: 'Placing the dockwatcher\'s sly aside immediately against the merchants\' boast exposes smuggling and evasion behind polite civic language—inviting audience skepticism.',
    wrongReasons: [
      'hinting ships outrun inspectors\' lanterns subverts rather than echoes civic praise.',
      'twisting the exact word "swift" proves the dockwatcher heard and mocked their boast directly.',
      'the biting aside introduces sharp satirical irony rather than solemn royal tragedy.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In a multi-narrator novel, Narrator A describes her uncle as a cold miser, while Narrator B later reveals the uncle quietly paid three neighbors\' winter coal bills without signatures. How does this contrast reshape reading?',
    answer: 'Competing witnesses expose how narrow vantage points can misjudge hidden generosity',
    distractors: [
      'Narrator B\'s revelation proves Narrator A intentionally forged financial ledgers',
      'Paying coal bills proves the uncle felt zero emotional stiffness toward family',
      'Divergent viewpoints prevent readers from interpreting the uncle\'s character',
    ],
    rationale: 'Placing two partial perspectives in dialogue shows that neither witness sees the whole person—capturing how outward austerity and private charity can coexist.',
    wrongReasons: [
      'Narrator A speaks from limited family observation rather than fabricating ledgers.',
      'secret charity toward neighbors can coexist with genuine coldness inside his own home.',
      'synthesizing conflicting witnesses yields a richer, more nuanced portrait of the uncle.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: '4.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'When an author leaves competing perspectives unresolved at the close of a complex novel—refusing to declare one character purely right—what interpretive stance best serves an AP Literature essay?',
    answer: 'Argue how the unresolved tension itself embodies the novel\'s central thematic question',
    distractors: [
      'Invent a hidden happy ending where every character suddenly agrees peacefully',
      'Declare the novel poorly written because it declined to pick one clear villain',
      'Ignore the opposing voice completely so your essay sounds simpler and tidier',
    ],
    rationale: 'Sophisticated literary argumentation embraces productive tension: showing WHY the work holds competing claims in balance demonstrates nuanced command of meaning as a whole.',
    wrongReasons: [
      'fabricating an unstated happy ending contradicts textual evidence.',
      'equating moral complexity with bad writing misreads one of literature\'s highest achievements.',
      'erasing competing voices flattens the work and misses the exact complexity readers reward.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '7.B', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'For an FRQ 3 prompt on how secrets reshape relationships in a longer work, which thesis best links structural craft to meaning of the work as a whole?',
    answer: 'Through the archivist\'s frame over a torn journal, the novel shows erased truths haunt descendants deeply.',
    distractors: [
      'In the novel, a 2025 archivist reads an old 1920s sea captain\'s journal that has missing pages.',
      'Secrets are very common in literature and always cause big problems for characters in novels.',
      'Torn journal pages prove the sea captain should have kept better care of his paper notebooks.',
    ],
    rationale: 'Connecting a specific structural choice (frame narrative + torn pages) to an insightful universal claim about erased truths vs. confession establishes a commanding FRQ 3 thesis.',
    wrongReasons: [
      'merely stating who reads the journal summarizes premise without advancing an interpretation.',
      'general remarks that secrets cause problems in literature make no text-specific claim.',
      'offering notebook-care advice misses the thematic weight of deliberate erasure.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During an FRQ 3 essay on Dr. Mireya exposing the contaminated well at her brother\'s expense, which paragraph move best demonstrates "sophistication of thought"?',
    answer: 'Explore the irony that defending public health fractures the family trust Mireya hoped to keep.',
    distractors: [
      'Retell every scene of the factory town chronologically from Chapter 1 to Chapter 18.',
      'Insert three generic quotations from famous philosophers unrelated to the novel.',
      'Repeat the thesis sentence verbatim at the end of every body paragraph.',
    ],
    rationale: 'Examining genuine thematic tensions and paradoxes within the text—how public virtue inflicts real private rupture—is the hallmark of sophisticated literary commentary.',
    wrongReasons: [
      'chronological plot retelling crowds out analytical commentary and thematic depth.',
      'dropping unrelated outside quotes distracts from close engagement with the chosen work.',
      'verbatim repetition sounds mechanical rather than evolving a line of reasoning.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'In an FRQ 3 Literary Argument (written without the novel open in front of you), what kind of textual evidence earns the highest credibility?',
    answer: 'Specific, accurately recalled scenes, character gestures, turning points, and recurring motifs',
    distractors: [
      'Vague remarks like "several dramatic moments happen near the middle of the book"',
      'Fabricated direct quotations invented on the spot inside quotation marks',
      'Detailed biographies of the author\'s childhood pets unrelated to the text',
    ],
    rationale: 'Because FRQ 3 is closed-book, precise recall of concrete scenes, character choices, structural turns, and motifs proves authentic mastery without risking misquoted dialogue.',
    wrongReasons: [
      'vague gestures toward "several moments" provide zero verifiable analytical proof.',
      'inventing fake quotations inside quotation marks undermines textual credibility.',
      'biographical trivia unrelated to the narrative fails to analyze literary meaning.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'When revising a complete AP English Literature essay in the final five minutes, which check yields the biggest lift in clarity and persuasive impact?',
    answer: 'Confirm every body paragraph links textual proof back to the thesis\'s thematic tension crisply.',
    distractors: [
      'Replace natural analytical verbs with obscure archaic vocabulary throughout Paragraph 1.',
      'Add a brand-new unrelated theme to the conclusion to make the ending feel surprising.',
      'Erase all qualifying words ("although," "yet") so every claim sounds fiercely absolute.',
    ],
    rationale: 'Tightening the bridge from evidence through commentary back to the central thematic tension—and smoothing awkward phrasing—strengthens both line of reasoning and style simultaneously.',
    wrongReasons: [
      'plugging in stiff archaic synonyms disrupts voice without improving analytical depth.',
      'introducing an unargued new theme in the conclusion fractures unity at the finish line.',
      'stripping away qualifiers flattens nuanced literary complexity into brittle absolutes.',
    ],
  },
];

module.exports = { APELIT_ITEMS_DEEPENING_U6_U9 };
