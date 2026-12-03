#!/usr/bin/env node
'use strict';

// Admissions Deepening Wave 1: 50 original text-accessible Digital SAT Reading & Writing items
// Domain 1 (Craft & Structure):            +13 [RW1.1:+5, RW1.2:+4, RW1.3:+4] -> 43 total
// Domain 2 (Information & Ideas):          +13 [RW2.1:+5, RW2.2:+4, RW2.3:+4] -> 43 total
// Domain 3 (Standard English Conventions): +12 [RW3.1:+4, RW3.2:+4, RW3.3:+4] -> 42 total
// Domain 4 (Expression of Ideas):          +12 [RW4.1:+4, RW4.2:+4, RW4.3:+4] -> 42 total

const it = (unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons) => ({
  unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons,
});

const DSAT_ITEMS_RW_WAVE1 = [
  // ================= DOMAIN 1: CRAFT AND STRUCTURE (+13) =================
  // RW1.1 Words in Context (+5)
  it(1, 'RW1.1', 'DSAT1', 'foundational', 'analyze',
    'While earlier coastal surveys assumed mangrove roots merely trapped loose silt, new core samples show the tangled networks actively _____ storm surges by absorbing wave energy before it reaches inland towns. Which choice completes the text with the most logical and precise word?',
    'attenuate',
    ['instigate', 'fabricate', 'emulate'],
    'Because the mangrove networks absorb wave energy and reduce storm-surge force before it reaches inland towns, "attenuate" (weaken or diminish in intensity) fits the scientific context precisely.',
    [
      'instigate means to provoke or stir up, which contradicts absorbing wave energy to calm surges.',
      'fabricate means to invent or manufacture, which does not describe reducing the force of ocean waves.',
      'emulate means to imitate a model, which makes no logical sense for roots calming storm surges.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'moderate', 'analyze',
    'Because eighteenth-century botanical illustrators worked from dried herbarium specimens shipped across oceans, their color plates occasionally remained _____ regarding petal hues that faded during transit. Which choice completes the text with the most logical and precise word?',
    'speculative',
    ['unanimous', 'compulsory', 'lucrative'],
    'Working from faded dried specimens forced illustrators to infer or guess original living petal colors, making "speculative" (based on conjecture rather than direct observation) the most precise choice.',
    [
      'unanimous means sharing full agreement among all people, which does not address missing pigment information.',
      'compulsory means required by rule or law, which has no logical connection to faded botanical petals.',
      'lucrative means producing high financial profit, which fails to address the uncertainty of petal color.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'moderate', 'analyze',
    'Critics once dismissed sculptor Ruth Asawa\'s looped-wire forms as fragile craft exercises, yet museum retrospectives now _____ her engineering mastery of tension, transparency, and spatial rhythm. Which choice completes the text?',
    'extol',
    ['impede', 'redact', 'confine'],
    '"Yet" contrasts earlier dismissal with strong modern praise for her engineering mastery, so "extol" (praise enthusiastically) completes the contrast accurately.',
    [
      'impede means to obstruct or slow down, which does not contrast with earlier critical dismissal.',
      'redact means to edit out or censor text, which cannot describe museum retrospectives honoring an artist.',
      'confine means to restrict within limits, contradicting the celebratory tone of modern retrospectives.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'challenging', 'analyze',
    'Rather than proposing a sweeping overhaul of municipal bus routes, transit planner Priya Nair offered a _____ adjustment—shifting three transfer times by four minutes—that cut missed connections in half. Which choice completes the text?',
    'modest',
    ['pervasive', 'belligerent', 'obsolete'],
    'Contrasting with "a sweeping overhaul," shifting three transfer times by four minutes is a small, restrained intervention, making "modest" the exact logical fit.',
    [
      'pervasive means spreading everywhere throughout a system, contradicting a tiny four-minute schedule tweak.',
      'belligerent means hostile or aggressive, which does not describe a practical timetable improvement.',
      'obsolete means outdated or no longer used, contradicting a fresh adjustment that halved missed connections.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'challenging', 'analyze',
    'Although paleoclimatologists initially suspected that a single volcanic winter explained the thirteenth-century harvest collapse, tree-ring records across four continents point to a more _____ interplay of drought, cooling, and shifting monsoons. Which choice completes the text?',
    'intricate',
    ['monotonous', 'negligible', 'capricious'],
    'Moving away from "a single volcanic winter" toward a multi-factor interaction of drought, cooling, and monsoons cues "intricate" (complexly interwoven).',
    [
      'monotonous means tediously uniform or repetitive, contradicting a complex multi-variable climatic interaction.',
      'negligible means too small to matter, contradicting factors severe enough to trigger a harvest collapse.',
      'capricious describes impulsive human whim rather than an interconnected physical climate system.',
    ]
  ),

  // RW1.2 Text Structure and Purpose (+4)
  it(1, 'RW1.2', 'DSAT1', 'moderate', 'analyze',
    'In 1924, astronomer Cecilia Payne-Gaposchkin analyzed stellar spectra and concluded that stars consist overwhelmingly of hydrogen and helium rather than the heavy metals found in Earth\'s crust. Senior reviewers initially urged her to label the result "almost certainly not real," yet within four years independent measurements confirmed her finding. What is the main purpose of the second sentence?',
    'To contrast initial skepticism from senior reviewers with rapid empirical confirmation',
    [
      'To prove that Earth\'s crust contains no metallic elements of scientific value',
      'To explain the optical wiring inside nineteenth-century observatory telescopes',
      'To argue that stellar spectroscopy was abandoned after 1928 due to errors',
    ],
    'The second sentence pairs early skepticism ("almost certainly not real") with prompt confirmation within four years, illustrating how empirical evidence overturned institutional doubt.',
    [
      'The passage notes Earth\'s crust contains heavy metals, contrasting it with hydrogen-rich stellar composition.',
      'No optical wiring or telescope hardware construction details appear anywhere in the two sentences.',
      'Independent spectroscopic measurements confirmed her work rather than prompting abandonment of spectroscopy.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'moderate', 'analyze',
    'Urban ecologists studying rooftop pollinator gardens in Chicago noticed that native bee diversity did not depend on roof height alone. A fifth-story roof planted solely with ornamental turf hosted three bee species, whereas a twelfth-story roof blooming with native milkweed and goldenrod sustained nineteen species. How does the second sentence function in the passage?',
    'It provides a concrete comparison illustrating that plant selection outweighs roof height',
    [
      'It retracts the opening claim by proving bees cannot fly higher than five stories',
      'It introduces a zoning ordinance banning ornamental grass across Illinois',
      'It defines the botanical life cycle of perennial goldenrod roots in winter',
    ],
    'Comparing a low turf roof (3 species) with a higher native-planted roof (19 species) directly substantiates the opening observation that height alone does not determine pollinator diversity.',
    [
      'Nineteen bee species thriving on a twelfth-story roof directly disproves any five-story flight ceiling.',
      'The text reports ecological field observations rather than citing municipal zoning laws.',
      'Milkweed and goldenrod are cited as floral food sources, without describing winter root biology.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'challenging', 'analyze',
    'Historians once portrayed early telegraph networks as purely commercial tools for stockbrokers and railroads. Closer inspection of regional dispatches, however, reveals that meteorologists quickly enlisted station operators across the Midwest to wire daily barometric readings, laying the groundwork for synchronized national weather maps. Which choice best describes the overall structure of the text?',
    'It notes a narrow conventional view and then broadens it with an overlooked scientific use',
    [
      'It summarizes two rival weather forecasts and declares one mathematically superior',
      'It traces the decline of steam locomotives after commercial aviation expanded',
      'It criticizes midwestern telegraph operators for refusing to send financial news',
    ],
    'The text opens with a narrow traditional view ("purely commercial tools") and uses "however" to expand that perspective by highlighting early meteorological weather-mapping networks.',
    [
      'No competing weather forecasts or mathematical forecast evaluations are presented in the passage.',
      'Railroads are mentioned briefly as commercial users, with zero discussion of aviation or locomotive decline.',
      'Operators cooperated with meteorologists alongside commerce rather than refusing financial dispatches.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'challenging', 'analyze',
    'When violinist Midori tests a restored Baroque bow, she first plays slow open-string scales in a resonant hall before attempting rapid spiccato passages. Only after hearing how the pernambuco stick responds at low tension does she judge whether its balance suits concert repertoire. What is the primary function of the passage?',
    'To describe the methodical sequence a performer uses to evaluate an instrument\'s response',
    [
      'To argue that modern carbon-fiber bows have made wooden bows obsolete',
      'To explain how Baroque composers wrote orchestral scores for brass instruments',
      'To discourage young musicians from practicing slow scales before concerts',
    ],
    'Both sentences trace a deliberate two-stage testing sequence—starting with slow open strings at low tension before rapid bowing—to evaluate balance and acoustic response.',
    [
      'Carbon-fiber bows are never mentioned, and the passage treats the pernambuco stick respectfully.',
      'The passage focuses on a solo violinist testing a bow rather than Baroque brass orchestration.',
      'Slow open-string scales are presented as a vital diagnostic first step, never discouraged.',
    ]
  ),

  // RW1.3 Cross-Text Connections (+4)
  it(1, 'RW1.3', 'DSAT1', 'moderate', 'evaluate',
    'Text 1: Sociologist Elena Gomez argues that pedestrian-only downtown plazas succeed mainly because removing cars lowers ambient noise, encouraging diners to linger outdoors. Text 2: Urban economist David Cho studied twelve newly pedestrianized streets and found foot traffic rose sharply only where plazas also added shaded benches and frequent transit stops near the perimeter. How would Cho (Text 2) most likely respond to Gomez (Text 1)?',
    'Quiet air alone rarely suffices unless seating and nearby transit make visiting convenient',
    [
      'Removing cars actually increases traffic noise and drives outdoor diners away',
      'Pedestrian plazas should eliminate all benches so walkers never pause in public',
      'Foot traffic rises identically whether or not public transit serves the district',
    ],
    'Text 2 qualifies Text 1\'s single-factor explanation: Cho\'s twelve-street study indicates pedestrianization boosts foot traffic reliably only when paired with shade, seating, and perimeter transit access.',
    [
      'Cho does not claim pedestrianization increases noise; he identifies additional design factors needed for success.',
      'Text 2 specifically identifies shaded benches as essential amenities supporting higher plaza foot traffic.',
      'Cho explicitly found that nearby frequent transit stops were decisive rather than irrelevant to foot traffic.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'moderate', 'evaluate',
    'Text 1: Literary scholar Marcus Bell contends that nineteenth-century serialized novels kept plots suspenseful mainly by ending every monthly installment on a sudden cliffhanger. Text 2: Archivist Hannah Osei examined reader letters from 1850s magazines and discovered that subscribers wrote most passionately about recurring comic side characters whose daily banter felt like welcoming old friends back each month. What key distinction separates Text 2 from Text 1?',
    'Text 2 emphasizes character familiarity as a major draw alongside or beyond plot cliffhangers',
    [
      'Text 2 argues that nineteenth-century readers never purchased monthly literary magazines',
      'Text 2 insists that cliffhangers were legally banned from Victorian periodicals',
      'Text 2 focuses exclusively on ancient epic poetry rather than serialized novels',
    ],
    'While Bell credits cliffhanger plot mechanics for serial engagement, Osei\'s archival letters highlight warm attachment to recurring characters as a primary driver of monthly reader loyalty.',
    [
      'Reader letters to 1850s magazines directly confirm active subscriber engagement with monthly periodicals.',
      'Osei points to an additional source of reader appeal rather than claiming any legal ban on cliffhangers.',
      'Both texts examine nineteenth-century serialized fiction in monthly magazines, not ancient epic verse.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'challenging', 'evaluate',
    'Text 1: Marine biologist Kenji Sato attributes recent oyster-reef rebounds in Chesapeake tributaries primarily to shell-recycling programs that give free-swimming larvae hard surfaces for attachment. Text 2: Hydrologist Nora Al-Mansoor notes that shell beds placed in low-oxygen dead zones failed to colonize, whereas identical shell beds in briskly circulating channels tripled juvenile oyster density within two summers. Based on the texts, both authors would most likely agree with which statement?',
    'Hard shell substrate supports oyster recovery when local water conditions allow larvae to survive',
    [
      'Recycling oyster shells never helps juvenile oysters attach in any tributary',
      'Low-oxygen dead zones produce the fastest oyster growth in Chesapeake waters',
      'Water circulation alone eliminates the biological need for attachment surfaces',
    ],
    'Sato emphasizes shell substrate for larval attachment and Al-Mansoor shows shell beds succeed dramatically ("tripled density") in well-oxygenated circulating channels, supporting their shared view that substrate plus healthy water drives recovery.',
    [
      'Text 2 confirms that shell beds tripled juvenile density in circulating channels rather than failing everywhere.',
      'Al-Mansoor explicitly reports that shell beds placed in low-oxygen dead zones failed to colonize.',
      'Text 2 tested identical shell beds in different waters rather than claiming oysters need no shell substrate.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'challenging', 'evaluate',
    'Text 1: Cognitive scientist Luis Morales maintains that handwritten lecture notes outperform typed notes because slower pen speed forces students to paraphrase ideas instead of transcribing verbatim. Text 2: Educational researcher Claire Bennett found that students typing on laptops achieved recall scores equal to handwriters whenever prompted to pause every five minutes and write a two-sentence summary in their own words. Which conclusion best synthesizes both texts?',
    'Active cognitive synthesis—not the writing medium itself—drives stronger recall during lectures',
    [
      'Typing verbatim at maximum speed always produces higher recall than paraphrasing',
      'Handwriting guarantees perfect exam performance even without reviewing lecture concepts',
      'Laptops prevent students from summarizing material in their own words under any condition',
    ],
    'Morales explains handwriting\'s benefit via forced paraphrasing, and Bennett shows typing matches handwriting once periodic own-words synthesis is added—indicating active mental processing is the shared mechanism.',
    [
      'Both texts emphasize own-words paraphrasing and synthesis rather than mindless verbatim transcription.',
      'Neither researcher claims handwriting guarantees perfection or replaces thoughtful comprehension.',
      'Bennett\'s findings directly demonstrate that laptop users achieve equal recall when prompted to summarize.',
    ]
  ),

  // ================= DOMAIN 2: INFORMATION AND IDEAS (+13) =================
  // RW2.1 Central Ideas and Details (+5)
  it(2, 'RW2.1', 'DSAT2', 'foundational', 'analyze',
    'In arid regions of Oman, historic "aflaj" gravity-fed irrigation channels transport mountain spring water kilometers underground before surfacing in terraced date groves. By keeping most of the channel below ground, engineers minimized daytime evaporation while distributing water shares by sundial timing. What is the main idea of the text?',
    'Oman\'s aflaj channels combine underground conservation with timed community water sharing',
    [
      'Modern electric pumps were required to dig Oman\'s historic mountain springs',
      'Date groves in Oman receive abundant daily rainfall throughout the summer',
      'Underground channels increase daytime evaporation compared with open reservoirs',
    ],
    'The passage highlights how aflaj engineering solves desert water scarcity by using gravity-fed underground conduits to limit evaporation and sundial-timed allocation to share water fairly.',
    [
      'The text explicitly specifies gravity-fed historic channels rather than modern electric pumping systems.',
      'The passage describes arid regions relying on mountain springs, not abundant summer rainfall.',
      'Keeping channels below ground is credited specifically with minimizing, not increasing, daytime evaporation.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'foundational', 'analyze',
    'Archival maps of nineteenth-century Boston show that Back Bay was not originally dry land but a shallow tidal marsh. Over nearly four decades, steam-powered gravel trains hauled fill from suburban hills to create level residential blocks lined with tree-shaded boulevards. According to the text, how was Back Bay transformed into a residential neighborhood?',
    'Crews transported suburban gravel by train for decades to fill in a tidal marsh',
    [
      'Natural earthquakes uplifted the harbor floor overnight without human labor',
      'Architects built floating wooden barges anchored permanently in deep ocean water',
      'City planners drained an inland mountain lake to irrigate suburban orchards',
    ],
    'The text directly states that over nearly four decades, steam-powered gravel trains brought fill from suburban hills to convert the shallow tidal marsh into level residential blocks.',
    [
      'The transformation resulted from nearly forty years of engineered landfill hauling, not sudden earthquakes.',
      'Residents lived on level filled land with boulevards rather than floating ocean barges.',
      'The original feature was a coastal tidal marsh filled with gravel, not a drained mountain lake.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'moderate', 'analyze',
    'Acousticians analyzing Stradivarius violins found that maple backs cut from trees grown during Europe\'s cool seventeenth-century climate exhibited unusually uniform annual growth rings. Combined with mineral-rich wood treatments that prevented fungal decay, this even grain density helped top plates vibrate cleanly across upper harmonics. What central explanation does the passage offer?',
    'Even wood growth rings and mineral treatments contributed to the violins\' clear acoustic vibration',
    [
      'Stradivarius violins sound resonant strictly because modern strings are made of steel',
      'Fungal decay inside maple wood improves upper-harmonic clarity over several centuries',
      'Seventeenth-century violin makers avoided maple and carved entire instruments from pine bark',
    ],
    'The passage links two physical factors—uniform annual growth rings from a cool climate and antifungal mineral treatments—to clean vibrational clarity across upper harmonics.',
    [
      'Modern steel strings are never mentioned; the passage examines seventeenth-century wood structure and treatments.',
      'The text explains that mineral treatments prevented fungal decay rather than crediting decay for good tone.',
      'The passage explicitly identifies maple backs with uniform growth rings rather than pine bark.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'moderate', 'analyze',
    'When library directors in Portland replaced overdue-book fines with automatic renewals and email reminders, the return rate for long-overdue children\'s books actually rose by 21 percent. Staff reported that families who had previously avoided branches out of embarrassment over unpaid balances resumed checking out weekly reading stacks. Which claim is best supported by the text?',
    'Removing late fines encouraged previously hesitant families to return books and reuse libraries',
    [
      'Eliminating fines caused most Portland borrowers to keep library books permanently',
      'Automatic renewals applied exclusively to adult reference encyclopedias',
      'Library staff discontinued all email notifications after fines were eliminated',
    ],
    'The passage explicitly connects fine elimination to a 21 percent rise in returns of long-overdue children\'s books and renewed weekly visits from families previously deterred by fee embarrassment.',
    [
      'A 21 percent increase in long-overdue returns contradicts claims that patrons kept books permanently.',
      'The passage specifically cites children\'s books and family weekly reading stacks, not adult encyclopedias.',
      'Email reminders were paired directly with automatic renewals as part of the new return policy.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'challenging', 'analyze',
    'Although honeybee waggle dances famously encode the direction and distance of nectar patches, behavioral trials show that inexperienced foragers initially make clumsy angular errors. Only after observing veteran dancers inside the hive before their first flights do young bees align dance angles accurately with solar azimuth. What nuance does the text introduce about waggle dancing?',
    'While the dance capacity is innate, social observation of veteran bees refines its accuracy',
    [
      'Honeybees cannot dance at all unless trained individually by human beekeepers',
      'Solar azimuth plays no role in how veteran bees orient nectar directions',
      'Young foragers always communicate distance more accurately than experienced bees',
    ],
    'The text qualifies the classic instinct view: young bees possess the dance behavior but need social learning from veteran hive dancers to calibrate angular precision accurately.',
    [
      'Foragers learn precision from veteran bees inside the hive, not from human beekeepers.',
      'The final sentence explicitly states that refined dances align accurately with solar azimuth.',
      'Inexperienced bees initially make angular errors until guided by observing experienced dancers.',
    ]
  ),

  // RW2.2 Command of Evidence (+4)
  it(2, 'RW2.2', 'DSAT2', 'moderate', 'evaluate',
    'Agronomists tested three cover crops across identical silt-loam plots to see which reduced winter topsoil erosion most effectively: Bare Control lost 4.8 tons/acre, Winter Rye lost 0.6 tons/acre, Crimson Clover lost 1.4 tons/acre, and Radish lost 2.1 tons/acre. A farm advisor claims that fibrous-rooted winter rye protects winter topsoil more than twice as effectively as any other tested cover crop. Which data comparison directly supports the advisor\'s claim?',
    'Winter Rye (0.6 tons/acre) had less than half the loss of the next-lowest crop, Crimson Clover (1.4)',
    [
      'Bare Control lost 4.8 tons/acre while Radish plots lost 2.1 tons/acre across the exact same winter trial',
      'Crimson Clover lost 1.4 tons/acre, which remained lower than the 2.1 tons/acre lost by Radish plots',
      'All four experimental plots were planted on identical silt-loam soils before winter rainstorms began',
    ],
    'Comparing Winter Rye (0.6) against the second-best cover crop Crimson Clover (1.4, which is 2.33× higher) directly verifies that Winter Rye cut soil loss more than twice as effectively as every other cover crop.',
    [
      'Comparing Bare Control to Radish omits Winter Rye completely and cannot verify its relative superiority.',
      'Comparing Crimson Clover to Radish never references Winter Rye\'s 0.6 tons/acre performance.',
      'Matching soil type establishes experimental control but provides zero erosion figures comparing cover crops.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'moderate', 'evaluate',
    'Biographer Sonia Patel argues that painter Georgia O\'Keeffe deliberately simplified desert bone motifs not to evoke morbid decay, but to celebrate stark formal clarity and endurance. Which quotation from O\'Keeffe\'s own letters would most directly support Patel\'s argument?',
    '"The bones cut sharply to the center of something keenly alive on the vast, empty desert."',
    [
      '"I shipped four wooden crates of canvas stretchers to New York before the autumn exhibition opened."',
      '"Afternoon desert winds blew fine red dust across my porch steps every single week in April."',
      '"Several gallery dealers asked whether desert landscapes sold faster than still lifes in winter."',
    ],
    'Describing desert bones as cutting sharply to something "keenly alive" directly confirms Patel\'s claim that O\'Keeffe saw vitality and formal clarity rather than morbid decay in those forms.',
    [
      'Shipping canvas crates is purely logistical and says nothing about the meaning of bone motifs.',
      'Describing afternoon dust mentions desert weather without addressing how O\'Keeffe interpreted bones.',
      'Reporting dealer sales questions concerns the art market rather than O\'Keeffe\'s aesthetic philosophy.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'challenging', 'evaluate',
    'A municipal energy audit tracked four elementary schools after installing cool white reflective roofs: Oak School cut July AC kWh by 18% (unshaded roof), Pine School cut AC kWh by 16% (unshaded roof), Cedar School cut AC kWh by 3% (heavily tree-shaded roof), and Maple School cut AC kWh by 19% (unshaded roof). Which finding from the audit most directly explains why reflective roofs yield smaller savings on some buildings?',
    'Tree-shaded Cedar School saw only a 3% AC drop, compared with 16%–19% on the three unshaded roofs',
    [
      'Maple School achieved the highest total percentage reduction in July cooling electricity at 19 percent',
      'Oak School and Pine School both operated on identical summer air-conditioning maintenance schedules',
      'All four elementary schools replaced dark asphalt roof shingles during the same spring break window',
    ],
    'Contrasting heavily shaded Cedar School (3% reduction) with the three sun-exposed roofs (16%–19%) directly demonstrates that existing tree shade leaves far less direct solar heat for white paint to reflect.',
    [
      'Citing Maple School\'s 19% savings alone does not explain why another building saved far less.',
      'Shared summer maintenance schedules cannot account for a sharp 15-point drop at Cedar School.',
      'Simultaneous spring installation confirms timing consistency without explaining Cedar School\'s small savings.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'challenging', 'evaluate',
    'Archaeologists hypothesized that a Bronze Age copper-smelting village in Cyprus imported timber from distant coastal forests once nearby pine hills were depleted. Which discovery at the village\'s slag heaps would most directly support this hypothesis?',
    'Upper, younger furnace layers contain charcoal from lowland oak species native only to distant coastal plains',
    [
      'Copper ingots unearthed in the village weigh between twenty and twenty-five kilograms each',
      'Early hearth layers contain charred olive pits from trees grown inside village courtyards',
      'Ceramic storage jars near the harbor bear painted geometric wave patterns',
    ],
    'Finding charcoal from distant coastal oak species specifically in the later, upper smelting layers directly confirms a shift to imported distant fuel after local pine was exhausted.',
    [
      'Ingot weight reflects smelting output and trade standardization rather than where furnace timber grew.',
      'Early village olive pits reflect local food consumption rather than later imported smelting timber.',
      'Decorative wave motifs on pottery give no botanical evidence about furnace wood provenance.',
    ]
  ),

  // RW2.3 Logical Inferences (+4)
  it(2, 'RW2.3', 'DSAT2', 'moderate', 'evaluate',
    'Marine acousticians found that humpback whale songs recorded off eastern Australia rapidly adopt new vocal phrases introduced by migrating whales from western Australia, yet populations in the North Atlantic—separated by continents—never adopt those Pacific phrases. Researchers therefore conclude that _____. Which choice most logically completes the text?',
    'song changes spread through direct acoustic contact among overlapping pods rather than genetics alone',
    [
      'North Atlantic humpback whales are anatomically incapable of producing underwater vocalizations today',
      'eastern Australian humpback whales routinely ignore acoustic signals produced by nearby migrating pods',
      'ocean water temperature alone determines every melody sung in both the Pacific and Atlantic basins',
    ],
    'Rapid adoption where populations meet (east/west Australia) paired with zero adoption across continental barriers (North Atlantic) logically points to cultural transmission through direct acoustic contact.',
    [
      'North Atlantic humpbacks sing their own distinct songs; they simply do not share Pacific phrases.',
      'Eastern Australian whales rapidly adopt western Australian phrases, showing active listening rather than ignoring.',
      'If temperature alone drove songs, isolated oceans with similar temperatures would spontaneously converge.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'moderate', 'evaluate',
    'In a controlled trial of museum audio guides, visitors given a 90-second story about a single painter\'s material dilemma lingered 45 seconds longer in front of the canvas than visitors given a 90-second list of biographical dates. Because both recordings lasted identically long and were narrated by the same voice, curators inferred that _____. Which choice most logically completes the text?',
    'stories about artistic choices hold visual attention longer than chronological fact lists',
    [
      'longer museum audio recordings automatically bore visitors regardless of their narrative topic',
      'the narrator\'s vocal pitch shifted dramatically between the two recorded museum gallery guides',
      'museum visitors always prefer reading printed wall labels over listening to any audio guide',
    ],
    'Holding duration (90 seconds) and narrator voice constant isolates content structure as the causal factor behind the 45-second increase in viewing engagement.',
    [
      'Both recordings had the exact same 90-second length, so duration could not explain the difference.',
      'The passage explicitly states that both guides were narrated by the exact same voice.',
      'No printed wall-biography comparison group was included in this controlled audio-guide trial.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'challenging', 'evaluate',
    'Paleontologists studying amber-preserved beetles from Myanmar noticed specialized pollen-collecting hairs on specimens dated to 99 million years ago, millions of years before fossil bees appear abundantly in the rock record. This finding suggests that _____. Which choice most logically completes the text?',
    'insect pollination of early flowering plants began well before bees became dominant pollinators',
    [
      'early flowering plants remained completely unpollinated until modern social honeybees evolved',
      'ancient tree-resin amber preservation destroys all microscopic hairs on fossilized insect legs',
      'pollen beetles replaced bees worldwide after every fossil bee went extinct 99 million years ago',
    ],
    'Specialized pollen-collecting anatomy on 99-million-year-old beetles predating abundant bee fossils logically indicates earlier insect pollination lineages were already active alongside early angiosperms.',
    [
      'Pollen-bearing beetles directly show pollination occurred well before abundant bee fossils appeared.',
      'The very discovery of intact pollen-collecting hairs proves amber preserved those microscopic structures clearly.',
      'Bees appeared abundantly AFTER the 99-million-year-old beetles rather than going extinct beforehand.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'challenging', 'evaluate',
    'When a regional commuter rail line reduced off-peak fares by 40 percent without changing rush-hour ticket prices, midday ridership jumped 34 percent while crowded 8 a.m. trains saw a 9 percent drop in standing passengers. Transit analysts concluded that _____. Which choice most logically completes the text?',
    'off-peak discounts can shift flexible riders out of rush hour, easing crowding without extra trains',
    [
      'raising rush-hour rail ticket prices by 40 percent is the sole way to attract midday riders',
      'no regional commuters possess flexible schedules permitting travel outside 8 a.m. peak windows',
      'lowering midday fares reduced overall daily passenger counts across the entire commuter rail line',
    ],
    'A simultaneous 34% midday surge and 9% peak-crowding drop after cutting only off-peak fares shows that discount pricing successfully migrates flexible riders out of peak trains.',
    [
      'Rush-hour ticket prices remained unchanged; the shift was achieved strictly through off-peak discounts.',
      'A 9% drop in peak standing riders paired with a 34% midday surge confirms many riders shifted times.',
      'Midday ridership jumped sharply by 34% while peak crowding eased moderately, showing strong ridership gain.',
    ]
  ),

  // ================= DOMAIN 3: STANDARD ENGLISH CONVENTIONS (+12) =================
  // RW3.1 Clause Boundaries & Punctuation (+4)
  it(3, 'RW3.1', 'DSAT3', 'foundational', 'apply',
    'Botanist George Washington Carver developed more than three hundred practical uses for _____ his crop-rotation bulletins helped restore nitrogen-depleted soils across the American South. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'peanuts; in addition,',
    ['peanuts, in addition,', 'peanuts in addition', 'peanuts, moreover'],
    'Two independent clauses cannot be joined by a comma and a conjunctive adverb alone (comma splice); a semicolon followed by "in addition," cleanly separates the two complete thoughts.',
    [
      'Using a comma before "in addition," creates a comma splice between two independent clauses.',
      'Omitting all punctuation fuses two independent clauses into a run-on sentence.',
      'A comma before the conjunctive adverb "moreover" still creates an ungrammatical comma splice.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'moderate', 'apply',
    'To test whether acoustic panels improved classroom speech clarity, engineers measured three _____ reverberation time, background decibel floor, and consonant recognition accuracy. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'variables:',
    ['variables;', 'variables, which were;', 'variables'],
    'Because the opening clause is complete ("engineers measured three variables") and introduces an explanatory list of three items, a colon is the standard punctuation mark.',
    [
      'A semicolon must separate two independent clauses rather than introducing a list of noun phrases.',
      'Placing a semicolon after "which were" leaves a fragment before the list and misuses semicolon boundaries.',
      'Omitting punctuation runs the noun "variables" directly into the explanatory list without separation.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'moderate', 'apply',
    'Completed in 1937 across a notoriously foggy Pacific strait, the Golden Gate _____ spans 4,200 feet between its twin Art Deco steel towers. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'Bridge—painted in a warm rust hue called International Orange—',
    ['Bridge, painted in a warm rust hue called International Orange—', 'Bridge—painted in a warm rust hue called International Orange,', 'Bridge painted in a warm rust hue called International Orange,'],
    'A nonessential interrupting modifier inserted between subject ("the Golden Gate Bridge") and verb ("spans") requires matched punctuation on both sides—here a pair of em dashes.',
    [
      'Pairing an opening comma with a closing em dash violates the rule of matched punctuation around an aside.',
      'Opening with an em dash and closing with a comma mismatches the boundary markers around the modifier.',
      'Placing only a single closing comma splits the subject from its verb without an opening delimiter.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'challenging', 'apply',
    'Although alpine glaciers cover less than two percent of Switzerland\'s total land _____ meltwater sustains hydroelectric turbines and summer river flow far downstream. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'area, their',
    ['area; their', 'area. Their', 'area their'],
    'The opening clause begins with the subordinating conjunction "Although," making it a dependent clause that must attach to the following independent clause with a comma rather than a period or semicolon.',
    [
      'A semicolon cannot follow a dependent "Although" clause because it leaves an unattached fragment.',
      'A period turns the opening "Although" clause into a standalone sentence fragment.',
      'Omitting the comma after a long introductory dependent clause blurs the boundary before the main subject.',
    ]
  ),

  // RW3.2 Verb Tense, Agreement & Pronouns (+4)
  it(3, 'RW3.2', 'DSAT3', 'foundational', 'apply',
    'A detailed catalog of lunar craters, along with high-resolution elevation maps compiled by three orbital probes, _____ freely accessible on the planetary archive website. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'remains',
    ['remain', 'have remained', 'are remaining'],
    'The grammatical head subject is singular ("A detailed catalog"); prepositional phrases ("of lunar craters, along with high-resolution elevation maps...") do not make the subject plural, so singular "remains" agrees.',
    [
      'Plural "remain" wrongly agrees with the nearby plural nouns "maps" and "probes" rather than singular "catalog."',
      'Plural "have remained" disagrees in number with the singular subject "A detailed catalog."',
      'Plural progressive "are remaining" mismatches singular "catalog" and sounds nonidiomatic for an archive state.',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'moderate', 'apply',
    'Neither the lead structural engineer nor the two municipal bridge inspectors _____ any hairline cracks along the newly poured concrete piers during yesterday\'s walkthrough. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'observed',
    ['observes', 'will observe', 'has observed'],
    'The time marker "during yesterday\'s walkthrough" calls for simple past tense ("observed"), which cleanly agrees with the compound "neither ... nor" subject in past time.',
    [
      'Present tense "observes" clashes with the completed past time marker "yesterday\'s walkthrough."',
      'Future tense "will observe" contradicts an inspection already finished yesterday.',
      'Singular present perfect "has observed" clashes both with plural nearer subject "inspectors" and specific past "yesterday."',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'moderate', 'apply',
    'When marine biologists tag juvenile sea turtles with lightweight satellite transmitters, each device logs dive depth and water temperature until _____ battery expires roughly fourteen months later. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'its',
    ['their', 'it\'s', 'they\'re'],
    'The antecedent is singular "each device," requiring the singular possessive determiner "its" (without an apostrophe).',
    [
      'Plural "their" disagrees in number with the explicitly singular antecedent "each device."',
      '"It\'s" is the contraction of "it is" or "it has," not the possessive determiner modifying "battery."',
      '"They\'re" is the plural contraction of "they are," which is neither possessive nor singular.',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'challenging', 'apply',
    'Among the archival manuscripts donated to the conservatory last spring _____ two previously uncataloged cello sonatas annotated in the composer\'s own hand. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'were',
    ['was', 'is', 'has been'],
    'This sentence uses inverted word order beginning with a prepositional phrase ("Among the archival manuscripts..."); the true subject follows the verb and is plural ("two previously uncataloged cello sonatas"), requiring plural past "were."',
    [
      'Singular "was" disagrees with the true plural subject "two previously uncataloged cello sonatas."',
      'Singular present "is" disagrees both with plural "sonatas" and the past context "donated ... last spring."',
      'Singular "has been" fails to agree in number with the plural subject "two ... cello sonatas."',
    ]
  ),

  // RW3.3 Modifiers, Parallelism & Possessives (+4)
  it(3, 'RW3.3', 'DSAT3', 'foundational', 'apply',
    'Peering carefully through the calibrated refractor telescope, _____ noted a faint ring of dust encircling the newly discovered exoplanet. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'astronomer Maya Lin',
    ['a detailed star chart', 'the observatory\'s dome', 'the cold night air'],
    'The introductory participial phrase "Peering carefully through the calibrated refractor telescope" must immediately precede the person actually peering—"astronomer Maya Lin"—to avoid a dangling modifier.',
    [
      'A star chart cannot peer through a telescope, creating an illogical dangling modifier.',
      'An observatory dome is an inanimate structure and cannot actively peer through an eyepiece.',
      'Cold night air cannot look through a telescope or record astronomical observations.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'moderate', 'apply',
    'To keep community trail networks safe after heavy spring rains, park volunteers clear fallen branches, repair wooden footbridges, and _____ eroded switchbacks with crushed gravel. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'stabilize',
    ['stabilizing', 'to stabilize', 'they stabilize'],
    'Parallel structure in the three-verb predicate ("clear ..., repair ..., and _____") requires a bare base-form verb ("stabilize") matching "clear" and "repair."',
    [
      'The participle "stabilizing" breaks parallel verb form with base verbs "clear" and "repair."',
      'Inserting the infinitive "to stabilize" disrupts the smooth parallel series of bare verbs.',
      'Adding a repeated subject "they stabilize" turns the third list item into a jarring independent clause.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'moderate', 'apply',
    'During the biennial symposium, the _____ keynote address examined how coastal architects design flood-resilient timber libraries. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'organization\'s',
    ['organizations', 'organizations\'s', 'organization'],
    'Because a single sponsoring organization possesses the keynote address in this clause, Standard English requires the singular possessive form "organization\'s" before the noun phrase.',
    [
      'Plain plural "organizations" lacks the possessive apostrophe needed to modify "keynote address."',
      '"Organizations\'s" is nonstandard for a regular plural noun ending in -s (which would be "organizations\'").',
      'Uninflected "organization" misses the possessive marker required after "the" before "keynote address."',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'challenging', 'apply',
    'Unlike the clay bricks of early Mesopotamian granaries, which weathered rapidly during heavy floods, _____ could harden underwater into durable harbor piers. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'ancient Roman volcanic-ash concrete',
    ['ancient Roman engineers mixing volcanic ash', 'harbors built during ancient Roman rule', 'mixing volcanic ash in ancient Rome'],
    'Logical comparison after "Unlike the clay bricks..." requires comparing like to like—a building material ("ancient Roman volcanic-ash concrete") rather than people, harbors, or an activity.',
    [
      'Comparing clay bricks to Roman engineers creates a faulty comparison between a material and people.',
      'Comparing clay bricks to entire harbors mismatches a material against completed coastal facilities.',
      'Comparing clay bricks to the gerund action "mixing volcanic ash" breaks parallel entity comparison.',
    ]
  ),

  // ================= DOMAIN 4: EXPRESSION OF IDEAS (+12) =================
  // RW4.1 Rhetorical Synthesis from Research Notes (+4)
  it(4, 'RW4.1', 'DSAT3', 'moderate', 'evaluate',
    'While researching historic bridges, a student took these notes: (1) The Pont du Gard in southern France is a Roman aqueduct bridge completed around 19 BCE. (2) It spans the Gardon River with three stacked tiers of limestone arches. (3) Its builders cut each limestone block so precisely that the entire structure stands without mortar. (4) It carried roughly 40,000 cubic meters of fresh spring water daily to the city of Nîmes. The student wants to emphasize the engineering precision that allows the bridge to stand. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
    'Built around 19 BCE without mortar, the Pont du Gard remains standing thanks to the exact stone-cutting of its three limestone arch tiers.',
    [
      'Completed around 19 BCE in southern France, the Pont du Gard delivered roughly 40,000 cubic meters of spring water each day to Nîmes.',
      'Spanning the Gardon River in southern France, the Roman aqueduct bridge known as the Pont du Gard is an ancient landmark.',
      'The city of Nîmes depended on spring water carried daily across the Gardon River by a Roman aqueduct.',
    ],
    'Only the correct choice specifically highlights the mortarless precision stone-cutting of the three limestone tiers—directly fulfilling the stated goal of emphasizing engineering precision.',
    [
      'Focusing on daily water volume to Nîmes highlights delivery capacity rather than the structural stone-cutting precision.',
      'Noting its location and landmark status omits the mortarless precision masonry requested by the goal.',
      'Summarizing Nîmes\'s water supply ignores how the bridge\'s precisely fitted limestone blocks stand without mortar.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'moderate', 'evaluate',
    'A student researching urban trees recorded these notes: (1) Street trees lower summer pavement temperatures through leaf shade and transpiration. (2) In a 2023 Phoenix study, tree-lined sidewalks measured up to 11°C cooler than adjacent unshaded asphalt. (3) Native palo verde and mesquite trees thrive in Phoenix with minimal supplemental irrigation. (4) Planting drought-adapted native species lowers municipal water bills compared with non-native ornamental trees. The student wants to highlight why Phoenix favors native species over non-native ornamental trees. Which choice best accomplishes this goal?',
    'Phoenix favors native palo verde and mesquite because they need minimal irrigation and cut water bills versus non-native trees.',
    [
      'In a 2023 Phoenix study, sidewalks shaded by urban street trees measured up to 11°C cooler than nearby unshaded desert asphalt.',
      'Street trees across hot urban districts reduce summer pavement temperatures through both overhead canopy shade and transpiration.',
      'Native palo verde and mesquite trees grow naturally across the Phoenix basin alongside paved municipal sidewalks and roadways.',
    ],
    'This option directly contrasts drought-adapted native species (palo verde, mesquite) with non-native ornamentals by citing minimal irrigation needs and lower municipal water bills.',
    [
      'Citing the 11°C cooling measurement highlights shade benefits without comparing native and non-native tree water use.',
      'Explaining general canopy cooling omits the specific comparison between native and non-native species.',
      'Stating where native trees grow fails to explain why Phoenix favors them over non-native ornamentals.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'challenging', 'evaluate',
    'A student studying deep-sea biology took these notes: (1) Hydrothermal vents release mineral-rich water heated above 350°C along mid-ocean ridges. (2) Sunlight never reaches these ocean-floor ecosystems, located more than 2,000 meters deep. (3) Giant tube worms lack mouths and digestive tracts entirely. (4) Symbiotic bacteria living inside the worms\' tissues convert hydrogen sulfide from vent water into organic nutrients through chemosynthesis. The student wants to explain how giant tube worms obtain nourishment without sunlight or a digestive tract. Which choice best accomplishes this goal?',
    'Without sunlight or digestive tracts, giant tube worms rely on internal symbiotic bacteria that make nutrients via chemosynthesis.',
    [
      'Hydrothermal vents along mid-ocean ridges continuously release mineral-rich water heated above 350°C at depths past 2,000 meters.',
      'Located more than 2,000 meters below the sunlit ocean surface, deep hydrothermal vent habitats remain in complete darkness year-round.',
      'Giant tube worms are deep-sea marine invertebrates thriving near hot mineral-rich vents despite lacking mouths or digestive organs.',
    ],
    'This synthesis directly connects the absence of sunlight and digestive organs to the specific biological solution: internal symbiotic bacteria converting hydrogen sulfide into nutrients via chemosynthesis.',
    [
      'Describing vent temperature and depth omits tube worms and their symbiotic chemosynthetic nutrition completely.',
      'Noting deep darkness alone never explains how giant tube worms actually obtain food.',
      'Mentioning the worms lack mouths states the puzzle without explaining the bacterial chemosynthesis solution.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'challenging', 'evaluate',
    'A student researching early photography took these notes: (1) Louis Daguerre unveiled the daguerreotype in 1839, producing a crisp, one-of-a-kind image on a silver-plated copper sheet. (2) William Henry Fox Talbot introduced the calotype in 1841, using a translucent paper negative. (3) Because calotypes used a negative, photographers could print dozens of positive paper copies from one exposure. (4) Early calotypes appeared softer in detail than metal daguerreotypes. The student wants to contrast a key practical advantage of Talbot\'s calotype with Daguerre\'s daguerreotype. Which choice best accomplishes this goal?',
    'Unlike Daguerre\'s one-of-a-kind metal daguerreotype, Talbot\'s paper-negative calotype allowed multiple positive prints from one shot.',
    [
      'Both Louis Daguerre and William Henry Fox Talbot unveiled pioneering early photographic processes across Europe between 1839 and 1841.',
      'Louis Daguerre\'s 1839 daguerreotype captured remarkably sharp visual detail directly onto polished silver-plated copper metal sheets.',
      'Early calotype photographs printed on translucent paper in 1841 displayed noticeably softer visual detail than metallic daguerreotypes.',
    ],
    'This choice explicitly contrasts Daguerre\'s one-of-a-kind metal plate with Talbot\'s reproducible paper negative, directly satisfying the prompt\'s goal of contrasting a practical advantage.',
    [
      'Grouping both inventors by date states a similarity without contrasting the reproducibility advantage.',
      'Describing daguerreotype sharpness mentions Daguerre alone and omits Talbot\'s calotype advantage.',
      'Highlighting calotypes\' softer detail focuses on a drawback rather than their practical multi-print advantage.',
    ]
  ),

  // RW4.2 Logical Transitions (+4)
  it(4, 'RW4.2', 'DSAT3', 'foundational', 'analyze',
    'Acoustic engineers expected the renovated concert hall\'s plush new seat cushions to dampen bass resonance excessively. _____ post-renovation measurements showed warm, balanced low-frequency acoustics throughout every balcony row. Which choice completes the text with the most logical transition?',
    'However,',
    ['Therefore,', 'For instance,', 'Likewise,'],
    'The first sentence states an expectation of excessive damping, while the second reports the opposite outcome (warm, balanced low frequencies), requiring the contrast transition "However."',
    [
      '"Therefore" signals a logical consequence, contradicting the unexpected positive acoustic measurement.',
      '"For instance" introduces a supporting example rather than reversing the engineers\' initial worry.',
      '"Likewise" signals parallel similarity instead of contrasting expectation with actual test results.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'moderate', 'analyze',
    'Permafrost soils across northern Alaska lock away vast stores of ancient plant carbon in frozen ground. _____ when rising Arctic temperatures thaw those layers, soil microbes awaken and release carbon dioxide and methane into the atmosphere. Which choice completes the text with the most logical transition?',
    'Consequently,',
    ['Nevertheless,', 'In contrast,', 'Alternatively,'],
    'Because thawing releases the carbon stored in the previously frozen soil described in sentence one, the cause-and-effect transition "Consequently" links the two statements cleanly.',
    [
      '"Nevertheless" signals concession or opposition, which does not match a direct physical cause-and-effect sequence.',
      '"In contrast" compares two static opposites rather than showing the direct result of thawing stored carbon.',
      '"Alternatively" offers a separate option or choice rather than an environmental consequence.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'moderate', 'analyze',
    'To cut food waste, several university dining halls removed cafeteria trays so diners would take only what they could finish. _____ campus kitchens began donating untouched surplus entrees to neighborhood food pantries each evening. Which choice completes the text with the most logical transition?',
    'In addition,',
    ['On the contrary,', 'Instead,', 'Regardless,'],
    'Trayless dining and evening pantry donations are two complementary anti-waste measures working side by side, calling for the additive transition "In addition."',
    [
      '"On the contrary" denies the first statement, whereas both waste-reduction programs ran cooperatively.',
      '"Instead" implies donations replaced tray removal rather than supplementing it.',
      '"Regardless" implies the second action happened despite an obstacle in the first sentence.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'challenging', 'analyze',
    'Many classic cookbooks advise searing meat over high heat to "seal in juices" by creating a waterproof crust. _____ food-science experiments measuring cooked weight show that seared cuts actually lose slightly more moisture than gently roasted cuts, though browning adds rich flavor compounds. Which choice completes the text with the most logical transition?',
    'In fact,',
    ['Accordingly,', 'Similarly,', 'Meanwhile,'],
    'The second sentence directly corrects a widespread culinary misconception stated in sentence one with empirical evidence, making the emphatic corrective transition "In fact" the best fit.',
    [
      '"Accordingly" implies the experiment confirmed the cookbook myth rather than disproving it.',
      '"Similarly" signals agreement between cookbooks and lab tests instead of correcting the myth.',
      '"Meanwhile" indicates simultaneous unrelated timing rather than correcting a mistaken physical claim.',
    ]
  ),

  // RW4.3 Precision, Concision & Cohesion (+4)
  it(4, 'RW4.3', 'DSAT3', 'foundational', 'apply',
    'To make public bus maps easier for first-time riders to scan quickly, graphic designers removed redundant decorative borders and _____. Which choice most concisely and precisely completes the sentence?',
    'enlarged transfer-station labels',
    [
      'made the printed text labels for every transfer station significantly larger in physical visual size',
      'proceeded to engage in the process of increasing transfer-station label sizing',
      'did an enlargement of the transfer stations and their printed labels',
    ],
    '"Enlarged transfer-station labels" pairs cleanly in concise parallel structure with "removed redundant decorative borders" while eliminating wordy filler.',
    [
      '"Significantly larger in physical visual size" piles up redundant modifiers that bloat the sentence.',
      '"Proceeded to engage in the process of increasing" buries a simple verb under seven empty filler words.',
      '"Did an enlargement of" uses a weak dummy verb ("did") instead of the crisp active verb "enlarged."',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'moderate', 'analyze',
    'Draft sentence: "Every single annual year, monarch butterflies migrate southward across the continent to overwinter in high-elevation Mexican fir forests." Which revision eliminates redundancy while preserving the exact meaning?',
    'Every year, monarch butterflies migrate southward across the continent to overwinter in high-elevation Mexican fir forests.',
    [
      'Monarch butterflies sometimes fly randomly across northern forests whenever winter air temperatures fluctuate suddenly.',
      'Every single annual year in recorded history, monarch butterflies always migrate southward to high-elevation fir forests.',
      'Annual monarch butterflies live exclusively inside high-elevation Mexican fir forests throughout all four calendar seasons.',
    ],
    '"Every single annual year" repeats the same frequency idea three times ("every," "single," "annual"); trimming it to "Every year" keeps full precision cleanly.',
    [
      'Replacing regular southward migration with "randomly" distorts the factual biological meaning of the draft.',
      'Adding "in recorded history" and "always" increases wordiness instead of eliminating the opening redundancy.',
      'Claiming monarchs stay in Mexico year-round directly contradicts their continental migration.',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'moderate', 'apply',
    'In a formal grant report summarizing solar microgrid reliability during winter storms, which phrasing best maintains an objective, precise academic register?',
    'Battery storage sustained clinic refrigeration continuously for 38 hours after grid power failed.',
    [
      'Our awesome battery bank totally crushed the winter storm and kept clinic fridges humming!',
      'The batteries kinda kept stuff cold inside the clinic for basically a couple of days.',
      'Clinic refrigeration was maintained by batteries that did a super fantastic job during the blackout.',
    ],
    'Objective technical reports rely on concrete verbs ("sustained"), exact metrics ("38 hours"), and neutral tone without slang or exclamation marks.',
    [
      'Casual slang ("awesome," "totally crushed") and exclamation marks break formal grant-report register.',
      'Vague hedging ("kinda," "stuff," "basically") strips away precise engineering reliability metrics.',
      'Subjective cheerleading ("super fantastic job") replaces exact duration evidence with informal praise.',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'challenging', 'evaluate',
    'Sentence 1: Restoring urban wetlands requires clearing invasive reed thickets that crowd out native sedges. Sentence 2: Once native sedges reestablish dense root mats, they filter storm runoff and shelter juvenile amphibians. Why does Sentence 2 create strong cohesion with Sentence 1?',
    'It echoes "native sedges" from the end of Sentence 1 before detailing their ecological benefits',
    [
      'It introduces an unrelated historical anecdote about nineteenth-century municipal bridge construction',
      'It repeats Sentence 1 word-for-word without contributing any new ecological wetland information',
      'It shifts abruptly into an informal first-person opinion about waterproof wetland hiking boots',
    ],
    'Using the "known-to-new" cohesion chain, Sentence 2 picks up "native sedges" from the end of Sentence 1 and smoothly links that known concept to two new ecological outcomes (runoff filtration and habitat).',
    [
      'Sentence 2 stays strictly focused on wetland sedge ecology rather than introducing bridge history.',
      'Sentence 2 adds two concrete downstream benefits rather than repeating clearing instructions verbatim.',
      'Both sentences maintain consistent, objective third-person ecological prose without personal commentary.',
    ]
  ),
];

module.exports = { DSAT_ITEMS_RW_WAVE1 };
