'use strict';

// Admissions Deepening Wave 3 Finale: 50 original text-accessible Digital PSAT/NMSQT R&W items
// - Domain 1 (psat-rw-craft-structure):      +13 [1.1:+7, 1.2:+6] -> 38 total
// - Domain 2 (psat-rw-information-ideas):    +13 [2.1:+7, 2.2:+6] -> 38 total
// - Domain 3 (psat-rw-standard-conventions): +12 [3.1:+6, 3.2:+6] -> 37 total
// - Domain 4 (psat-rw-expression-ideas):     +12 [4.1:+6, 4.2:+6] -> 37 total
// Zero copyrighted College Board content; zero overlaps with Digital SAT/ACT/GRE/GMAT/AP peers.

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons) {
  return { unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons };
}

const PSAT_ITEMS_RW_WAVE3 = [
  // ================= DOMAIN 1: CRAFT AND STRUCTURE (+13) =================
  // 1.1 Words in Context & Academic Precision (+7)
  mk(1, '1.1', 'RW1', 'foundational', 'Infer precise academic vocabulary from causal context',
    'Because desert kangaroo rats extract nearly all needed moisture metabolically from dry seeds, zoologists describe their survival in waterless dunes as remarkably _____. Which choice completes the text with the most logical and precise word?',
    'self-sufficient',
    ['extravagant', 'belligerent', 'hesitant'],
    'Extracting water directly from dry seeds without drinking free water shows complete independence from external water supplies, making "self-sufficient" the most precise choice.',
    [
      'extravagant means wasteful or excessive, contradicting frugal desert water conservation.',
      'belligerent means hostile or aggressive, which has no connection to metabolic seed digestion.',
      'hesitant means uncertain or reluctant, failing to capture biological independence from drinking water.',
    ]
  ),
  mk(1, '1.1', 'RW1', 'foundational', 'Use contrast cues to choose the exact academic verb',
    'While amateur stargazers often rely on bright twilight planets for quick orientation, observatory technicians wait for full astronomical darkness so faint nebula filaments are not _____ by scattered city glow. Which choice completes the text?',
    'obscured',
    ['amplified', 'endorsed', 'calibrated'],
    'Scattered city glow washes out dim celestial features, preventing technicians from seeing faint filaments; "obscured" (hidden or dimmed from view) matches the observational logic precisely.',
    [
      'amplified means strengthened or made brighter, reversing how city light glare affects faint nebulae.',
      'endorsed means publicly approved, which cannot apply to scattered light interfering with optics.',
      'calibrated means adjusted for accuracy, contradicting unwanted skyglow interference.',
    ]
  ),
  mk(1, '1.1', 'RW1', 'moderate', 'Select a precise adjective matching archival evidence',
    'Because the seventeenth-century lighthouse keeper recorded wind speed, barometric pressure, and tide height at dawn every single day for thirty-two years, coastal historians treat his logbooks as an unusually _____ climate record. Which choice completes the text?',
    'consistent',
    ['sporadic', 'frivolous', 'hostile'],
    'Recording three exact metrics every single dawn for thirty-two years demonstrates steady, uninterrupted regularity—captured directly by "consistent."',
    [
      'sporadic means occurring only at irregular scattered intervals, contradicting daily logs across 32 years.',
      'frivolous means silly or lacking serious purpose, clashing with disciplined meteorological tracking.',
      'hostile means unfriendly or antagonistic, which cannot describe weather measurement logbooks.',
    ]
  ),
  mk(1, '1.1', 'RW1', 'moderate', 'Identify precise verb meaning from parallel clues',
    'Rather than discarding cracked porcelain teacups, Japanese kintsugi artisans join the broken shards with tree-sap lacquer dusted in powdered gold, choosing to _____ the vessel\'s repair history instead of concealing it. Which choice completes the text?',
    'highlight',
    ['suppress', 'forfeit', 'dispute'],
    'Dusting repair seams in bright gold "instead of concealing" them directly signals drawing visual attention to the vessel\'s mended fractures, matching "highlight" cleanly.',
    [
      'suppress means hold back or hide from view, echoing "concealing" rather than contrasting against it.',
      'forfeit means surrender or give up a right, which does not fit celebrating ceramic repair lines.',
      'dispute means argue against a claim, making no logical sense for gold lacquer seams.',
    ]
  ),
  mk(1, '1.1', 'RW1', 'moderate', 'Distinguish exact academic register in ecological prose',
    'Although river otters vanished from parts of Ohio during mid-twentieth-century industrial pollution, cleaner watersheds and careful reintroduction programs have helped regional populations _____ steadily since 1990. Which choice completes the text?',
    'rebound',
    ['stagnate', 'dwindle', 'vacillate'],
    '"Although ... vanished" paired with "cleaner watersheds and careful reintroduction programs" points clearly to ecological recovery and growth—precisely expressed by "rebound."',
    [
      'stagnate means stop growing or developing, contradicting successful watershed recovery since 1990.',
      'dwindle means shrink gradually, reversing the positive impact of cleaner rivers and reintroductions.',
      'vacillate describes indecisive human wavering rather than steady wildlife population recovery.',
    ]
  ),
  mk(1, '1.1', 'RW1', 'challenging', 'Evaluate subtle tone and lexical precision in criticism',
    'Critics who expected violinist Clara Schumann\'s late chamber pieces to mirror her husband\'s sweeping symphonies were struck instead by their _____ craftsmanship—every measure trimmed of excess ornament to foreground crisp melodic interplay. Which choice completes the text?',
    'sparing',
    ['lavish', 'chaotic', 'boastful'],
    'The dash defines the blank as "trimmed of excess ornament to foreground crisp melodic interplay," matching "sparing" (economical and restrained) in exact musical-criticism register.',
    [
      'lavish means richly ornate or extravagant, directly contradicting trimming away excess ornament.',
      'chaotic means disorderly or confused, clashing with crisp, disciplined melodic interplay.',
      'boastful means arrogantly self-praising, which contradicts understated compositional restraint.',
    ]
  ),
  mk(1, '1.1', 'RW1', 'challenging', 'Infer precise abstract noun from scientific context',
    'When field botanists found the exact same rare alpine moss growing atop two mountain ranges separated by four hundred miles of dry steppe, they attributed the puzzling _____ to microscopic spores carried aloft by high-altitude jet streams. Which choice completes the text?',
    'disjunction',
    ['proximity', 'monotony', 'obstinacy'],
    'Finding one alpine species split across two peaks separated by 400 miles of dry steppe is a classic geographic separation—accurately named "disjunction" (a sharp spatial split).',
    [
      'proximity means close nearness, directly contradicting a 400-mile gap of dry steppe.',
      'monotony means tedious sameness, missing the geographic separation across distant mountain peaks.',
      'obstinacy means stubborn human refusal, which cannot describe biogeographical spore dispersal.',
    ]
  ),

  // 1.2 Text Structure, Purpose & Cross-Text Connections (+6)
  mk(1, '1.2', 'RW1', 'foundational', 'Determine the function of an illustrative sentence',
    'Many high school students assume medieval castles were built solely for dramatic siege warfare. Yet surviving royal household ledgers show that most stone keeps spent decades operating as administrative tax offices, grain storehouses, and local courts where peasants registered land leases. What is the main purpose of the second sentence?',
    'To provide archival details demonstrating the everyday civic roles castles served beyond warfare',
    [
      'To prove that stone castle walls were engineered solely to withstand fifteenth-century cannons',
      'To argue that medieval royal household ledgers were destroyed before modern historians read them',
      'To explain how medieval peasants harvested wheat fields surrounding stone fortresses',
    ],
    'Following the opening assumption about siege warfare, the second sentence uses surviving household ledgers to list concrete administrative, storage, and legal duties performed inside stone keeps.',
    [
      'The second sentence shifts away from military siege engineering toward tax offices, storage, and courts.',
      'The passage explicitly refers to "surviving royal household ledgers," contradicting claims of destruction.',
      'Grain storehouses and land leases are cited as castle civic roles rather than farming instructions.',
    ]
  ),
  mk(1, '1.2', 'RW1', 'moderate', 'Analyze overall rhetorical structure of a science blurb',
    'For years, marine biologists wondered how Arctic cod avoid freezing solid in subzero polar seawater. Blood-chemistry assays eventually revealed specialized antifreeze glycoproteins that latch onto nascent microscopic ice crystals, halting their growth before they can puncture living cell membranes. Which choice best describes the overall structure of the text?',
    'It introduces a biological puzzle and then explains the molecular mechanism that solves it',
    [
      'It compares two competing polar fishing treaties and recommends revising seasonal quotas',
      'It chronicles how Arctic cod migrate southward each winter to find warmer tropical bays',
      'It criticizes blood-chemistry laboratories for overlooking basic seawater salinity measurements',
    ],
    'Sentence 1 frames the enduring biological question ("wondered how Arctic cod avoid freezing"), and Sentence 2 supplies the exact molecular answer (antifreeze glycoproteins arresting ice-crystal growth).',
    [
      'No fishing treaties or commercial catch quotas appear anywhere in the passage.',
      'Arctic cod survive directly inside subzero polar seawater rather than migrating to tropical bays.',
      'Blood-chemistry assays are credited with uncovering the antifreeze mechanism, not criticized.',
    ]
  ),
  mk(1, '1.2', 'RW1', 'moderate', 'Identify purpose of a historical qualification',
    'Early accounts of the 1903 Wright Flyer emphasize the brothers\' bicycle-shop tinkering as proof that self-taught inventors needed no formal theory. Engineering historians note, however, that Orville and Wilbur built a calibrated home wind tunnel and systematically tabulated lift-to-drag curves across more than two hundred miniature airfoil shapes before ever launching at Kitty Hawk. What is the primary purpose of the passage?',
    'To counter a stereotype of casual tinkering by highlighting the Wright brothers\' systematic testing',
    [
      'To claim that bicycle mechanics played zero part in building the 1903 Wright Flyer',
      'To explain why modern commercial airliners no longer test wing shapes in wind tunnels',
      'To argue that the Kitty Hawk flights were postponed until 1910 due to weather delays',
    ],
    'The passage contrasts the popular "tinkering without theory" myth with concrete historical evidence of calibrated wind-tunnel experimentation across 200+ airfoil profiles.',
    [
      'The text qualifies the "no formal theory" caricature without denying their bicycle-shop craftsmanship.',
      'Modern commercial airliners are never mentioned anywhere in the two sentences.',
      'The passage explicitly dates the Wright Flyer to 1903 with no mention of a 1910 delay.',
    ]
  ),
  mk(1, '1.2', 'RW1', 'moderate', 'Synthesize agreement and disagreement across paired texts',
    'Text 1: Agronomist Maya Brooks contends that urban community orchards thrive primarily when city parks departments supply free drip-irrigation lines to cut volunteer watering chores. Text 2: Civic planner Victor Morales tracked fifteen neighborhood orchards over five summers and found that drip-irrigated orchards still withered within two years unless local residents formed rotating pruning teams to manage pests and weeds. How would Morales (Text 2) most likely respond to Brooks (Text 1)?',
    'Drip irrigation helps, yet orchards fail without steady volunteer stewardship for pruning and pests',
    [
      'City parks departments should prohibit drip-irrigation hoses inside every neighborhood orchard',
      'Community orchards require zero irrigation water whenever volunteers prune branches annually',
      'Neighborhood volunteers are incapable of organizing rotating schedules for seasonal tree care',
    ],
    'Morales does not reject irrigation; rather, his five-summer survey shows irrigation alone is insufficient unless paired with organized resident pruning and pest management.',
    [
      'Text 2 never advocates banning drip irrigation; it identifies an additional requirement for long-term survival.',
      'Morales studied drip-irrigated orchards, never claiming trees need zero water.',
      'Morales specifically cites rotating resident pruning teams as the key factor keeping orchards healthy.',
    ]
  ),
  mk(1, '1.2', 'RW1', 'challenging', 'Evaluate methodological contrast in cross-text analysis',
    'Text 1: Music psychologist Jonah Park argues that background instrumental jazz improves high schoolers\' algebra homework speed by elevating mood without introducing distracting lyrics. Text 2: Educational neuroscientist Priya Desai tested ninety students under silence, instrumental jazz, and pop lyrics, finding that students with high working-memory spans performed equally well in silence or jazz, whereas students with lower working-memory spans solved 18% fewer algebra steps when any music played. Which statement best describes the relationship between Text 2 and Text 1?',
    'Text 2 qualifies Text 1\'s general claim by showing background jazz affects students differently by memory span',
    [
      'Text 2 confirms that pop lyrics improve algebra speed more strongly than quiet study rooms',
      'Text 2 proves that instrumental jazz raises homework speed uniformly across every student group',
      'Text 2 dismisses mood and working memory as completely unrelated to classroom algebra tasks',
    ],
    'Desai\'s controlled study introduces an individual-difference moderator (working-memory span), qualifying Park\'s broad endorsement of background jazz by showing harm for lower-span learners.',
    [
      'Neither text claims pop lyrics outperform silence for solving algebra problems.',
      'Text 2 explicitly shows lower working-memory students solved 18% fewer steps with any music.',
      'Desai\'s entire finding hinges directly on working-memory span shaping algebra performance under music.',
    ]
  ),
  mk(1, '1.2', 'RW1', 'challenging', 'Identify shared premise across two short humanities texts',
    'Text 1: Architectural conservator Liam O\'Connor advocates repairing nineteenth-century brick rowhouses with soft lime mortar, noting that rigid modern Portland cement traps moisture inside vintage clay bricks and causes winter spalling. Text 2: Historic mason Keiko Takahashi warns that substituting hard synthetic sealants on antique limestone facades prevents natural vapor evaporation, accelerating salt-crystal flaking after freeze-thaw cycles. Both authors would most likely agree with which general preservation principle?',
    'Repair materials for historic masonry should allow trapped moisture to escape rather than sealing it in',
    [
      'Modern rigid Portland cement always extends the lifespan of nineteenth-century clay brickwork',
      'Historic stone and brick facades should be coated with waterproof synthetic plastic sealants',
      'Winter freeze-thaw cycles pose zero structural threat to vintage brick or limestone buildings',
    ],
    'O\'Connor (soft breathable lime mortar for brick) and Takahashi (avoiding vapor-trapping sealants on limestone) both emphasize vapor permeability to prevent moisture-driven freeze-thaw flaking.',
    [
      'O\'Connor explicitly warns that rigid Portland cement causes winter spalling in vintage bricks.',
      'Takahashi specifically cautions against hard synthetic sealants because they block vapor evaporation.',
      'Both passages identify winter freeze-thaw moisture damage as the primary threat to historic masonry.',
    ]
  ),

  // ================= DOMAIN 2: INFORMATION AND IDEAS (+13) =================
  // 2.1 Central Ideas, Details & Logical Inferences (+7)
  mk(2, '2.1', 'RW2', 'foundational', 'Extract central idea from a short earth-science passage',
    'In Iceland\'s volcanic highlands, geothermal power plants pump naturally heated deep groundwater to spin turbines before reinjecting the cooled brine back underground. Because the reinjected water replenishes reservoir pressure and reheats against hot basalt rock, well-managed geothermal fields can generate steady baseline electricity year-round without burning fossil fuels. What is the main idea of the text?',
    'Closed-loop reinjection lets Icelandic geothermal plants sustain steady, fossil-free electricity',
    [
      'Icelandic geothermal plants operate only during warm summer months when rivers thaw',
      'Reinjecting cooled brine cools basalt rock permanently within twelve months of drilling',
      'Geothermal turbines require burning large coal reserves to maintain underground pressure',
    ],
    'The passage explains how pumping natural hot groundwater and reinjecting cooled brine preserves reservoir pressure for continuous year-round fossil-free generation.',
    [
      'The text explicitly states well-managed geothermal fields generate steady baseline power year-round.',
      'Reinjected brine reheats naturally against hot basalt rock rather than extinguishing heat within a year.',
      'The passage highlights generating steady baseline electricity specifically without burning fossil fuels.',
    ]
  ),
  mk(2, '2.1', 'RW2', 'foundational', 'Identify explicit supporting detail accurately',
    'When cartographer Marie Tharp plotted thousands of transatlantic sonar depth soundings by hand in the 1950s, she noticed a steep V-shaped rift valley running straight down the crest of the Mid-Atlantic Ridge. Though her lab director initially dismissed the valley as "girl talk" resembling continental drift, independent undersea earthquake epicenters lined up directly along Tharp\'s mapped rift, providing pivotal visual proof of plate tectonics. According to the text, what independent dataset validated Tharp\'s mapped rift valley?',
    'Undersea earthquake epicenters that aligned directly along the crest of the Mid-Atlantic rift',
    [
      'Satellite photographs showing bright volcanic lava glowing through ten miles of seawater',
      'Nineteenth-century whaling logs recording surface wind directions near northern Europe',
      'Core samples drilled from dry desert salt flats across central Australia',
    ],
    'The second sentence directly credits "independent undersea earthquake epicenters" lining up along Tharp\'s mapped rift valley as pivotal confirmation of her tectonic map.',
    [
      'No 1950s satellite lava photographs are mentioned anywhere in the passage.',
      'Tharp worked from transatlantic sonar soundings and earthquake epicenters, not whaling wind logs.',
      'Australian desert salt flats appear nowhere in this oceanographic passage.',
    ]
  ),
  mk(2, '2.1', 'RW2', 'moderate', 'Synthesize nuanced main point in biological reading',
    'Biologists long assumed that nocturnal moths navigate toward backyard porch lamps because they mistake bright bulbs for the distant Moon. High-speed infrared motion-capture cameras recently revealed a different mechanism: moths instinctively tilt their backs toward the brightest hemisphere of the sky to stay level in flight, so circling a nearby point-source lamp traps them in disoriented banking loops. What central correction does the passage report?',
    'Moths spiral around lamps due to a sky-orientation reflex rather than mistaking bulbs for the Moon',
    [
      'Nocturnal moths cannot detect artificial light sources unless flying at altitudes above one mile',
      'High-speed infrared cameras emit beams that deliberately steer moths away from bright porch bulbs',
      'Backyard porch lamps help moths navigate straighter migration routes across dark forests',
    ],
    'Motion-capture evidence replaced the Moon-navigation theory with the dorsal-light-response mechanism: tilting backs toward bright overhead light loops moths around nearby point-source bulbs.',
    [
      'Circling backyard porch lamps proves moths strongly detect nearby artificial light sources.',
      'Infrared cameras merely filmed the moths\' banking paths rather than steering their flight.',
      'The passage explicitly notes nearby lamps trap moths in disoriented banking loops.',
    ]
  ),
  mk(2, '2.1', 'RW2', 'moderate', 'Draw a bounded logical inference from public-health data',
    'A school district shifted high school start times from 7:30 a.m. to 8:30 a.m. while keeping elementary start times unchanged. Over the following academic year, teens averaged 34 extra minutes of weeknight sleep and first-period tardiness dropped by 29 percent, whereas afternoon sports-bus schedules required shifting practice end times only 20 minutes later. Based on the text, which conclusion is most logically supported?',
    'Later high school start times measurably improved teen sleep and punctuality with modest transit shifts',
    [
      'Moving elementary schools to 7:30 a.m. eliminated every afternoon athletic practice across the district',
      'Teenagers stayed awake an extra hour later each night, erasing all sleep gains from the schedule shift',
      'First-period tardiness increased sharply after the district moved opening bells to 8:30 a.m.',
    ],
    'Empirical gains (+34 min weeknight sleep, -29% tardiness) paired with only a 20-minute afternoon practice adjustment directly support the bounded inference of clear student benefits with modest logistical changes.',
    [
      'Elementary start times stayed unchanged, and afternoon sports practices continued just 20 minutes later.',
      'Averaging 34 extra minutes of actual weeknight sleep directly disproves claims that sleep gains were erased.',
      'First-period tardiness dropped by 29 percent rather than increasing after the 8:30 a.m. shift.',
    ]
  ),
  mk(2, '2.1', 'RW2', 'moderate', 'Complete a logical inference cleanly from paleontology clues',
    'Fossil footprints preserved in volcanic ash at Laetoli show two early hominins walking upright side by side with arched feet and forward-pointing big toes nearly 3.6 million years ago—more than a million years before hominin brain volumes expanded substantially. Paleontologists therefore infer that _____. Which choice most logically completes the text?',
    'habitual upright walking evolved well before dramatic brain-size expansion in human ancestors',
    [
      'large human brains had to evolve first before early hominins could walk on two legs',
      'early hominins at Laetoli possessed grasping tree-climbing big toes incapable of striding upright',
      'volcanic ash layers destroy every trace of ancient animal footprints within several weeks',
    ],
    'Upright arched-foot tracks dated 3.6 million years ago—over a million years prior to major brain enlargement—logically demonstrate bipedalism preceded dramatic encephalization.',
    [
      'The timeline proves the exact opposite sequence: upright walking came over a million years earlier.',
      'The passage explicitly notes forward-pointing big toes and arched feet suited for upright walking.',
      'Preserved 3.6-million-year-old footprints directly confirm volcanic ash preserved tracks remarkably well.',
    ]
  ),
  mk(2, '2.1', 'RW2', 'challenging', 'Infer causal implication from cognitive psychology study',
    'In a study of novice chess players, learners who practiced solving mixed endgame puzzles drawn from varied openings performed worse during Tuesday\'s practice session than peers who drilled one single checkmate motif repeatedly. On Friday\'s unannounced tournament test, however, the mixed-puzzle group spotted winning tactics 40 percent more accurately. Researchers therefore concluded that _____. Which choice most logically completes the text?',
    'short-term practice fluency can mask weaker retention compared with varied retrieval practice',
    [
      'drilling one identical pattern endlessly always produces superior tournament transfer on novel boards',
      'novice chess players should avoid practicing endgame tactics before weekend tournaments',
      'Tuesday practice accuracy reliably predicts which training method yields the best Friday performance',
    ],
    'Lower Tuesday practice scores paired with a 40% Friday tournament advantage illustrate desirable difficulty: interleaved practice feels harder initially yet produces far stronger durable transfer.',
    [
      'Blocked single-motif drilling trailed the mixed-puzzle group by 40 percent on Friday\'s novel test.',
      'Mixed endgame practice strongly improved tournament tactic recognition rather than hurting performance.',
      'Tuesday and Friday outcomes reversed directly, showing immediate practice fluency was a misleading predictor.',
    ]
  ),
  mk(2, '2.1', 'RW2', 'challenging', 'Evaluate subtle boundary of an archaeological inference',
    'Chemical residue inside intact Phoenician amphorae recovered off Sicily shows traces of pine resin mixed with fermented grape wine, alongside tiny remnants of dried coriander seeds. Because pine resin sealed porous clay walls against oxygen spoilage while coriander added preservative aromatics, archaeologists infer that _____. Which choice most logically completes the text?',
    'ancient maritime wine traders deliberately combined sealant and spice ingredients to keep voyages drinkable',
    [
      'Phoenician merchants used glass bottles exclusively to prevent oxygen from reaching sea cargo',
      'coriander seeds grew naturally inside submerged clay jars resting on the Mediterranean seafloor',
      'Phoenician wine spoiled immediately whenever sailors added tree resin to porous clay amphorae',
    ],
    'Pairing oxygen-blocking pine resin with aromatic preservative coriander inside seagoing clay amphorae points logically to intentional maritime preservation techniques for long voyages.',
    [
      'The passage examines porous clay amphorae rather than glass bottles.',
      'Dried coriander seeds were placed intentionally inside wine jars rather than sprouting underwater.',
      'Pine resin specifically prevented oxygen spoilage rather than causing wine to spoil immediately.',
    ]
  ),

  // 2.2 Command of Textual & Quantitative Evidence (+6)
  mk(2, '2.2', 'RW2', 'foundational', 'Select exact quantitative evidence supporting a claim',
    'A high school robotics team tested four rechargeable battery packs during continuous obstacle runs: Pack A ran 42 minutes (weighing 280 g), Pack B ran 58 minutes (weighing 490 g), Pack C ran 54 minutes (weighing 300 g), and Pack D ran 36 minutes (weighing 260 g). The team captain claims Pack C delivers the best runtime-per-gram efficiency of all four packs. Which data comparison directly confirms the captain\'s claim?',
    'Pack C yields 0.18 min/g (54/300), exceeding Pack A (0.15), Pack D (0.138), and Pack B (0.118)',
    [
      'Pack B achieved the longest single obstacle runtime overall at 58 continuous minutes of driving',
      'Pack D had the lightest total dry mass among all four tested battery units at 260 grams',
      'Pack A and Pack C both weighed no more than 300 grams during the robotics club bench trial',
    ],
    'Dividing runtime by mass gives Pack C = 54/300 = 0.18 min/g, strictly beating Pack A (42/280 = 0.15), Pack D (36/260 ≈ 0.138), and Pack B (58/490 ≈ 0.118)—directly confirming top efficiency.',
    [
      'Raw runtime ignores Pack B\'s heavy 490 g mass, which actually gives it the lowest efficiency per gram.',
      'Lowest mass alone ignores Pack D\'s short 36-minute runtime and fails to verify Pack C\'s superiority.',
      'Noting both packs weighed at most 300 g omits runtime completely and cannot distinguish Pack C from Pack A.',
    ]
  ),
  mk(2, '2.2', 'RW2', 'moderate', 'Match literary quotation to a critical thesis',
    'Literary scholar David Alverez argues that poet Mary Oliver treats quiet attention to ordinary wildlife not as passive escapism, but as an active ethical discipline. Which quotation from Oliver\'s essays would most directly support Alverez\'s thesis?',
    '"Attention without feeling is only a report, yet steady observation is the beginning of devotion."',
    [
      '"Cape Cod winters bring brisk salt wind across the harbor every single morning in January."',
      '"My publisher arranged bookstore readings in four New England towns before Thanksgiving weekend."',
      '"Walking along paved suburban streets takes less time than hiking through coastal pine woods."',
    ],
    'Linking steady observation directly to "the beginning of devotion" confirms Alverez\'s claim that Oliver views attentive noticing as a serious ethical commitment rather than idle escape.',
    [
      'Describing January harbor wind is neutral weather scenery unrelated to ethical devotion.',
      'Reporting publisher tour logistics says nothing about Oliver\'s philosophy of nature observation.',
      'Comparing walking times on pavement versus pine trails fails to address ethical discipline.',
    ]
  ),
  mk(2, '2.2', 'RW2', 'moderate', 'Evaluate experimental evidence testing a biological hypothesis',
    'Entomologists hypothesized that glowing firefly larvae use bioluminescence primarily as a warning signal to deter nocturnal predators rather than to attract mates, since larvae cannot reproduce. Which experimental finding would most directly support this hypothesis?',
    'Hungry toads quickly learned to avoid bitter glowing larvae while continuing to eat identical unlit clay decoys',
    [
      'Adult male fireflies flashed bright yellow-green pulses above damp meadows during warm July evenings',
      'Firefly larvae grew three millimeters longer when fed earthworms inside warm laboratory terrariums',
      'Nocturnal moths gathered around glowing electric streetlights mounted along paved country roads',
    ],
    'Showing predators (toads) actively learn to shun glowing bitter larvae compared with unlit decoys directly confirms aposematic predator deterrence in non-reproducing larvae.',
    [
      'Adult summer mating flashes do not test why non-reproducing larvae emit light.',
      'Larval growth rate on an earthworm diet says nothing about bioluminescent predator deterrence.',
      'Moth attraction to electric streetlights is unrelated to firefly larval defense against predators.',
    ]
  ),
  mk(2, '2.2', 'RW2', 'moderate', 'Verify quantitative table evidence for an urban-planning claim',
    'A town parks survey logged weekly trail visits across four surfaces: Crushed Limestone (1,420 visits; 94% wheelchair-accessible rating), Packed Dirt (810 visits; 41% accessible), Woodchip Mulch (530 visits; 28% accessible), and Paved Asphalt (1,680 visits; 97% accessible). A council member argues that surfaces rated above 90% accessible attract substantially heavier weekly community use than lower-rated natural trails. Which comparison from the survey best supports this argument?',
    'Paved Asphalt (1,680) and Crushed Limestone (1,420) both drew far more visits than Dirt (810) or Mulch (530)',
    [
      'Woodchip Mulch received the lowest wheelchair-accessibility rating in the town survey at 28 percent',
      'Packed Dirt attracted 280 more weekly trail visitors than Woodchip Mulch across the same survey period',
      'Crushed Limestone scored three percentage points lower on accessibility than Paved Asphalt walkways',
    ],
    'Directly contrasting the two >90% accessible surfaces (1,680 and 1,420 weekly visits) against the two lower-rated natural surfaces (810 and 530) confirms substantially heavier community use.',
    [
      'Citing Mulch\'s 28% rating alone omits visit counts and never compares against >90% accessible trails.',
      'Comparing Dirt against Mulch compares two low-accessibility surfaces without referencing >90% surfaces.',
      'Noting a 3-point difference between Asphalt and Limestone fails to compare them with lower-rated natural trails.',
    ]
  ),
  mk(2, '2.2', 'RW2', 'challenging', 'Identify evidence that directly weakens a proposed explanation',
    'Historians once proposed that sixteenth-century Flemish tapestry weavers stopped using native weld yellow dye solely because imported tropical dyes cost half as much per pound. Which archival discovery would most directly undermine that cost-only explanation?',
    'Guild purchase ledgers show imported yellow dye cost triple the price of local weld yet resisted sunlight fading far longer',
    [
      'Flemish weaving guilds exported finished wool wall hangings to royal palaces in Spain and France',
      'Local farmers harvested weld plants along sunny chalk hillsides throughout northern Belgium',
      'Tapestry looms required four skilled weavers working side by side to finish large commission panels',
    ],
    'Showing imported dye actually cost triple local weld—and was chosen for superior lightfastness—directly disproves the claim that lower price alone drove the transition.',
    [
      'Export destinations for finished tapestries do not address why weavers switched yellow dye sources.',
      'Knowing where weld grew locally does not contradict or test the cost-only switching claim.',
      'Loom staffing requirements are unrelated to yellow dye pricing or fade resistance.',
    ]
  ),
  mk(2, '2.2', 'RW2', 'challenging', 'Link soil-chemistry data to a specific agricultural recommendation',
    'Soil tests across four orchard blocks measured pH and annual apple yield per tree: Block 1 (pH 5.1, 48 kg/tree), Block 2 (pH 6.4, 86 kg/tree), Block 3 (pH 6.6, 89 kg/tree), and Block 4 (pH 7.9, 51 kg/tree). An orchardist recommends applying lime to Block 1—but NOT to Block 4—to move soil closer to the optimal 6.2–6.8 range. Which evidence from the test supports applying alkaline lime specifically to Block 1?',
    'Block 1 is overly acidic at pH 5.1 (48 kg/tree), whereas Block 4 is already overly alkaline at pH 7.9',
    [
      'Block 3 produced three kilograms more apples per tree than Block 2 during the autumn harvest',
      'All four orchard blocks were planted with identical heritage apple rootstock five springs ago',
      'Block 4 produced slightly higher total harvest weight per tree than acidic Block 1 this season',
    ],
    'Because lime raises pH (reduces acidity), applying it helps acidic Block 1 (pH 5.1 -> optimal 6.2–6.8) while worsening already alkaline Block 4 (pH 7.9).',
    [
      'A small 3 kg difference between two already optimal blocks (6.4 vs 6.6) does not justify treating Block 1.',
      'Shared rootstock controls genetics but provides no pH evidence distinguishing Block 1 from Block 4.',
      'Noting Block 4 yielded 3 kg more than Block 1 ignores why alkaline lime helps pH 5.1 but harms pH 7.9.',
    ]
  ),

  // ================= DOMAIN 3: STANDARD ENGLISH CONVENTIONS (+12) =================
  // 3.1 Clause Boundaries & Standard Punctuation (+6)
  mk(3, '3.1', 'RW2', 'foundational', 'Use semicolon correctly between independent clauses',
    'Oceanographer Sylvia Earle led the first all-female aquanaut habitat mission in _____ her field observations cataloged dozens of previously undocumented reef fish behaviors. Which choice completes the text so that it conforms to the conventions of Standard English?',
    '1970; during that expedition,',
    ['1970, during that expedition,', '1970 during that expedition', '1970, during that expedition;'],
    'Because two complete independent clauses meet after "1970," joining them with a semicolon followed by the introductory prepositional phrase "during that expedition," avoids a comma splice cleanly.',
    [
      'Using only a comma after "1970" creates an ungrammatical comma splice between two independent clauses.',
      'Omitting punctuation fuses two independent clauses together into a run-on sentence.',
      'Placing a semicolon after "during that expedition" leaves the prepositional phrase stranded from the second clause.',
    ]
  ),
  mk(3, '3.1', 'RW2', 'foundational', 'Apply colon cleanly after a complete introductory clause',
    'Before approving the new footbridge blueprint, municipal inspectors verified three critical _____ wind-load resilience, wheelchair ramp slope, and winter de-icing drainage. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'requirements:',
    ['requirements;', 'requirements, such as;', 'requirements'],
    'The clause "municipal inspectors verified three critical requirements" is grammatically complete and introduces a concrete list of three nouns, calling directly for a colon.',
    [
      'A semicolon joins independent clauses rather than introducing an appositive list of three noun phrases.',
      'Placing a semicolon after "such as" creates an ungrammatical break right before the listed examples.',
      'Omitting punctuation runs "requirements" directly into the three-item list without clear separation.',
    ]
  ),
  mk(3, '3.1', 'RW2', 'moderate', 'Set off a nonessential appositive with matched punctuation',
    'Growing wild along rocky Mediterranean _____ an aromatic evergreen shrub prized by ancient chefs—thrives in poor limestone soil with very little summer rain. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'cliffs, rosemary—',
    ['cliffs, rosemary,', 'cliffs; rosemary—', 'cliffs rosemary—'],
    'The sentence requires a comma after the introductory participial phrase ("Growing wild along rocky Mediterranean cliffs,") and an opening em dash after subject "rosemary" to pair with the closing em dash after "chefs—."',
    [
      'Opening the aside with a comma after "rosemary" mismatches the closing em dash after "chefs—."',
      'A semicolon cannot separate an introductory participial phrase from the main subject "rosemary."',
      'Omitting the comma after "cliffs" blurs the boundary between the introductory phrase and main subject.',
    ]
  ),
  mk(3, '3.1', 'RW2', 'moderate', 'Avoid splitting subject and verb or inserting superfluous commas',
    'A landmark 2024 acoustics study conducted across fourteen public high school cafeterias _____ ceiling baffles reduced lunchtime background noise by nearly nine decibels. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'demonstrated that',
    ['demonstrated, that', 'demonstrated; that', 'demonstrated: that'],
    'No punctuation should separate the transitive verb "demonstrated" from its direct-object complement clause beginning with "that."',
    [
      'Inserting a comma between "demonstrated" and "that" improperly splits a verb from its direct object.',
      'A semicolon cannot precede the dependent complement clause "that ceiling baffles reduced..."',
      'A colon after "demonstrated" breaks the direct grammatical link between verb and "that" clause.',
    ]
  ),
  mk(3, '3.1', 'RW2', 'challenging', 'Distinguish restrictive vs nonrestrictive modifiers accurately',
    'Astrophysicist _____ discovered pulsars in 1967 while analyzing faint, repeating radio pulses recorded on miles of paper chart rolls. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'Jocelyn Bell Burnell',
    ['Jocelyn Bell Burnell,', ', Jocelyn Bell Burnell,', ', Jocelyn Bell Burnell'],
    'Because "Astrophysicist" serves as an occupational title preceding a specific named subject without an article ("the"), the name is essential and requires zero commas around it.',
    [
      'Placing a single comma after "Burnell" improperly separates the subject directly from its verb "discovered."',
      'Wrapping the name in commas implies there is only one astrophysicist in existence, misusing nonrestrictive punctuation.',
      'Placing a single opening comma before "Jocelyn" breaks the title from the name without a closing partner.',
    ]
  ),
  mk(3, '3.1', 'RW2', 'challenging', 'Connect dependent and independent clauses properly',
    'Because nocturnal sea-turtle hatchlings orient toward the brightest horizon over open _____ coastal towns along Florida\'s Atlantic shore enforce shielded amber streetlamps during nesting season. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'water,',
    ['water;', 'water.', 'water—and'],
    'An introductory dependent clause opened by "Because" must attach to the following main independent clause using a single comma, not a period, semicolon, or coordinating "and."',
    [
      'A semicolon turns the opening "Because" clause into an unattached sentence fragment.',
      'A period leaves the opening subordinate "Because" clause standing alone as a fragment.',
      'Adding "and" after a subordinate "Because" clause double-joins the clauses ungrammatically.',
    ]
  ),

  // 3.2 Verb Forms, Agreement, Pronouns & Modifiers (+6)
  mk(3, '3.2', 'RW2', 'foundational', 'Maintain subject-verb agreement across prepositional phrases',
    'A collection of hand-painted porcelain compass dials from seventeenth-century Lisbon _____ currently on loan to the maritime heritage gallery. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'is',
    ['are', 'were being', 'have been'],
    'The head noun of the subject is singular ("A collection"), not the plural object nouns ("dials") inside the prepositional phrase; combined with "currently," singular present "is" agrees accurately.',
    [
      'Plural "are" mistakenly agrees with nearby plural "dials" instead of singular "A collection."',
      'Plural past progressive "were being" clashes both with singular "collection" and present marker "currently."',
      'Plural "have been" disagrees in number with the singular head subject "A collection."',
    ]
  ),
  mk(3, '3.2', 'RW2', 'foundational', 'Select clear pronoun-antecedent agreement',
    'When a community symphony commissions an original overture from a young composer, _____ typically schedules three open rehearsals so high school music students can observe the revision process. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'it',
    ['they', 'those', 'them'],
    'The singular institutional antecedent "a community symphony" requires the singular subject pronoun "it" before the verb "schedules."',
    [
      'Plural "they" disagrees in number with the singular antecedent "a community symphony" and singular verb "schedules."',
      'Demonstrative plural "those" clashes with both singular "symphony" and singular verb "schedules."',
      'Object-case plural "them" cannot serve as the grammatical subject of "schedules."',
    ]
  ),
  mk(3, '3.2', 'RW2', 'moderate', 'Choose consistent verb tense anchored to past chronology',
    'During the 1930s Dust Bowl, soil conservationist Hugh Hammond Bennett persuaded federal lawmakers to fund terraced plowing and shelterbelt tree lines that _____ millions of acres of prairie topsoil from wind erosion. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'protected',
    ['protects', 'will protect', 'are protecting'],
    'Anchored in the 1930s historical narrative ("persuaded"), simple past "protected" maintains clean tense consistency and agrees cleanly with plural "terraced plowing and shelterbelt tree lines."',
    [
      'Singular present "protects" clashes both with the 1930s past context and plural compound antecedent.',
      'Future tense "will protect" breaks chronology for conservation work carried out in the 1930s.',
      'Present progressive "are protecting" shifts abruptly out of the historical 1930s past frame.',
    ]
  ),
  mk(3, '3.2', 'RW2', 'moderate', 'Correct a dangling introductory participial modifier',
    'Hovering silently just inches above the trumpet-shaped scarlet blossom, _____ drew sweet nectar using a grooved tongue longer than its own beak. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'the ruby-throated hummingbird',
    ['a faint metallic buzz', 'the sunlit garden fence', 'the morning summer breeze'],
    'The subject immediately following "Hovering silently just inches above the trumpet-shaped scarlet blossom," must be the creature actually hovering—"the ruby-throated hummingbird"—avoiding a dangling modifier.',
    [
      'A metallic buzz is a sound rather than a bird that can hover or drink nectar with a tongue.',
      'A garden fence is stationary and cannot hover above a blossom or draw nectar.',
      'A morning breeze cannot hover with a beak and grooved tongue to sip flower nectar.',
    ]
  ),
  mk(3, '3.2', 'RW2', 'challenging', 'Distinguish finite main verbs from participles to avoid fragments',
    'Botanical expeditions launched into Ecuador\'s cloud forests over the past decade _____ more than forty previously undescribed orchid species thriving on moss-covered canopy limbs. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'have documented',
    ['documenting', 'having documented', 'to document'],
    'Because "launched into Ecuador\'s cloud forests..." is a participial modifier on "Botanical expeditions," the sentence still requires a finite main verb ("have documented") matching plural "expeditions" and "over the past decade."',
    [
      'Participle "documenting" leaves the entire sentence without a finite main verb, creating a fragment.',
      'Perfect participle "having documented" still fails to supply a finite main predicate verb.',
      'Infinitive "to document" turns the entire sentence into an incomplete fragment.',
    ]
  ),
  mk(3, '3.2', 'RW2', 'challenging', 'Maintain accurate possessive apostrophes and plural nouns',
    'After reviewing three local _____ proposals for rainwater bioswales, the watershed commission awarded the autumn grant to a team of student landscape designers. Which choice completes the text so that it conforms to the conventions of Standard English?',
    'universities\'',
    ['university\'s', 'universities', 'universities\'s'],
    'Because "three local" specifies plural universities owning the proposals jointly, Standard English requires the regular plural possessive form "universities\'."',
    [
      'Singular possessive "university\'s" clashes directly with the plural number "three."',
      'Plain plural "universities" omits the possessive apostrophe required before "proposals."',
      '"Universities\'s" is nonstandard for a regular plural noun already ending in -s.',
    ]
  ),

  // ================= DOMAIN 4: EXPRESSION OF IDEAS (+12) =================
  // 4.1 Logical Transitions in Concise Academic Prose (+6)
  mk(4, '4.1', 'RW2', 'foundational', 'Select cause-and-effect transition accurately',
    'Salt marshes absorb excess tidal surge water like coastal sponges during hurricanes. _____ coastal cities that restore degraded marsh buffers experience significantly lower flood-insurance claims after severe storms. Which choice completes the text with the most logical transition?',
    'Consequently,',
    ['Nevertheless,', 'Conversely,', 'Meanwhile,'],
    'Lower flood-insurance claims follow directly as an effect of salt marshes absorbing hurricane surge water, making the causal transition "Consequently," the exact logical bridge.',
    [
      '"Nevertheless" signals concession or unexpected contrast rather than a direct physical result.',
      '"Conversely" introduces an opposite reversal instead of a matching consequence.',
      '"Meanwhile" indicates unrelated simultaneous timing rather than cause and effect.',
    ]
  ),
  mk(4, '4.1', 'RW2', 'foundational', 'Choose an exemplification transition matching specific detail',
    'Many seemingly modern recycling habits have centuries-old precedents in preindustrial cities. _____ seventeenth-century Japanese paper makers routinely collected discarded calligraphy sheets and repulped them into gray stationery called suki-gaeshi. Which choice completes the text with the most logical transition?',
    'For example,',
    ['Therefore,', 'However,', 'Otherwise,'],
    'Seventeenth-century Japanese paper repulping provides one concrete historical instance illustrating the general claim in Sentence 1, requiring "For example," cleanly.',
    [
      '"Therefore" implies Japanese paper makers acted as a result of modern recycling habits, reversing chronology.',
      '"However" signals disagreement, whereas suki-gaeshi directly supports the opening statement.',
      '"Otherwise" introduces an alternative consequence rather than a supporting historical illustration.',
    ]
  ),
  mk(4, '4.1', 'RW2', 'moderate', 'Select contrast transition between opposing observations',
    'Solar photovoltaic panels drop slightly in electrical conversion efficiency when roof temperatures soar above 45°C. _____ pairing rooftop arrays with planted green-roof sedum beds keeps panel undersides cooler and boosts midday power output by up to 6 percent. Which choice completes the text with the most logical transition?',
    'However,',
    ['Similarly,', 'Furthermore,', 'In summary,'],
    'Sentence 1 notes a heat-induced efficiency drop while Sentence 2 introduces a green-roof countermeasure that reverses that loss and boosts output, calling for the contrast pivot "However,".',
    [
      '"Similarly" signals a parallel problem rather than a cooling solution that boosts efficiency.',
      '"Furthermore" adds another point in the same negative direction instead of pivoting to a remedy.',
      '"In summary" restates prior content rather than introducing a contrasting cooling innovation.',
    ]
  ),
  mk(4, '4.1', 'RW2', 'moderate', 'Apply additive transition for reinforcing evidence',
    'Installing dedicated bus-only lanes along downtown avenues cut morning commuter trip times by 22 percent within six months. _____ on-time bus arrival reliability rose from 68 percent to 91 percent during the same period. Which choice completes the text with the most logical transition?',
    'Moreover,',
    ['Instead,', 'Regardless,', 'Nonetheless,'],
    'Cutting trip times by 22% and raising arrival reliability to 91% are two reinforcing positive results of bus-only lanes, requiring the additive transition "Moreover,".',
    [
      '"Instead" implies reliability replaced faster travel times rather than occurring alongside them.',
      '"Regardless" implies reliability rose despite an obstacle, contradicting the positive gain in Sentence 1.',
      '"Nonetheless" signals concession against an opposing claim rather than adding a second benefit.',
    ]
  ),
  mk(4, '4.1', 'RW2', 'challenging', 'Select concessive transition in nuanced scientific prose',
    'Seagrass meadows cover less than 0.2 percent of the world\'s ocean floor. _____ these underwater prairies bury organic carbon in coastal sediment up to thirty-five times faster per hectare than tropical rainforests. Which choice completes the text with the most logical transition?',
    'Even so,',
    ['Accordingly,', 'For instance,', 'In other words,'],
    'Despite occupying a tiny fraction (<0.2%) of seafloor area, seagrasses punch far above their weight in carbon storage—calling cleanly for the concessive transition "Even so,".',
    [
      '"Accordingly" implies tiny seafloor coverage directly causes rapid carbon burial, which is illogical.',
      '"For instance" treats exceptional carbon storage as an example of small seafloor area.',
      '"In other words" wrongly treats carbon burial rate as a mere paraphrase of 0.2% area coverage.',
    ]
  ),
  mk(4, '4.1', 'RW2', 'challenging', 'Choose clarifying restatement transition precisely',
    'Classical violins gain stability not from rigid glue joints alone, but from reversible hide glue that yields first under sudden humidity swings. _____ the seam intentionally opens before the spruce soundboard itself splits across the grain. Which choice completes the text with the most logical transition?',
    'Specifically,',
    ['Conversely,', 'Meanwhile,', 'Nevertheless,'],
    'Sentence 2 spells out the exact protective mechanism ("the seam intentionally opens before the spruce splits") mentioned generally as "yields first" in Sentence 1, making "Specifically," the precise link.',
    [
      '"Conversely" implies an opposite mechanism instead of clarifying how yielding hide glue protects spruce.',
      '"Meanwhile" suggests an unrelated simultaneous event rather than explaining Sentence 1\'s exact mechanism.',
      '"Nevertheless" signals contradiction where Sentence 2 directly elaborates Sentence 1.',
    ]
  ),

  // 4.2 Rhetorical Synthesis from Research Notes (+6)
  mk(4, '4.2', 'RW2', 'foundational', 'Synthesize research notes to highlight a specified contrast',
    'While researching renewable energy storage, a student took these notes: (1) Lithium-ion batteries respond in milliseconds and suit short 2- to 4-hour grid peaks. (2) Pumped-storage hydropower pumps water uphill into elevated reservoirs when electricity is cheap. (3) Released through turbines later, pumped hydro delivers multi-day power across large regional grids. (4) Pumped hydro accounts for more than 90 percent of global grid-scale storage capacity. The student wants to contrast the typical discharge duration of lithium-ion batteries with that of pumped-storage hydropower. Which choice best accomplishes this goal?',
    'Whereas lithium-ion batteries suit short 2- to 4-hour peaks, pumped-storage hydropower supplies multi-day regional power.',
    [
      'Pumped-storage hydropower pumps water uphill into reservoirs and supplies over 90 percent of global storage capacity.',
      'Lithium-ion batteries respond within milliseconds to stabilize electric grids whenever afternoon electricity demand rises.',
      'Both lithium-ion batteries and pumped-storage hydropower serve as grid-scale electricity storage technologies worldwide.',
    ],
    'This option directly pairs lithium-ion\'s short 2- to 4-hour peak window against pumped hydro\'s multi-day discharge duration, fulfilling the exact contrast goal concisely.',
    [
      'Focusing solely on pumped hydro\'s pumping process and 90% share omits lithium-ion duration completely.',
      'Describing lithium-ion millisecond response omits pumped hydro and fails to contrast discharge durations.',
      'Stating a general similarity between both technologies misses the requested duration contrast.',
    ]
  ),
  mk(4, '4.2', 'RW2', 'moderate', 'Select synthesis matching an engineering-adaptation goal',
    'A student researching biomimicry recorded these notes: (1) Japan\'s early Shinkansen bullet trains generated loud sonic booms when exiting narrow tunnels at 270 km/h. (2) Engineer Eiji Nakatsu was an avid birdwatcher who studied how kingfishers dive into water with barely a splash. (3) Kingfishers possess a long, tapered, wedge-shaped beak that slices cleanly between air and water. (4) Redesigning the Shinkansen nose after the kingfisher\'s beak cut tunnel noise, trimmed electricity use by 15 percent, and raised speed by 10 percent. The student wants to emphasize how studying a bird led to measurable train-performance improvements. Which choice best accomplishes this goal?',
    'Modeling the Shinkansen\'s nose on the kingfisher\'s splashless beak cut tunnel booms, saved 15% energy, and boosted speed 10%.',
    [
      'Early Shinkansen bullet trains in Japan generated loud sonic booms whenever exiting narrow mountain tunnels at 270 km/h.',
      'Kingfishers dive cleanly from air into water without splashing thanks to their long, tapered, wedge-shaped beaks.',
      'Railway engineer Eiji Nakatsu enjoyed birdwatching across Japan while working on high-speed passenger rail designs.',
    ],
    'This sentence connects the kingfisher beak inspiration directly to all three measurable train gains (lower tunnel noise, 15% energy savings, 10% speed gain).',
    [
      'Describing the original tunnel-boom problem omits both the kingfisher inspiration and performance improvements.',
      'Describing kingfisher diving alone never mentions the Shinkansen or its measurable engineering gains.',
      'Noting Nakatsu\'s hobby omits how the kingfisher beak improved bullet-train noise, energy, and speed.',
    ]
  ),
  mk(4, '4.2', 'RW2', 'moderate', 'Synthesize notes to introduce an unfamiliar historical figure',
    'A student researching early computer science took these notes: (1) Katherine Johnson worked as a research mathematician at NASA\'s Langley Research Center from 1953 to 1986. (2) She calculated orbital trajectories for Project Mercury and the 1969 Apollo 11 Moon landing. (3) Before his 1962 orbital flight, astronaut John Glenn asked specifically for Johnson to hand-verify the electronic computer\'s equations. (4) In 2015, she received the Presidential Medal of Freedom. The student wants to introduce Katherine Johnson to readers unfamiliar with her by highlighting her role in John Glenn\'s flight. Which choice best accomplishes this goal?',
    'NASA mathematician Katherine Johnson computed historic space trajectories, and John Glenn asked her to verify his 1962 orbital numbers.',
    [
      'In 2015, Katherine Johnson was awarded the Presidential Medal of Freedom for her long career at NASA Langley.',
      'Astronaut John Glenn completed his landmark orbital spaceflight in 1962 during NASA\'s early Project Mercury program.',
      'Katherine Johnson worked at NASA\'s Langley Research Center in Virginia across more than three decades from 1953 to 1986.',
    ],
    'This choice identifies who Katherine Johnson was ("NASA mathematician") while directly highlighting John Glenn\'s request that she verify his 1962 orbital flight equations.',
    [
      'Focusing on the 2015 Presidential Medal of Freedom omits her crucial verification role for John Glenn.',
      'Focusing on John Glenn\'s 1962 flight fails to introduce Katherine Johnson or her mathematical role.',
      'Stating only her employment dates at Langley leaves out John Glenn\'s 1962 orbital flight completely.',
    ]
  ),
  mk(4, '4.2', 'RW2', 'moderate', 'Synthesize notes emphasizing an ecological cause-effect chain',
    'A student studying kelp forests noted: (1) Sea urchins graze on giant kelp holdfasts along the Pacific coast. (2) Sea otters prey heavily on sea urchins, keeping urchin numbers in check. (3) Where nineteenth-century fur hunting eliminated sea otters, unchecked urchin populations stripped kelp forests down to bare "urchin barrens." (4) Reintroducing sea otters restores kelp canopies that shelter juvenile rockfish and crabs. The student wants to explain how losing sea otters transforms coastal habitats. Which choice best accomplishes this goal?',
    'Without sea otters to control them, booming sea-urchin populations overgraze kelp forests into bare urchin barrens.',
    [
      'Giant kelp canopies along the Pacific coast provide valuable shelter for juvenile rockfish and coastal crabs.',
      'Sea otters are marine mammals that once faced heavy commercial fur hunting along the Pacific coastline.',
      'Reintroducing sea otters along rocky coastlines can gradually help marine food webs recover over decades.',
    ],
    'This concise synthesis traces the exact causal chain requested: losing sea otters removes predation on urchins, triggering unchecked grazing that strips kelp forests into barren seafloors.',
    [
      'Noting healthy kelp habitat for rockfish omits sea otters and how their loss creates urchin barrens.',
      'Mentioning commercial fur hunting alone fails to explain how otter loss alters urchins and kelp habitats.',
      'Discussing recovery after reintroduction skips the specific habitat transformation caused by losing otters.',
    ]
  ),
  mk(4, '4.2', 'RW2', 'challenging', 'Synthesize notes to emphasize an unexpected finding',
    'A student researching ancient libraries recorded these notes: (1) Mount Vesuvius buried the Villa of the Papyri in Herculaneum under volcanic ash in 79 CE. (2) Hundreds of papyrus scrolls inside were carbonized into fragile charcoal lumps that crumble if unrolled. (3) Since 2023, researchers have used high-energy X-ray scans and computer imaging to detect faint carbon-ink letters inside unopened scrolls. (4) Virtual unwrapping has already revealed readable passages of ancient Greek philosophy never seen in nearly two millennia. The student wants to emphasize how modern imaging overcomes the fragility of the carbonized scrolls. Which choice best accomplishes this goal?',
    'By scanning unopened charcoal scrolls with high-energy X-rays, researchers read lost Greek philosophy without crumbling the papyrus.',
    [
      'In 79 CE, the eruption of Mount Vesuvius buried the Roman Villa of the Papyri in Herculaneum under deep ash.',
      'Hundreds of ancient papyrus scrolls buried at Herculaneum turned into brittle charcoal lumps that shatter if touched.',
      'Ancient Greek philosophical texts were preserved inside private Roman villas along Italy\'s Bay of Naples.',
    ],
    'This choice pairs the fragility obstacle ("unopened charcoal scrolls ... without crumbling") directly with the X-ray virtual-unwrapping breakthrough revealing lost Greek philosophy.',
    [
      'Recounting the 79 CE eruption gives background context without mentioning modern imaging or fragile scrolls.',
      'Stating only that the scrolls crumble omits the modern X-ray imaging breakthrough completely.',
      'Noting private Roman villa libraries omits both the carbonization hazard and virtual X-ray unwrapping.',
    ]
  ),
  mk(4, '4.2', 'RW2', 'challenging', 'Synthesize comparative architectural notes concisely',
    'A student researching vernacular architecture noted: (1) Traditional adobe homes in New Mexico use thick sun-dried earthen walls. (2) High thermal mass absorbs fierce midday desert heat slowly, keeping interiors cool all afternoon. (3) After sunset, the warmed adobe walls radiate stored heat indoors during chilly desert nights. (4) Lightweight wood-frame walls lack thermal mass and swing sharply in indoor temperature without mechanical HVAC. The student wants to explain why adobe walls moderate desert indoor temperatures more effectively than lightweight wood framing. Which choice best accomplishes this goal?',
    'Unlike lightweight wood walls, thick adobe\'s thermal mass absorbs midday heat and releases it indoors at night.',
    [
      'Traditional adobe houses across New Mexico have been constructed from sun-dried earthen bricks for centuries.',
      'Desert climates across the American Southwest often experience intense afternoon sunlight followed by chilly nights.',
      'Lightweight wood-frame homes depend heavily on mechanical heating and cooling systems throughout every season.',
    ],
    'This sentence directly contrasts adobe with lightweight wood framing while stating the exact two-phase thermal-mass mechanism (daytime heat absorption plus nighttime heat release).',
    [
      'Citing sun-dried brick history omits both thermal mass and any comparison with wood-frame walls.',
      'Describing desert temperature swings sets the scene without comparing adobe and wood-frame performance.',
      'Mentioning HVAC reliance in wood homes omits how adobe\'s thick earthen thermal mass moderates temperature.',
    ]
  ),
];

module.exports = { PSAT_ITEMS_RW_WAVE3 };
