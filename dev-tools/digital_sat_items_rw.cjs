#!/usr/bin/env node
'use strict';

// Digital SAT Reading & Writing Original Item Bank (120 items total)
// Domain 1: Craft and Structure (30 items: RW1.1=10, RW1.2=10, RW1.3=10)
// Domain 2: Information and Ideas (30 items: RW2.1=10, RW2.2=10, RW2.3=10)
// Domain 3: Standard English Conventions (30 items: RW3.1=10, RW3.2=10, RW3.3=10)
// Domain 4: Expression of Ideas (30 items: RW4.1=10, RW4.2=10, RW4.3=10)
// 100% original micro-passages and research notes; zero copyrighted College Board content.

const it = (unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons) => ({
  unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons,
});

const DSAT_ITEMS_RW = [
  // ================= DOMAIN 1: CRAFT AND STRUCTURE (30 ITEMS) =================
  // RW1.1 Words in Context (10)
  it(1, 'RW1.1', 'DSAT1', 'foundational', 'analyze',
    'Although botanists long dismissed the desert moss Syntrichia as a fragile curiosity, laboratory trials revealed it to be remarkably _____, reviving within minutes after months of complete desiccation. Which choice completes the text with the most logical and precise word?',
    'resilient',
    ['ornamental', 'unpredictable', 'redundant'],
    '"Although" contrasts "fragile" with a word describing an organism that revives rapidly after extreme drying, so "resilient" fits the sentence logic precisely.',
    [
      'ornamental describes visual decoration rather than the ability to survive and recover from severe drying.',
      'unpredictable suggests erratic behavior rather than the reliable recovery documented after desiccation.',
      'redundant means unnecessary or repetitive, which does not contrast with the opening description of fragility.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'foundational', 'analyze',
    'To prevent archival parchment from curling in museum cases, conservators maintain _____ humidity rather than allowing moisture levels to swing between winter dryness and summer dampness. Which choice completes the text?',
    'uniform',
    ['excessive', 'sporadic', 'ornate'],
    'The contrast phrase "rather than allowing moisture levels to swing" cues a word meaning steady and unchanging, which "uniform" supplies accurately.',
    [
      'excessive would damage parchment with too much moisture instead of keeping levels steady.',
      'sporadic describes irregular bursts, matching the very swings that conservators are trying to prevent.',
      'ornate refers to elaborate visual style and cannot sensibly modify museum humidity levels.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'moderate', 'analyze',
    'Early reviews dismissed composer Nadia Boulanger\'s harmonic sketches as overly restrained, yet modern musicologists praise that very economy of means as _____: every chord advances the piece\'s architecture. Which choice completes the text?',
    'judicious',
    ['haphazard', 'superfluous', 'clandestine'],
    'The colon explains that every single chord serves the architectural design, so the musicologists regard her restraint as wise and well-measured ("judicious").',
    [
      'haphazard means careless or random, contradicting the explanation that every chord advances the structure.',
      'superfluous means excessive or unneeded, the exact opposite of an praised economy of musical means.',
      'clandestine means secretive or concealed, which has no link to disciplined harmonic composition.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'moderate', 'analyze',
    'Because the mountain pass stayed buried under snowpack until late June, freight wagons faced _____ delays that forced valley merchants to stockpile flour months ahead of schedule. Which choice completes the text?',
    'protracted',
    ['negligible', 'fictitious', 'cordial'],
    'Stockpiling flour months in advance because snow blocked the pass until late June shows that the delays lasted a long time ("protracted").',
    [
      'negligible means too small to matter, which would not force merchants to stockpile supplies months early.',
      'fictitious means imaginary, contradicting the concrete physical snowpack closing the mountain pass.',
      'cordial describes warm social friendliness and cannot logically describe freight delays.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'moderate', 'analyze',
    'Geologists initially feared that volcanic ash would permanently sterilize the valley floor; instead, mineral-rich deposits _____ rapid colonization by native lupines within two growing seasons. Which choice completes the text?',
    'fostered',
    ['impeded', 'fabricated', 'revoked'],
    '"Instead" reverses the fear of permanent sterilization, showing that the mineral-rich ash actively encouraged or supported ("fostered") rapid plant colonization.',
    [
      'impeded means hindered or slowed down, which agrees with the fear of sterilization instead of reversing it.',
      'fabricated means invented or constructed artificially, an illogical verb for volcanic ash aiding wildflowers.',
      'revoked means officially canceled, a legal action that does not fit ecological plant colonization.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'moderate', 'analyze',
    'While a single weather buoy can report only local wave height, an interconnected grid of buoys provides a _____ view of how Pacific swells propagate across an entire basin. Which choice completes the text?',
    'comprehensive',
    ['fragmentary', 'dubious', 'solitary'],
    '"While" contrasts the narrow "only local" reading of one buoy with the wide, thorough ("comprehensive") basin-scale perspective offered by an interconnected grid.',
    [
      'fragmentary means incomplete or broken into pieces, echoing the limited single-buoy view rather than contrasting it.',
      'dubious means doubtful or suspect, which is unsupported when contrasting local with basin-wide coverage.',
      'solitary means alone, contradicting the passage\'s explicit focus on an interconnected multi-buoy grid.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'challenging', 'analyze',
    'Historian Elena Ortiz cautions against treating nineteenth-century travel diaries as transparent records, noting that authors routinely _____ unpleasant encounters to flatter their wealthy sponsors back home. Which choice completes the text?',
    'glossed over',
    ['magnified', 'corroborated', 'excavated'],
    'To flatter wealthy sponsors, travel writers minimized or smoothed away unpleasant events rather than recording them transparently, matching "glossed over" accurately.',
    [
      'magnified means exaggerated or made larger, which would draw more attention to unpleasant encounters.',
      'corroborated means confirmed with independent evidence, conflicting with the warning against unreliable diaries.',
      'excavated means dug up physically and does not fit how diary authors edited unpleasant anecdotes.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'challenging', 'analyze',
    'The chemist\'s new catalyst proved far less _____ than earlier platinum alloys: rather than requiring ultra-pure feedstock, it tolerated trace sulfur impurities without losing efficiency. Which choice completes the text?',
    'fastidious',
    ['versatile', 'abundant', 'inert'],
    'The explanation after the colon shows the old alloys demanded strict purity while the new catalyst tolerates impurities, so the new catalyst is less "fastidious" (less demanding).',
    [
      'versatile means adaptable to many conditions, so being less versatile would contradict tolerating impurities.',
      'abundant means plentiful, which does not connect to whether a catalyst tolerates trace sulfur impurities.',
      'inert means chemically inactive, contradicting the statement that the catalyst operates without losing efficiency.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'challenging', 'analyze',
    'Critics who anticipated a fiery manifesto were surprised by the architect\'s _____ essay, which examined brick thermal mass and courtyard shade in calm, unhurried prose. Which choice completes the text?',
    'measured',
    ['belligerent', 'cryptic', 'ephemeral'],
    'Expecting a "fiery manifesto" but receiving "calm, unhurried prose" directly cues "measured" (restrained, deliberate, and balanced in tone).',
    [
      'belligerent means hostile or aggressive, matching the fiery manifesto critics expected instead of surprising them.',
      'cryptic means obscure or puzzling, which is not signaled by the description of calm, unhurried architectural prose.',
      'ephemeral means short-lived, a temporal trait unrelated to the contrast between fiery and calm prose.',
    ]
  ),
  it(1, 'RW1.1', 'DSAT1', 'foundational', 'analyze',
    'Because urban light pollution washes out faint constellations, amateur astronomers often drive beyond city limits to find _____ skies where the Milky Way stands out sharply. Which choice completes the text?',
    'unencumbered',
    ['congested', 'hazardous', 'artificial'],
    'Driving away from washed-out city skies seeks clear viewing conditions free from bright glare, so "unencumbered" fits the contrast with light pollution.',
    [
      'congested means overcrowded or blocked, which describes polluted viewing conditions rather than clear dark skies.',
      'hazardous means dangerous, a risk never mentioned in the contrast between city glare and stargazing.',
      'artificial means human-made, which describes city light pollution rather than natural night skies.',
    ]
  ),

  // RW1.2 Text Structure and Purpose (10)
  it(1, 'RW1.2', 'DSAT1', 'foundational', 'analyze',
    'Many coastal planners assumed concrete seawalls offered the surest defense against rising tides. However, a 2023 survey of twelve estuaries found that restored salt marshes absorbed wave energy more effectively while rebuilding sediment after storms. Which choice best describes the overall structure of the text?',
    'It notes a common assumption and cites data that challenges it',
    ['It summarizes two competing budgets for coastal road construction', 'It traces the biography of an engineer who invented concrete seawalls', 'It argues that all estuaries have already disappeared under rising seas'],
    'Sentence 1 states a widespread assumption favoring concrete seawalls, and Sentence 2 pivots with "However" to empirical survey findings favoring restored salt marshes.',
    [
      'no road construction budgets appear anywhere in the two-sentence comparison of seawalls and marshes.',
      'the text mentions planners and a survey rather than recounting any individual engineer\'s biography.',
      'the passage highlights functioning restored salt marshes rather than claiming estuaries have vanished.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'foundational', 'analyze',
    'In nineteenth-century clockmaking, brass gears expanded slightly on warm days, causing pendulum clocks to lose seconds. To counter this drift, horologist John Harrison alternated brass and steel rods whose opposing thermal expansion kept the pendulum\'s center of mass steady. What is the main purpose of the text?',
    'To explain a technical problem and an engineering solution to it',
    ['To argue that nineteenth-century sailors rejected mechanical timepieces', 'To compare the market prices of raw brass and refined steel rods', 'To prove that temperature never influences precision metal instruments'],
    'Sentence 1 defines the thermal-expansion accuracy problem in brass clocks, and Sentence 2 explains how Harrison\'s bimetallic gridiron pendulum solved that drift.',
    [
      'the passage discusses clock accuracy and thermal expansion without mentioning sailors rejecting timepieces.',
      'no market prices for brass or steel are discussed anywhere in the short passage.',
      'the first sentence explicitly states that warmth expanded brass gears and caused clocks to lose time.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'moderate', 'analyze',
    'Honeybees perform waggle dances inside dark hives to indicate the distance and angle of floral patches. Yet ecologist Priya Nair found that when nectar is abundant right outside the hive, foragers frequently ignore dance directions and rely on familiar scent trails instead. What is the function of the second sentence?',
    'It qualifies the first sentence by noting when bees bypass dances',
    ['It disproves the claim that honeybees can ever perform waggle dances', 'It explains the anatomical muscles bees use to flap their wings', 'It criticizes beekeepers for placing hives near flowering orchards'],
    'The second sentence preserves the existence of waggle dancing while showing a specific condition—abundant nearby nectar—under which foragers rely on scent instead.',
    [
      'Nair\'s finding shows bees sometimes ignore dances, not that waggle dances do not exist.',
      'no flight-muscle anatomy is mentioned in either sentence of the passage.',
      'beekeeping placement decisions are never criticized or even discussed in the text.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'moderate', 'analyze',
    'Most medieval parchment manuscripts were scraped clean and reused when animal skins grew scarce, creating palimpsests. Using multispectral imaging—photographing pages under ultraviolet and infrared light—conservators can now read faint iron-gall ink buried beneath later texts without harming the page. Why does the author mention ultraviolet and infrared light?',
    'To specify how the imaging reveals hidden writing safely',
    ['To warn that modern light bulbs fade newly printed paper books', 'To prove medieval scribes worked exclusively during night hours', 'To compare the cost of parchment with modern synthetic polymers'],
    'The parenthetical phrase defines multispectral imaging concretely, explaining the physical wavelengths that let conservators recover erased ink nondestructively.',
    [
      'the wavelengths are described as a safe recovery tool, not as a hazard fading modern books.',
      'nothing in the text links multispectral conservation imaging to when medieval scribes worked.',
      'the passage never compares parchment prices against synthetic polymers.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'moderate', 'analyze',
    'In a quiet village novel by Elena Morales, the protagonist spends three chapters repairing a stone terrace wall after a winter flood. Each loose slate she resets parallels a strained friendship she slowly mends with her neighbors, turning physical masonry into an understated emblem of community renewal. What is the primary purpose of the text?',
    'To analyze how a recurring physical task functions symbolically',
    ['To instruct readers on traditional dry-stone masonry repair steps', 'To summarize the plot of every novel written by Elena Morales', 'To argue that rural floods cause irreparable structural damage'],
    'The passage explains how the protagonist\'s repeated wall-mending mirrors rebuilding community ties, analyzing its literary symbolism inside one novel.',
    [
      'no how-to masonry instructions are given; the text focuses on literary meaning in a novel.',
      'only a single novel and one recurring motif are examined, not Morales\'s entire bibliography.',
      'the text emphasizes successful restoration and renewal rather than irreparable flood damage.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'moderate', 'analyze',
    'Why do alpine marmots whistle sharply at approaching hawks even though calling draws attention to the caller? Field studies tracking tagged burrows show that alarm callers almost always share the meadow with close kin, suggesting the risk increases survival among shared genes. Which choice best describes the text\'s structure?',
    'It poses an evolutionary puzzle and offers an evidence-based answer',
    ['It lists five predators that hunt alpine mammals in winter months', 'It contrasts two competing field techniques for tagging wild birds', 'It narrates a hiker\'s firsthand encounter with a mountain hawk'],
    'The text opens with an apparent behavioral paradox ("Why do marmots whistle...") and answers it with field-tracking evidence pointing to kin selection.',
    [
      'only hawks are mentioned, not a five-predator inventory of winter hunters.',
      'the passage mentions tagged burrows to study marmots rather than comparing bird-tagging methods.',
      'the passage presents scientific field-study results rather than a hiker\'s personal story.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'challenging', 'analyze',
    'Early economists modeled consumers as purely rational calculators who maximize utility on every purchase. Behavioral experiments later revealed systematic shortcuts—such as valuing an object more once we own it—prompting modern textbooks to blend baseline rational models with documented cognitive biases. What role does the example of valuing owned objects play?',
    'It illustrates a behavioral pattern that prompted revising models',
    ['It demonstrates that consumers always choose the lowest sticker price', 'It proves classical mathematics cannot describe financial markets', 'It introduces a legal dispute over property ownership rights'],
    'The endowment-effect example concretely exemplifies the "systematic shortcuts" that led economists to expand classical models with behavioral findings.',
    [
      'valuing an owned item more highly reflects psychological attachment, not always seeking the lowest price.',
      'the text says textbooks blend both approaches rather than claiming mathematics cannot describe markets.',
      'the remark concerns consumer valuation bias rather than any courtroom property dispute.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'challenging', 'analyze',
    'During the 1930s, photographer Dorothea Lange recorded not only portraits of migrant families but also exact field notes quoting their words and crop prices. Curators emphasize that reading these captions alongside the negatives prevents viewers from reducing real individuals to anonymous icons of hardship. What is the main purpose of the text?',
    'To highlight why Lange\'s written notes matter for interpreting photos',
    ['To compare film grain sizes across 1930s large-format cameras', 'To argue that photographs should never be displayed with text labels', 'To trace crop-price fluctuations across five decades of U.S. farming'],
    'The passage explains what Lange recorded in her field notes and shows why curators treat those notes as vital context that preserves subjects\' individuality.',
    [
      'camera optics and film grain are never mentioned anywhere in the passage.',
      'the curators argue the exact opposite—that pairing captions with photographs enhances ethical understanding.',
      'crop prices appear only as one detail inside Lange\'s notes, not as a five-decade economic history.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'challenging', 'analyze',
    'Acoustic engineers designing symphony halls once prioritized reverberation time above all else. Recent listening tests, however, indicate that early lateral reflections—sound bouncing off side walls within eighty milliseconds—create the sense of envelopment audiences prize most, even in halls with moderate reverberation. How does the second sentence relate to the first?',
    'It shifts focus from one acoustic metric to a more decisive factor',
    ['It confirms that reverberation time remains the only factor listeners notice', 'It recommends removing side walls from modern concert venues entirely', 'It explains why orchestral musicians prefer outdoor amphitheaters'],
    'After Sentence 1 notes the traditional emphasis on reverberation time, Sentence 2 uses "however" and listening tests to elevate early lateral reflections as the key driver of envelopment.',
    [
      'the second sentence explicitly undercuts the idea that reverberation time alone dominates audience perception.',
      'side walls are essential for creating the prized lateral reflections, so removing them would destroy the effect.',
      'outdoor amphitheaters are never mentioned anywhere in the passage.',
    ]
  ),
  it(1, 'RW1.2', 'DSAT1', 'foundational', 'analyze',
    'Unlike standard road asphalt, permeable pavement leaves tiny interconnected voids between aggregate stones. During heavy downpours, rainwater drains straight into a gravel bed below rather than pooling across intersections and overwhelming storm sewers. What is the primary purpose of the passage?',
    'To explain how permeable pavement\'s structure reduces stormwater runoff',
    ['To list cities that banned gravel driveways during the past decade', 'To debate whether concrete bridges outlast asphalt highways in snow', 'To calculate the exact paving cost per square mile of city streets'],
    'Sentence 1 describes the porous internal structure of permeable pavement, and Sentence 2 explains the drainage benefit that structure produces during heavy rain.',
    [
      'no municipal bans on gravel driveways appear anywhere in the text.',
      'bridge durability and winter snow are outside the scope of this rainwater-drainage explanation.',
      'no paving costs or financial calculations are mentioned in either sentence.',
    ]
  ),

  // RW1.3 Cross-Text Connections (10)
  it(1, 'RW1.3', 'DSAT1', 'foundational', 'compare',
    'Text 1: Urban planners often praise bike-share kiosks near rail stations for cutting short car trips during weekday commutes. Text 2: Transportation analyst Omar Haddad agrees that station kiosks reduce short drives, but his rider surveys show usage stays low unless protected lanes connect those stations to residential blocks. How would Haddad (Text 2) most likely respond to Text 1?',
    'Affirm the benefit while stressing a needed infrastructure condition',
    ['Deny that rail commuters ever use shared bicycles for short trips', 'Propose closing rail stations so residents walk to work instead', 'Argue that bike-share kiosks increase weekday highway congestion'],
    'Text 2 explicitly agrees with Text 1\'s core benefit ("reduces short drives") while adding a practical prerequisite (protected connecting lanes) to realize broad adoption.',
    [
      'Haddad explicitly agrees that station kiosks cut short drives, so he does not deny commuter use.',
      'Text 2 advocates connecting bike lanes to rail stations rather than closing rail transit.',
      'neither text claims that bicycle kiosks worsen highway traffic congestion.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'moderate', 'compare',
    'Text 1: Astronomer Lin Zhao argues that bright rings around young stars mark zones where newly formed planets have swept dust clear. Text 2: Astrophysicist David Bell cautions that magnetic turbulence in gas disks can carve identical dust-free gaps even when no planet is present. What is the main point of disagreement between Text 1 and Text 2?',
    'Whether dust-free rings reliably signal the presence of young planets',
    ['Whether telescopes can detect bright rings around distant stars', 'Whether stars emit light across the visible electromagnetic spectrum', 'Whether gas disks exist anywhere outside our own solar system'],
    'Both texts accept the existence of dust-free rings around young stars, but Zhao attributes them to planets while Bell notes magnetic turbulence can mimic the same gaps without planets.',
    [
      'both authors take the observed rings as an established starting fact rather than disputing detection.',
      'electromagnetic light emission by stars is never contested in either passage.',
      'both texts discuss gas and dust disks around other stars, agreeing those disks exist.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'moderate', 'compare',
    'Text 1: Literary scholar Clara Vance praises nineteenth-century serialized novels for hooking readers with cliffhangers at the end of every monthly installment. Text 2: Book historian Samira Patel notes that monthly serialization also let authors revise subplots mid-story in response to readers\' letters, making the serialized novel a collaborative form. How does Text 2 extend Text 1?',
    'It adds an interactive dimension to the serialization format',
    ['It argues that serialized novels were never published in monthly parts', 'It claims Victorian readers disliked suspenseful chapter endings', 'It insists authors refused to read correspondence from subscribers'],
    'While Text 1 focuses on suspenseful cliffhangers, Text 2 broadens the picture by showing how monthly gaps enabled ongoing feedback between readers and authors.',
    [
      'Text 2 explicitly refers to "monthly serialization," agreeing completely with Text 1 on the publication rhythm.',
      'Patel does not dispute Vance\'s claim about cliffhangers; she adds a second feature of serialization.',
      'Text 2 states the exact opposite—that authors adjusted subplots in response to readers\' letters.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'moderate', 'compare',
    'Text 1: Archaeologist Marcus Cole attributes the sudden spread of bronze axes across northern trade towns to migrating metalworkers who settled in new valleys. Text 2: Chemical isotope tests by Eva Lindstrom show that the tin and copper came from distant southern mines while the mold styles remained strictly local, suggesting trade in raw ingots rather than migration. How does Text 2 relate to Text 1?',
    'It offers isotopic evidence favoring trade over population migration',
    ['It confirms that northern towns lacked any local metal-casting molds', 'It proves that bronze axes were actually forged out of pure iron', 'It shows that metalworkers migrated northward from Arctic islands'],
    'Text 2 counters Cole\'s migration explanation by combining foreign metal isotopes with local mold styles to argue that raw metal traveled through trade networks.',
    [
      'Lindstrom specifically notes that mold styles remained strictly local, showing northern towns did cast locally.',
      'the chemical analysis tested tin and copper (the ingredients of bronze), not pure iron.',
      'Text 2 points to southern ore sources and trade ingots rather than migration from Arctic islands.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'moderate', 'compare',
    'Text 1: Cognitive psychologist Tessa Wu finds that handwriting lecture notes improves recall compared with verbatim typing because slower writing forces students to paraphrase ideas. Text 2: Researcher Kenji Sato replicated Wu\'s experiment but allowed typists to summarize in brief bullet points; under that rule, typists matched handwriters on recall tests. Based on Text 2, how would Sato view Text 1\'s conclusion?',
    'Active summarizing—not pen and paper itself—drives the recall gain',
    ['Verbatim typing always produces stronger memory than paraphrasing', 'Handwriting lecture notes slows comprehension and lowers exam scores', 'Students should stop taking any written notes during college lectures'],
    'Sato\'s replication isolated the mechanism: once typists also paraphrased instead of transcribing verbatim, the recall gap vanished, showing processing depth rather than medium mattered.',
    [
      'Sato matched handwriters only when typists summarized in bullets, not when they typed verbatim.',
      'both texts show paraphrased handwriting performs well; neither claims handwriting lowers scores.',
      'both studies examine effective note-taking methods rather than discouraging notes altogether.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'challenging', 'compare',
    'Text 1: Ecologist Hannah Brooks warns that reintroducing wolves to highland parks lowers elk browsing so dramatically that willow thickets rebound along riverbanks. Text 2: Hydrologist Ben Morales notes that willow recovery in those same parks stalled wherever decades of elk overgrazing had already lowered water tables below willow root depth. Which statement best synthesizes both texts?',
    'Predator-driven recovery can depend on intact local hydrology',
    ['Wolves directly excavate deep irrigation trenches along dry riverbanks', 'Elk browsing has no measurable impact on young willow shoots anywhere', 'Highland parks should remove all native willows to restore water tables'],
    'Together, the texts show that reduced elk browsing (Text 1) enables willow regrowth only where underlying groundwater remains reachable for roots (Text 2).',
    [
      'neither text suggests wolves physically dig trenches; wolves act by altering elk browsing behavior.',
      'Text 2 explicitly attributes lowered water tables to decades of elk overgrazing, confirming elk impact.',
      'both authors view willow recovery positively rather than advocating removing native plants.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'challenging', 'compare',
    'Text 1: Economist Luis Vega contends that congestion tolls in city centers discourage shoppers and hurt downtown retail revenues. Text 2: Municipal data from Stockholm\'s toll trial indicate that while single-occupant car entries fell 20 percent, transit ridership rose and downtown retail sales grew slightly over the following year. How does Text 2 bear on Text 1?',
    'It presents municipal evidence contradicting Vega\'s retail prediction',
    ['It proves congestion tolls increase single-occupant commuter driving', 'It confirms that downtown stores closed immediately after tolls began', 'It argues that city centers should eliminate public transit networks'],
    'Text 2 directly challenges Vega\'s claim of declining retail revenue by citing Stockholm\'s real-world outcome of slight retail growth alongside higher transit ridership.',
    [
      'Text 2 reports a 20 percent decline in single-occupant car entries, not an increase.',
      'Stockholm\'s data showed slight retail growth rather than widespread store closures.',
      'Text 2 highlights rising transit ridership as a positive offset rather than proposing cutting transit.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'challenging', 'compare',
    'Text 1: Art curator Maya Lin-Chen argues that dim museum lighting protects fragile silk tapestries from irreversible ultraviolet fading. Text 2: Conservation scientist Aaron Levy agrees that ultraviolet rays bleach dyes, yet he demonstrates that modern narrow-band LEDs eliminate ultraviolet wavelengths while letting viewers see true colors at brighter levels. On what point do both authors agree?',
    'Ultraviolet light poses a serious fading risk to historic silk dyes',
    ['Historic tapestries must always be viewed in near-total darkness', 'Traditional tungsten spotlights emit zero damaging light wavelengths', 'Modern LED fixtures bleach textiles faster than direct window sun'],
    'Both authors explicitly share the premise that ultraviolet light causes dye fading; they differ only on whether dimness is still required once UV-free LEDs are available.',
    [
      'Levy argues that UV-free LEDs permit brighter viewing, so he does not agree on mandatory dimness.',
      'neither author praises tungsten spotlights as risk-free; Text 2 specifically cites narrow-band LEDs.',
      'Text 2 claims the exact opposite—that narrow-band LEDs eliminate the harmful ultraviolet wavelengths.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'foundational', 'compare',
    'Text 1: Educator Nora Grant asserts that short daily vocabulary quizzes build stronger long-term retention than a single end-of-month review session. Text 2: Classroom trials by Miguel Torres found that students taking five-minute quizzes twice a week outperformed students who studied the same words in one long session three weeks later. How does Text 2 relate to Text 1?',
    'It provides empirical classroom evidence supporting Grant\'s claim',
    ['It shows that long monthly cramming produces the highest retention', 'It criticizes Grant for testing mathematics rather than vocabulary', 'It proves that five-minute quizzes reduce student attendance rates'],
    'Torres\'s classroom trial directly corroborates Grant\'s assertion that spaced short quizzes beat massed single-session review for long-term retention.',
    [
      'Torres\'s data favored twice-weekly five-minute quizzes over the single long review session.',
      'both texts focus specifically on vocabulary retention, not on mathematics instruction.',
      'student attendance rates are never mentioned in either passage.',
    ]
  ),
  it(1, 'RW1.3', 'DSAT1', 'moderate', 'compare',
    'Text 1: Paleontologist Owen Park proposes that feathered dinosaurs first evolved downy coats strictly for thermal insulation in cool climates. Text 2: Fossil analyst Grace Okafor points out that several small feathered species lived in warm subtropical basins and displayed bright iridescent tail plumes, pointing toward visual signaling as an additional early role. What does Text 2 suggest about Text 1\'s proposal?',
    'It may be too narrow by excluding visual display as an early role',
    ['It falsely claims that dinosaurs ever possessed fossilized feathers', 'It proves subtropical climates were colder than polar ice sheets', 'It demonstrates that tail plumes were used exclusively for swimming'],
    'Okafor does not reject insulation entirely—she calls signaling "an additional early role"—showing Park\'s "strictly for insulation" claim is overly restrictive.',
    [
      'Text 2 explicitly cites small feathered species, agreeing completely that feathered dinosaurs existed.',
      'Text 2 contrasts warm subtropical basins with cool climates rather than calling them colder.',
      'iridescent tail plumes are linked to visual signaling, not to underwater swimming.',
    ]
  ),

  // ================= DOMAIN 2: INFORMATION AND IDEAS (30 ITEMS) =================
  // RW2.1 Central Ideas and Details (10)
  it(2, 'RW2.1', 'DSAT2', 'foundational', 'analyze',
    'In arid parts of Chile, coastal hills trap dense marine fog known as camanchaca. Community engineers stretch fine polypropylene mesh nets perpendicular to the wind; droplets coalesce on the fibers and drip into gravity-fed pipes, supplying potable water to villages miles from any river. Which choice best states the central idea of the text?',
    'Mesh fog collectors convert coastal mist into usable village water',
    ['Chilean villages rely exclusively on deep river dams for drinking water', 'Polypropylene mesh nets are designed primarily to block strong storms', 'Marine fog prevents any coastal communities from living near hills'],
    'The passage explains how mesh nets capture coastal camanchaca fog droplets and channel them through pipes to deliver drinking water in dry regions.',
    [
      'the text specifies that these villages sit miles from any river and use fog harvesting instead.',
      'the nets are built to collect water droplets rather than to serve as storm windbreaks.',
      'far from preventing settlement, the marine fog supplies the water that sustains the villages.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'foundational', 'analyze',
    'Before standardized time zones were adopted in 1883, each North American town set its clocks to local solar noon, creating dozens of conflicting schedules along a single railway line. Railroad companies coordinated four continental zones so dispatchers could prevent collisions and publish coherent timetables. According to the text, why did railroads coordinate standard time zones?',
    'To prevent scheduling conflicts and improve rail safety',
    ['To lengthen daylight hours during winter harvest months', 'To replace mechanical station clocks with sundials nationwide', 'To eliminate passenger trains running between neighboring states'],
    'The passage explicitly links the four standard zones to resolving dozens of conflicting local solar schedules so dispatchers could prevent collisions and publish coherent timetables.',
    [
      'standard time zones aligned regional clocks rather than changing the length of winter daylight.',
      'railroads moved away from local solar time toward synchronized clocks, not toward sundials.',
      'coordinated timetables facilitated interstate rail travel rather than eliminating passenger trains.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'moderate', 'analyze',
    'Sea otters lack the thick blubber layer that insulates whales and seals. Instead, they maintain body heat in cold Pacific waters through the densest fur of any mammal—up to a million hairs per square inch—and a rapid metabolism that requires eating roughly a quarter of their body weight daily. Which choice best states the main idea?',
    'Sea otters stay warm via ultra-dense fur and high food intake',
    ['Sea otters rely on thicker blubber layers than Pacific whales possess', 'Sea otters migrate to tropical reefs each winter to conserve energy', 'Dense fur allows sea otters to survive weeks without eating anything'],
    'The passage contrasts sea otters with blubber-insulated marine mammals and identifies their two compensating adaptations: extraordinarily dense fur and a high-calorie metabolism.',
    [
      'the opening sentence states explicitly that sea otters lack a thick blubber layer.',
      'no winter migration to tropical reefs is mentioned anywhere in the text.',
      'the passage says the exact opposite—otters must eat about a quarter of their body weight daily.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'moderate', 'analyze',
    'Violin makers have long debated why seventeenth-century Cremonese instruments project so clearly in large halls. Acoustic scans of spruce soundboards by physicist Andrea Rossi revealed unusually uniform wood density across annual growth rings, likely linked to slow tree growth during Europe\'s cool Little Ice Age. According to the text, what may explain the uniform spruce density?',
    'Slow tree growth during a cooler European climatic period',
    ['Synthetic chemical varnishes invented in twentieth-century laboratories', 'Kiln drying the spruce logs over high-temperature charcoal furnaces', 'Harvesting tropical hardwoods shipped overland from coastal jungles'],
    'The second sentence connects the unusually uniform density across annual growth rings directly to slow tree growth during Europe\'s cool Little Ice Age.',
    [
      'synthetic twentieth-century varnishes could not have been applied to seventeenth-century violins.',
      'kiln drying over charcoal is never mentioned as a factor in the acoustic scan findings.',
      'the instruments were built from European spruce soundboards, not imported tropical hardwoods.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'moderate', 'analyze',
    'Librarians preserving nineteenth-century newspapers face a dual hurdle: cheap wood-pulp paper turns acidic and brittle within decades, while early microfilm reels often blur fine print. Hybrid workflows now pair high-resolution optical scanning with climate-controlled vaults so fragile originals stay intact even as scholars search text digitally. What is the central idea?',
    'Combining digitization with cold storage addresses two preservation limits',
    ['Nineteenth-century wood-pulp paper lasts longer than modern cotton rag', 'Microfilm reels provide sharper digital text search than optical scans', 'Libraries discard physical newspapers immediately after scanning them'],
    'The passage outlines the twin drawbacks of acidic paper and blurry microfilm and shows how pairing high-resolution scanning with climate vaults resolves both.',
    [
      'the text notes that cheap wood-pulp paper turns acidic and brittle within decades.',
      'early microfilm reels are criticized for blurring fine print rather than praised for crisp search.',
      'the hybrid workflow explicitly keeps fragile physical originals intact inside climate-controlled vaults.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'moderate', 'analyze',
    'In many coral reefs, cleaner wrasses operate fixed "cleaning stations" where larger predatory fish pause motionless to have parasites removed from their gills. Remarkably, predators rarely attack wrasses at these stations, because losing reliable parasite removal costs more over time than a single small meal provides. What explains predators\' restraint at cleaning stations?',
    'Ongoing parasite removal yields greater long-term value than eating wrasses',
    ['Cleaner wrasses are too large and heavily armored for predators to bite', 'Predatory fish lose their sense of sight whenever they enter shallow reefs', 'Parasites live exclusively on coral rock and never attach to fish gills'],
    'The passage explicitly states that predators refrain from attacking because dependable long-term parasite removal outweighs the short-term caloric gain of eating one small fish.',
    [
      'the passage describes wrasses as a "single small meal," not as large armored prey.',
      'no loss of predator vision in shallow water is mentioned anywhere in the text.',
      'the opening sentence notes specifically that wrasses remove parasites from the predators\' gills.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'challenging', 'analyze',
    'Architects restoring historic adobe churches in New Mexico found that sealing earthen walls with modern waterproof cement actually accelerated collapse. Trapped ground moisture could no longer evaporate outward through breathable mud plaster, softening the inner adobe bricks until walls buckled. Which statement best captures the text\'s main point?',
    'Impermeable cement traps moisture inside adobe walls and weakens them',
    ['Modern waterproof cement doubles the structural lifespan of adobe bricks', 'Historic New Mexico churches were originally built from poured concrete', 'Evaporating ground moisture hardens waterproof cement into solid granite'],
    'The passage explains the counterintuitive finding that sealing breathable earthen adobe with waterproof cement prevents evaporation and weakens the interior bricks.',
    [
      'the text explicitly reports that waterproof cement accelerated collapse rather than extending lifespan.',
      'the historic churches are described as earthen adobe walls, not poured concrete structures.',
      'the text says trapped moisture softened inner adobe bricks rather than turning cement into granite.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'challenging', 'analyze',
    'While GPS satellites broadcast accurate signals outdoors, radio waves weaken sharply inside steel skyscrapers and subway tunnels. To bridge these blind spots, navigation engineers pair smartphone inertial accelerometers with magnetic-field maps of steel floor beams, letting devices track steps reliably underground. What is the central idea of the passage?',
    'Combining motion sensors and magnetic maps enables indoor navigation',
    ['GPS satellites cease broadcasting whenever clouds pass over cities', 'Steel floor beams amplify satellite radio waves inside deep subways', 'Smartphones can navigate underground only by laying copper rail cables'],
    'Because GPS degrades inside steel structures, engineers fuse inertial accelerometers with magnetic maps of structural steel to maintain reliable indoor positioning.',
    [
      'the text identifies steel buildings and tunnels—not clouds—as the cause of GPS signal weakening.',
      'the opening sentence states that steel structures weaken GPS radio waves rather than amplifying them.',
      'no copper rail cables are mentioned; devices use built-in accelerometers and magnetic-field maps.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'challenging', 'analyze',
    'For centuries, mapmakers struggled to flatten Earth\'s spherical surface onto paper without distortion. Gerardus Mercator\'s 1569 projection preserved compass angles accurately for ocean navigators, yet it inflated the apparent land area of high-latitude regions like Greenland compared with equatorial continents. Which trade-off does the text identify in Mercator\'s projection?',
    'Accurate compass directions came at the cost of distorted polar areas',
    ['Equal continental land areas came at the cost of reversed compass bearings', 'Mercator\'s map eliminated all geometric distortion across every latitude', 'Equatorial continents appeared far larger than they actually are'],
    'The passage explicitly balances Mercator\'s navigational strength (accurate compass angles) against its geometric drawback (exaggerating high-latitude land area relative to the equator).',
    [
      'the trade-off ran the other way: compass angles were preserved while land areas became distorted.',
      'the opening sentence states flattening a sphere always introduces distortion, and Mercator inflated polar sizes.',
      'high-latitude regions like Greenland were inflated relative to equatorial continents, not the reverse.',
    ]
  ),
  it(2, 'RW2.1', 'DSAT2', 'foundational', 'analyze',
    'Bumblebees can detach pollen tightly locked inside tomato blossoms by clutching the flower and vibrating their flight muscles at roughly 300 hertz without flapping their wings. Because honeybees lack this "buzz pollination" behavior, commercial greenhouse tomato growers routinely introduce bumblebee colonies to boost fruit set. Why do greenhouse growers introduce bumblebees?',
    'Bumblebees vibrate blossoms to release tightly held tomato pollen',
    ['Bumblebees produce twice as much liquid honey as commercial honeybees', 'Honeybees refuse to enter warm glass buildings during daylight hours', 'Tomato plants cannot grow leafy stems without bumblebee wing flaps'],
    'The text directly explains that bumblebees perform buzz pollination—vibrating muscles to shake loose locked tomato pollen—a behavior honeybees lack.',
    [
      'honey production is never mentioned; bumblebees are introduced specifically for tomato pollination.',
      'the text contrasts buzz-pollination capability rather than claiming honeybees avoid greenhouses.',
      'the passage explicitly notes bumblebees buzz without flapping their wings to release pollen, not to grow stems.',
    ]
  ),

  // RW2.2 Command of Evidence (Textual & Quantitative) (10)
  it(2, 'RW2.2', 'DSAT2', 'foundational', 'evaluate',
    'A nutritionist claims that soaking dried chickpeas in a mild baking-soda solution shortens cooking time more than plain-water soaking. A kitchen trial records: Unsoaked = 115 min; Plain water = 68 min; Salted water = 64 min; Baking-soda water = 42 min. Which choice uses data from the trial to best support the claim?',
    'Baking-soda chickpeas cooked in 42 min versus 68 min for plain water',
    ['Unsoaked chickpeas required 115 minutes to soften in the kitchen trial', 'Salted water and plain water both required more than one hour of boiling', 'All four chickpea batches were cooked in identical heavy stainless pots'],
    'The claim specifically compares baking-soda soaking against plain-water soaking, and the 42-minute versus 68-minute comparison directly confirms a substantial reduction.',
    [
      'citing unsoaked chickpeas alone omits both soaking treatments named in the nutritionist\'s claim.',
      'comparing salted and plain water omits the baking-soda treatment central to the hypothesis.',
      'pot material is an unmentioned control detail rather than data supporting the cooking-time difference.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'foundational', 'evaluate',
    'In a short story, a critic argues that the narrator feels quiet pride in her grandfather\'s modest shoemaking workshop despite its cramped space. Which quotation from the story best supports the critic\'s claim?',
    '"Every scuffed awl hung in gleaming order like tools of a master craft."',
    ['"I tripped twice over crates of damp leather stacked beside the narrow door."', '"Few passersby glanced through the dusty front window on rainy Tuesdays."', '"He often remarked that shoe repair paid far less than factory accounting."'],
    'Describing the well-used awls as hanging "in gleaming order like tools of a master craft" directly conveys admiration and quiet pride in the modest workspace.',
    [
      'tripping over damp leather emphasizes clutter and inconvenience rather than pride.',
      'passersby ignoring a dusty window conveys neglect rather than the narrator\'s admiration.',
      'noting low earnings focuses on financial limits rather than quiet pride in craftsmanship.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'moderate', 'evaluate',
    'An urban forester hypothesizes that permeable tree pits raise soil moisture more than standard concrete-bordered pits during dry summers. Sensor data across 4 weeks show: Permeable pit = 28% moisture, 24 C soil temp; Concrete-bordered pit = 17% moisture, 27 C soil temp. Which choice best supports the hypothesis?',
    'Permeable pits averaged 28% soil moisture compared with 17% in concrete pits',
    ['Concrete-bordered tree pits averaged a warmer soil temperature of 27 C', 'Sensors collected continuous readings across four consecutive summer weeks', 'Both tree-pit designs held young maple saplings planted along main avenues'],
    'The hypothesis specifically predicts higher soil moisture in permeable pits, so comparing 28% versus 17% soil moisture directly validates both the variable and direction.',
    [
      'soil temperature is accurate to the data but measures a different variable from soil moisture.',
      'monitoring duration confirms study length without addressing whether moisture actually differed.',
      'species planted is not in the data and does not show a difference in soil moisture.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'moderate', 'evaluate',
    'A marine biologist proposes that juvenile clownfish locate healthy home reefs primarily by following acoustic reef noise rather than chemical water cues. Which experimental finding would most directly weaken this proposal?',
    'Juveniles swam to reef water in silent tanks yet ignored loud filtered water',
    ['Adult clownfish stayed near anemones whenever sharks patrolled nearby', 'Healthy coral reefs generated louder snapping-shrimp pops than dead rubble', 'Juvenile clownfish grew slightly faster when fed twice daily in lab tanks'],
    'Swimming toward chemical reef water in silence while ignoring acoustic recordings in filtered water shows chemical cues—not sound—drive orientation, directly weakening the hypothesis.',
    [
      'predator avoidance by adult fish does not test how juveniles use sound versus chemical cues.',
      'confirming reefs are noisy does not weaken the claim that juveniles follow that sound.',
      'feeding growth rates in captivity have no bearing on sensory reef navigation.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'moderate', 'evaluate',
    'A public-transit report claims that adding dedicated bus lanes improves on-time reliability most during evening rush hour. Corridor data show on-time arrival before vs. after dedicated lanes: Morning peak 74% -> 81%; Midday 88% -> 90%; Evening peak 62% -> 86%. Which data comparison best supports the report\'s claim?',
    'Evening on-time rates jumped 24 points, versus 7 morning and 2 midday',
    ['Midday buses already achieved 88 percent on-time arrival before the change', 'Morning peak buses reached 81 percent on-time reliability after redesign', 'Dedicated bus lanes were painted bright red along six downtown blocks'],
    'Comparing all three periods (+24 percentage points evening vs. +7 morning and +2 midday) directly proves evening rush hour saw the largest reliability gain.',
    [
      'citing pre-change midday performance alone does not show which period improved the most.',
      'citing morning post-change reliability omits the evening comparison required by "most."',
      'lane paint color is unmentioned and provides no on-time performance evidence.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'moderate', 'evaluate',
    'A literary scholar claims that poet Maya Alvarez portrays autumn not as a season of loss but as an active workshop of preparation. Which lines from Alvarez\'s poem best illustrate this claim?',
    '"Squirrels tally oak mast while roots lock starch deep for spring."',
    ['"Cold mist erases the orchard path until only bare grey fenceposts stand."', '"Last July\'s bright swallows vanished southward weeks before the first frost."', '"Every fallen maple leaf dissolves quietly into the dark November mud."'],
    'Imagery of squirrels tallying acorns and roots locking starch away for spring depicts purposeful preparation, matching the scholar\'s "active workshop" interpretation.',
    [
      'erased paths and bare grey fenceposts emphasize bleakness and absence rather than active preparation.',
      'vanished swallows focus on departure and loss rather than purposeful winter preparation.',
      'leaves dissolving into dark mud conveys decay rather than industrious readiness.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'challenging', 'evaluate',
    'Agronomists claimed that intercropping clover between corn rows reduces synthetic fertilizer needs without sacrificing corn yield. Four-plot data (tons/hectare, fertilizer kg/ha): Corn alone = 9.2 t/ha, 180 kg/ha; Corn + clover = 9.3 t/ha, 110 kg/ha; Corn + rye = 8.1 t/ha, 140 kg/ha. Which finding best supports the claim?',
    'Corn with clover yielded 9.3 t/ha using 70 kg/ha less fertilizer than corn alone',
    ['Corn with rye required 40 kg/ha less fertilizer than the corn-alone plot', 'Corn alone received the highest synthetic fertilizer input at 180 kg/ha', 'Clover fixed atmospheric nitrogen in test plots monitored during April'],
    'The claim requires BOTH lower fertilizer use AND maintained yield for corn + clover; citing 9.3 t/ha (matching 9.2) with 110 vs. 180 kg/ha confirms both halves.',
    [
      'corn + rye lowered yield to 8.1 t/ha and does not even test the clover treatment named in the claim.',
      'stating corn alone\'s fertilizer rate omits whether clover maintained corn yield while cutting fertilizer.',
      'April nitrogen fixation is not in the yield table and does not prove corn yield was preserved.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'challenging', 'evaluate',
    'A sleep researcher hypothesizes that dim amber evening light preserves melatonin secretion better than standard cool-white LEDs at equal brightness. Which study result would most directly support this hypothesis?',
    'Melatonin stayed near baseline under amber LEDs but dropped 45% under cool-white',
    ['Participants rated warm amber rooms as slightly cozier than bright offices', 'Turning off all room lamps at sunset increased melatonin compared with noon', 'Cool-white LEDs consumed 12 percent less electricity per lumen than halogens'],
    'Directly contrasting preserved melatonin under equal-brightness amber LEDs against a 45% drop under cool-white LEDs tests the exact physiological variable in the hypothesis.',
    [
      'subjective coziness ratings do not measure melatonin secretion levels.',
      'comparing total darkness against noon does not contrast amber LEDs with cool-white LEDs.',
      'electrical efficiency per lumen is an engineering metric unrelated to human melatonin.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'challenging', 'evaluate',
    'Sociologists argued that library branch closures reduced children\'s book borrowing primarily because families lacked nearby physical access, not because digital e-books replaced print. Which finding would most strongly support this argument?',
    'When a mobile bookmobile visited closed neighborhoods, print borrowing rebounded 80%',
    ['Citywide adult audiobook downloads increased by 15 percent over five years', 'Libraries that remained open extended their Sunday afternoon reading hours', 'Elementary schools purchased tablet carts for fifth-grade science classes'],
    'Restoring physical access via a bookmobile caused an 80% rebound in print borrowing, confirming that lack of physical proximity—not lack of print demand—caused the drop.',
    [
      'adult audiobook growth neither measures children\'s print demand nor tests physical access.',
      'extended hours at open branches do not explain why borrowing fell in closed-branch neighborhoods.',
      'school science tablets do not test whether families stopped wanting print library books.',
    ]
  ),
  it(2, 'RW2.2', 'DSAT2', 'foundational', 'evaluate',
    'A cycling coach claims that wider 32 mm road tires roll faster over rough pavement than narrow 23 mm tires at identical pedaling power. Track tests on cobbles record: 23 mm at 250 W = 28.1 km/h; 28 mm at 250 W = 29.4 km/h; 32 mm at 250 W = 30.6 km/h. Which statement uses the test data to support the claim?',
    'At 250 W on cobbles, 32 mm tires averaged 30.6 km/h versus 28.1 km/h for 23 mm',
    ['The 28 mm tires outperformed the 23 mm tires by 1.3 kilometers per hour', 'All three tire widths were tested on the same cyclist\'s aluminum road frame', 'Narrow 23 mm tires weighed 65 grams less per wheel than 32 mm tires'],
    'Comparing 30.6 km/h for 32 mm against 28.1 km/h for 23 mm at the same 250 W directly supports the coach\'s exact comparison on rough pavement.',
    [
      'comparing 28 mm and 23 mm omits the 32 mm tire specifically named in the coach\'s claim.',
      'frame uniformity describes experimental control rather than speed results.',
      'wheel weight is not in the track speed data and does not prove faster rolling speed.',
    ]
  ),

  // RW2.3 Logical Inferences (10)
  it(2, 'RW2.3', 'DSAT2', 'foundational', 'analyze',
    'Freshwater mussels can survive only in streams where silt stays low enough to avoid clogging their filter gills. During a regional survey, biologists found thriving colonies of native mussels along the upper Cedar River but none downstream of an unpaved logging road. It is therefore reasonable to infer that _____.',
    'runoff from the unpaved road may be raising silt levels downstream',
    ['freshwater mussels prefer living inside muddy drainage culverts', 'upper Cedar River water is too cold for any aquatic organisms to survive', 'logging trucks carry adult mussels away from downstream gravel beds'],
    'Linking the silt-sensitivity premise to the abrupt disappearance of mussels directly below an unpaved road logically supports inferring elevated silt runoff downstream.',
    [
      'the opening sentence states silt clogs mussel gills, contradicting a preference for muddy culverts.',
      'thriving colonies live along the upper Cedar River, disproving that it is uninhabitable.',
      'nothing in the passage suggests trucks physically transport mussels out of the river.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'foundational', 'analyze',
    'Certain alpine wildflowers open their petals only when daytime air temperatures exceed 12 C for at least three consecutive hours. Because a persistent cold front kept ridge temperatures below 9 C throughout the first two weeks of June, botanists expected that _____.',
    'the wildflowers would remain closed during those two weeks',
    ['the wildflowers would bloom twice as brightly to attract pollinators', 'the cold front would permanently turn the alpine meadow into a desert', 'pollinators would warm the blossoms above 20 C with wing beats'],
    'Since temperatures never reached the required 12 C threshold during that two-week span, the premises directly entail that the flowers remained closed.',
    [
      'blooming brighter contradicts the explicit requirement of air temperatures above 12 C.',
      'a two-week June cold front gives zero basis for predicting permanent desertification.',
      'no evidence in the text suggests insects can heat wildflowers to 20 C.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'moderate', 'analyze',
    'Ancient glassmakers in Rome added manganese oxide to neutralize the greenish tint caused by iron impurities in coastal sand. When archaeologists analyzed fifty clear glass flasks from a third-century shipwreck and detected zero manganese but substantial antimony, they concluded that _____.',
    'Roman workshops also used antimony as an alternative decolorizing agent',
    ['coastal sand from the third century contained no iron impurities at all', 'the shipwreck flasks were originally painted opaque green before sinking', 'antimony was banned across the Roman Empire before the first century CE'],
    'Because the flasks are clear despite lacking manganese while containing substantial antimony, the logical inference is that glassmakers also used antimony to decolorize glass.',
    [
      'if coastal sand had zero iron, no decolorizer would be needed, yet substantial antimony was intentionally added.',
      'the passage explicitly states the fifty recovered flasks were clear glass, not opaque green.',
      'finding substantial antimony in third-century Roman flasks contradicts an earlier empire-wide ban.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'moderate', 'analyze',
    'Researchers studying bilingual toddlers found that children exposed equally to Spanish and English knew slightly fewer words in English alone than monolingual English peers, yet their combined vocabulary across both languages matched or exceeded the monolingual average. Consequently, evaluating bilingual toddlers solely with an English-only word test may _____.',
    'underestimate their overall language development',
    ['prove that early bilingualism delays cognitive growth permanently', 'reveal that bilingual children forget Spanish words by age three', 'eliminate the need for speech screenings in preschool classrooms'],
    'Because a bilingual child\'s total lexicon spans two languages, counting only English words omits roughly half their vocabulary and risks underestimating total language mastery.',
    [
      'their combined vocabulary matched or exceeded monolingual peers, contradicting any developmental delay.',
      'nothing in the study suggests toddlers lose their Spanish vocabulary by age three.',
      'the finding calls for fairer bilingual assessment rather than abandoning preschool screenings.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'moderate', 'analyze',
    'Commercial airliners save fuel at high altitudes where thinner air creates less aerodynamic drag, yet jet engines lose thrust if air becomes too thin. Therefore, every airliner\'s optimal cruising altitude represents _____.',
    'a balance between lower drag and sufficient engine thrust',
    ['the lowest altitude allowed by airport control towers', 'the highest point in space that metallic wings can reach', 'a fixed height identical for all aircraft regardless of weight'],
    'Two opposing physical effects—decreasing drag and decreasing thrust as altitude rises—logically force the optimal altitude to sit at an intermediate trade-off point.',
    [
      'flying at the lowest altitude maximizes dense-air drag, forfeiting fuel savings.',
      'engines lose thrust in overly thin air, preventing airliners from climbing indefinitely.',
      'nothing in the premises claims every plane shares one identical fixed cruising height.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'moderate', 'analyze',
    'Obsidian volcanic glass from Mount Melos has a distinct trace-element signature unlike any rock on mainland Greece. Excavators at a Neolithic mainland village dating to 6500 BCE uncovered dozens of sharp blades matching Melos obsidian\'s chemistry. These finds strongly suggest that _____.',
    'Neolithic communities already crossed the Aegean Sea by 6500 BCE',
    ['Mount Melos was physically attached to the Greek mainland until 500 BCE', 'Neolithic villagers lacked any tools capable of flaking volcanic glass', 'Bronze cargo ships transported obsidian across the Atlantic Ocean'],
    'Because Melos is an island with unique obsidian chemistry found on the mainland by 6500 BCE, people must have traversed the sea to transport the material that early.',
    [
      'nothing supports a geological land bridge lasting until 500 BCE.',
      'the presence of dozens of sharp flaked obsidian blades proves villagers could work the glass.',
      'the scenario involves Neolithic Aegean communities, millennia before bronze ships or Atlantic voyages.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'challenging', 'analyze',
    'In a study of municipal recycling, neighborhoods given larger blue bins with hinged lids increased paper recovery by 22 percent, whereas neighborhoods given only printed educational flyers showed no measurable gain. These outcomes imply that for residents in the study, _____.',
    'physical convenience was a stronger barrier than lack of information',
    ['printed flyers discouraged residents from sorting glass and aluminum', 'most residents had never heard of recycling before the study began', 'hinged lids automatically sorted cardboard from plastic containers'],
    'Since information alone produced zero change while easier bin capacity raised recovery 22%, convenience—not ignorance—limited participation.',
    [
      'showing no measurable gain means unchanged rates, not a decline caused by flyers.',
      'if ignorance were the bottleneck, informational flyers would have raised recovery.',
      'hinged lids improve storage convenience rather than mechanically sorting materials.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'challenging', 'analyze',
    'Tree-ring records show that bristlecone pines on arid Nevada peaks grow slowest during cold summers, while pines at lower elevations grow slowest during dry summers. Therefore, paleoclimatologists reconstructing past rainfall from Nevada bristlecone rings should _____.',
    'sample lower-elevation trees rather than high-peak specimens',
    ['combine rings from both elevations without recording altitude', 'rely exclusively on high-peak trees to measure summer rainfall', 'discard all bristlecone pine cores older than fifty years'],
    'Because lower-elevation rings track moisture deficits while high-peak rings track temperature, rainfall reconstructions require selecting lower-elevation cores.',
    [
      'mixing altitude zones blurs temperature signals with moisture signals, weakening rainfall reconstruction.',
      'high-peak pines respond mainly to cold summers rather than dryness, making them poor rainfall gauges.',
      'age limits are never mentioned and would destroy long paleoclimate records.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'challenging', 'analyze',
    'During clinical trials, a new asthma inhaler reduced nighttime symptoms significantly when patients used a smart cap that beeped reminders, yet patients given the same inhaler without the reminder cap showed little improvement over standard care. Researchers therefore cautioned that _____.',
    'improved adherence—not just the drug formula—likely drove the gains',
    ['the active medicine in the inhaler was chemically inactive in all patients', 'audible beeps physically opened constricted airways without medication', 'standard asthma inhalers should be withdrawn from pharmacies immediately'],
    'Because the same drug outperformed standard care only alongside reminder caps, consistent dosing adherence rather than formula potency alone explains much of the clinical benefit.',
    [
      'the medication worked when patients took it consistently with reminders, so it was not inactive.',
      'beeps prompted patients to take doses rather than mechanically dilating airways.',
      'the finding supports adherence tools rather than removing standard inhalers from market.',
    ]
  ),
  it(2, 'RW2.3', 'DSAT2', 'foundational', 'analyze',
    'Migratory songbirds store subcutaneous fat before crossing the Gulf of Mexico nonstop, a flight requiring at least 18 hours aloft. Banding data reveal that lean birds arriving at coastal stopover woods remain several extra days foraging before departing north. It follows that stopover woodlands _____.',
    'supply critical refueling habitat for lean birds crossing the Gulf',
    ['force songbirds to abandon migration and nest along the coast forever', 'contain fewer insects than the open waters of the Gulf of Mexico', 'prevent well-fed birds from flying north until late autumn arrives'],
    'Lean birds pausing days to forage before tackling an 18-hour flight demonstrates that coastal stopover woods provide essential energy replenishment.',
    [
      'the passage explicitly states the birds forage for several days before departing north, not staying forever.',
      'birds forage in the woodlands specifically to rebuild fat reserves unavailable over open sea.',
      'only lean birds are noted as delaying departure, and nothing mentions waiting until autumn.',
    ]
  ),

  // ================= DOMAIN 3: STANDARD ENGLISH CONVENTIONS (30 ITEMS) =================
  // RW3.1 Clause Boundaries & Punctuation (10)
  it(3, 'RW3.1', 'DSAT3', 'foundational', 'apply',
    'Geothermal wells in Iceland tap superheated groundwater beneath volcanic _____ supply nearly 90 percent of the nation\'s residential heating. Which choice conforms to Standard English conventions?',
    'crust; these systems',
    ['crust, these systems', 'crust these systems', 'crust: because these systems'],
    'Both halves are independent clauses, so joining them with a semicolon ("crust; these systems") resolves the boundary cleanly without a comma splice or run-on.',
    [
      'a bare comma between two independent clauses creates a comma splice.',
      'omitting punctuation between two independent clauses creates a fused run-on sentence.',
      'adding "because" after a colon leaves a dependent fragment instead of a complete second clause.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'foundational', 'apply',
    'The observatory\'s engineers tested three backup power sources before winter _____ a diesel generator, a lithium battery bank, and a rooftop solar array. Which choice completes the text?',
    'arrived:',
    ['arrived;', 'arrived,', 'arrived'],
    'An independent clause introducing a formal three-item list takes a colon ("arrived:") to signal the upcoming enumeration cleanly.',
    [
      'a semicolon must join two independent clauses, whereas the list following the blank has no main verb.',
      'a single comma is weaker and ambiguous before a formal three-item appositive list here.',
      'omitting punctuation completely jams the list directly onto the verb without separation.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'moderate', 'apply',
    'Marine archaeologist Sofia Mendes—whose sonar surveys mapped twelve bronze-age _____ recently published an open atlas of Mediterranean trade routes. Which choice completes the text?',
    'wrecks—',
    ['wrecks,', 'wrecks;', 'wrecks'],
    'A nonessential relative clause opened by an em dash ("Mendes—whose...") must close with a matching em dash ("wrecks—") before the main verb "recently published."',
    [
      'mixing an opening em dash with a closing comma breaks required paired punctuation.',
      'a semicolon cannot close a nonessential modifier tucked between subject and verb.',
      'omitting closing punctuation leaves the opening em dash unclosed before the main predicate.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'moderate', 'apply',
    'Although the ferry engine sputtered briefly near the harbor _____ the captain docked smoothly before the squall reached the pier. Which choice completes the text?',
    'buoy,',
    ['buoy;', 'buoy:', 'buoy'],
    'An introductory dependent clause starting with "Although" requires a single comma before the main independent clause ("the captain docked smoothly...").',
    [
      'a semicolon cannot follow a dependent "Although" clause because the first half cannot stand alone.',
      'a colon requires a complete independent clause before it, which an "Although" clause is not.',
      'omitting the comma runs the introductory subordinate clause directly into the main subject.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'moderate', 'apply',
    'Early silent-film pianists rarely relied on fully written _____ they improvised melodies from mood cue sheets matched to each scene. Which choice completes the text?',
    'scores; instead,',
    ['scores, instead,', 'scores instead,', 'scores; instead'],
    'Two independent clauses linked by the conjunctive adverb "instead" require a semicolon before "instead" and a comma after it.',
    [
      'placing only a comma before "instead" between two complete clauses creates a comma splice.',
      'omitting punctuation before "instead" creates a fused sentence across two independent clauses.',
      'omitting the comma after the transitional adverb "instead" leaves the second clause improperly punctuated.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'moderate', 'apply',
    'The botanical garden\'s seed vault preserves drought-tolerant wheat _____ and heirloom barley collected from mountain farms across six countries. Which choice completes the text?',
    'varieties, wild rye,',
    ['varieties; wild rye;', 'varieties: wild rye,', 'varieties, wild rye'],
    'Three simple noun phrases in a series ("drought-tolerant wheat varieties, wild rye, and heirloom barley") take standard commas without internal semicolons or colons.',
    [
      'semicolons in a list are used only when items themselves contain internal commas.',
      'a colon should never interrupt a verb and its direct object list ("preserves...").',
      'dropping the comma before "and" breaks consistent serial punctuation across the three items.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'challenging', 'apply',
    'Biochemist Dr. Mei-Ling Zhou discovered a cold-active enzyme in Arctic sea _____ her finding could cut household laundry energy use by enabling cold-water washes. Which choice completes the text?',
    'bacteria, and',
    ['bacteria, so that', 'bacteria; and', 'bacteria'],
    'Two independent clauses are legally joined by a comma plus a coordinating conjunction ("bacteria, and"), linking the discovery smoothly to its practical implication.',
    [
      'joining with ", so that" implies the bacteria evolved the enzyme intentionally to help household laundry.',
      'pairing a semicolon with a coordinating conjunction like "and" between simple clauses is nonstandard.',
      'omitting both punctuation and conjunction fuses two independent clauses into a run-on.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'challenging', 'apply',
    'A tiny beetle native to Namib coastal dunes harvests morning mist in an ingenious _____ it tilts its bumpy wing covers toward ocean breezes until droplets roll to its mouth. Which choice completes the text?',
    'way:',
    ['way;', 'way,', 'way—that'],
    'The second independent clause directly explains "an ingenious way," making a colon ("way:") the sharpest and cleanest standard boundary mark.',
    [
      'while a semicolon separates two independent clauses, a colon specifically signals an explanatory elaboration of "way."',
      'a bare comma between two complete sentences creates a comma splice.',
      'adding "that" after an em dash breaks the grammatical completeness of the explanation.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'challenging', 'apply',
    'When the civic symphony moved into its newly renovated concert _____ audiences noticed warmer cello resonance in the balcony seats. Which choice completes the text?',
    'hall in October,',
    ['hall in October;', 'hall, in October', 'hall: in October,'],
    'The entire opening "When..." clause ("When the civic symphony moved into its newly renovated concert hall in October") ends right before the main clause, requiring a single comma after "October."',
    [
      'a semicolon cannot separate an introductory dependent "When" clause from its main clause.',
      'placing the comma before "in October" leaves no comma separating the dependent clause from "audiences."',
      'a colon cannot sit inside an incomplete "When" clause.',
    ]
  ),
  it(3, 'RW3.1', 'DSAT3', 'foundational', 'apply',
    'The museum\'s restoration team cleaned the bronze statue carefully _____ removing decades of sulfate grime without stripping the historic dark patina. Which choice completes the text?',
    'by hand,',
    ['by hand;', 'by hand:', 'by hand. By'],
    'The trailing participial phrase ("removing decades of sulfate grime...") is not an independent clause, so a single comma after "by hand" attaches it properly.',
    [
      'a semicolon requires a complete independent clause on both sides, whereas "removing..." lacks a finite verb.',
      'a colon is unwarranted before a routine participial modifier describing how cleaning occurred.',
      'a period before "By removing..." creates a sentence fragment with no main clause.',
    ]
  ),

  // RW3.2 Verb Tense, Agreement & Pronouns (10)
  it(3, 'RW3.2', 'DSAT3', 'foundational', 'apply',
    'A curated series of hand-colored geological maps from the 1890s _____ currently on display in the university library\'s west atrium. Which choice completes the text?',
    'is',
    ['are', 'were', 'have been'],
    'The head subject is the singular noun "series" (not the prepositional object "maps"), and "currently" cues present tense, so the singular verb "is" agrees cleanly.',
    [
      'are agrees mistakenly with the plural noun "maps" inside the prepositional phrase.',
      'were is both plural and past tense, clashing with singular "series" and present-tense "currently."',
      'have been is plural and disagrees with the singular core subject "series."',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'foundational', 'apply',
    'After astronomers detected a faint comet near Jupiter\'s orbit in 2021, observatories on four continents _____ its icy tail for six months. Which choice completes the text?',
    'tracked',
    ['track', 'tracking', 'will track'],
    'The explicit time marker "in 2021" and past verb "detected" establish completed past time, requiring the simple past finite verb "tracked."',
    [
      'track shifts improperly into present tense despite the completed 2021 timeframe.',
      'tracking is a participle, leaving the main clause without a finite verb.',
      'will track shifts into future tense, contradicting a 2021 event lasting six months.',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'moderate', 'apply',
    'Neither the lead acoustics engineer nor the two lighting technicians _____ able to trace the faint hum in the control booth until Friday afternoon. Which choice completes the text?',
    'were',
    ['was', 'is', 'being'],
    'With "neither...nor," the verb agrees with the nearer subject ("the two lighting technicians," plural), and "until Friday afternoon" fits past tense ("were").',
    [
      'was agrees with the farther singular subject ("engineer") instead of the nearer plural subject ("technicians").',
      'is is singular and present tense, disagreeing with plural "technicians" and the past context.',
      'being is a non-finite participle that leaves the clause without a main verb.',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'moderate', 'apply',
    'Because the regional transit authority modernized _____ signaling software last spring, commuter rail delays dropped by nearly a third. Which choice completes the text?',
    'its',
    ['their', 'it\'s', 'they\'re'],
    '"The regional transit authority" is a singular institutional noun, so the singular possessive pronoun "its" (without an apostrophe) agrees properly.',
    [
      'their is plural and disagrees with the singular institutional antecedent "authority."',
      'it\'s is a contraction for "it is," which reads ungrammatically before "signaling software."',
      'they\'re means "they are," failing both number agreement and possessive function.',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'moderate', 'apply',
    'Among the artifacts recovered from the sunken merchant vessel _____ three intact amphorae still sealed with pine resin. Which choice completes the text?',
    'were',
    ['was', 'is', 'has been'],
    'In this inverted sentence, the true subject follows the verb ("three intact amphorae," plural), so the plural past verb "were" is required.',
    [
      'was is singular and fails to agree with the plural post-verbal subject "three intact amphorae."',
      'is is singular and present tense, mismatching both plural "amphorae" and past "recovered."',
      'has been is singular and disagrees with the plural subject "amphorae."',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'moderate', 'apply',
    'Since the municipal compost pilot launched three years ago, participating households _____ more than four hundred tons of food scraps from landfills. Which choice completes the text?',
    'have diverted',
    ['diverted', 'diverting', 'had diverted'],
    '"Since...three years ago" denotes an action starting in the past and continuing to the present, which takes present perfect tense ("have diverted").',
    [
      'diverted implies a finished past action rather than ongoing diversion continuing since launch.',
      'diverting is a participle and fails to supply a finite verb for the main clause.',
      'had diverted (past perfect) requires a second past reference point earlier than which diversion ended.',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'challenging', 'apply',
    'Every student who enrolls in the summer field-ecology seminar _____ a waterproof notebook and a hand lens on the first morning. Which choice completes the text?',
    'receives',
    ['receive', 'receiving', 'are receiving'],
    'The core subject is singular ("Every student"), and the relative clause "who enrolls..." does not alter number, so the singular present verb "receives" fits.',
    [
      'receive is plural and disagrees with the singular subject "Every student."',
      'receiving is a participle that turns the main clause into a fragment.',
      'are receiving is plural and disagrees with "Every student."',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'challenging', 'apply',
    'The two biologists compared soil microbes from burned and unburned pine stands, discovering that the diversity of fungal species _____ rapidly after mild ground fires. Which choice completes the text?',
    'rebounds',
    ['rebound', 'rebounding', 'have rebounded'],
    'Inside the "that" clause, the grammatical subject is singular "diversity" (not "species"), so the singular general-truth present verb "rebounds" agrees accurately.',
    [
      'rebound mistakenly agrees with plural "species" inside the prepositional phrase "of fungal species."',
      'rebounding lacks a finite verb inside the subordinate "that" clause.',
      'have rebounded is plural and disagrees with the singular subject "diversity."',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'challenging', 'apply',
    'By the time the restoration crew arrived at the coastal lighthouse in 2018, winter gales _____ nearly half of the wooden walkway planks. Which choice completes the text?',
    'had splintered',
    ['splinter', 'will splinter', 'splintering'],
    'An event completed prior to another past point ("By the time...arrived in 2018") calls for past perfect tense ("had splintered").',
    [
      'splinter shifts into present tense, clashing with the completed 2018 past narrative.',
      'will splinter places the damage in the future relative to a past 2018 arrival.',
      'splintering provides no finite main verb for the independent clause.',
    ]
  ),
  it(3, 'RW3.2', 'DSAT3', 'foundational', 'apply',
    'Both the ceramicist\'s stoneware pitchers and her hand-thrown tea bowls _____ fired in a wood-burning kiln for thirty-six hours. Which choice completes the text?',
    'are',
    ['is', 'was', 'being'],
    'A compound subject joined by "Both...and" ("pitchers and...tea bowls") is always plural, so the plural verb "are" agrees properly.',
    [
      'is is singular and fails to agree with the compound plural subject.',
      'was is singular and disagrees with the two plural categories joined by "and."',
      'being is a participle that leaves the sentence without a finite main verb.',
    ]
  ),

  // RW3.3 Modifiers, Parallelism & Possessives (10)
  it(3, 'RW3.3', 'DSAT3', 'foundational', 'apply',
    'Carved from a single cedar trunk in 1882, _____ now greets visitors inside the maritime museum\'s north gallery. Which choice completes the text?',
    'the ceremonial canoe',
    ['historians admire the ceremonial canoe that', 'visitors marvel at the ceremonial canoe, which', 'there is a ceremonial canoe that'],
    'The opening participial phrase "Carved from a single cedar trunk" must directly modify the noun following the comma—the ceremonial canoe itself.',
    [
      'placing "historians" right after the comma illogically implies the historians were carved from cedar.',
      'placing "visitors" right after the comma creates a dangling modifier suggesting visitors were carved.',
      'starting with the dummy subject "there" prevents the modifier from attaching to the canoe.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'foundational', 'apply',
    'During the community energy audit, volunteers inspected attic insulation, sealed leaky window frames, and _____ old incandescent bulbs with LEDs. Which choice completes the text?',
    'replaced',
    ['replacing', 'were replacing', 'to replace'],
    'Parallel structure across the three past-tense predicates ("inspected," "sealed," and "replaced") keeps all verbs in matching simple past form.',
    [
      'replacing shifts into a participle, breaking parallelism with "inspected" and "sealed."',
      'were replacing introduces past progressive unnecessarily, breaking simple-past symmetry.',
      'to replace shifts into an infinitive form incompatible with the preceding simple-past verbs.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'moderate', 'apply',
    'After analyzing all twelve _____ field logs, the ecology coordinator standardized how rainfall totals were recorded. Which choice completes the text?',
    'interns\'',
    ['intern\'s', 'interns', 'interns\'s'],
    'The logs belong to multiple interns ("all twelve"), so the plural possessive form "interns\'" places the apostrophe after the plural -s.',
    [
      'intern\'s is singular possessive, conflicting with the plural quantifier "all twelve."',
      'interns lacks any possessive apostrophe to show ownership of the field logs.',
      'interns\'s is nonstandard for a regular plural noun already ending in -s.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'moderate', 'apply',
    'Known for weaving recycled copper wire into airy sculptures, _____ opened a solo retrospective in Chicago last autumn. Which choice completes the text?',
    'artist Linnea Holm',
    ['artist Linnea Holm\'s studio', 'the gallery featured artist Linnea Holm and', 'Chicago audiences welcomed artist Linnea Holm when she'],
    'The opening modifier describes the sculptor herself, so "artist Linnea Holm" must appear immediately after the comma as the grammatical subject.',
    [
      'placing "studio" as the head noun after the comma makes the room—not the artist—the one weaving wire.',
      'placing "the gallery" right after the comma illogically claims the gallery weaves copper sculptures.',
      'placing "Chicago audiences" right after the comma implies the audiences weave the sculptures.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'moderate', 'apply',
    'Measurements from the high-altitude weather balloon proved far more consistent than _____ collected by rooftop gauges downtown. Which choice completes the text?',
    'those',
    ['that', 'it', 'rooftop gauges'],
    'The plural pronoun "those" stands cleanly for plural "Measurements," preserving a logical comparison between two sets of measurements.',
    [
      'that is singular and disagrees with the plural noun "Measurements."',
      'it is singular and cannot serve as a demonstrative pronoun before "collected."',
      'comparing measurements directly to "rooftop gauges" compares data readings to physical hardware.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'moderate', 'apply',
    'The handbook advises new lab assistants not only to label every glass vial clearly but also _____ all spill logs before leaving the bench. Which choice completes the text?',
    'to update',
    ['updating', 'updated', 'they must update'],
    'Correlative conjunctions "not only...but also" require matching grammatical structures, so "to label" pairs cleanly with the parallel infinitive "to update."',
    [
      'updating switches from an infinitive ("to label") to a gerund, breaking correlative parallelism.',
      'updated switches into past tense, clashing with the infinitive phrase after "not only."',
      'they must update introduces a full clause instead of matching the infinitive after "not only."',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'challenging', 'apply',
    'Having orbited Saturn for thirteen years before plunging into the planet\'s upper atmosphere, _____ transmitted unprecedented close-up data on icy ring particles. Which choice completes the text?',
    'the Cassini spacecraft',
    ['NASA\'s Cassini mission engineers', 'unprecedented images from the Cassini spacecraft', 'the Cassini spacecraft\'s cameras'],
    'The Cassini spacecraft—not its engineers, images, or detached cameras—orbited Saturn and plunged into its atmosphere, so it must directly follow the comma.',
    [
      'mission engineers remained on Earth and did not orbit Saturn or plunge into its atmosphere.',
      'images did not orbit Saturn for thirteen years; the spacecraft itself did.',
      'putting "cameras" as the head noun implies only the cameras orbited and plunged.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'challenging', 'apply',
    'The acoustic guitar\'s cedar top produces a warmer midrange tone than _____ of a comparable spruce-topped instrument. Which choice completes the text?',
    'that',
    ['those', 'the soundboard', 'its'],
    'Singular "that" stands properly for singular "a warmer midrange tone," creating an exact parallel comparison ("tone" vs. "that of a spruce-topped instrument").',
    [
      'those is plural and disagrees with the singular noun "tone."',
      'comparing a "tone" directly to "the soundboard" pairs a sound quality with a wooden part.',
      'its cannot stand before "of" without a following noun to complete the phrase.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'challenging', 'apply',
    'Before releasing the revised trail map, the park service verified both the _____ accuracy and the new mileage markers along each ridge. Which choice completes the text?',
    'elevations\'',
    ['elevation', 'elevations', 'elevations\'s'],
    'Accuracy belongs to the multiple elevations on the map, requiring the plural possessive "elevations\'" immediately before "accuracy."',
    [
      'elevation without a possessive form reads awkwardly before "accuracy" when multiple contour heights are meant.',
      'elevations without an apostrophe leaves two plural/abstract nouns colliding without possession.',
      'elevations\'s adds an ungrammatical extra -s after a regular plural noun.',
    ]
  ),
  it(3, 'RW3.3', 'DSAT3', 'foundational', 'apply',
    'The fellowship supports young playwrights who revise historical archives into stage dramas, mentor high-school writers, and _____ public readings in neighborhood libraries. Which choice completes the text?',
    'host',
    ['hosting', 'to host', 'hosted'],
    'All three verbs share the relative subject "who" in present tense ("revise," "mentor," and "host"), maintaining crisp parallel structure.',
    [
      'hosting shifts into a participle, breaking parallelism with "revise" and "mentor."',
      'to host shifts into an infinitive form inconsistent with the first two present-tense verbs.',
      'hosted shifts unexpectedly into past tense inside a present-tense series.',
    ]
  ),

  // ================= DOMAIN 4: EXPRESSION OF IDEAS (30 ITEMS) =================
  // RW4.1 Rhetorical Synthesis from Research Notes (10)
  it(4, 'RW4.1', 'DSAT3', 'foundational', 'apply',
    'Student notes: (1) The Glass Sponge Reefs off British Columbia are roughly 9,000 years old. (2) Scientists once believed glass sponge reefs had gone extinct 40 million years ago. (3) The reefs were discovered in 1987 during seafloor mapping. Goal: Emphasize how surprising the 1987 discovery was. Which choice best accomplishes this goal?',
    'Mapped in 1987, British Columbia\'s reefs amazed scientists who thought glass sponge reefs died out 40 million years ago.',
    ['The Glass Sponge Reefs off British Columbia are roughly 9,000 years old and were mapped in 1987.', 'Seafloor mapping off British Columbia in 1987 located reefs built by living glass sponges.', 'Glass sponge reefs off the coast of British Columbia have grown continuously for about 9,000 years.'],
    'Pairing the 1987 discovery with the prior belief that such reefs had been extinct for 40 million years directly conveys why the find was astonishing.',
    [
      'stating the reefs\' age and mapping date omits the supposed 40-million-year extinction that created surprise.',
      'mentioning seafloor mapping without the extinction belief gives a routine fact rather than surprise.',
      'focusing solely on the 9,000-year age leaves out both the 1987 discovery and the scientific surprise.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'foundational', 'apply',
    'Student notes: (1) Botanist Ynes Mexia began her scientific career at age 51. (2) Between 1925 and 1938, she collected over 145,000 plant specimens across Mexico and South America. (3) Roughly 500 of those specimens represented species new to Western botany. Goal: Introduce Ynes Mexia and her major collecting achievement to an unfamiliar audience. Which choice works best?',
    'Botanist Ynes Mexia gathered over 145,000 specimens across Mexico and South America, adding ~500 newly documented species.',
    ['Starting at age 51, she traveled widely between 1925 and 1938 across multiple mountainous regions.', 'Roughly 500 plant specimens from Mexico and South America were previously unknown to Western botany.', 'Ynes Mexia launched her field journeys in 1925 after enrolling in university courses later in life.'],
    'Naming her profession ("Botanist Ynes Mexia") and citing both her 145,000 specimens and ~500 new species introduces her clearly and highlights her landmark achievement.',
    [
      'using "she" without naming Mexia or her profession fails to introduce her to an unfamiliar audience.',
      'citing the 500 new species without mentioning Mexia at all misses the goal of introducing her.',
      'mentioning only when she began omits her defining 145,000-specimen collecting achievement.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'moderate', 'apply',
    'Student notes: (1) Both kelp forests and seagrass meadows store carbon in coastal sediments. (2) Kelp anchors to rocky seafloors via holdfasts and lacks true roots. (3) Seagrass grows in sandy or muddy bottoms using true root networks. Goal: Emphasize a difference in how kelp and seagrass attach to the seafloor. Which choice best meets this goal?',
    'Whereas kelp grips rocky seafloors with rootless holdfasts, seagrass anchors in sandy or muddy beds via true roots.',
    ['Both kelp forests and seagrass meadows play an important role in storing carbon within coastal sediments.', 'Kelp forests grow along rocky coastlines where strong currents bring nutrient-rich water to holdfasts.', 'Seagrass meadows rely on underground root networks to stabilize soft sandy or muddy coastal bottoms.'],
    'Explicitly contrasting kelp\'s rootless holdfasts on rock against seagrass\'s true roots in sand or mud fulfills the exact comparison goal.',
    [
      'highlighting shared carbon storage emphasizes a similarity rather than an attachment difference.',
      'describing only kelp omits seagrass, failing to show a difference between the two.',
      'describing only seagrass omits kelp, leaving the requested comparison incomplete.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'moderate', 'apply',
    'Student notes: (1) In 2022, engineers tested two bridge-deck coatings for winter ice prevention. (2) Coating A used silicone polymers and reduced ice adhesion by 58 percent. (3) Coating B used salt-infused epoxy and reduced ice adhesion by 74 percent. Goal: Highlight which coating performed better in the 2022 test. Which choice works best?',
    'In the 2022 test, salt-infused Coating B cut ice adhesion by 74 percent, outperforming silicone Coating A\'s 58 percent.',
    ['Engineers evaluated two experimental bridge-deck coatings in 2022 to combat hazardous winter ice.', 'Coating A relied on silicone polymers, whereas Coating B incorporated salt-infused epoxy resin.', 'Coating A reduced winter ice adhesion by 58 percent during bridge-deck laboratory trials in 2022.'],
    'Directly contrasting Coating B\'s 74% reduction against Coating A\'s 58% reduction clearly establishes which coating performed better.',
    [
      'summarizing the study topic alone never states which coating achieved superior ice reduction.',
      'contrasting chemical ingredients omits the quantitative performance results needed to identify the better coating.',
      'reporting only Coating A\'s result omits Coating B, which actually performed better.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'moderate', 'apply',
    'Student notes: (1) The ancient Silk Road city of Merv stood in an oasis in present-day Turkmenistan. (2) Its clay-brick ramparts protected libraries, markets, and astronomical observatories. (3) Archaeologists use satellite imagery to trace buried irrigation canals feeding the oasis. Goal: Specify both the method archaeologists use at Merv and what that method reveals. Which choice works best?',
    'At the oasis city of Merv, archaeologists use satellite imagery to map buried irrigation canals that once supplied the site.',
    ['Located in present-day Turkmenistan, Merv was an ancient Silk Road city ringed by protective clay-brick walls.', 'Merv\'s libraries, bustling markets, and astronomical observatories once thrived inside fortified oasis ramparts.', 'Archaeologists studying Silk Road oases in Turkmenistan rely heavily on modern remote-sensing technology.'],
    'Naming both the method ("satellite imagery") and its exact discovery ("buried irrigation canals") satisfies both halves of the prompt\'s two-part goal.',
    [
      'describing Merv\'s location and walls omits both the archaeological method and the canals.',
      'listing Merv\'s historic institutions leaves out satellite imagery and irrigation research altogether.',
      'mentioning remote sensing broadly fails to specify what the imagery actually reveals at Merv.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'moderate', 'apply',
    'Student notes: (1) Composer Florence Price won the Wanamaker Prize in 1932 for her Symphony in E Minor. (2) In 1933, the Chicago Symphony Orchestra premiered the work, making Price the first Black woman to have a symphony performed by a major U.S. orchestra. (3) Many of her manuscripts were rediscovered in an abandoned Illinois house in 2009. Goal: Emphasize the historic milestone achieved by the 1933 premiere. Which choice works best?',
    'Its 1933 Chicago premiere made Florence Price the first Black woman to have a symphony played by a major U.S. orchestra.',
    ['Florence Price earned the 1932 Wanamaker Prize for her Symphony in E Minor before its orchestral debut.', 'In 2009, numerous manuscripts by composer Florence Price were recovered from an abandoned house in Illinois.', 'The Chicago Symphony Orchestra performed Florence Price\'s award-winning Symphony in E Minor in 1933.'],
    'Explicitly stating that the 1933 premiere made Price the first Black woman to have a symphony performed by a major U.S. orchestra captures the requested milestone.',
    [
      'focusing on the 1932 prize leaves out the historic milestone of the 1933 premiere.',
      'recounting the 2009 manuscript discovery does not address the 1933 orchestral milestone.',
      'mentioning the 1933 performance without stating why it was a historic first misses the prompt\'s goal.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'challenging', 'apply',
    'Student notes: (1) Traditional Japanese joinery (kigumi) locks timber beams using carved mortises and tenons without metal nails. (2) Because wood expands slightly with humidity, nail-free joints flex safely during earthquakes. (3) Carpenters can also disassemble and replace a single weathered beam without tearing down the frame. Goal: Highlight two distinct practical advantages of nail-free kigumi joinery. Which choice works best?',
    'Nail-free kigumi joinery lets timber frames flex safely during earthquakes and allows single weathered beams to be replaced without demolition.',
    ['Kigumi is a traditional Japanese woodworking craft that joins carved wooden mortises and tenons without metal nails.', 'Because timber expands subtly in humid air, Japanese carpenters avoid relying on rigid iron nails in historic temples.', 'Replacing one weathered wooden beam in a kigumi structure avoids dismantling the entire surrounding timber building.'],
    'Combining seismic flexibility and modular beam replacement presents both distinct practical advantages explicitly asked for by the goal.',
    [
      'defining how kigumi works describes the technique without stating either practical advantage.',
      'mentioning humidity expansion without earthquakes or beam replacement misses both distinct advantages.',
      'citing only modular beam replacement supplies one advantage instead of the two required.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'challenging', 'apply',
    'Student notes: (1) Monarch butterflies migrate up to 3,000 miles to overwinter in Mexican fir forests. (2) Painted lady butterflies migrate across Europe and Africa in multi-generational relays up to 9,000 miles round-trip. (3) Both species rely on internal circadian clocks and sun-compass orientation. Goal: Emphasize a similarity between monarch and painted lady migrations. Which choice works best?',
    'Both monarch and painted lady butterflies navigate their long migrations using internal circadian clocks and sun-compass orientation.',
    ['While monarchs travel up to 3,000 miles to Mexican fir forests, painted ladies span up to 9,000 miles across Europe and Africa.', 'Painted lady butterflies complete their vast intercontinental journeys across Europe and Africa through multi-generational relays.', 'Monarch butterflies rely on Mexican fir forests as sheltered overwintering sanctuaries after flying thousands of miles.'],
    'Highlighting their shared navigation mechanism (circadian clocks and sun-compass orientation) directly fulfills the similarity goal.',
    [
      'comparing 3,000 miles to 9,000 miles emphasizes a difference in distance rather than a similarity.',
      'describing only painted ladies omits monarch butterflies completely.',
      'describing only monarchs\' Mexican fir forests omits painted ladies and any shared trait.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'challenging', 'apply',
    'Student notes: (1) Paleobotanist Dr. Clara Osei studied fossilized pollen from 12,000-year-old lake cores in Ghana. (2) Earlier maps assumed the basin remained dense rainforest throughout that era. (3) Osei\'s cores revealed a 600-year dry interval dominated by savanna grasses before forest returned. Goal: Present Osei\'s finding as a correction to earlier assumptions. Which choice works best?',
    'Challenging earlier maps of unbroken rainforest, Dr. Clara Osei\'s pollen cores showed a 600-year savanna dry spell in Ghana\'s basin.',
    ['Paleobotanist Dr. Clara Osei extracted 12,000-year-old sediment cores from a lake basin in Ghana.', 'Earlier ecological reconstructions depicted the Ghanaian lake basin as continuous rainforest 12,000 years ago.', 'Fossilized grass pollen appeared inside ancient Ghanaian sediment layers analyzed by paleobotanists.'],
    'Framing Osei\'s 600-year savanna finding explicitly against earlier assumptions of unbroken rainforest satisfies the corrective goal cleanly.',
    [
      'stating only Osei\'s sampling method omits both the earlier assumption and her corrective finding.',
      'restating the earlier assumption alone leaves out Osei\'s new pollen evidence entirely.',
      'noting grass pollen without referencing the earlier rainforest map fails to show a correction.',
    ]
  ),
  it(4, 'RW4.1', 'DSAT3', 'foundational', 'apply',
    'Student notes: (1) Community tool libraries lend drills, saws, and sewing machines much like book libraries lend books. (2) A 2024 survey of four cities found members saved an average of $380 per year. (3) Borrowing shared tools also cuts household landfill waste. Goal: Summarize how tool libraries benefit members financially and environmentally. Which choice works best?',
    'By lending shared equipment, community tool libraries saved surveyed members an average of $380 annually while reducing landfill waste.',
    ['Community tool libraries operate on a lending model similar to public libraries, circulating drills and sewing machines.', 'Surveyed tool-library members across four cities reported saving an average of $380 each year on home equipment.', 'Sharing rarely used power drills and saws among neighbors helps keep broken tools out of municipal landfills.'],
    'Pairing the $380 average annual savings with reduced landfill waste cleanly addresses both the financial and environmental benefits requested.',
    [
      'explaining how tool libraries operate omits both the financial savings and environmental benefit.',
      'citing only the $380 savings leaves out the required environmental half of the goal.',
      'citing only waste reduction omits the financial savings required by the prompt.',
    ]
  ),

  // RW4.2 Logical Transitions (10)
  it(4, 'RW4.2', 'DSAT3', 'foundational', 'apply',
    'The high-desert telescope sits above ninety percent of Earth\'s atmospheric water vapor. _____, its infrared sensors capture sharp images of distant star-forming nebulae that sea-level instruments cannot resolve. Which transition fits?',
    'Consequently,',
    ['However,', 'Meanwhile,', 'For instance,'],
    'Clear infrared imaging is the direct physical consequence of sitting above atmospheric water vapor, so the causal transition "Consequently" links the two sentences accurately.',
    [
      'However signals contrast, contradicting the straightforward cause-and-effect link between dry air and crisp images.',
      'Meanwhile marks simultaneous unrelated events rather than a causal outcome.',
      'For instance introduces one example of a general claim rather than the result of sitting at high altitude.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'foundational', 'apply',
    'Many gardeners assume native prairie grasses require frequent watering during July heat waves. _____, their six-foot root systems draw moisture from deep subsoil layers without extra irrigation. Which transition fits?',
    'In reality,',
    ['Therefore,', 'Similarly,', 'Next,'],
    'Sentence 2 corrects the mistaken assumption stated in Sentence 1, making the contrastive reality-check transition "In reality" the exact match.',
    [
      'Therefore signals a logical result of the assumption rather than overturning it.',
      'Similarly links two parallel ideas rather than correcting a misconception.',
      'Next indicates a chronological step in a sequence rather than a factual correction.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'moderate', 'apply',
    'Switching municipal streetlights to shielded warm-spectrum LEDs lowers electricity bills by nearly half. _____, directing light downward cuts glare that disrupts nocturnal migrating birds. Which transition fits?',
    'Moreover,',
    ['Nevertheless,', 'Instead,', 'Otherwise,'],
    'Sentence 2 adds a second, reinforcing advantage (protecting migrating birds) on top of electricity savings, so the additive transition "Moreover" fits cleanly.',
    [
      'Nevertheless introduces a contrast or obstacle rather than a second benefit.',
      'Instead indicates replacing one action with an alternative rather than stacking two benefits.',
      'Otherwise warns of a negative consequence if an action is skipped, which does not fit here.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'moderate', 'apply',
    'Several marine organisms generate their own light through bioluminescence to deter predators. _____, the Hawaiian bobtail squid hosts glowing bacteria on its underside to erase its silhouette against moonlight. Which transition fits?',
    'For example,',
    ['Conversely,', 'As a result,', 'In conclusion,'],
    'Sentence 2 narrows the broad statement about "several marine organisms" to one concrete case (the Hawaiian bobtail squid), matching "For example."',
    [
      'Conversely introduces an opposite case rather than an illustration of the opening claim.',
      'As a result implies the squid evolved because of other marine organisms, misstating an example as causation.',
      'In conclusion summarizes a multi-step argument rather than introducing a single specific organism.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'moderate', 'apply',
    'Traditional linen paper survives centuries without yellowing because its long cellulose fibers resist acid decay. _____, cheap nineteenth-century wood-pulp paper retains lignin that darkens and crumbles within decades. Which transition fits?',
    'By contrast,',
    ['Furthermore,', 'Thus,', 'Specifically,'],
    'Durable linen paper is juxtaposed directly against fragile wood-pulp paper, making the sharp comparison transition "By contrast" ideal.',
    [
      'Furthermore adds another matching example rather than contrasting opposite durabilities.',
      'Thus implies wood-pulp paper crumbled because linen paper was durable, an illogical causal link.',
      'Specifically narrows linen paper into a detail rather than pivoting to a different paper type.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'moderate', 'apply',
    'First, the restorer photographed every cracked tile in the courtyard fountain under raking light to log its exact coordinates. _____, she lifted the loose fragments onto numbered foam trays for desalination. Which transition fits?',
    'Subsequently,',
    ['However,', 'Likewise,', 'In other words,'],
    'Sentence 1 begins with "First," signaling a step-by-step conservation sequence, so the chronological transition "Subsequently" introduces the next step cleanly.',
    [
      'However signals contradiction rather than moving to the next procedural step.',
      'Likewise compares two parallel events rather than ordering sequential steps.',
      'In other words restates the same step rather than advancing to lifting the fragments.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'challenging', 'apply',
    'Wind-tunnel tests confirmed that serrated owl-feather edges break up noisy air vortices along the wing\'s trailing rim. _____, turbine engineers have begun carving comb-like notches into wind-blade tips to quiet coastal farms. Which transition fits?',
    'Accordingly,',
    ['Still,', 'Regardless,', 'On the other hand,'],
    'Turbine engineers acted directly in response to the owl-feather aerodynamic finding, so the causal/responsive transition "Accordingly" connects research to engineering application.',
    [
      'Still signals concession against an obstacle rather than an engineering application built on the finding.',
      'Regardless implies engineers carved notches in spite of the owl findings rather than because of them.',
      'On the other hand introduces an opposing viewpoint rather than a matching design application.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'challenging', 'apply',
    'The medieval astrolabe looked like an intricate decorative brass disk. _____, astronomers and navigators treated it as an indispensable pocket computer for telling time and measuring star altitudes. Which transition fits?',
    'In fact,',
    ['Consequently,', 'For instance,', 'Meanwhile,'],
    'Sentence 2 intensifies and corrects the understated impression of a mere "decorative disk" by revealing its vital practical role, matching "In fact" precisely.',
    [
      'Consequently implies the astrolabe became a computer because it looked decorative.',
      'For instance treats the astrolabe\'s computing role as an example of looking decorative.',
      'Meanwhile signals two concurrent events rather than contrasting appearance with true function.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'challenging', 'apply',
    'Early prototype sodium-ion batteries stored less energy per kilogram than lithium-ion cells. _____, because sodium is abundant in ordinary sea salt and performs steadily in subzero cold, utilities now deploy it for stationary grid storage. Which transition fits?',
    'Even so,',
    ['Therefore,', 'In addition,', 'Similarly,'],
    'Sentence 2 concedes the lower energy density in Sentence 1 while explaining why utilities adopt sodium-ion batteries anyway, fitting the concessive transition "Even so."',
    [
      'Therefore would illogically imply utilities adopted the battery because it stored less energy.',
      'In addition links two claims pointing the same way rather than overcoming a stated drawback.',
      'Similarly compares two parallel traits rather than conceding a limitation and pivoting to strengths.',
    ]
  ),
  it(4, 'RW4.2', 'DSAT3', 'foundational', 'apply',
    'Small urban pocket parks provide shaded benches where neighbors meet on hot afternoons. _____, rooftop community gardens turn unused concrete decks into shared green spaces for city residents. Which transition fits?',
    'Similarly,',
    ['However,', 'As a result,', 'Instead,'],
    'Both pocket parks and rooftop gardens serve parallel roles creating shared green spaces in cities, making the comparison transition "Similarly" the cleanest bridge.',
    [
      'However signals opposition between two complementary examples of urban green space.',
      'As a result claims pocket parks physically caused rooftop gardens to appear.',
      'Instead presents rooftop gardens as a rejection of pocket parks rather than a parallel approach.',
    ]
  ),

  // RW4.3 Precision, Concision & Cohesion (10)
  it(4, 'RW4.3', 'DSAT3', 'foundational', 'apply',
    'Which revision eliminates redundancy while preserving the full meaning of: "Every single year on an annual basis, monarch monitors count overwintering butterflies in coastal groves"?',
    'Each year, monarch monitors count overwintering butterflies in coastal groves.',
    ['Every single year annually, monarch monitors count butterflies.', 'Monarch monitors count butterflies in coastal groves from time to time.', 'On an annual yearly basis, monitors count coastal insects in winter.'],
    '"Each year" conveys the exact yearly schedule cleanly while cutting the redundant repetition of "Every single year on an annual basis" and retaining all nouns.',
    [
      'combining "Every single year" and "annually" preserves redundancy and drops "overwintering" and "coastal groves."',
      '"from time to time" alters the meaning by erasing the exact annual frequency.',
      '"annual yearly basis" remains redundant and weakens precision by replacing "monarch butterflies" with "insects."',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'foundational', 'apply',
    'Which phrasing best maintains a formal, precise scientific tone in a climate report: "Melting permafrost _____ trapped methane into Arctic air"?',
    'releases',
    ['dumps out tons of', 'lets loose bunches of', 'kicks up loads of'],
    '"releases" is concise, objective, and matches formal scientific reporting register cleanly without injecting vague colloquial exaggerations or slang.',
    [
      'dumps out tons of uses casual slang and introduces an unverified quantity claim.',
      'lets loose bunches of clashes sharply with the formal academic tone of a climate report.',
      'kicks up loads of is conversational idiom inappropriate for technical scientific prose.',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'moderate', 'apply',
    'Sentence 1: "The harbor\'s new breakwater uses curved concrete blocks shaped to scatter incoming wave energy." Which opening for Sentence 2 creates the strongest old-to-new cohesion?',
    'These curved blocks cut erosion along the inner seawall by forty percent.',
    ['Forty percent less erosion occurred along the inner seawall because of engineering.', 'Engineers designed several different coastal structures throughout the past century.', 'Incoming storms often bring heavy rain and gusty winds to coastal towns.'],
    'Opening Sentence 2 with "These curved blocks" directly echoes the end of Sentence 1 before introducing the new 40% erosion-reduction result.',
    [
      'burying the link under vague "engineering" weakens the concrete reference to the curved blocks.',
      'pivoting to a century of other structures breaks continuity with the new breakwater.',
      'shifting to general storm weather abandons the curved concrete blocks introduced in Sentence 1.',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'moderate', 'apply',
    'Which revision best tightens the wordy draft: "Due to the fact that the archival film was fragile in nature, technicians digitized it with great care"?',
    'Because the archival film was fragile, technicians digitized it carefully.',
    ['Because of the fact that the film was fragile in nature, technicians acted.', 'The archival film was digitized by technicians.', 'Due to fragility of a filmic nature, careful digitizing happened by staff.'],
    'Replacing "Due to the fact that" with "Because," trimming "in nature," and using "carefully" cuts seven filler words while retaining every fact.',
    [
      '"Because of the fact that" and "in nature" remain wordy, and "acted" drops how they digitized it.',
      'omitting both the fragility reason and careful handling strips away core meaning.',
      'wordy passive phrasing ("fragility of a filmic nature...happened") worsens clarity and economy.',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'moderate', 'apply',
    'A biology summary reads: "The enzyme accelerates starch breakdown, and it works fastest at neutral pH." Which revision combines the ideas most concisely without losing precision?',
    'The enzyme accelerates starch breakdown, working fastest at neutral pH.',
    ['The enzyme accelerates starch breakdown and also works at some pH levels.', 'Starch breakdown is accelerated by the enzyme, and neutral pH is fast.', 'The enzyme works fastest when starch is present in solutions.'],
    'Turning the second clause into a concise participial phrase trims redundant subject repetition while keeping both the acceleration and the neutral-pH optimum intact.',
    [
      'replacing "fastest at neutral pH" with "some pH levels" destroys scientific precision.',
      '"neutral pH is fast" introduces an awkward, inaccurate predicate alongside passive voice.',
      'dropping "neutral pH" removes one of the two essential facts from the original sentence.',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'moderate', 'apply',
    'Which choice best avoids wordiness while keeping exact meaning in: "The committee reached a completely unanimous agreement to fund the solar microgrid"?',
    'The committee unanimously agreed to fund the solar microgrid.',
    ['The committee reached an agreement that was completely unanimous in total.', 'The committee agreed to consider discussing funding for energy.', 'A completely unanimous agreement about microgrids was reached by them.'],
    '"unanimously agreed" replaces the bloated phrase "reached a completely unanimous agreement" cleanly because "unanimous" already means complete agreement.',
    [
      'stacking "completely," "unanimous," and "in total" compounds the original redundancy.',
      'weakening "fund" to "consider discussing" changes the committee\'s decisive commitment.',
      'passive voice paired with "completely unanimous" remains wordy and introduces an unclear "them."',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'challenging', 'apply',
    'In an art-history essay: "Painter Alma Thomas arranged bright acrylic dabs in rhythmic arcs so viewers experience color as pure visual music." Which sentence best follows to maintain cohesion and focus?',
    'That rhythmic brushwork distinguishes her late abstractions from flat geometric minimalism.',
    ['Acrylic paint was first sold commercially to muralists during the mid-twentieth century.', 'Many museums operate gift shops that sell postcards of famous paintings.', 'Musical symphonies usually divide into four contrasting orchestral movements.'],
    '"That rhythmic brushwork" links directly back to "rhythmic arcs" and "visual music," advancing the art-historical analysis cohesively.',
    [
      'switching to commercial acrylic manufacturing history breaks focus on Thomas\'s artistic style.',
      'museum gift shops are completely tangential to analyzing Thomas\'s brushwork.',
      'defining orchestral symphony movements takes the visual-music metaphor literally and drifts off topic.',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'challenging', 'apply',
    'Which revision makes the vague sentence most precise: "The sensor checks stuff in the river to see if things changed after the storm"?',
    'The sensor measures dissolved oxygen and turbidity after storms.',
    ['The sensor looks at water stuff in the river after big storms come through.', 'Things in the river are checked by the sensor whenever weather occurs.', 'The river sensor monitors various things carefully after rainfall events.'],
    'Replacing vague nouns ("stuff," "things") with concrete measurable variables ("dissolved oxygen and turbidity," "water quality") brings sharp academic precision.',
    [
      '"water stuff" and "big storms" remain vague and overly informal.',
      'passive phrasing with "Things" and "weather occurs" fails to specify any measurable indicator.',
      '"various things" leaves the core vagueness unresolved despite adding "carefully."',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'challenging', 'apply',
    'Draft: "Although the bridge\'s steel arches appear delicate from afar, in point of fact they actually support forty-ton freight trains daily." Which revision is cleanest and most effective?',
    'Although the bridge\'s steel arches look delicate, they carry forty-ton freight trains daily.',
    ['Although the steel arches appear delicate, in fact they actually support trains.', 'The bridge\'s steel arches appear delicate from afar and carry trains.', 'In point of fact, forty-ton trains actually cross delicate-looking arches.'],
    'Deleting the redundant filler "in point of fact...actually" preserves the exact contrast and concrete 40-ton freight detail in crisp academic prose.',
    [
      'keeping "in fact...actually" leaves redundancy and drops the concrete "forty-ton freight" detail.',
      'replacing "Although" with "and" weakens the contrast and drops the 40-ton freight detail.',
      'keeping "In point of fact...actually" retains the exact wordy clutter that needed trimming.',
    ]
  ),
  it(4, 'RW4.3', 'DSAT3', 'foundational', 'apply',
    'Which revision eliminates wordiness in: "In the event that the weather forecast predicts heavy frost tonight, orchard growers will activate wind machines"?',
    'If the forecast predicts heavy frost tonight, orchard growers will activate wind machines.',
    ['In the event of frost prediction tonight, machines will be activated by growers.', 'When weather happens tonight, orchard growers might turn on some equipment.', 'If the weather forecast predicts frost, growers will do something in orchards.'],
    'Replacing the four-word phrase "In the event that" with "If" and trimming redundant "weather" before "forecast" yields tight, crystal-clear prose.',
    [
      'passive phrasing and "In the event of" remain clunky and wordy.',
      '"weather happens" and "some equipment" strip away the specific frost and wind-machine details.',
      '"do something" replaces the concrete action "activate wind machines" with vague wording.',
    ]
  ),
];

module.exports = { DSAT_ITEMS_RW };
