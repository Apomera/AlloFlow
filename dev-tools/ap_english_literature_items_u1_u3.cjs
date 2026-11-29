#!/usr/bin/env node
'use strict';

// AP English Literature & Composition Foundation Pilot Items: Units 1-3 (81 items)
// Unit 1: Short Fiction I (27 items: 1.1=7, 1.2=7, 1.3=7, 1.4=6)
// Unit 2: Poetry I (27 items: 2.1=7, 2.2=7, 2.3=7, 2.4=6)
// Unit 3: Longer Fiction or Drama I (27 items: 3.1=7, 3.2=7, 3.3=7, 3.4=6)
// 100% original short literary excerpts (micro-prose, original poems/stanzas, original dramatic scenes).

const APELIT_ITEMS_U1_U3 = [
  // ===================== UNIT 1: SHORT FICTION I (27 items) =====================
  // Topic 1.1 (7 items)
  {
    unit: 1, topicId: '1.1', practiceId: '1.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Before opening the bakery shutter, Tomas aligned every brass scale weight by millimeter, wiped an invisible smudge from the glass, and checked the ledger twice though no customer had entered." What do these specific details primarily reveal about Tomas?',
    answer: 'He relies on exacting routine to steady himself and maintain order',
    distractors: [
      'He suspects his apprentices of quietly stealing coins from the cash box',
      'He plans to sell the family bakery before the busy autumn harvest begins',
      'He feels indifferent toward the physical appearance of the front counter',
    ],
    rationale: 'Aligning weights by millimeter, wiping an invisible smudge, and rechecking an empty ledger show disciplined precision and a psychological need for order before facing the public.',
    wrongReasons: [
      'no detail in the passage mentions missing money, apprentices, or suspicion of theft.',
      'the excerpt focuses on careful daily preparation rather than any desire to sell the shop.',
      'wiping an invisible smudge proves intense attentiveness to appearance, not indifference.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "When her sister praised the rented parlor\'s gilt mirror, Nadira quietly slid the framed ferry timetable forward until it hid the cracked corner of the glass." How does Nadira\'s action reveal her perspective?',
    answer: 'She values practical dignity and prefers to shield her sister from embarrassment',
    distractors: [
      'She intends to mock her sister\'s admiration for expensive parlor furnishings',
      'She resents having to travel by ferry across the river every weekday morning',
      'She hopes the landlord will fail to notice the damaged frame during inspection',
    ],
    rationale: 'Quietly concealing the crack with a humble timetable protects her sister\'s pleasure without drawing attention to scarcity, showing tactful care and practical pride.',
    wrongReasons: [
      'her quiet, protective gesture avoids embarrassing her sister rather than mocking her.',
      'the ferry timetable serves as a discreet cover rather than a sign of commuting resentment.',
      'her response is triggered by her sister\'s remark, not by fear of an inspection.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "During council debates, Halim spoke seldom, yet his notebook filled with verbatim quotations of every rash promise his rivals made—each dated in red ink." What motive is most clearly suggested by Halim\'s habit?',
    answer: 'He quietly gathers verifiable evidence to hold opponents accountable later',
    distractors: [
      'He struggles to follow spoken arguments unless he copies every sentence down',
      'He hopes to publish a humorous memoir celebrating village council traditions',
      'He fears speaking aloud in public because he lacks confidence in his ideas',
    ],
    rationale: 'Recording exact rash promises with red-ink dates signals strategic patience: Halim builds a precise factual archive to challenge opponents when their pledges fail.',
    wrongReasons: [
      'selecting specifically rash promises and dating them in red shows strategy, not poor comprehension.',
      'the clinical red-ink documentation points toward political leverage rather than lighthearted nostalgia.',
      'choosing silence while documenting rivals\' errors suggests calculation rather than timid insecurity.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Vera insisted she had outgrown her grandfather\'s orchard, yet she spent three evenings grafting bruised plum shoots onto healthy rootstock while grumbling about wasted hours." What complexity does this reveal?',
    answer: 'Her verbal detachment conflicts with an enduring devotion to the orchard',
    distractors: [
      'She agrees to repair the plum trees solely to earn quick cash at market',
      'She lacks the botanical skill required to keep old fruit trees alive',
      'She prefers working late at night so neighbors cannot witness her mistakes',
    ],
    rationale: 'Vera\'s patient, skilled grafting directly contradicts her complaints about outgrowing the orchard, exposing a tension between stated independence and deep familial loyalty.',
    wrongReasons: [
      'nothing in the excerpt indicates commercial profit or plans to sell the fruit.',
      'successfully grafting shoots onto rootstock demonstrates practiced horticultural skill rather than incompetence.',
      'her grumbling reflects internal ambivalence rather than fear of being watched by neighbors.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "At the scholarship banquet, Devon laughed warmly at the dean\'s dry anecdotes, then slipped his untouched silverware neatly back onto the cloth napkin so no clink would draw notice." What does this contrast reveal about Devon?',
    answer: 'He performs social ease while remaining hyper-aware of polite scrutiny',
    distractors: [
      'He feels genuine disgust toward the quality of the banquet meal served',
      'He tries to signal to the servers that he intends to leave immediately',
      'He refuses to participate in conversation with unfamiliar academic guests',
    ],
    rationale: 'Combining warm laughter with extreme caution against making even a slight clink shows Devon balancing outward charm with anxious vigilance about belonging.',
    wrongReasons: [
      'leaving the silverware quiet reflects self-consciousness about etiquette rather than disgust with food.',
      'his warm laughter with the dean contradicts any intention to make an abrupt exit.',
      'laughing at the dean\'s anecdotes shows active social engagement rather than refusal to talk.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "While Arlo taped hand-drawn route maps across the kitchen table, his twin Jonah tossed two wool sweaters into a canvas sack and whistled from the porch steps." How does this contrast characterize the siblings?',
    answer: 'It highlights Arlo\'s methodical caution beside Jonah\'s breezy impulsiveness',
    distractors: [
      'It proves that Jonah secretly hopes Arlo will cancel their planned trip',
      'It establishes that Arlo has far more wilderness travel experience than Jonah',
      'It shows that both brothers dread leaving home for the coastal highway',
    ],
    rationale: 'Juxtaposing Arlo\'s careful map-taping with Jonah\'s minimal packing and carefree whistling immediately defines opposite temperaments approaching the same journey.',
    wrongReasons: [
      'Jonah\'s whistling on the porch signals eagerness to depart rather than desire to cancel.',
      'drawing route maps indicates preparation habits rather than proven superior wilderness experience.',
      'Jonah\'s cheerful readiness and Arlo\'s focused planning show anticipation rather than shared dread.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "After lecturing his clerk on fiscal thrift, Merchant Cole paid twice the asking price for a chipped porcelain sparrow because its pale blue glaze matched his late mother\'s teacup." What is the function of this contradiction?',
    answer: 'It humanizes a stern character by exposing hidden sentimental vulnerability',
    distractors: [
      'It proves that Cole understands antique porcelain market values poorly',
      'It shows that Cole intends to embarrass his clerk in front of vendors',
      'It demonstrates that Cole abandons all business discipline permanently',
    ],
    rationale: 'By immediately breaking his own rule of thrift for a modest keepsake linked to his mother, the passage deepens Cole from a rigid stereotype into a grieving human being.',
    wrongReasons: [
      'he knowingly overpays for emotional resonance rather than misjudging antique appraisal value.',
      'the private purchase reflects personal memory rather than a performance aimed at humiliating his clerk.',
      'one sentimental exception complicates his thriftiness without proving permanent abandonment of discipline.',
    ],
  },
  // Topic 1.2 (7 items)
  {
    unit: 1, topicId: '1.2', practiceId: '2.A', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Original fiction excerpt: "Salt crusted the brass doorplates along Harbor Row, where foghorns measured the evening in low sighs and shuttered chandleries leaned toward the tide." Which textual details most directly establish the physical setting?',
    answer: 'Salt-crusted doorplates, foghorns, shuttered chandleries, and the nearby tide',
    distractors: [
      'An implied economic dispute between wealthy merchants and local dockworkers',
      'The narrator\'s nostalgic memory of childhood summers spent far inland',
      'A chronological outline of how the town council built the stone seawall',
    ],
    rationale: 'Concrete sensory details—salt crust, foghorns, marine supply shops, and tidal motion—anchor the scene visually and aurally in a weathered coastal harbor at dusk.',
    wrongReasons: [
      'the excerpt depicts physical coastal decay without mentioning any labor or merchant dispute.',
      'no personal childhood reminiscence or inland contrast appears anywhere in the sentence.',
      'the passage creates atmospheric description rather than recounting municipal construction history.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "In the reading room, every oak chair stood bolted to the floorboards, the clock ticked behind locked glass, and signs warned patrons that whispering constituted a violation." What is the primary function of this setting?',
    answer: 'It establishes an oppressive environment enforcing strict institutional control',
    distractors: [
      'It celebrates the craftsmanship of nineteenth-century local furniture makers',
      'It provides comic relief before an unexpected holiday celebration begins',
      'It proves that the protagonist prefers noisy marketplaces over quiet spaces',
    ],
    rationale: 'Bolted chairs, locked glass, and punitive warnings against even whispering turn the physical room into an emblem of rigid surveillance and constrained autonomy.',
    wrongReasons: [
      'the bolted oak chairs emphasize immobility and authority rather than artistic admiration.',
      'the stern, restrictive details generate tension rather than lighthearted comedy or festivity.',
      'the excerpt describes institutional rules without yet revealing any preference for marketplaces.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "While newcomers clutched their coats against the alkali dust blowing off the dry lakebed, Marta unlatched her porch screen and breathed deeply, naming the sagebrush hidden in the grit." What does this reveal about Marta\'s relationship to the setting?',
    answer: 'She possesses an intimate, resilient belonging that outsiders cannot perceive',
    distractors: [
      'She ignores obvious health hazards because she refuses to read weather forecasts',
      'She plans to leave the arid valley as soon as her lease expires',
      'She deliberately exaggerates her comfort to intimidate visiting neighbors',
    ],
    rationale: 'Opening her porch to the wind and recognizing sagebrush beneath the grit contrasts her rooted familiarity with the newcomers\' recoil, portraying deep ecological belonging.',
    wrongReasons: [
      'identifying subtle botanical scents shows observant familiarity rather than reckless neglect of forecasts.',
      'welcoming the desert air signals rooted affection rather than eagerness to depart the valley.',
      'her private porch ritual reflects genuine attachment rather than hostile posturing toward visitors.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "At the summit manor, portraits of stern judges hung above linen-draped tables where servants moved without footsteps; down in the mill lane, neighbors shouted recipes from open windows." How does this contrasting setting function?',
    answer: 'It exposes rigid class hierarchy by juxtaposing formal isolation with communal warmth',
    distractors: [
      'It argues that residents of the mill lane cook healthier dinners than manor staff',
      'It establishes the exact travel time required to walk from manor to river',
      'It predicts that a natural storm will soon destroy both neighborhoods equally',
    ],
    rationale: 'Contrasting silent, portrait-watched formality atop the hill with lively open-window exchange below spatializes social stratification and competing community values.',
    wrongReasons: [
      'shouting recipes signifies social openness and solidarity rather than nutritional superiority.',
      'the passage contrasts social atmosphere rather than supplying literal distance or travel schedules.',
      'no meteorological threat or impending catastrophe appears in either contrasting clause.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Neon reflections trembled across rain-slick asphalt outside the all-night laundromat, where a lone dryer thumped rhythmically like an exhausted heart." Which element of setting is most heightened by these details?',
    answer: 'A solitary, late-night urban atmosphere imbued with quiet fatigue',
    distractors: [
      'A nostalgic portrait of rural harvest customs in an agricultural village',
      'A suspenseful chase sequence unfolding across crowded downtown boulevards',
      'A celebratory sense of civic prosperity after a major municipal festival',
    ],
    rationale: 'Wet asphalt, neon glare, an all-night laundromat, and a single thumping dryer combine visual and auditory imagery to evoke late-hour urban isolation and weariness.',
    wrongReasons: [
      'neon reflections and an all-night laundromat belong to modern city life, not rural harvests.',
      'the solitary rhythm of one dryer creates stillness rather than a crowded high-speed chase.',
      'the exhausted simile and empty rain-slick street evoke quiet fatigue rather than civic festivity.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Having grown up beneath low timber rafters in a hillside cottage, Laila felt her voice shrink beneath the courthouse rotunda\'s soaring marble dome." What relationship between character and setting is depicted?',
    answer: 'The monumental architecture intimidates Laila and magnifies her sense of smallness',
    distractors: [
      'The marble rotunda inspires Laila to pursue a career in architectural engineering',
      'The courthouse acoustics physically prevent anyone in the room from hearing speech',
      'Laila nostalgically prefers ornate public domes over modest wooden cottages',
    ],
    rationale: 'Contrasting her familiar low rafters with the towering marble dome shows how the courthouse\'s imposing scale psychologically diminishes Laila\'s confidence and voice.',
    wrongReasons: [
      'her shrinking voice signals intimidation rather than professional ambition in architecture.',
      'her voice shrinking expresses emotional awe and vulnerability rather than literal acoustic failure.',
      'the familiar cottage contrasts with—rather than yields to—the intimidating marble rotunda.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "Even in July, the parlor blinds stayed drawn to preserve the crimson carpet, so guests spoke in hushed voices among chairs draped like winter monuments." What social value does this setting most strongly convey?',
    answer: 'An obsession with preserving appearances at the expense of living warmth',
    distractors: [
      'A practical desire to reduce summer electricity costs for cooling fans',
      'A hospitable tradition of welcoming neighborhood children indoors during midday heat',
      'A temporary preparation made right before painters arrive to renovate walls',
    ],
    rationale: 'Keeping summer sunlight out to protect a carpet and covering furniture like monuments reveals a household prioritizing static display and status preservation over human vitality.',
    wrongReasons: [
      'the passage explicitly links drawn blinds to preserving the carpet rather than utility savings.',
      'hushed voices and shrouded chairs create stiffness rather than playful, welcoming hospitality.',
      'the habitual phrase "Even in July" indicates a permanent household custom, not brief renovation.',
    ],
  },
  // Topic 1.3 (7 items)
  {
    unit: 1, topicId: '1.3', practiceId: '3.A', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Original fiction excerpt: "First, the parcel arrived with a smudged foreign stamp; next, Aunt Cleo locked the kitchen door; finally, she burned the envelope unread in the iron stove." How is the plot ordered here?',
    answer: 'In straightforward chronological sequence that builds rapid dramatic tension',
    distractors: [
      'Through an extended flashback tracing Aunt Cleo\'s childhood voyages overseas',
      'By alternating perspectives between the postal carrier and the distant sender',
      'As a circular frame story ending back at the moment the stamp was printed',
    ],
    rationale: 'Temporal markers ("First," "next," "finally") arrange three escalating actions in linear chronological order, turning an ordinary delivery into an urgent mystery.',
    wrongReasons: [
      'the events move forward in present narrative time without stepping back into childhood memories.',
      'the narrative stays strictly on Aunt Cleo\'s actions rather than switching among multiple narrators.',
      'the sequence progresses to destruction of the envelope rather than looping back to the beginning.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.F', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Samir held the fellowship offer letter in his left hand and his father\'s clinic ledger—showing three unpaid supply invoices—in his right." What conflict does this image encapsulate?',
    answer: 'An internal conflict between personal academic ambition and family financial duty',
    distractors: [
      'A physical rivalry between Samir and a competing candidate for the fellowship',
      'A legal dispute between Samir\'s father and a negligent medical equipment firm',
      'A clash between modern scientific research and traditional folk healing remedies',
    ],
    rationale: 'Physically balancing the fellowship letter against the unpaid clinic ledger dramatizes Samir\'s internal dilemma between pursuing his own future and rescuing his family\'s livelihood.',
    wrongReasons: [
      'no rival applicant appears in the scene; the tension lies strictly inside Samir\'s choice.',
      'unpaid invoices signify financial strain rather than a courtroom battle over faulty supplies.',
      'the conflict pits economic obligation against opportunity rather than competing medical philosophies.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "The story opens with Owen standing alone beside an empty trophy shelf, then traces the three quiet weeks leading up to his decision to forfeit the regional match." What is the function of this opening sequence?',
    answer: 'It shifts reader focus from the outcome to the motives behind Owen\'s choice',
    distractors: [
      'It spoils the ending accidentally and removes all interest in Owen\'s character',
      'It proves that Owen never cared about athletic competition from the beginning',
      'It confirms that regional referees unfairly stripped Owen of an earned medal',
    ],
    rationale: 'Revealing the empty shelf first replaces simple suspense over who won with deeper psychological curiosity about why Owen deliberately chose to forfeit.',
    wrongReasons: [
      'beginning with an outcome redirects curiosity toward motivation rather than ruining literary interest.',
      'standing silently before the empty shelf signals weight and reflection rather than apathy.',
      'the summary explicitly states Owen chose to forfeit rather than suffering an unfair referee ruling.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Until the evening her cello bow snapped mid-rehearsal, Lin had believed every problem yielded to stricter practice; sitting on the empty stage, she heard the hall\'s silence for the first time." What function does this plot event serve?',
    answer: 'It acts as an inciting disruption that challenges Lin\'s rigid self-reliance',
    distractors: [
      'It provides humorous slapstick to lighten an overly solemn concert scene',
      'It demonstrates that wooden bows should be inspected before every winter tour',
      'It closes the entire narrative by proving Lin will abandon music forever',
    ],
    rationale: 'The snapped bow breaks Lin\'s routine of pure willpower, creating a quiet pause that forces her to confront limits she previously ignored.',
    wrongReasons: [
      'sitting alone in sudden silence establishes reflective gravity rather than comic slapstick.',
      'reducing a turning point to instrument maintenance ignores the explicit shift in Lin\'s worldview.',
      'the event opens a new stage of awareness rather than declaring permanent abandonment of music.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "In paragraph one, the town square rings with brass bands welcoming the rail inspector; in paragraph two, behind the depot fence, three station porters quietly pack their toolboxes." What is the function of this structural contrast?',
    answer: 'It undercuts public celebration by revealing the hidden human cost of progress',
    distractors: [
      'It confirms that the porters finished work early to join the parade music',
      'It implies that the rail inspector dislikes brass band performances outdoors',
      'It shows that the town lacks sufficient storage space inside the depot',
    ],
    rationale: 'Placing loud official festivities beside displaced workers packing silently behind a fence exposes the gap between celebratory rhetoric and quiet economic loss.',
    wrongReasons: [
      'quietly packing toolboxes behind a fence signals dismissal or departure rather than festive leisure.',
      'the inspector\'s musical taste is never mentioned; the juxtaposition centers on social consequence.',
      'the scene highlights the porters\' displacement rather than a mundane warehouse space shortage.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.F', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Every spring the ferryman insisted the river channel had shifted three yards east, while the county surveyor tapped his printed chart and refused to move the lantern buoy." What larger tension does this conflict represent?',
    answer: 'A clash between lived local knowledge and rigid bureaucratic authority',
    distractors: [
      'A personal grudge stemming from an unpaid ferry fare years earlier',
      'A technical debate over whether oil lanterns burn brighter than electric bulbs',
      'A generational disagreement between an impulsive youth and a cautious elder',
    ],
    rationale: 'Pitting the ferryman\'s direct seasonal observation of the shifting river against the surveyor\'s static printed chart dramatizes experiential wisdom versus institutional rigidity.',
    wrongReasons: [
      'nothing in the excerpt refers to a past debt or private financial quarrel between them.',
      'the disagreement centers on buoy placement in the channel rather than lamp fuel technology.',
      'their roles highlight lived craft versus official paperwork rather than youthful impulsiveness.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original fiction excerpt: "A short story inserts three terse telegrams between long, dreamy letters from a botanist abroad, ending with a final two-word telegram: \'SHIP LOST.\'" What is the structural effect of this arrangement?',
    answer: 'The stark brevity of the telegrams intensifies shock against the leisurely letters',
    distractors: [
      'The telegrams prove that postal delivery was unreliable during nineteenth-century expeditions',
      'The alternating documents demonstrate that the botanist forgot how to write fluently',
      'The final telegram resolves every scientific question raised in the earlier letters',
    ],
    rationale: 'Juxtaposing expansive, reflective letters with clipped telegraphic bursts accelerates pacing and makes the blunt two-word ending land with devastating emotional force.',
    wrongReasons: [
      'the structural contrast operates for emotional pacing and shock rather than postal history trivia.',
      'the telegrams represent an external crisis mode rather than personal loss of writing skill.',
      'the abrupt report of a lost ship creates tragic disruption rather than neat scientific closure.',
    ],
  },
  // Topic 1.4 (6 items)
  {
    unit: 1, topicId: '1.4', practiceId: '4.A', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Original fiction excerpt: "I still keep the bent brass key in my coat pocket, though twenty winters have passed since I dared unlock our attic door and confront what my brother left behind." How is the narrator best described?',
    answer: 'A retrospective first-person narrator shaped by lingering emotional reluctance',
    distractors: [
      'An omniscient third-person observer who enters every family member\'s thoughts',
      'A detached journalist objectively reporting events immediately as they unfold',
      'An innocent child narrator unaware that any time has elapsed since the event',
    ],
    rationale: 'First-person pronouns ("I," "my"), the twenty-year time span, and the admission of hesitating to unlock the door identify a retrospective participant still wrestling with the past.',
    wrongReasons: [
      'the passage uses first-person "I" rather than an all-knowing third-person perspective.',
      'carrying a keepsake key for twenty years signals personal attachment rather than clinical reporting.',
      'noting twenty passed winters explicitly confirms an older narrator looking back in time.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '4.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Told strictly through third-person limited narration tethered to nine-year-old Mateo, the story depicts the adults\' whispered kitchen talks as indistinct murmurs punctuated by rattling teacups." What is the primary function of this point of view?',
    answer: 'It immerses readers in Mateo\'s partial understanding and heightens quiet suspense',
    distractors: [
      'It supplies complete factual background about every adult\'s private financial worries',
      'It proves that the adults are deliberately trying to frighten Mateo with teacups',
      'It encourages readers to dismiss Mateo\'s sensory perceptions as completely false',
    ],
    rationale: 'Restricting narration to Mateo\'s perceptual boundary filters adult crisis through fragments of sound, making readers share both his uncertainty and growing unease.',
    wrongReasons: [
      'third-person limited narration intentionally withholds full adult explanations rather than supplying them.',
      'rattling teacups reflect adult tension overheard by a child rather than intentional intimidation.',
      'limited perspective shapes selective understanding rather than rendering sensory details untruthful.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '4.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original fiction excerpt: "Our illustrious neighbor once again graced the sidewalk with his gleaming, showroom-fresh sedan, pausing long enough to ensure every humble pedestrian admired its wax." What does the narrator\'s diction reveal?',
    answer: 'Sarcastic irritation toward the neighbor\'s ostentatious display of wealth',
    distractors: [
      'Genuine awe and gratitude for the neighbor\'s generous civic leadership',
      'Neutral, matter-of-fact curiosity about automotive polishing techniques',
      'Fear that the sedan will accidentally strike pedestrians along the curb',
    ],
    rationale: 'Mock-elevated phrases like "illustrious," "graced," and "humble pedestrian" drip with ironic exaggeration, exposing the narrator\'s dry resentment of the neighbor\'s vanity.',
    wrongReasons: [
      'overblown praise paired with "ensure every humble pedestrian admired" signals mockery, not gratitude.',
      'heavily ironic adjectives rule out neutral or technical interest in car wax.',
      'the mocking tone focuses on social pretension rather than concern for traffic safety.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '7.A', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A student is drafting a paragraph arguing that a short story\'s narrator conceals grief behind brisk practicality. Which sentence best serves as an arguable literary claim requiring textual defense?',
    answer: 'The narrator\'s fixation on sorting household invoices masks an unacknowledged dread of loss',
    distractors: [
      'In the opening scene, the narrator sits at a wooden kitchen table sorting paper invoices',
      'Short stories frequently include first-person narrators who experience difficult family events',
      'Readers generally find emotional stories more engaging than stories about household chores',
    ],
    rationale: 'Interpreting invoice-sorting as an emotional shield against unacknowledged dread makes a defensible, specific interpretive claim that requires textual evidence and commentary.',
    wrongReasons: [
      'stating where the narrator sits merely summarizes literal plot action without interpreting meaning.',
      'a broad truism about short fiction says nothing specific or arguable about this text.',
      'a generalization about reader preferences expresses opinion rather than a text-based literary claim.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Claim: "In the excerpt, Clara\'s outward politeness conceals quiet defiance toward her uncle\'s rules." Which piece of textual evidence most directly supports this claim?',
    answer: 'Clara bows courteously and replies "As you wish," yet leaves the forbidden garden gate unlatched',
    distractors: [
      'Clara wears a gray wool shawl her uncle purchased at the autumn market',
      'The uncle\'s estate includes an orchard, a stone barn, and two gravel carriage paths',
      'Clara wakes every morning at dawn to boil water for the household tea',
    ],
    rationale: 'Pairing a courteous bow and compliant words with deliberately leaving the forbidden gate unlatched directly proves both halves of the claim: outward politeness and quiet defiance.',
    wrongReasons: [
      'wearing a shawl bought by her uncle does not demonstrate hidden resistance to rules.',
      'describing the estate\'s buildings establishes physical setting rather than Clara\'s defiant behavior.',
      'boiling morning tea shows ordinary household routine without revealing polite subversion.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which analytical sentence demonstrates the strongest literary composition control when integrating evidence about a narrator\'s voice?',
    answer: 'By calling the crumbling pier "a stubborn rib of cedar," the narrator imbues decay with quiet endurance',
    distractors: [
      'The narrator uses words like "a stubborn rib of cedar" which is a quote showing the pier is old',
      'In the story, diction is used heavily when the narrator talks about the pier being like a rib',
      '"A stubborn rib of cedar" is written in paragraph two, and this proves the narrator really likes docks',
    ],
    rationale: 'This sentence smoothly embeds a concise quoted phrase into active analytical syntax and immediately links the metaphor ("stubborn rib") to its thematic meaning ("quiet endurance").',
    wrongReasons: [
      'wordy phrasing ("uses words like... which is a quote") merely paraphrases age without analysis.',
      'passive wording ("diction is used heavily") names a device vaguely without interpreting its effect.',
      'a dropped quotation paired with casual speculation ("really likes docks") lacks analytical precision.',
    ],
  },

  // ===================== UNIT 2: POETRY I (27 items) =====================
  // Topic 2.1 (7 items)
  {
    unit: 2, topicId: '2.1', practiceId: '4.A', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Original poem excerpt: "Keep your gilded compass, captain— / my grandfather read the shoals by foam, / and every tide still answers / the salt scar on my wrist." Who is the speaker of these lines?',
    answer: 'An experienced coastal mariner proud of inherited, lived sea knowledge',
    distractors: [
      'A wealthy shipbuilder advertising brass navigational instruments at port',
      'A landlocked traveler frightened by the prospect of crossing open water',
      'A museum curator cataloging antique maritime tools from distant centuries',
    ],
    rationale: 'Dismissing the "gilded compass" while invoking a grandfather\'s wave-reading and a personal "salt scar" characterizes a seasoned local sailor rooted in embodied tradition.',
    wrongReasons: [
      'telling the captain to keep the compass rejects commercial instruments rather than promoting them.',
      'claiming every tide answers the speaker\'s scarred wrist conveys intimacy with the sea, not fear.',
      'direct address to a living captain and physical scars indicate active seafaring, not curatorial study.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '4.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Do not call this meadow empty / merely because your ledger counts no wheat; / beneath the frost, wild clover sleeps / with half a summer folded in its root." What tone does the speaker convey?',
    answer: 'Quietly corrective and protective of overlooked natural vitality',
    distractors: [
      'Bitterly despairing over the permanent failure of the regional harvest',
      'Playfully indifferent to whether farmers plow the hillside in spring',
      'Humbly apologetic for failing to plant profitable commercial grain',
    ],
    rationale: 'Opening with the firm imperative "Do not call" and contrasting an accountant\'s ledger with sleeping clover creates a measured, protective rebuke defending unseen life.',
    wrongReasons: [
      'celebrating "half a summer folded in its root" expresses patient hope rather than despair.',
      'directly challenging the addressee\'s dismissal shows deep investment rather than indifference.',
      'the speaker defends the meadow\'s hidden worth rather than apologizing for missing wheat.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '1.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "She folds the telegram into a square no wider than a coin, / slips it beneath the sugar bowl, / and pours two cups of tea as though the train were merely late." What do these actions reveal about the figure in the poem?',
    answer: 'She clings to ordinary domestic ritual to hold unbearable news at bay',
    distractors: [
      'She forgets where she placed the telegram because she is distracted by guests',
      'She expects the afternoon express train to arrive within a few minutes',
      'She intends to hide the message so her neighbors will never learn the sender',
    ],
    rationale: 'Folding the telegram tiny, tucking it out of sight, and pouring two cups "as though" the train were merely delayed portray deliberate self-defense through familiar routine.',
    wrongReasons: [
      'carefully folding and placing the note under the bowl is intentional containment, not forgetfulness.',
      'the phrase "as though" signals a conscious fiction rather than genuine belief in a brief delay.',
      'the quiet private tea ritual points to personal shock rather than fear of neighborhood gossip.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '4.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "I praised the marble fountain while my shoes filled up with sleet; / I thanked the host for winter wine / whose chill stayed in my teeth." How does the speaker\'s diction shape perspective?',
    answer: 'It pairs polite social verbs with sensory discomfort to reveal strained endurance',
    distractors: [
      'It celebrates the luxurious hospitality of a lavish aristocratic winter gala',
      'It expresses comical clumsiness after the speaker slips on an icy terrace',
      'It argues that outdoor sculptures should be covered before freezing weather',
    ],
    rationale: 'Setting courteous verbs ("praised," "thanked") directly against sleet-soaked shoes and chilling wine exposes a speaker enduring alienating formality with quiet irony.',
    wrongReasons: [
      'physical discomfort in sleet and chilling wine undercuts any sincere celebration of hospitality.',
      'the controlled, understated phrasing conveys social alienation rather than slapstick clumsiness.',
      'the marble fountain anchors an atmosphere of cold formality rather than a maintenance proposal.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '4.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Forgive these ink-stained knuckles, child— / I never learned to mend a roof or plow a furrow straight; / I only stitched small lanterns out of verbs / to light your winter walk." How does the speaker frame their identity?',
    answer: 'With humble self-deprecation that quietly affirms the value of poetic craft',
    distractors: [
      'With arrogant contempt toward neighbors who perform physical manual labor',
      'With angry resentment that the child refuses to read published books',
      'With total regret that they ever spent time writing instead of farming',
    ],
    rationale: 'While modestly contrasting ink stains against carpentry and plowing, calling poems "lanterns" lighting a winter walk quietly claims enduring protective worth for language.',
    wrongReasons: [
      'asking forgiveness and naming practical crafts respectfully shows humility, not contempt.',
      'no complaint about the child rejecting books appears anywhere in the stanza.',
      'framing words as guiding lanterns affirms poetry\'s purpose rather than expressing total regret.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '1.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Every dusk my father measures the rain gauge, / records six tenths in pencil, / and nods as if the sky had honored a signed receipt." What does this simile reveal about the father\'s character?',
    answer: 'He approaches unpredictable nature through an orderly, conscientious sense of fairness',
    distractors: [
      'He believes he legally owns all rainwater falling across the entire county',
      'He feels furious whenever autumn storms deliver less than an inch of rain',
      'He refuses to trust printed weather almanacs published in nearby cities',
    ],
    rationale: 'Comparing his quiet nod to verifying a signed receipt captures a methodical, principled temperament that treats natural cycles as trustworthy obligations.',
    wrongReasons: [
      'the "as if" simile illustrates temperament figuratively rather than claiming literal water ownership.',
      'his calm nod indicates quiet satisfaction rather than anger over rainfall amounts.',
      'the passage highlights his personal evening ritual rather than distrust of city almanacs.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '4.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original poem excerpt: "You say the ruins teach us pride must fall; / I watch the wren weave lichen through a fallen arch / and wonder what she thinks / of kings who built her nursery in stone." How does the speaker\'s perspective differ from the addressee\'s?',
    answer: 'The speaker shifts from moralizing about empire to marveling at nature\'s quiet repurposing',
    distractors: [
      'The speaker denies that ancient kings ever constructed stone arches in the valley',
      'The speaker urges the addressee to clear birds\' nests away from historic monuments',
      'The speaker concludes that wrens are more destructive than conquering armies',
    ],
    rationale: 'Against the addressee\'s conventional sermon on fallen pride, the speaker playfully reframes royal stone as a humble bird\'s nursery, prioritizing ongoing small life over human grandeur.',
    wrongReasons: [
      'the speaker explicitly acknowledges kings built the stone arch before reframing its present use.',
      'calling the arch the wren\'s nursery reflects gentle delight rather than wishing to remove nests.',
      'weaving lichen into an already fallen arch celebrates adaptation rather than blaming birds for ruin.',
    ],
  },
  // Topic 2.2 (7 items)
  {
    unit: 2, topicId: '2.2', practiceId: '3.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Stanza 1 catalogs bright summer stalls—peaches, mint, brass bells, laughter. / Stanza 2 consists of two short lines: \'November swept the awnings bare. / Even the sparrows kept their counsel.\'" What is the structural effect of Stanza 2\'s abrupt brevity?',
    answer: 'Its sudden sparseness mirrors the stark emptiness left by winter\'s arrival',
    distractors: [
      'It indicates that the poet ran out of summer produce items to list',
      'It proves that the marketplace permanently went bankrupt due to high taxes',
      'It creates a cheerful rhythm celebrating quieter autumn shopping days',
    ],
    rationale: 'Compressing the second stanza into two stark lines enacts seasonal stripping formally, contrasting winter\'s hush against the crowded abundance of the first stanza.',
    wrongReasons: [
      'deliberate stanza compression is an expressive structural choice rather than a lapse in vocabulary.',
      'seasonal transition ("November") explains the bare awnings without referencing municipal taxes.',
      'bare awnings and hushed sparrows evoke austere stillness rather than cheerful leisure.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '3.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "By day the quarry echoes iron drills and shouting foremen; / by midnight, rainwater collects in limestone steps / and holds the full moon without a ripple." What is the primary function of this contrast?',
    answer: 'It opposes human industrial clamor with nocturnal stillness and natural reflection',
    distractors: [
      'It demonstrates that quarry workers ought to switch to nighttime digging shifts',
      'It explains how rainwater gradually erodes limestone into smooth stairways',
      'It shows that the full moon appears brighter near active construction sites',
    ],
    rationale: 'Setting daytime noise and mechanical labor directly against silent, mirror-still midnight water highlights how nature reclaims scarred spaces once human commotion subsides.',
    wrongReasons: [
      'the poem contrasts moods and human-nature states rather than proposing workplace scheduling.',
      'the passage uses limestone steps to frame reflective stillness rather than teaching geology.',
      'the unrippled reflection reflects calm quietness rather than claiming urban light intensifies moons.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Each stanza opens with the refrain \'We swore the bridge would hold,\' yet the third stanza alters the line to \'We swore—until the timbers spoke.\'" How does breaking the refrain function structurally?',
    answer: 'It dramatizes the exact moment human confidence gives way to reality',
    distractors: [
      'It signals that the speaker forgot the wording established in earlier stanzas',
      'It shifts the poem\'s subject away from the bridge toward forest logging',
      'It reassures readers that the bridge timbers were successfully reinforced',
    ],
    rationale: 'Establishing a rhythmic expectation and then fracturing it with an em dash and personified timbers enacts the sudden collapse of certainty inside the poem\'s form.',
    wrongReasons: [
      'modifying an established refrain at a turning point is intentional craft, not memory failure.',
      'the "timbers" belong directly to the bridge structure rather than changing topics to forestry.',
      'the interrupted oath paired with groaning timbers signals imminent failure rather than repair.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Inside the conservatory, orchids breathe warm mist behind locked panes; / outside, a lone dandelion splits the frozen curb / and lifts its bright brass coin." What does this juxtaposition emphasize?',
    answer: 'The fragile privilege of sheltered beauty beside tough, uninvited resilience',
    distractors: [
      'The botanical superiority of tropical orchids over native roadside weeds',
      'The carelessness of city crews who failed to repair cracked concrete curbs',
      'The speaker\'s preference for locking greenhouse doors during winter storms',
    ],
    rationale: 'Contrasting pampered, glass-enclosed orchids with a curb-splitting dandelion elevates tenacious, self-made survival against fragile indoor luxury.',
    wrongReasons: [
      'calling the dandelion a "bright brass coin" dignifies its toughness rather than praising orchids above it.',
      'the cracked curb highlights resilient life forcing its way through stone, not municipal negligence.',
      'nothing suggests the speaker endorses locking out nature; the admiration lands on the dandelion.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '3.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Look at the weaver\'s shuttle fly— / not pausing when the thread runs thin, / not slowing when the loom complains, / until the pattern closes." How does the repeating parallel syntax ("not pausing... not slowing...") function?',
    answer: 'It propels the rhythm forward to imitate relentless, disciplined craftsmanship',
    distractors: [
      'It slows the stanza down to convey the weaver\'s boredom and exhaustion',
      'It proves that the loom is broken and cannot weave usable cloth safely',
      'It emphasizes that the speaker dislikes watching textile machines operate',
    ],
    rationale: 'Anaphoric parallel participial phrases build swift syntactic momentum, allowing the cadence of the lines to mirror the continuous motion of the flying shuttle.',
    wrongReasons: [
      'driving parallel momentum quickens the pace rather than slowing into sluggish boredom.',
      'the loom\'s complaint underscores intense effort rather than declaring the finished cloth ruined.',
      'the opening invitation "Look at" signals fascination with skilled motion rather than distaste.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "My brother mapped the heavens with brass arcs and Latin names; / my mother traced the same dark sky / to guess which creek would flood by dawn." What does the parallel structure highlight?',
    answer: 'Two distinct orientations toward the sky—abstract study versus urgent practical care',
    distractors: [
      'A bitter argument between mother and son over astronomical terminology',
      'The mother\'s lack of interest in observing seasonal changes outdoors',
      'The brother\'s desire to build flood barriers along the flooded creek',
    ],
    rationale: 'Matching two subjects looking at the "same dark sky" contrasts scholarly naming with grounded survival awareness without demeaning either observer.',
    wrongReasons: [
      'the lines juxtapose habits of attention quietly without depicting any spoken family quarrel.',
      'reading weather signs in the night sky shows keen outdoor attentiveness rather than apathy.',
      'the brother studies geometric constellations while the mother anticipates local flood risks.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '3.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original poem excerpt: "A fourteen-line poem spends twelve lines listing every grievance dividing two old friends, then closes with a rhymed couplet: \'Yet when the sleet knocked on my glass tonight, / I set two mugs beside the kettle\'s light.\'" What is the structural role of the closing couplet?',
    answer: 'It pivots sharply to show enduring affection outweighing cataloged grievances',
    distractors: [
      'It adds two final complaints proving reconciliation is permanently impossible',
      'It summarizes the meteorological causes of sudden winter sleet storms',
      'It reveals that the speaker accidentally forgot which friend lived nearby',
    ],
    rationale: 'After twelve lines of accumulated bitterness, the final couplet\'s hinge word "Yet" and quiet hospitality gesture overturn the poem\'s emotional trajectory in a classic epigrammatic turn.',
    wrongReasons: [
      'setting out two mugs signals quiet readiness for welcome rather than permanent estrangement.',
      'the sleet establishes a cold emotional backdrop rather than offering a weather explanation.',
      'preparing two mugs intentionally recalls the absent friend rather than indicating forgetfulness.',
    ],
  },
  // Topic 2.3 (7 items)
  {
    unit: 2, topicId: '2.3', practiceId: '5.D', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Cinnamon smoke curls out of the corner bakery, / fogging the frost-ferned windowpane / while cold coins chime across the cedar counter." What is the primary function of this multisensory imagery?',
    answer: 'It immerses the reader in a cozy refuge contrasting with winter cold outside',
    distractors: [
      'It documents rising bread prices in a struggling downtown commercial district',
      'It warns that poor bakery ventilation creates hazardous indoor smoke',
      'It establishes a tense mystery surrounding an unidentified customer\'s coins',
    ],
    rationale: 'Blending olfactory ("cinnamon smoke"), visual ("frost-ferned"), tactile ("cold coins"), and auditory ("chime") details creates an inviting, textured portrait of warmth against winter.',
    wrongReasons: [
      'chiming coins convey tactile sound and everyday exchange rather than economic inflation.',
      'fragrant cinnamon aroma suggests baking warmth rather than a dangerous ventilation failure.',
      'ordinary bakery transaction sounds create comfort rather than criminal suspense.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '6.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Unspoken apologies sat between them at dinner / like sealed letters neither dared slit open / for fear of the ink inside." What is the function of this simile?',
    answer: 'It renders emotional silence tangible and charged with mutual apprehension',
    distractors: [
      'It shows that both diners actually received urgent mail during the meal',
      'It suggests that writing letters is always superior to speaking aloud',
      'It mocks the characters for forgetting to bring a letter opener to table',
    ],
    rationale: 'Comparing unspoken apologies to sealed letters makes invisible tension concrete, emphasizing that both characters sense painful words waiting just beneath polite restraint.',
    wrongReasons: [
      '"like sealed letters" introduces a figurative comparison rather than literal mail on the table.',
      'the image dramatizes fear of vulnerability rather than offering communication advice.',
      'the solemn phrase "for fear of the ink inside" creates gravity rather than mocking manners.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '6.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Grief is a thriftless landlord / who bills the quiet hours twice / and never repairs the drafty door." How does this metaphor characterize grief?',
    answer: 'As an exacting, relentless presence that drains peace without offering relief',
    distractors: [
      'As a brief financial setback easily resolved by moving to a newer house',
      'As a helpful teacher who motivates mourners to strengthen household budgets',
      'As a legal conflict between renters and municipal housing inspectors',
    ],
    rationale: 'Casting grief as a greedy, neglectful landlord conveys both its persistent emotional toll ("bills... twice") and its refusal to mend the vulnerability it leaves behind.',
    wrongReasons: [
      'the metaphor expresses enduring psychological weight rather than literal housing or money trouble.',
      'describing grief as "thriftless" and neglectful negates any comforting or instructional tone.',
      'the landlord vehicle operates figuratively to depict sorrow rather than housing litigation.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '5.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "The old bridge does not merely cross the gorge; / it stitches one torn cliff-edge to the next / with patient iron." Why is the verb "stitches" more effective here than "connects"?',
    answer: 'It suggests gentle, deliberate mending of a wounded landscape rather than bare mechanics',
    distractors: [
      'It proves the bridge cables were literally woven from heavy cotton thread',
      'It implies the bridge was assembled hastily without modern engineering plans',
      'It establishes that the speaker works professionally as a village tailor',
    ],
    rationale: 'Paired with "torn cliff-edge" and "patient," the verb "stitches" carries surgical and domestic connotations of healing, transforming steel infrastructure into an act of repair.',
    wrongReasons: [
      '"patient iron" confirms the bridge is metal while "stitches" operates metaphorically.',
      'the adjective "patient" implies enduring care rather than careless or hasty assembly.',
      'choosing a sewing metaphor evokes mending imagery without defining the speaker\'s occupation.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '5.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "At noon the orchard floor lay paved with fallen gold, / though no merchant would take a bruised pear / at the market gate." How does the poem play on literal versus figurative meaning?',
    answer: 'It contrasts poetic richness ("fallen gold") with harsh commercial worthlessness',
    distractors: [
      'It reveals that ancient coins were discovered buried beneath the pear trees',
      'It claims bruised pears sell for higher prices than unblemished orchard fruit',
      'It argues that metaphors should be avoided when describing agricultural harvests',
    ],
    rationale: 'First elevating dropped fruit figuratively into "fallen gold" and then confronting literal market rejection exposes the gap between aesthetic wonder and economic utility.',
    wrongReasons: [
      'the following clause identifies the "fallen gold" figuratively as bruised pears, not buried coins.',
      'the excerpt explicitly states no merchant would accept a bruised pear at the gate.',
      'the poem relies on metaphor precisely to sharpen its thematic contrast, not to reject figurative speech.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '6.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original poem excerpt: "Her laughter crossed the solemn parlor / like a sparrow slipping through a church transom— / uninvited, quick, and impossible to scold." What quality of her laughter does this simile emphasize?',
    answer: 'Its sudden, irrepressible liveliness interrupting stiff institutional gravity',
    distractors: [
      'Its loud, disruptive aggression designed to insult everyone attending the service',
      'Its fragile timidity suggesting she immediately regretted speaking aloud',
      'Its rehearsed musical elegance trained through years of choral instruction',
    ],
    rationale: 'Comparing her laugh to an uninvited sparrow darting into a solemn sanctuary highlights bright spontaneity that disarms stuffy formality without malice.',
    wrongReasons: [
      '"impossible to scold" signals endearing innocence rather than hostile or insulting aggression.',
      'a quick sparrow crossing a room implies buoyant energy rather than timid regret.',
      'an uninvited bird embodies natural spontaneity rather than formally rehearsed training.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '6.B', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original poem excerpt: "Memory is no neat museum case / with dates inked neatly under glass; / it is a tidal attic where old shoes float / beside forgotten letters." How does the two-part metaphor refine the speaker\'s view of memory?',
    answer: 'It rejects orderly archival control in favor of fluid, unpredictable emotional overlap',
    distractors: [
      'It warns homeowners not to store personal correspondence near coastal flood zones',
      'It argues that museums preserve historical artifacts less accurately than private families',
      'It shows that the speaker has completely forgotten every significant childhood event',
    ],
    rationale: 'Negating the static "museum case" before substituting a "tidal attic" portrays remembrance as dynamic, jumbled, and governed by shifting emotional currents rather than chronology.',
    wrongReasons: [
      'both "museum case" and "tidal attic" serve as figurative models of mind, not flood-proofing advice.',
      'the contrast targets psychological experience of memory rather than institutional museum standards.',
      'floating shoes and letters indicate vivid, mingled recollections rather than total amnesia.',
    ],
  },
  // Topic 2.4 (6 items)
  {
    unit: 2, topicId: '2.4', practiceId: '7.A', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'A student writes about a poem describing an abandoned lighthouse whose lamp still flashes through fog. Which sentence is the strongest defensible analytical claim?',
    answer: 'The poem uses the unceasing lantern to portray steadfast purpose outlasting human neglect',
    distractors: [
      'The poet includes imagery, metaphor, and rhyme to make the lighthouse poem memorable',
      'The lighthouse stands on a rocky coast where thick gray fog rolls in at sunset',
      'Lighthouses have historically protected merchant ships from dangerous coastal reefs',
    ],
    rationale: 'Linking a concrete poetic element (the unceasing lantern) to a specific thematic interpretation (steadfast purpose outlasting neglect) creates a clear, arguable claim.',
    wrongReasons: [
      'listing generic devices ("imagery, metaphor, rhyme") fails to state any interpretive meaning.',
      'paraphrasing the lighthouse\'s rocky setting summarizes literal description instead of arguing.',
      'offering outside maritime history fails to make an interpretive claim about the poem itself.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '7.D', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'Claim: "The speaker\'s tone toward the old family clock shifts from impatience to quiet reverence." Which pairing of lines provides the most sufficient evidence for this claim?',
    answer: 'Line 2 calling its chime "a nagging brass scold" paired with Line 14 calling it "my mother\'s steady pulse"',
    distractors: [
      'Line 1 noting the clock sits on a cedar shelf paired with Line 3 noting its glass door',
      'Line 2 calling its chime "a nagging brass scold" paired with Line 5 noting its dusty pendulum',
      'Line 9 describing the afternoon rain outside paired with Line 14 calling it "my mother\'s steady pulse"',
    ],
    rationale: 'Demonstrating a shift requires concrete evidence from both poles: irritable diction ("nagging brass scold") contrasted with intimate, reverent metaphor ("my mother\'s steady pulse").',
    wrongReasons: [
      'neutral physical descriptions of shelf placement and glass capture neither impatience nor reverence.',
      'pairing annoyance with dust proves only the initial irritation, omitting the turn toward reverence.',
      'rain imagery establishes weather rather than the speaker\'s initial impatience with the clock.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Original poem line: "Winter locks the pond in silver plate." Which commentary sentence best explains how this metaphor supports a claim about emotional reserve?',
    answer: 'Framing ice as armored "silver plate" links beauty to guarded emotional distance',
    distractors: [
      'This metaphor compares the frozen pond to silver plate, which is a shiny metallic object',
      'The poet wrote this line in the second stanza right before mentioning bare birch trees',
      'Silver plate is very expensive, proving the speaker admires wealthy winter dining rooms',
    ],
    rationale: 'Unpacking the dual connotations of "locks" and "silver plate" (polished beauty plus defensive armor) explicitly bridges the figurative wording to the claim of emotional reserve.',
    wrongReasons: [
      'restating that silver plate is shiny merely paraphrases the literal vehicle without thematic commentary.',
      'noting stanza position describes structure mechanically without explaining figurative meaning.',
      'equating metallic imagery with literal dining-room wealth misreads a visual metaphor of ice.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '7.B', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which thesis statement best establishes a defensible interpretation and line of reasoning for an essay on a poem about repairing a cracked stone wall?',
    answer: 'Tactile labor imagery and a closing shift reframe wall-mending as communion with past generations',
    distractors: [
      'In this poem about a cracked stone wall, the speaker uses imagery, shifts, and figurative language effectively',
      'Repairing stone walls in spring requires patience, sturdy leather gloves, and steady cooperation between neighbors',
      'The poem first describes loose stones, then mentions frost heave, and finally describes evening shadows',
    ],
    rationale: 'This thesis names specific poetic choices (tactile labor imagery, closing shift), states an arguable interpretation (reframing chore into generational communion), and previews the essay\'s progression.',
    wrongReasons: [
      'naming generic devices plus "effectively" offers no defensible claim about what the poem means.',
      'generalizing about real-world masonry steps outside literary interpretation of the poem.',
      'listing events chronologically produces plot summary rather than an interpretive thesis.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A draft paragraph quotes "her apron pockets heavy with iron nails" to prove a poem celebrates quiet maternal grit, then ends abruptly. What revision most strengthens the paragraph?',
    answer: 'Add commentary explaining how pairing domestic "apron" with rugged "iron nails" unites care and endurance',
    distractors: [
      'Add three more full stanzas as a long block quotation without additional sentences',
      'Insert a dictionary definition of the noun "apron" from an online reference work',
      'Replace the quotation with a general statement that mothers work very hard everywhere',
    ],
    rationale: 'Unpacking the juxtaposition of domestic softness ("apron") and hard construction ("iron nails") directly connects the textual detail to the claim about quiet maternal grit.',
    wrongReasons: [
      'piling on uninterpreted block quotes compounds stranded evidence instead of supplying commentary.',
      'a dictionary definition wastes space on a familiar word without advancing literary interpretation.',
      'removing concrete textual wording weakens evidentiary proof in favor of vague generalization.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which revised analytical sentence best eliminates vague "device-spotting" while preserving precision in poetry analysis?',
    answer: 'The abrupt enjambment across "we reached / nothing" enacts the speaker\'s sudden plunge into absence',
    distractors: [
      'The author uses enjambment in lines four and five to keep the reader reading quickly forward',
      'Enjambment is an important poetic device that makes the poem flow nicely across line endings',
      'Because there is no comma after "reached," the poet shows good technical mastery of verse form',
    ],
    rationale: 'Citing the exact broken phrase ("we reached / nothing") and tying the physical line break to emotional emptiness replaces generic praise with sharp form-to-meaning analysis.',
    wrongReasons: [
      'claiming enjambment merely keeps readers moving forward applies generically to any poem.',
      'praising "nice flow" defines the device broadly without interpreting this specific line\'s meaning.',
      'complimenting "good technical mastery" evaluates vaguely instead of analyzing interpretive effect.',
    ],
  },

  // ===================== UNIT 3: LONGER FICTION OR DRAMA I (27 items) =====================
  // Topic 3.1 (7 items)
  {
    unit: 3, topicId: '3.1', practiceId: '1.A', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "GOVERNOR: Sign the harbor lease, Elena, and your father\'s foundry stays open through winter. ELENA (setting the pen down): A roof bought by silencing the dockworkers leaks before spring." What core value motivates Elena?',
    answer: 'Ethical solidarity that refuses financial security built on others\' coercion',
    distractors: [
      'A personal desire to close her father\'s foundry and relocate overseas',
      'Confidence that the winter weather will remain too mild to damage roofs',
      'Ambition to defeat the governor in the upcoming municipal harbor election',
    ],
    rationale: 'Setting down the pen and using the leaking-roof metaphor reveal Elena\'s conviction that saving her family\'s business by betraying workers is morally unsustainable.',
    wrongReasons: [
      'nothing indicates Elena wants to abandon the foundry; she rejects only an unethical bargain.',
      'the "roof... leaks" remark functions metaphorically about moral compromise, not weather.',
      'her refusal stems from solidarity with workers rather than electoral ambition.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '1.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel summary: "In Chapter 1, apprentice watchmaker Julian mocks anyone who asks for directions; by Chapter 18, after losing his bearings in a winter pass, he sits humbly listening to a shepherd map the ridge in snow." What is the primary function of Julian\'s change?',
    answer: 'It traces a moral arc from arrogant self-sufficiency toward humble receptivity',
    distractors: [
      'It proves that watchmakers should avoid traveling through mountain passes in winter',
      'It shows that Julian lost his technical talent for repairing pocket watches',
      'It demonstrates that the shepherd possesses a more expensive compass than Julian',
    ],
    rationale: 'Contrasting Julian\'s early mockery of guidance with his attentive listening in the snow marks meaningful character growth from pride to humility.',
    wrongReasons: [
      'reducing a character arc to travel safety advice misses the thematic transformation of pride.',
      'his shift involves humility toward others\' wisdom rather than any decline in watchmaking skill.',
      'the shepherd traces the ridge in snow—relying on lived knowledge, not pricey instruments.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '1.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "MARA: You never wrote once from Lisbon. / TOMAS: I folded six letters and carried them until the ink wore pale. / MARA (turning toward the window): Ink on paper never warmed a quiet kitchen." What nuance characterizes their relationship?',
    answer: 'Lingering unspoken affection strained by unfulfilled communication and hurt',
    distractors: [
      'Complete mutual hatred confirming neither character remembers the past fondly',
      'Playful banter showing Mara immediately forgives Tomas\'s long silence',
      'A business disagreement over delayed commercial shipments from Lisbon',
    ],
    rationale: 'Tomas\'s unsent, worn letters show hesitant attachment, while Mara\'s guarded turn to the window reveals deep pain that private good intentions could not relieve.',
    wrongReasons: [
      'carrying six folded letters and longing for warmth show wounded care rather than pure hatred.',
      'turning away with a sharp rebuttal signals lingering hurt rather than lighthearted forgiveness.',
      'the exchange centers on personal absence and domestic loneliness, not shipping contracts.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '1.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Even after the estate debts were cleared and the village council apologized publicly, Old Magistrate Webb still locked the iron courtyard gate at six and kept his shutters bolted." What is the function of Webb remaining unchanged?',
    answer: 'It underscores how deeply ingrained distrust can outlive the crisis that caused it',
    distractors: [
      'It shows that the village council never actually issued a sincere public apology',
      'It demonstrates that Webb forgot the combination to his courtyard gate padlock',
      'It proves that static characters contribute no thematic meaning to longer novels',
    ],
    rationale: 'Webb\'s refusal to unbolt his shutters after vindication makes his stasis thematically resonant, revealing how protracted bitterness calcifies into permanent isolation.',
    wrongReasons: [
      'the excerpt explicitly confirms the debts were cleared and the apology occurred.',
      'habitually locking the gate at six shows deliberate defensive routine rather than forgetfulness.',
      'remaining unchanged often sharpens a novel\'s theme by exposing entrenched flaws or trauma.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '1.E', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "SISTER CLAIRE: You risk your own commission by hiding the draft ledger here. / CAPTAIN REED: Better a cashiered captain who sleeps cleanly than a decorated one who fears his own mirror." What complexity does Reed\'s speech reveal?',
    answer: 'He values inward moral integrity above military prestige and career survival',
    distractors: [
      'He secretly hopes to resign his commission because he dislikes sea voyages',
      'He believes Sister Claire will protect him from any court-martial investigation',
      'He feels vanity about his physical appearance when looking in mirrors',
    ],
    rationale: 'Framing disgrace as preferable to facing a guilty conscience defines Reed as a principled insider willing to sacrifice institutional honor to uphold personal ethics.',
    wrongReasons: [
      'he accepts losing his commission as a painful cost of conscience rather than an easy escape.',
      'he makes no assumption of immunity; he explicitly anticipates being cashiered.',
      'the "mirror" functions metaphorically for moral self-examination rather than physical vanity.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '1.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "When the printing press jammed before election dawn, Editor Vance raged at the ink-boy and blamed rivals, whereas compositor Ruth calmly unbolted the roller and cleared the torn galley sheet." How does this contrast function?',
    answer: 'It exposes Vance\'s brittle theatricality beside Ruth\'s composed competence',
    distractors: [
      'It confirms that rival printers actually sabotaged the newsroom overnight',
      'It implies Ruth wants to buy the newspaper from Vance before noon',
      'It proves that mechanical presses broke down frequently during elections',
    ],
    rationale: 'Juxtaposing Vance\'s blame-shifting tantrum with Ruth\'s quiet technical fix highlights the gulf between loud nominal authority and steady practical leadership.',
    wrongReasons: [
      'finding a torn galley sheet shows an ordinary paper jam rather than verified rival sabotage.',
      'Ruth\'s calm repair demonstrates competence and focus rather than an ownership bid.',
      'the scene spotlights contrasting character temperaments rather than printing-press history.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '1.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original novel excerpt: "Throughout Act I, Lady Beatrice mocks sentiment as a \'weakness of clerks,\' yet the stage directions note she discreetly pockets the torn ribbon dropped by her estranged daughter before dismissing the room." How do speech and action interact here?',
    answer: 'The silent stage action undercuts her crisp dialogue, revealing guarded maternal longing',
    distractors: [
      'Her action proves she intends to return the ribbon to the servants\' lost property box',
      'Her dialogue confirms she has genuinely outgrown all family attachments permanently',
      'The stage direction exists solely to keep the actor\'s hands occupied onstage',
    ],
    rationale: 'Dramatic subtext emerges in the gap between Beatrice\'s brittle dismissal of feeling and her quiet retrieval of the ribbon, revealing pride concealing enduring tenderness.',
    wrongReasons: [
      'discreetly pocketing the ribbon after dismissing everyone indicates private sentiment, not housekeeping.',
      'saving her daughter\'s keepsake directly contradicts her verbal claim of emotional detachment.',
      'selective stage business with a daughter\'s ribbon carries clear psychological weight, not filler.',
    ],
  },
  // Topic 3.2 (7 items)
  {
    unit: 3, topicId: '3.2', practiceId: '2.B', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original drama setting note: "ACT I: A drawing room crowded with ancestral portraits, velvet bell-pulls, and three locked glass cabinets of heirloom silver; only one narrow window faces the street." What social norm does this stage setting establish?',
    answer: 'An inward-looking aristocracy preoccupied with lineage, status, and exclusion',
    distractors: [
      'A welcoming civic hall built for lively debates among local townspeople',
      'A minimalist modern studio valuing open natural sunlight above ornament',
      'A temporary barracks occupied by soldiers passing through the province',
    ],
    rationale: 'Ancestral portraits, servants\' bell-pulls, locked silver, and a single narrow street window physically embody hereditary status, surveillance of wealth, and insulation from public life.',
    wrongReasons: [
      'locked cabinets and a narrow window signal private exclusivity rather than public gathering.',
      'crowded portraits and velvet clutter oppose airy modern minimalism directly.',
      'inherited silver and drawing-room furnishings signify domestic aristocracy, not military camp.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '2.C', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "In the terraced mining town where whistles divided every day into shifts and soot dulled every windowsill, young Mireille kept a single white geranium blooming inside a cracked jar." What does Mireille\'s interaction with her setting reveal?',
    answer: 'Her quiet determination to cultivate beauty amid regimented industrial bleakness',
    distractors: [
      'Her belief that geraniums can filter coal dust out of the town\'s air',
      'Her plan to open a profitable commercial flower nursery beside the mine',
      'Her indifference toward the schedules and struggles of mining families',
    ],
    rationale: 'Tending one white bloom inside a cracked jar against whistle-ruled soot turns an ordinary plant into a quiet assertion of individuality and hope within harsh surroundings.',
    wrongReasons: [
      'keeping one potted flower symbolizes personal resilience rather than an air-filtration scheme.',
      'a single geranium in a cracked jar suggests modest devotion rather than commercial ambition.',
      'preserving beauty amid shared bleakness reflects quiet perseverance rather than indifference.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '2.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama setting note: "The veranda rail is freshly whitewashed where guests arrive, yet behind the hibiscus hedge the cistern wall crumbles and rusted tin patches the roof." What thematic tension do these setting details imply?',
    answer: 'A widening divide between polished public respectability and hidden material decline',
    distractors: [
      'A recent hurricane that struck only the backyard while sparing the front porch',
      'The homeowner\'s artistic preference for mixing rustic iron with bright white paint',
      'An architectural blueprint showing where future rooms will soon be constructed',
    ],
    rationale: 'Contrasting a freshly painted front rail with hidden crumbling masonry and rusted patches spatializes genteel pretense masking quiet economic decay.',
    wrongReasons: [
      'deliberate front-facing whitewash beside rusted patches signals long neglect, not a sudden storm.',
      'hiding decay behind a hedge indicates embarrassment over poverty rather than aesthetic design.',
      'crumbling walls and tin patches suggest dwindling resources rather than planned expansion.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "During the border curfew, every café table sat empty by eight and footsteps echoed sharply off shuttered stone; only in the cellar printshop did lamps burn past midnight." How does setting advance the plot\'s atmosphere?',
    answer: 'It pairs surface civic repression with clandestine spaces of underground resistance',
    distractors: [
      'It proves that local café owners voluntarily closed early to conserve oil',
      'It indicates that printers preferred cellar basements for cooler summer work',
      'It shows that border towns experienced little political tension after dark',
    ],
    rationale: 'Contrasting empty, echoing curfew streets with late-burning cellar lamps maps the political conflict directly onto visible public fear versus hidden dissent.',
    wrongReasons: [
      'a border curfew explains empty cafés as enforced restriction rather than voluntary conservation.',
      'burning lamps past midnight underground signals secrecy under curfew rather than summer comfort.',
      'shuttered stone and echoing curfew streets communicate heightened tension rather than calm.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '2.C', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama excerpt: "DANIEL: Why linger in this cramped attic when the new avenue offers glass offices? / NAOMI: Down there everyone speaks to be overheard; up here the rafters keep a promise." How does Naomi view the setting?',
    answer: 'As an intimate sanctuary of candor threatened by performative public ambition',
    distractors: [
      'As an unsafe fire hazard that should be condemned by city building clerks',
      'As proof that Daniel lacks sufficient income to rent an office downtown',
      'As a noisy workshop where street traffic disrupts every private conversation',
    ],
    rationale: 'Contrasting glass offices where people speak "to be overheard" with rafters that "keep a promise" casts the attic as a moral refuge of trust and authenticity.',
    wrongReasons: [
      'Naomi defends the attic warmly rather than expressing concern about building safety codes.',
      'Daniel actively proposes moving to the new avenue, refuting any claim that he cannot afford it.',
      'Naomi values the attic for quiet privacy rather than complaining about traffic noise.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '2.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Every banquet seat in the Governor\'s hall was assigned by ancestral charter, placing river pilots behind the carved pillars where neither candles nor speeches reached cleanly." What does this spatial layout reveal?',
    answer: 'Institutional etiquette physically marginalizes working people whose labor sustains the city',
    distractors: [
      'The hall\'s architects accidentally placed decorative pillars too close to doorways',
      'River pilots preferred dim corners so they could nap during long banquets',
      'The Governor lacked enough wax candles to illuminate the outer seating rows',
    ],
    rationale: 'Assigning seats by ancestral charter so working pilots sit obscured behind pillars dramatizes how social hierarchy translates into literal invisibility.',
    wrongReasons: [
      'explicit charter-based seating shows deliberate class exclusion rather than an architectural mistake.',
      'no detail implies the pilots chose the shadows or wished to sleep during the banquet.',
      'being blocked behind pillars from both light and speeches signals exclusion, not candle scarcity.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '2.C', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original novel excerpt: "Returning after ten years abroad, Henrik found the village bridge smaller, the council square narrower, and even the church bell softer—though every stone still stood where his boyhood had left it." What does this perceptual shift reveal?',
    answer: 'Henrik\'s expanded worldview alters his inner scale even though the physical town is unchanged',
    distractors: [
      'The village council secretly rebuilt the bridge and square to smaller dimensions',
      'Henrik suffers from fading hearing and eyesight after living in coastal cities',
      'The village experienced severe population decline that closed the parish church',
    ],
    rationale: 'Confirming that every stone stands unchanged while everything feels smaller shows setting operating as a psychological mirror measuring Henrik\'s own maturation and estrangement.',
    wrongReasons: [
      'the closing clause explicitly states every stone remained exactly where his boyhood left it.',
      'perceived shrinking of childhood places is a classic psychological motif rather than medical illness.',
      'the church bell still rings; its softness reflects Henrik\'s changed perspective, not closure.',
    ],
  },
  // Topic 3.3 (7 items)
  {
    unit: 3, topicId: '3.3', practiceId: '3.E', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "Midway through Act II, a clerk accidentally reads aloud an unsigned ledger entry revealing that the philanthropic hospital sits on land seized from the protagonist\'s aunt." What structural role does this event play?',
    answer: 'It serves as a pivotal turning point shattering the protagonist\'s trust in his patron',
    distractors: [
      'It functions as comic banter designed to give lead actors a brief rest',
      'It resolves all financial conflicts neatly before the final act even begins',
      'It demonstrates that hospital clerks need better handwriting training programs',
    ],
    rationale: 'Uncovering the patron\'s hidden dispossession at the play\'s midpoint reverses the protagonist\'s loyalties and drives the dramatic escalation of the remaining acts.',
    wrongReasons: [
      'a revelation of family dispossession raises moral stakes dramatically rather than offering comedy.',
      'discovering fraud deepens and complicates conflict rather than resolving it prematurely.',
      'focusing on clerical handwriting ignores the explosive plot reversal caused by the document.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '3.F', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Original novel summary: "After her town bans the local dialect in public schools, teacher Amara must decide whether to obey the inspector\'s textbook script or preserve her elders\' folk songs in secret lessons." What central conflict drives this plot?',
    answer: 'An ideological clash between state cultural assimilation and community heritage preservation',
    distractors: [
      'A budgetary dispute over whether music lessons cost more than grammar drills',
      'A personal rivalry between Amara and a younger teacher seeking promotion',
      'A disagreement among village elders over which folk song has the best melody',
    ],
    rationale: 'Pitting an official ban on local dialect against clandestine preservation of elders\' songs frames the novel\'s conflict around cultural survival versus institutional control.',
    wrongReasons: [
      'the dilemma arises from a language ban rather than school accounting or supply costs.',
      'no rival colleague appears; Amara confronts an official inspector\'s ideological mandate.',
      'the elders\' songs symbolize threatened heritage collectively rather than a musical taste debate.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '3.B', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama structure: "Act I ends with Senator Kato solemnly promising never to compromise his charter; Act II opens immediately with Kato negotiating quietly in a candlelit tavern with his sharpest adversary." What is the effect of this juxtaposition?',
    answer: 'It creates sharp dramatic irony exposing the gap between Kato\'s rhetoric and conduct',
    distractors: [
      'It confirms that Kato\'s adversary has surrendered every political demand unconditionally',
      'It suggests the playwright omitted an entire scene explaining travel to the tavern',
      'It proves that candlelit taverns were the official meeting rooms of the senate',
    ],
    rationale: 'Placing a public vow of principle directly beside a clandestine backroom bargain lets the sequence itself indict Kato\'s hypocrisy without needing a narrator to preach.',
    wrongReasons: [
      'secret negotiation implies mutual compromise rather than unconditional surrender by one side.',
      'the abrupt cut from speech to tavern is purposeful dramatic juxtaposition, not an accidental gap.',
      'the secrecy of a candlelit tavern contrasts with official public chambers rather than replacing them.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '3.A', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel structure: "The novel divides into three sections titled \'Seed,\' \'Frost,\' and \'Harvest,\' following three decades of a family\'s orchard cooperative." What does this structural ordering suggest?',
    answer: 'It links human endurance and setbacks to organic cycles of patient renewal',
    distractors: [
      'It limits the entire narrative strictly to a single nine-month agricultural year',
      'It predicts that the family will abandon farming to operate a textile mill',
      'It serves merely as a glossary of seasonal weather terms for new farmers',
    ],
    rationale: 'Framing thirty years of family history under seasonal metaphors ("Seed," "Frost," "Harvest") casts hardship as an expected winter phase preceding hard-won fruition.',
    wrongReasons: [
      'the summary explicitly states the three sections span three decades rather than one year.',
      'agricultural section titles anchor the narrative in orchard endurance rather than mill work.',
      'section headings organize thematic progression across decades rather than defining weather terms.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '3.D', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original drama summary: "While the main plot follows a merchant refusing to forgive his son\'s debt, a parallel subplot shows the household porter forgiving a stray apprentice who broke a prized lantern." How does this subplot function?',
    answer: 'It provides a moral foil that exposes the merchant\'s harshness through quiet contrast',
    distractors: [
      'It distracts the audience from the main plot because the merchant exits onstage',
      'It proves that glass lanterns cost less than commercial shipping invoices',
      'It predicts that the porter will inherit the merchant\'s entire trading firm',
    ],
    rationale: 'Mirroring a forgiveness test across two social ranks highlights the irony that the modest porter displays greater magnanimity than his wealthy master.',
    wrongReasons: [
      'parallel thematic subplots deepen the central conflict rather than serving as random filler.',
      'the contrast centers on mercy versus rigidity rather than literal price comparisons.',
      'nothing in the subplot implies the porter seeks or expects to inherit the trading firm.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '3.F', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Original novel excerpt: "Even after winning the council seat, Priya realized the greater struggle had just begun: the very donors who funded her banners now waited outside her office expecting quiet exemptions." How does the conflict evolve here?',
    answer: 'It shifts from external campaign competition to an internal test of governing integrity',
    distractors: [
      'It concludes cleanly because Priya has achieved her initial electoral objective',
      'It turns into a comedy about donors misunderstanding office visiting hours',
      'It reveals that Priya secretly wanted her rival candidate to win instead',
    ],
    rationale: 'Victory resolves only the surface race while opening a sharper ethical dilemma: honoring public principles versus repaying political patrons.',
    wrongReasons: [
      'the excerpt explicitly signals that the "greater struggle had just begun" after the election.',
      'donors seeking quiet exemptions introduce serious ethical pressure rather than comic timing.',
      'confronting post-election pressure shows moral awakening rather than wishing she had lost.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '3.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Original drama summary: "Near the end of Act III, the playwright stages the reconciliation between estranged sisters in the exact kitchen where they argued in Act I, using the same cracked teapot as a central prop." What is the structural impact of this echo?',
    answer: 'It measures emotional transformation by placing healing inside the site of original rupture',
    distractors: [
      'It saves theater production expenses by reusing old backstage kitchen furniture',
      'It proves that neither sister managed to repair the cracked porcelain teapot',
      'It implies the reconciliation is insincere because the room looks identical',
    ],
    rationale: 'Returning to the opening room and cracked prop creates a visual frame that highlights how far the sisters\' bond has matured despite enduring scars.',
    wrongReasons: [
      'echoing an opening space and prop at a climax is deliberate symbolic framing, not budget cutting.',
      'the cracked teapot visually embodies imperfect, mended history rather than literal neglect.',
      'revisiting a site of past quarrel to achieve peace underscores genuine growth rather than deceit.',
    ],
  },
  // Topic 3.4 (6 items)
  {
    unit: 3, topicId: '3.4', practiceId: '7.B', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'For a literary argument essay on a novel where a protagonist abandons inherited privilege to join coastal surveyors, which thesis statement is most defensible and insightful?',
    answer: 'Trading estate ceremony for coastal surveying exposes how inherited status narrows human agency',
    distractors: [
      'In this novel, the protagonist leaves a wealthy estate and works with coastal surveyors for several chapters',
      'This novel contains many interesting characters, vivid coastal settings, and important moral lessons for readers',
      'Wealthy people in nineteenth-century novels are always unhappy until they choose manual labor outdoors',
    ],
    rationale: 'This thesis connects a specific narrative choice (trading ceremony for surveying) to a nuanced, arguable thematic claim about how inherited status constrains human agency.',
    wrongReasons: [
      'recounting that the protagonist leaves an estate and joins surveyors is pure plot summary.',
      'praising "interesting characters" and "important moral lessons" makes no specific interpretive claim.',
      'an absolute claim about all nineteenth-century novels overgeneralizes beyond textual evidence.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '7.D', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'Thesis: "In the play, the mentor\'s rigid secrecy ultimately fractures the very family loyalty he claims to protect." Which body-paragraph evidence best supports this line of reasoning?',
    answer: 'Showing how hiding the factory debt leads his daughter to distrust him and align with a rival inspector',
    distractors: [
      'Listing the names, ages, and wardrobe colors of every character appearing in Act I',
      'Summarizing the opening scene where the family eats breakfast before the plot begins',
      'Quoting a brief stage direction noting that the mentor hangs his coat on a brass hook',
    ],
    rationale: 'Tracing a direct causal chain—concealing debt triggering distrust and defection—proves how secrecy ironically destroys the loyalty the mentor wanted to preserve.',
    wrongReasons: [
      'cataloging wardrobe details provides background trivia rather than causal proof of fractured loyalty.',
      'summarizing a calm opening breakfast fails to show the destructive consequences of secrecy.',
      'an ordinary coat-hanging stage direction carries no clear evidence of family estrangement.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '7.C', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A student writes: "In Act II, Jonas burns his brother\'s promissory note in the hearth." Which follow-up sentence best supplies analytical commentary rather than further plot summary?',
    answer: 'Burning the note frees both brothers from debt, redefining kinship as chosen grace',
    distractors: [
      'Immediately afterward, Jonas brushes ashes from his sleeve and walks out into the hallway',
      'A promissory note is a signed paper document stating that one person owes money to another',
      'This action occurs near the middle of the play right before the second intermission curtain falls',
    ],
    rationale: 'Interpreting the burned note as transforming kinship from transactional obligation into chosen grace explains why the plot action matters thematically.',
    wrongReasons: [
      'describing Jonas brushing ashes and walking out simply continues narrating plot sequence.',
      'defining a financial term explains vocabulary without interpreting the dramatic gesture.',
      'noting placement before intermission states staging logistics rather than thematic significance.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '7.B', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Which revision transforms the weak thesis "Setting is very important in the novel because the cold winter affects the characters" into an AP-level defensible claim?',
    answer: 'The relentless coastal winter mirrors the town\'s moral insularity, forcing outsiders either to conform to silence or risk exile',
    distractors: [
      'Setting is extremely significant throughout the novel because winter storms occur in multiple chapters',
      'The author describes snow, ice, and freezing wind repeatedly to establish a chilly mood',
      'Cold winter settings appear in many classic tragedies because harsh weather creates dramatic obstacles',
    ],
    rationale: 'Linking the winter setting to "moral insularity" and a concrete thematic dilemma (conformity versus exile) replaces vague importance with an arguable interpretation.',
    wrongReasons: [
      'substituting "extremely significant" and noting multiple storms still states no specific meaning.',
      'observing that snow creates a chilly mood states the obvious without interpretive depth.',
      'generalizing about classic tragedies fails to make a focused claim about this specific novel.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '7.D', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'When selecting textual evidence across a longer novel or play for a Literary Argument essay, which strategy best sustains a coherent line of reasoning?',
    answer: 'Trace two or three pivotal scenes showing how the tension develops, complicates, and resolves',
    distractors: [
      'Retell every chapter chronologically from page one so no plot detail is accidentally omitted',
      'Cite only one brief scene from Chapter 1 and spend three pages repeating its summary',
      'Compare the novel primarily to three unrelated television shows to prove broad appeal',
    ],
    rationale: 'Selecting purposeful moments across the work\'s arc demonstrates development and complexity while keeping every body paragraph anchored to the overarching thesis.',
    wrongReasons: [
      'chapter-by-chapter retelling crowds out analysis and collapses an argument into plot summary.',
      'relying solely on Chapter 1 ignores character evolution and yields repetitive commentary.',
      'drifting to unrelated shows replaces textual proof from the chosen literary work.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '7.E', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which transition sentence best advances a literary line of reasoning between a paragraph on a character\'s early idealism and a paragraph on her later compromise?',
    answer: 'Yet this idealism fractures once budget cuts pit Nora\'s candor against keeping the clinic open',
    distractors: [
      'Another important point in the novel happens later in Chapter 12 when Nora attends a meeting',
      'Secondly, Nora also changes her mind about several things because life becomes much harder',
      'Moving on to the next body paragraph, compromise is a major theme in modern literature',
    ],
    rationale: 'Using a contrastive pivot ("Yet") that echoes "fierce idealism" and specifies the causal pressure forcing compromise guides the reader smoothly along the essay\'s logical arc.',
    wrongReasons: [
      '"Another important point... happens later" signals mechanical chronology rather than analytical connection.',
      'vague phrasing ("several things... much harder") lacks textual specificity and interpretive precision.',
      'meta-commentary ("Moving on to the next body paragraph") breaks analytical flow with empty filler.',
    ],
  },
];

module.exports = { APELIT_ITEMS_U1_U3 };
