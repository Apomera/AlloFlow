#!/usr/bin/env node
'use strict';

// GED Complete — Subject 1: Reasoning Through Language Arts (80 items: GED1.1-GED1.5, 16 each)
// and Subject 2: Mathematical Reasoning (85 items: GED2.1-GED2.5, 17 each, all 85 Node-verified).
// Total in this module: 165 original text-accessible 4-choice items.

function mk(chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  return {
    chapter,
    topicId,
    practiceId,
    difficulty,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    verify,
  };
}

const GED_ITEMS_RLA_MATH = [
  // =========================================================================
  // SUBJECT 1: REASONING THROUGH LANGUAGE ARTS (80 items: 16 per topic)
  // =========================================================================

  // --- GED1.1 Informational Text Central Ideas, Inferences & Structure (16) ---
  mk(1, 'GED1.1', 'GS1', 'foundational',
    'Memo from Harborview Clinic Operations: "Beginning October 1, evening urgent-care hours will extend from 7:00 p.m. to 9:30 p.m. on Tuesdays and Thursdays. Patient intake logs from the past six months show that 38% of walk-in visits occurred during the final hour before closing, causing hallway bottlenecks. Morning staffing levels will remain unchanged." What is the central purpose of this memo?',
    'Explain a targeted schedule expansion designed to relieve evening patient crowding',
    [
      'Announce a permanent reduction in weekday morning nursing staff across all clinic departments',
      'Prove that walk-in urgent-care clinics should replace hospital emergency rooms citywide',
      'Warn clinic employees that Tuesday and Thursday overtime pay has been eliminated permanently',
    ],
    'The memo connects six-month intake evidence (38% of walk-ins arriving in the final hour) directly to extending Tuesday/Thursday closing times while preserving morning staffing.',
    [
      'the memo explicitly states that morning staffing levels will remain unchanged.',
      'the notice addresses one clinic schedule adjustment rather than citywide hospital policy.',
      'employee overtime compensation is never mentioned anywhere in the operational notice.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'foundational',
    'Public Works Bulletin: "Permeable concrete pavers installed along Elm Avenue allow stormwater to filter into gravel beds beneath the roadway rather than rushing into storm drains. During July heavy rains, street pooling dropped by 62% compared with neighboring asphalt blocks, though crews must vacuum sediment twice a year to keep pores open." Which inference is directly supported by the bulletin?',
    'Routine maintenance is required for permeable pavers to sustain their drainage advantage',
    [
      'Permeable concrete pavers completely eliminate all flooding across every city neighborhood forever',
      'Standard asphalt roadways cost twice as much to pave as permeable gravel-bed roadways',
      'Vacuuming street sediment is only necessary once every ten years in dry climates',
    ],
    'Because pores clog with sediment unless vacuumed twice yearly, ongoing upkeep is essential to maintain the 62% reduction in surface pooling.',
    [
      'a 62% drop on one avenue does not eliminate all citywide flooding permanently.',
      'the bulletin compares drainage performance and upkeep, never paving installation budgets.',
      'the text specifies semiannual sediment vacuuming rather than once-per-decade cleaning.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'moderate',
    'Excerpt from an urban forestry report: "First, arborists map heat-island blocks lacking shade canopy. Next, crews test compacted curb strips for drainage and underground utility lines. Only after soil remediation do volunteers plant drought-tolerant oak and elm saplings." Which organizational structure governs this excerpt?',
    'Sequential process ordering interdependent preparation stages',
    [
      'Point-by-point refutation of opposing commercial logging arguments',
      'Chronological biography of a municipal parks founder career',
      'Spatial description moving from mountain peaks down to coastal marshes',
    ],
    'Signal words (`First`, `Next`, `Only after`) trace a mandatory step-by-step operational sequence in which each stage prepares for the next.',
    [
      'no opposing logging viewpoint or policy debate appears in the passage.',
      'the excerpt describes tree-planting workflow rather than an individual life story.',
      'the passage follows procedural timing rather than geographic elevation zones.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'moderate',
    'Consumer Cooperative Newsletter: "When wholesale grain prices spiked 18% this spring, Oakridge Bakery avoided shrinking loaf weights by switching to bulk regional mill contracts and recapturing oven waste heat to warm proofing cabinets." How does the author connect the opening clause to the remainder of the sentence?',
    'By pairing an external cost pressure with two operational adaptations that preserved quality',
    [
      'By contrasting historic nineteenth-century bread recipes against modern automated factories',
      'By arguing that retail bread prices should double every spring regardless of grain harvests',
      'By demonstrating that regional grain mills caused the initial 18% wholesale price spike',
    ],
    'The sentence frames the 18% wholesale grain spike as the economic problem and presents bulk mill contracts plus heat recovery as the bakery practical solution.',
    [
      'nineteenth-century baking history is never discussed in the newsletter sentence.',
      'the bakery acted to avoid passing shrinkage or steep hikes onto customers.',
      'switching to regional mill contracts mitigated the spike rather than causing it.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'foundational',
    'Library Digital Access Guide: "Patrons borrowing cellular Wi-Fi hotspots may keep devices for fourteen days with one renewal if no hold queue exists. Unreturned units deactivate automatically forty-eight hours after the due date, but overdue fines are no longer charged once hardware is returned intact." Based on the guide, when can a patron renew a hotspot?',
    'When no other library patron has placed a waiting hold on the device',
    [
      'At any time for up to six consecutive months regardless of waiting lists',
      'Only after paying a mandatory twenty-dollar hardware reactivation deposit',
      'Forty-eight hours after cellular service has already been deactivated',
    ],
    'The policy explicitly permits one renewal after fourteen days strictly on the condition that no hold queue exists for the hotspot.',
    [
      'renewals are capped at one fourteen-day extension and blocked whenever a hold queue exists.',
      'the guide states overdue fines were eliminated and mentions no reactivation deposit.',
      'deactivation occurs on overdue unreturned units rather than serving as a renewal window.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'moderate',
    'Excerpt from a Cold-Chain Logistics Brief: "Pharmaceutical shipments spoiled at a 4.1% rate when monitored solely by end-of-trip paper chart recorders, which revealed temperature excursions only after crates were unloaded. Equipping pallets with real-time cellular sensors cut spoilage to 0.6% by alerting drivers to compressor drift mid-route." Why does the author mention paper chart recorders?',
    'To highlight the diagnostic delay that real-time cellular sensors overcame',
    [
      'To recommend replacing wireless digital sensors with lower-cost paper logs',
      'To prove that truck drivers intentionally turned off refrigeration compressors',
      'To show that pharmaceutical spoilage rose after cellular alerts were installed',
    ],
    'Contrasting post-delivery paper logs (4.1% spoilage) against live mid-route alerts (0.6% spoilage) explains why proactive intervention reduced losses.',
    [
      'real-time sensors outperformed paper recorders by reducing spoilage from 4.1% to 0.6%.',
      'compressor drift is presented as an equipment malfunction, not intentional driver misconduct.',
      'spoilage dropped sharply from 4.1% down to 0.6% after cellular sensors were deployed.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'moderate',
    'Community College Advising Sheet: "Students working more than twenty-five hours weekly completed 15-credit semesters at half the rate of peers taking 9 credits plus a summer session—yet both groups graduated within three years at nearly identical rates when following mapped pathways." What main conclusion does this comparison support?',
    'Pacing credits across summer terms helps full-time workers graduate without overload',
    [
      'Working students should quit employment before enrolling in any community college course',
      'Summer sessions prevent students from completing associate degrees within three years',
      'Enrolling in 18 credits per semester guarantees higher grades for full-time workers',
    ],
    'The comparison shows that a 9-credit load paired with summer coursework avoids semester burnout while achieving comparable three-year graduation outcomes.',
    [
      'the advising sheet offers a sustainable credit schedule for working adults rather than urging resignation.',
      'students using summer terms matched the three-year graduation rate of heavier semester loads.',
      'heavy 15-credit terms had half the completion rate among students working over 25 hours weekly.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'challenging',
    'Workplace Ergonomics Summary: "While sit-stand desks reduced afternoon lower-back discomfort scores by 31% among call-center staff, standing immobile on hard concrete for six hours triggered new foot and calf fatigue. Alternating thirty-minute seated blocks with fifteen-minute standing intervals produced the highest sustained comfort." Which word best describes the author tone?',
    'Analytical and evidence-driven',
    [
      'Sarcastic and dismissive toward employee health complaints',
      'Nostalgic for traditional fixed-height wooden office furniture',
      'Alarmist and hostile toward all workplace ergonomics research',
    ],
    'The author weighs quantitative pros and cons objectively (31% back relief vs prolonged-standing fatigue) to identify a balanced rotation protocol.',
    [
      'the summary treats discomfort metrics seriously with zero irony or mockery.',
      'the passage recommends timed sit-stand rotation rather than returning to fixed desks.',
      'measured reporting of ergonomic trade-offs reflects calm clinical objectivity, not alarmism.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'foundational',
    'Appliance Recall Notice: "Batch 44B countertop induction cooktops manufactured in March may overheat if cooling vents sit flush against a backsplash. Owners should maintain four inches of rear clearance and request a free snap-on spacer bracket before continuing use." What immediate step does the notice instruct Batch 44B owners to take?',
    'Keep four inches of rear vent space and install the free spacer bracket',
    [
      'Mail the entire induction cooktop back to the factory at the owner expense',
      'Submerge the rear cooling vents in cold water prior to boiling liquids',
      'Discard all stainless-steel cookware purchased during the month of March',
    ],
    'The safety notice explicitly directs Batch 44B owners to leave four inches of rear clearance and request the complimentary spacer bracket.',
    [
      'no factory return shipment or customer shipping fee is requested in the notice.',
      'submerging electrical vents in water is dangerous and never suggested.',
      'the recall applies to Batch 44B cooktops rather than stainless-steel pots and pans.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'moderate',
    'Agricultural Extension Article: "Planting winter rye as an off-season cover crop suppresses spring broadleaf weeds by shading bare soil and releasing natural root compounds. However, farmers must terminate the rye two weeks before corn planting so decomposing stalks do not tie up soil nitrogen needed by emerging seedlings." What role does the second sentence play?',
    'It introduces a critical timing precaution needed to avoid a nutrient side effect',
    [
      'It retracts the claim that winter rye reduces spring broadleaf weed growth',
      'It proves that corn crops never require soil nitrogen during early germination',
      'It argues that bare unplanted soil retains more winter moisture than cover crops',
    ],
    'Beginning with `However`, the second sentence qualifies the benefit in Sentence 1 by specifying the two-week termination window that prevents nitrogen tie-up.',
    [
      'weed suppression remains valid; the second sentence adds management timing rather than retracting it.',
      'the sentence explicitly states emerging corn seedlings need available soil nitrogen.',
      'moisture retention on bare soil is neither claimed nor supported in the excerpt.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'challenging',
    'Historical Science Essay: "Early telegraph operators noticed that geomagnetic auroras induced stray currents strong enough to transmit Morse messages even after batteries were unplugged—an anomaly that transformed solar storms from mere curiosities into recognized hazards for electrical grids." In this context, what does "anomaly" most nearly mean?',
    'Unexpected departure from normal behavior',
    [
      'Routine daily maintenance procedure',
      'Intentional software encryption cipher',
      'Permanent shutdown of telegraph communication',
    ],
    'Transmitting telegraph signals with unplugged batteries defied ordinary electrical expectations, making the aurora-driven current an unexpected irregularity.',
    [
      'operating without batteries during rare auroras was unusual, not routine maintenance.',
      'nineteenth-century Morse telegraphy involved analog electrical pulses, not software ciphers.',
      'operators continued sending messages during the event rather than shutting telegraphy down forever.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'moderate',
    'Transit Authority Audit: "Bus Route 14 missed its on-time target on 42% of weekday runs, primarily because left-turn queues at Mercer Intersection added nine minutes per trip. Rerouting buses one block east onto a dedicated transit lane cut late arrivals to 11% without skipping any rider stops." Which text structure organizes this audit summary?',
    'Problem and solution backed by before-and-after metrics',
    [
      'Comparison of commuter rail ticket fares across two neighboring states',
      'Descriptive sensory portrait of rush-hour weather along Mercer Intersection',
      'Point-counterpoint debate over privatizing municipal bus maintenance garages',
    ],
    'The audit diagnoses the specific operational bottleneck (Mercer left-turn delays causing 42% late runs) and quantifies how the transit-lane reroute solved it (11% late).',
    [
      'commuter rail fares and neighboring states are never mentioned in the bus audit.',
      'the passage reports operational timing statistics rather than sensory weather imagery.',
      'garage privatization is completely absent from the Route 14 performance summary.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'foundational',
    'Tenant Lease Addendum: "Residents may install removable window air-conditioning units between May 15 and September 30 provided support brackets rest on exterior masonry sills without drilling into vinyl window frames." Which action violates this lease addendum?',
    'Fastening an air-conditioner bracket with screws drilled into the vinyl window frame',
    [
      'Placing a non-drilled sill support bracket beneath a window unit on June 10',
      'Removing a bedroom window air-conditioning unit on September 25 before autumn',
      'Operating a portable interior floor fan during April and October',
    ],
    'The addendum explicitly prohibits drilling into vinyl window frames while permitting non-invasive exterior sill brackets between May 15 and September 30.',
    [
      'June 10 falls within the approved window and uses a compliant non-drilled sill bracket.',
      'removing the unit prior to the September 30 deadline complies fully with the lease.',
      'the addendum restricts window-mounted units and frame drilling, not indoor floor fans.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'challenging',
    'Maritime Engineering Digest: "Container ships cruising at 18 knots rather than 24 knots—a practice termed slow steaming—lengthen transoceanic voyages by three days yet reduce bunker fuel consumption by nearly 40% because hydrodynamic drag rises sharply with speed." Which statement accurately synthesizes the passage?',
    'Modest speed reductions yield disproportionately large fuel savings despite longer transit times',
    [
      'Increasing vessel speed from 18 knots to 24 knots cuts fuel usage by forty percent',
      'Hydrodynamic water drag remains constant regardless of a container ship cruising speed',
      'Slow steaming shortens transoceanic shipping schedules by three full days per trip',
    ],
    'Dropping speed by one-quarter (24 to 18 knots) saves ~40% fuel because drag scales nonlinearly, trading three extra transit days for major fuel efficiency.',
    [
      'this reverses the passage: slowing down to 18 knots saves fuel, whereas 24 knots burns far more.',
      'the passage explicitly states hydrodynamic drag rises sharply as vessel speed increases.',
      'slow steaming lengthens—not shortens—transoceanic voyages by three days.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'moderate',
    'Municipal Composting FAQ: "Yard trimmings and unpainted wood chips belong in the green curbside cart, whereas meat scraps, dairy, and pet waste must stay out because backyard-grade windrows do not sustain temperatures high enough to neutralize pathogens." Why are meat and dairy excluded from the green cart?',
    'Processing piles do not stay hot enough to eliminate harmful microbes in animal products',
    [
      'Green curbside carts are too narrow to hold kitchen food containers',
      'Unpainted wood chips chemically react with dairy to damage collection trucks',
      'City ordinances ban residents from cooking meat or dairy products at home',
    ],
    'The FAQ explains that the composting windrows fail to sustain the high thermal thresholds required to destroy pathogens carried in meat, dairy, and pet waste.',
    [
      'cart dimensions are never cited; thermal pathogen safety is the stated reason.',
      'no chemical reaction with collection trucks is mentioned anywhere in the FAQ.',
      'the rule governs curbside compost sorting, not household cooking practices.',
    ]),

  mk(1, 'GED1.1', 'GS1', 'challenging',
    'Labor Market Brief: "Automation in regional distribution warehouses eliminated 1,200 manual pallet-wrapping roles between 2019 and 2024, yet total warehouse payroll grew by 450 workers as facilities hired electromechanical technicians, inventory analysts, and robotics safety coordinators." What shift does the brief document?',
    'A structural transition from repetitive manual tasks toward technical warehouse roles',
    [
      'A net loss of 1,650 warehouse jobs across every regional distribution center',
      'Complete abandonment of automated robotics in favor of manual pallet wrapping',
      'Equal pay cuts imposed on electromechanical technicians and inventory analysts',
    ],
    'Although 1,200 manual roles disappeared, net employment rose by 450 through growth in higher-skill technical, analytical, and safety positions.',
    [
      'total warehouse headcount increased by 450 rather than shrinking by 1,650.',
      'facilities expanded robotics and hired technicians to maintain automated equipment.',
      'wage reductions are never mentioned in the employment-composition brief.',
    ]),

  // --- GED1.2 Literary Fiction Characterization, Plot, POV & Figurative Meaning (16) ---
  mk(1, 'GED1.2', 'GS1', 'foundational',
    'Fiction Excerpt: "Tomas folded the acceptance letter along its exact original crease, slid it beneath the breadbox where his mother kept unpaid utility bills, and asked whether the hardware store still needed a Saturday stock clerk." What does Tomas action reveal about his state of mind?',
    'He is quietly setting aside his own opportunity out of concern for family finances',
    [
      'He is eager to frame the acceptance letter on the kitchen wall immediately',
      'He has forgotten how to read formal correspondence from the university',
      'He blames the hardware store manager for his mother utility expenses',
    ],
    'Hiding the acceptance letter under unpaid household bills while inquiring about weekend wage work indirectly reveals self-sacrifice for his family financial needs.',
    [
      'concealing the letter beneath the breadbox is the opposite of displaying it proudly.',
      'his deliberate reaction shows he understood the letter and weighed its cost.',
      'seeking Saturday shifts at the hardware store reflects practical responsibility, not blame.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'foundational',
    'Fiction Excerpt: "For twenty winters the lighthouse bell had been a stubborn iron heartbeat through the fog; tonight, with the automated LED beacon blinking silently overhead, Mara kept listening for a pulse that never came." What does the metaphor "stubborn iron heartbeat" emphasize?',
    'The steady, lifelike presence the old bell once provided during storms',
    [
      'A dangerous structural crack spreading across the cast-iron lighthouse stairs',
      'Mara medical training as a cardiac nurse before becoming a lighthouse keeper',
      'Loud mechanical malfunctions caused by the new solar LED beacon',
    ],
    'Comparing the fog bell to a "stubborn iron heartbeat" and a missing "pulse" conveys how vital, rhythmic, and reassuring the sound felt to Mara.',
    [
      'no structural damage to lighthouse stairs is implied by the auditory metaphor.',
      '"heartbeat" and "pulse" figuratively personify the bell rather than describing nursing.',
      'the new LED beacon is explicitly described as blinking silently overhead.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'moderate',
    'Fiction Excerpt: "I rehearsed three crisp reasons why Caleb blueprint would fail, yet the moment he unrolled the drafted bridge span across the workbench—every truss joint hand-calculated in neat graphite—my prepared speech dissolved into a single nod." How does first-person narration shape this scene?',
    'It lets readers witness the narrator private skepticism give way to genuine respect',
    [
      'It reveals Caleb secret childhood doubts about becoming a structural engineer',
      'It provides an objective government inspection report from fifty years later',
      'It proves the bridge collapsed immediately after construction began',
    ],
    'First-person ("I", "my") grants direct access to the narrator rehearsed objections and instant internal reversal upon seeing Caleb meticulous craftsmanship.',
    [
      'first-person narration cannot directly access Caleb unspoken childhood memories.',
      'the intimate personal recollection is neither detached nor written fifty years later.',
      'the narrator nod signals admiration for sound calculations rather than structural failure.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'moderate',
    'Fiction Excerpt: "Aunt Evelyn praised the burnt casserole with theatrical enthusiasm, slicing a second generous square onto her plate while subtly nudging the saltshaker and water pitcher within easy reach of her guests." What character trait does this detail best illustrate?',
    'Gracious tact aimed at sparing the cook embarrassment',
    [
      'Cruel enjoyment in humiliating inexperienced family cooks publicly',
      'Complete inability to taste scorched food or notice kitchen mistakes',
      'Strict refusal to share dinnerware or condiments at family gatherings',
    ],
    'Complimenting the dish and taking seconds while quietly offering water shows Evelyn notices the flaw yet prioritizes the cook dignity.',
    [
      'her warm praise and second helping shield the cook rather than humiliate anyone.',
      'quietly sliding the water pitcher closer proves she tasted the burnt casserole.',
      'she actively places condiments and water within reach of her table guests.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'foundational',
    'Fiction Excerpt: "Rain drummed impatiently against the bus-depot glass as Devon checked his watch for the fourth time in two minutes, his boot heel tapping an uneven counterpoint on the terrazzo floor." Which mood do these sensory details establish?',
    'Restless anticipation',
    [
      'Peaceful drowsiness',
      'Triumphant celebration',
      'Detached boredom',
    ],
    'Personifying the rain as "impatient" alongside repeated watch-checking and rapid heel-tapping builds palpable nervous expectancy.',
    [
      'rapid watch-checking and heel-tapping contradict calm sleepiness.',
      'no victory or festive event occurs in the rainy waiting-room scene.',
      'checking a watch four times in two minutes signals anxious urgency, not indifference.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'moderate',
    'Fiction Excerpt: "Elena spent six months petitioning the neighborhood association to tear down the overgrown cedar fence between her yard and Mr. Sato garden; the afternoon the boards finally came down, neither neighbor knew where to look without the familiar wooden excuse for silence." What situational irony occurs here?',
    'Removing the physical barrier exposes an awkward emotional distance neither expected',
    [
      'The cedar fence grew taller overnight after workmen removed the wooden posts',
      'Mr. Sato secretly built a brick wall ten feet high before Elena woke up',
      'The neighborhood association fined Elena for planting cedar trees in her driveway',
    ],
    'Elena expected tearing down the fence to create instant connection, yet losing the "wooden excuse for silence" ironically made their unspoken reserve more visible.',
    [
      'the boards were removed completely, not regrown overnight.',
      'no replacement brick wall appears anywhere in the passage.',
      'Elena petitioned successfully to remove an existing fence rather than incurring a tree fine.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'challenging',
    'Fiction Excerpt: "Jonah knew every creak of the ferryboat pilings, though he could only guess why Captain Reyes stood gripping the brass telegraph handle long after the last commuter car had rolled ashore. Down on the car deck, deckhands coiled mooring lines in companionable chatter." Which narrative point of view is used?',
    'Third-person limited anchored in Jonah perceptions',
    [
      'First-person diary narration written directly by Captain Reyes',
      'Third-person omniscient revealing every character private thoughts equally',
      'Second-person instructional address guiding a new ferry passenger',
    ],
    'Using "he" while knowing Jonah familiarity yet explicitly stating Jonah "could only guess" Captain Reyes inner motive hallmarks third-person limited narration.',
    [
      'the passage uses third-person pronouns rather than first-person "I" from Reyes.',
      'an omniscient narrator would know Reyes inner motive instead of limiting knowledge to Jonah.',
      'second-person "you" never appears in the narrative excerpt.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'moderate',
    'Fiction Excerpt: "When the factory whistle blew for the final shift in 1998, Arthur left his micrometer calibrated to zero inside his locker—as if Monday morning had merely been postponed by a long holiday weekend." Why does the author include the comparison at the end of the sentence?',
    'To capture Arthur reluctance to accept the permanence of the plant closure',
    [
      'To show that the factory scheduled a reopening ceremony for Tuesday morning',
      'To criticize Arthur for carelessly abandoning broken measuring tools at work',
      'To explain how federal holiday schedules are negotiated in union contracts',
    ],
    'Calibrating a precision tool to zero as though returning after a weekend poignantly illustrates denial and attachment in the face of permanent closure.',
    [
      '"final shift" and "as if" make clear the plant is closing, not reopening Tuesday.',
      'calibrating the micrometer to zero shows meticulous care, not carelessness.',
      'the holiday weekend is a figurative simile for emotional denial, not labor law.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'foundational',
    'Fiction Excerpt: "Nadia erased the price tag on her hand-carved walnut bowl three times—writing eighty dollars, then forty-five, then sixty—before setting the craft-fair sign face down as early shoppers strolled past her booth." What internal conflict is Nadia experiencing?',
    'Uncertainty over how to value her own craftsmanship fairly in public',
    [
      'Anger at craft-fair organizers for assigning her an indoor corner booth',
      'Confusion about how to carve walnut wood without power lathes',
      'Determination to charge double what neighboring potters ask',
    ],
    'Fluctuating wildly on the price and hiding the sign as buyers pass shows self-doubt about pricing her handmade work.',
    [
      'booth location is never mentioned as a source of frustration.',
      'the walnut bowl is already hand-carved and finished on her table.',
      'she lowers and hides the price tag rather than doubling competitors prices.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'challenging',
    'Fiction Excerpt: "For decades the two brothers traded crisp December postcards summarizing mileage, rainfall, and roof repairs—careful dispatches from friendly weather stations that never once forecasted storms indoors." What theme does the extended weather-station metaphor convey?',
    'People sometimes use polite surface updates to avoid vulnerable emotional honesty',
    [
      'Amateur meteorologists keep more accurate rainfall records than national agencies',
      'Frequent winter storms prevent rural mail carriers from delivering letters on time',
      'Homeowners should inspect roof shingles every December before freezing rain arrives',
    ],
    'Describing family letters as "weather stations that never once forecasted storms indoors" highlights how factual small talk masks deeper personal feelings.',
    [
      'weather stations are a metaphor for guarded brotherly correspondence, not meteorology.',
      'the postcards arrived regularly for decades without postal disruption.',
      'roof repairs represent literal small talk contrasted with unspoken "storms indoors."',
    ]),

  mk(1, 'GED1.2', 'GS1', 'moderate',
    'Fiction Excerpt: "Before speaking at the town council microphone, Mrs. Delgado unclipped her reading glasses, looked past the dais directly at the back row of folding chairs where the night-shift cannery workers sat in their hairnets, and lowered her voice so the room had to lean forward." What effect does Mrs. Delgado body language create?',
    'It centers her solidarity with the workers and commands quiet attention',
    [
      'It signals she has lost her notes and wishes to withdraw her testimony',
      'It shows she is speaking exclusively to the mayor while ignoring residents',
      'It indicates the auditorium sound system is too loud for the back row',
    ],
    'Making eye contact with the cannery workers and speaking softly so listeners lean in demonstrates deliberate poise and alignment with the workers.',
    [
      'deliberately unclipping glasses and commanding lean-in silence shows confidence, not retreat.',
      'she looks past the council dais specifically toward the workers in the back row.',
      'lowering her voice is a purposeful rhetorical choice rather than an audio complaint.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'foundational',
    'Fiction Excerpt: "The antique grandfather clock in the hallway had stopped at 4:17 the afternoon Grandfather moved to his sister house in Phoenix, and nobody in our family ever reached inside the glass door to wind the brass weights again." What does the stopped clock symbolize in the story?',
    'An unspoken household pause preserving the moment of Grandfather departure',
    [
      'A neighborhood power outage that disabled electric appliances on the block',
      'The family plan to sell the clock at an estate auction next weekend',
      'Grandfather career as a railroad station timekeeper in Arizona',
    ],
    'Leaving the mechanical weights unwound at the exact minute of departure turns the clock into an emblem of lingering absence and reluctance to move on.',
    [
      'brass-weight grandfather clocks are mechanical rather than electric.',
      'auctioning or selling household furniture is never suggested in the sentence.',
      'Phoenix is his sister residence, not evidence of a railroad timekeeping career.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'moderate',
    'Fiction Excerpt: "\"Take the pickup,\" Sam said, tossing Maya the keys without looking up from the ledger. \"The clutch grabs high in second gear, and there is a thermos of coffee wedged behind the seat.\" Maya caught the ring midair, realizing this was as close to an apology as stubborn uncles ever came." How does dialogue advance the relationship here?',
    'Practical generosity substitutes for words to mend a strained bond',
    [
      'Sam warns Maya that the pickup truck is unsafe to drive out of the driveway',
      'Maya refuses the truck keys and demands a formal written apology instead',
      'Sam accuses Maya of damaging the truck clutch during an earlier errand',
    ],
    'Lending the truck with helpful driving tips and warm coffee communicates reconciliation through action rather than explicit sentimentality.',
    [
      'explaining where the clutch engages helps her drive smoothly rather than forbidding use.',
      'Maya catches the keys and recognizes the gesture warmth with understanding.',
      'no accusation about prior clutch damage appears in Sam remarks.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'challenging',
    'Fiction Excerpt: "At the conservatory audition, Victor played every sixteenth-note run with metronomic perfection, yet Clara slightly breathless pause before the minor-key coda made the three judges set down their pencils and listen." What contrast drives the meaning of this sentence?',
    'Expressive human vulnerability resonates more deeply than mechanical precision alone',
    [
      'Judges penalize musicians who pause to breathe before a minor-key coda',
      'Victor failed the audition because he forgot to practice with a metronome',
      'Clara played twice as fast as Victor during the opening sixteenth-note runs',
    ],
    'Juxtaposing Victor flawless "metronomic perfection" with Clara "breathless pause" causing judges to put down their pencils elevates emotional phrasing over sheer technical accuracy.',
    [
      'setting down scoring pencils to listen signals captivated appreciation, not a penalty.',
      'the text explicitly credits Victor with "metronomic perfection."',
      'Clara stood out through a poised expressive pause, not faster tempo.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'moderate',
    'Fiction Excerpt: "Whenever cousin Leo recounted his fishing trip, the trout grew two inches between the appetizer and the dessert course, while his leaky aluminum skiff transformed into a wave-defying trawler." Which tone does the narrator adopt toward Leo storytelling?',
    'Affectionate amusement at harmless exaggeration',
    [
      'Bitter outrage over deliberate financial fraud',
      'Solemn grief for a vessel lost in an ocean gale',
      'Clinical detachment analyzing freshwater fish biology',
    ],
    'Playfully tracking how the fish and boat inflate over a single dinner conveys warm, good-natured humor toward a tall tale.',
    [
      'dinner-table fishing tall tales involve playful hyperbole, not financial fraud.',
      'the leaky skiff is humorously embellished, not mourned in a shipwreck.',
      'the remark pokes gentle fun at human boasting rather than studying biology.',
    ]),

  mk(1, 'GED1.2', 'GS1', 'challenging',
    'Fiction Excerpt: "For ten years Kendra kept a packed suitcase in the hall closet \'just in case Corporate relocated the branch\'; on the morning she finally unpacked it to store winter quilts, the house exhaled around her." What shift in Kendra character arc does unpacking the suitcase mark?',
    'Trading chronic impermanence for genuine rootedness in her home',
    [
      'Preparing to resign her position and travel abroad indefinitely',
      'Making closet space because Corporate just announced an immediate transfer',
      'Regretting that she purchased winter quilts instead of new luggage',
    ],
    'Repurposing the "just in case" relocation suitcase for household quilts—paired with "the house exhaled"—signifies releasing anxiety and committing to stay.',
    [
      'storing quilts inside the unpacked suitcase signals settling in, not departing.',
      'an immediate transfer would require packing luggage rather than storing bedding.',
      'personifying the house exhaling conveys relief and belonging, not buyer remorse.',
    ]),

  // --- GED1.3 Argument Claims, Evidence Sufficiency & Logical Fallacies (16) ---
  mk(1, 'GED1.3', 'GS2', 'foundational',
    'Editorial: "Our school district installed solar carports in September, and eighth-grade math scores rose four points in November; clearly, parking-lot solar panels boost middle-school algebra achievement." Which logical flaw undermines this editorial?',
    'Assuming that because one event followed another, the first caused the second',
    [
      'Citing peer-reviewed longitudinal studies across fifty school districts',
      'Attacking the personal integrity of eighth-grade mathematics teachers',
      'Conceding that curriculum tutoring contributed to higher November test scores',
    ],
    'Linking September solar carports causally to November math gains solely because of chronological order is a classic *post hoc* correlation-versus-causation error.',
    [
      'no fifty-district study is cited anywhere in the single-sentence claim.',
      'the editorial makes no personal *ad hominem* attack against teachers.',
      'the author ignores confounding academic factors rather than conceding tutoring effects.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'foundational',
    'Two community speakers debate adding protected bike lanes on Oak Street. Speaker 1 cites three-year Department of Transportation crash records from twelve comparable corridors showing a 34% drop in pedestrian and cyclist injuries. Speaker 2 says, "My brother-in-law drove down a bike-lane street once and felt it looked confusing." Why is Speaker 1 argument stronger?',
    'It relies on multi-year, multi-corridor empirical safety data rather than a single anecdote',
    [
      'It uses emotional family stories that appeal to neighborhood drivers',
      'It promises zero traffic collisions will ever occur anywhere in the state',
      'It avoids mentioning quantitative percentages or comparison corridors',
    ],
    'Twelve-corridor, three-year audited injury records provide representative empirical evidence, whereas one driver fleeting impression is an isolated anecdote.',
    [
      'Speaker 2—not Speaker 1—relies on a single family anecdote.',
      'Speaker 1 reports a measured 34% injury reduction rather than an impossible zero-crash guarantee.',
      'Speaker 1 explicitly grounds the claim in percentages and twelve comparison corridors.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'moderate',
    'Council Debate: Councilwoman Ortiz proposes dimming decorative municipal building floodlights after midnight to cut utility bills by 15% while keeping all streetlamps and crosswalk lights at full brightness. Opponent Reed replies, "Ortiz wants to plunge every sidewalk in town into total darkness and abandon public safety!" What fallacy does Reed commit?',
    'Straw man distortion of the opponent actual proposal',
    [
      'Appeal to celebrity endorsement from an unrelated industry',
      'Circular reasoning that repeats the utility budget word for word',
      'Statistical sampling bias from surveying only midnight shift workers',
    ],
    'Ortiz explicitly preserved full streetlamp and crosswalk lighting, so Reed fabricates an extreme caricature ("plunge every sidewalk into total darkness") to attack easily.',
    [
      'Reed cites no celebrity spokesperson in his rebuttal.',
      'Reed distorts the scope of the proposal rather than arguing in a circle.',
      'no survey or worker sample appears in Reed exaggerated response.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'moderate',
    'Letter to the Editor: "Either the county paving budget funds a six-lane highway bypass through Meadow Park, or downtown merchants will go bankrupt within a year." Which flaw weakens this argument?',
    'False dilemma ignoring moderate traffic-management alternatives',
    [
      'Overreliance on audited municipal retail sales tax receipts',
      'Excessive concession to environmental conservation groups',
      'Equivocation on the scientific definition of asphalt density',
    ],
    'Framing the choice as strictly a park highway vs total merchant bankruptcy erases middle-ground options like signal synchronization, parking shuttles, or turn lanes.',
    [
      'the letter cites zero retail tax audits to back its bankruptcy prediction.',
      'the writer dismisses park preservation rather than conceding conservation points.',
      'asphalt density terminology is never mentioned in the ultimatum.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'moderate',
    'Workplace Proposal: "Replacing paper timesheets with badge-tap kiosks will eliminate payroll processing errors because every hourly employee already carries a photo ID badge." What unstated assumption must be true for this conclusion to hold?',
    'Payroll errors stem primarily from manual entry rather than missed taps or software rules',
    [
      'Photo ID badges cost more to print than paper weekly timesheets',
      'Salaried managers never enter the building through badge-controlled doors',
      'Employees prefer handwritten paper timesheets over electronic pay stubs',
    ],
    'Even if everyone carries a badge, kiosks will only eliminate payroll errors if manual paper transcription—not forgotten punches or shift-rule coding—was the root cause.',
    [
      'badge printing costs are irrelevant to whether kiosks eliminate calculation errors.',
      'manager door access has no bearing on hourly payroll accuracy.',
      'employee preference for pay stubs is unrelated to the causal link between badges and zero errors.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'foundational',
    'Consumer Blog: "Dr. Patel clinical study recommending eight hours of sleep for shift nurses should be ignored—look at the dented twenty-year-old sedan Dr. Patel drives to the hospital!" Which logical fallacy is present?',
    'Ad hominem attack targeting the researcher personally instead of the study methodology',
    [
      'Post hoc confusion between hospital parking lots and nurse shift schedules',
      'Valid peer review critiquing sample size and control-group selection',
      'Appeal to tradition defending historic nineteenth-century nursing shifts',
    ],
    'Mocking the researcher car has zero bearing on the validity, sample size, or accuracy of the clinical sleep data—making it a textbook *ad hominem* fallacy.',
    [
      'no chronological cause-and-effect claim is made about parking lots.',
      'commenting on a dented sedan is personal ridicule, not methodological peer review.',
      'nineteenth-century nursing traditions are never invoked.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'challenging',
    'Agricultural Brief: "Organic mulch plots retained 22% more topsoil moisture than bare plots during a six-week dry spell at our river-valley station (`loam soil, 65% humidity`). Therefore, identical 22% moisture gains will occur on steep desert gravel slopes." Which critique most directly exposes the weakness in this conclusion?',
    'Results from humid valley loam cannot be generalized directly to arid gravel slopes without testing',
    [
      'Six weeks is too long an observation window to measure topsoil moisture',
      'Bare control plots should never be included in agricultural field comparisons',
      'Measuring soil moisture in percentages is less accurate than guessing by sight',
    ],
    'Extrapolating an exact 22% gain from flat humid loam directly onto steep arid gravel overlooks drastic differences in drainage, slope runoff, and evaporation.',
    [
      'a six-week drought trial strengthens—not weakens—local longitudinal reliability.',
      'bare control plots are essential baselines for isolating the mulch effect.',
      'quantitative moisture percentages are far more rigorous than visual guessing.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'moderate',
    'Health Column: "Four out of five retirees I chatted with at the championship pickleball tournament reported zero knee pain; clearly, 80% of all older adults nationwide are completely free of joint arthritis." Why does this survey fail as national proof?',
    'Selection bias from polling tournament athletes instead of all older adults',
    [
      'Using percentages instead of fractions when summarizing five interviews',
      'Conducting interviews in person rather than by landline telephone',
      'Including both men and women among the five tournament participants',
    ],
    'Retirees competing in an athletic tournament self-select for healthy joints (and `n = 5` is tiny), biasing the sample heavily compared with all older adults nationwide.',
    [
      '`4/5 = 80%` is mathematically equivalent; the flaw is sample size and selection bias.',
      'telephone polling of five tournament players would suffer the exact same selection bias.',
      'including both genders improves balance rather than causing the sampling distortion.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'challenging',
    'Policy Memo: "Requiring food-handler certification reduced restaurant health-code critical violations in County A by 29% over two years. Critics note that County A also hired three additional health inspectors during that period." Why does the critics point matter when evaluating the memo claim?',
    'Added inspection enforcement acts as a rival explanation that could account for part of the drop',
    [
      'Hiring health inspectors proves food-handler certification increased critical violations',
      'A 29% reduction over two years is statistically identical to zero change',
      'Counties are legally barred from training cooks and inspecting kitchens simultaneously',
    ],
    'When two interventions launch simultaneously (mandatory training AND expanded inspection staff), the added inspectors confound attributing the full 29% drop solely to certification.',
    [
      'violations fell by 29%; critics question how credit is split, not whether violations rose.',
      'a 29% multi-year reduction is substantial, not zero.',
      'jurisdictions routinely combine training and inspections; the issue is causal attribution.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'foundational',
    'Advertisement: "Every smart homeowner on Maple Drive is switching to SolarShield Attic Paint—don\'t be the last house on your block left behind!" Which persuasive appeal is the advertisement primarily using?',
    'Bandwagon appeal pressuring buyers to conform to neighbors',
    [
      'Independent laboratory R-value thermal conductivity testing',
      'Detailed ten-year cost-benefit depreciation tables',
      'Expert structural testimony from licensed civil engineers',
    ],
    'Urging buyers to adopt a product simply because "every smart homeowner" is doing it and warning against being "left behind" is a pure bandwagon appeal.',
    [
      'zero laboratory R-value or thermal measurements are cited in the ad.',
      'no financial cost-benefit numbers or payback periods are provided.',
      'no licensed engineer or technical authority is quoted.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'moderate',
    'Bookstore Owner Essay: "Independent bookshops anchor neighborhood foot traffic. According to a Retail Civic Alliance study of 400 commercial districts, shoppers visiting an independent bookstore spend an average of $34 at adjacent cafes and hardware stores on the same trip." How does the second sentence function in the argument?',
    'It supplies quantitative empirical evidence supporting the opening claim',
    [
      'It introduces a counterargument opposing neighborhood retail districts',
      'It concedes that online warehouses generate more local cafe spending',
      'It replaces the main claim with an unrelated personal childhood memory',
    ],
    'The 400-district study ($34 spillover spending at nearby businesses) directly substantiates the opening thesis that independent bookshops anchor local foot traffic.',
    [
      'the $34 spillover figure reinforces—rather than opposes—local retail vitality.',
      'online warehouses are never mentioned or credited with local cafe spending.',
      'a 400-district economic survey is objective data, not a childhood anecdote.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'challenging',
    'Manufacturing Audit: "Line 3 defect rates fell from 3.2% to 1.1% during the month supervisors observed assembly stations with clipboards to evaluate a new LED task lamp. When supervisors left the floor in Month 2, defects returned to 2.9% even though the LED lamps stayed on." Which conclusion best accounts for all the audit data?',
    'Temporary observer attention—not the LED lamps—drove most of the Month 1 drop',
    [
      'The new LED task lamps caused defect rates to triple during Month 1',
      'Removing the LED task lamps in Month 2 caused defects to rebound to 2.9%',
      'Supervisor clipboard observation had zero influence on assembly accuracy',
    ],
    'Because the LED lamps remained active in Month 2 while defects rebounded from 1.1% to 2.9% once observers left, temporary observation effects (Hawthorne effect) explain most of the Month 1 gain.',
    [
      'defects fell from 3.2% to 1.1% in Month 1 rather than tripling.',
      'the audit explicitly states the LED lamps stayed on throughout Month 2.',
      'the Month 2 rebound once supervisors departed shows observation strongly affected behavior.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'moderate',
    'Civic Commentary: "Allowing food trucks to park near the riverfront pavilion on Saturdays will inevitably lead to unregulated street carnivals, overnight Noise Ordinance repeal, and total collapse of brick-and-mortar restaurants." Which reasoning flaw appears here?',
    'Slippery slope predicting an extreme chain reaction without supporting evidence',
    [
      'Circular reasoning defining food trucks as mobile kitchens on wheels',
      'Balanced cost-benefit comparison of Saturday park vendor permit fees',
      'Appeal to authority quoting municipal health-department sanitation codes',
    ],
    'Leaping from regulated Saturday food-truck permits to lawless carnivals and total restaurant collapse without causal proof is a textbook slippery-slope fallacy.',
    [
      'the sentence predicts escalating doom rather than repeating a circular definition.',
      'no vendor permit fees or balanced benefits are weighed.',
      'no health-department code or regulatory authority is cited.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'foundational',
    'Which piece of evidence would most strongly support a hospital proposal to add Spanish and Vietnamese medical interpreters on overnight emergency shifts?',
    'Twelve-month ER logs showing 24% of overnight patients requested Spanish or Vietnamese assistance',
    [
      'A brochure listing tourist attractions in Madrid and Hanoi',
      'An opinion column written by a daytime gift-shop volunteer who speaks French',
      'A forty-year-old national census table from a different region of the country',
    ],
    'Recent, hospital-specific overnight ER intake logs directly quantify actual patient demand during the exact shift proposed for staffing.',
    [
      'overseas travel brochures are irrelevant to local hospital emergency care.',
      'a daytime volunteer speaking French does not measure overnight Spanish/Vietnamese patient need.',
      'outdated data from another region cannot establish current local overnight ER demand.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'challenging',
    'Environmental Debate: Author K argues for restoring coastal oyster reefs, citing wave-tank physics, five-year shoreline erosion measurements, and commercial crab-harvest rebounds, while noting reefs cannot stop Category 5 storm surges. Author M argues oyster shells are sharp for waders and quotes one beachgoer who prefers smooth sand. Why does Author K build the stronger case?',
    'Author K cites multi-source data and scope limits, while Author M offers one opinion',
    [
      'Author K guarantees oyster reefs will block Category 5 hurricane surges completely',
      'Author M cites more peer-reviewed marine engineering trials than Author K',
      'Both authors rely equally on longitudinal shoreline erosion measurements',
    ],
    'Combining laboratory physics, five-year field measurements, economic fisheries data, and an honest scope limitation makes Author K far more rigorous than one beachgoer aesthetic preference.',
    [
      'Author K explicitly acknowledges reefs cannot stop Category 5 storm surges.',
      'Author M cites zero scientific trials, quoting only one recreational beachgoer.',
      'only Author K provides longitudinal erosion measurements and wave-tank data.',
    ]),

  mk(1, 'GED1.3', 'GS2', 'moderate',
    'Editorial Claim: "Highland Library new Makerspace 3D-printing lab is a waste of tax dollars because a truly worthwhile library service is one that spends solely on printed hardcover books." Which logical flaw makes this argument circular?',
    'It assumes its own conclusion inside its definition of a "worthwhile library service"',
    [
      'It compares Highland Library circulation statistics against neighboring towns',
      'It cites equipment maintenance invoices from the Makerspace budget',
      'It attacks the personal educational background of the head librarian',
    ],
    'Defining "worthwhile library service" up front as *only hardcover books* begs the question (circular reasoning) rather than proving why Makerspace learning lacks public value.',
    [
      'no neighboring library circulation data appear anywhere in the sentence.',
      'zero maintenance invoices or budget figures are cited.',
      'the editorial targets Makerspace spending rather than the librarian personally.',
    ]),

  // --- GED1.4 Standard English Grammar, Boundaries, Agreement, Modifiers & Punctuation (16) ---
  mk(1, 'GED1.4', 'GS2', 'foundational',
    'Select the revision that corrects the subject-verb agreement error: "The inventory of replacement hydraulic valves ____ audited every Wednesday morning before shipping opens."',
    'is',
    [
      'are',
      'were being',
      'have been',
    ],
    'Crossing out the prepositional phrase `of replacement hydraulic valves` reveals the singular subject `inventory` (paired with habitual `every Wednesday`), which requires singular present-tense `is`.',
    [
      'plural `are` erroneously agrees with `valves` (object of the preposition) instead of singular `inventory`.',
      'plural past progressive `were being` violates both singular agreement and habitual `every Wednesday` tense.',
      'plural `have been` conflicts with the singular grammatical subject `inventory`.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'foundational',
    'Which revision fixes the dangling modifier in: "Reviewing the blood-pressure chart, the dosage was adjusted by the nurse practitioner"?',
    'Reviewing the blood-pressure chart, the nurse practitioner adjusted the dosage.',
    [
      'Reviewing the blood-pressure chart, the medication bottle was relabeled promptly.',
      'While reviewing the blood-pressure chart, a new prescription pad appeared.',
      'Adjusted by the nurse practitioner, reviewing the blood-pressure chart finished.',
    ],
    'The actor who reviewed the chart (`the nurse practitioner`) must stand immediately after the introductory participial phrase comma—a dosage cannot review a chart!',
    [
      'a medication bottle cannot review a blood-pressure chart, leaving the modifier dangling.',
      'a prescription pad cannot review a chart, preserving the dangling modifier.',
      'making `reviewing` the subject of `finished` distorts who was adjusted by the practitioner.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'moderate',
    'Choose the punctuation that correctly joins the two independent clauses: "The welding certification exam requires three hours of shop testing____ candidates must also pass a written blueprint safety module."',
    'testing; however, candidates (semicolon before, comma after)',
    [
      'testing, however, candidates (commas only around however)',
      'testing however candidates (no punctuation marks at all)',
      'testing, candidates (single comma joining both clauses)',
    ],
    'When a conjunctive adverb (`however`, `moreover`, `therefore`) connects two complete independent clauses, a semicolon precedes it and a comma follows (`; however,`).',
    [
      'placing only commas around `however` between two independent clauses creates a comma splice.',
      'omitting all punctuation between two independent clauses creates a fused run-on sentence.',
      'joining two complete independent clauses with a bare comma produces a classic comma splice.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'foundational',
    'Which sentence maintains clean parallel structure across all items in the job description?',
    'Warehouse leads are responsible for inspecting forklifts, logging incoming freight, and training new hires.',
    [
      'Warehouse leads are responsible for inspecting forklifts, incoming freight logs, and to train new hires.',
      'Warehouse leads are responsible for forklift inspection, logging incoming freight, and new hires are trained.',
      'Warehouse leads are responsible to inspect forklifts, logging incoming freight, and training of new hires.',
    ],
    'Pairing three matching `-ing` gerund phrases (`inspecting..., logging..., and training...`) after `responsible for` creates crisp grammatical parallelism.',
    [
      'mixing a gerund (`inspecting`), a noun phrase (`logs`), and an infinitive (`to train`) breaks parallelism.',
      'shifting from noun/gerund phrases into a passive clause (`new hires are trained`) breaks parallel series form.',
      '`responsible to inspect` is unidiomatic and clashes with `logging` and `training of`.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'moderate',
    'Select the option that uses apostrophes and homophones accurately in workplace writing:',
    'The cooperative updated its bylaws so members know who\'s eligible to vote.',
    [
      'The cooperative updated it\'s (it is) bylaws so members know whose eligible to vote.',
      'The cooperative updated its\' (trailing-apostrophe) bylaws so members know who\'s eligible.',
      'The cooperative updated their\'s bylaws so every member knows whom is eligible to vote.',
    ],
    'Possessive pronoun `its` ("belonging to the cooperative") never takes an apostrophe, whereas contraction `who\'s` stands for `who is` (`who is eligible`).',
    [
      '`it\'s` means `it is`, and `whose` is possessive rather than `who is`.',
      '`its\'` is a nonexistent form in Standard English.',
      '`their\'s` is nonstandard and `whom` cannot serve as the subject of `is eligible`.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'moderate',
    'Identify the revision that eliminates vague pronoun reference: "When Sofia met with Supervisor Lin about her transfer request, she said the Belmont clinic had an opening."',
    'During their meeting about Sofia\'s transfer request, Supervisor Lin said the Belmont clinic had an opening.',
    [
      'When Sofia met with Supervisor Lin, she told her that her clinic transfer had an opening.',
      'Meeting about her transfer request, she mentioned to Sofia and Lin the Belmont opening.',
      'Sofia and Supervisor Lin discussed her request when she said Belmont had an opening.',
    ],
    'Naming `Sofia\'s transfer request` and `Supervisor Lin said` removes all ambiguity over which woman (`Sofia` vs `Lin`) owned the request and announced the opening.',
    [
      'stacking `she`, `her`, and `her` makes the sentence even more ambiguous than the original.',
      '`she` introduces an unnamed third person alongside a dangling participial phrase.',
      'both `her` and `she` remain ambiguous when two singular female antecedents precede them.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'foundational',
    'Which sentence is a complete grammatical sentence rather than a fragment?',
    'Although supply trucks were delayed by freezing rain, the bakery opened at six o\'clock.',
    [
      'Although supply trucks were delayed by freezing rain along the interstate corridor.',
      'Because the early-morning pastry ovens had already been preheated by five o\'clock.',
      'Waiting near the loading dock while municipal salt plows cleared Main Street.',
    ],
    'Combining a dependent `Although...` clause with the independent main clause `the bakery opened at six o\'clock` forms a complete complex sentence.',
    [
      'a standalone subordinate `Although...` clause without a main clause is a dependent fragment.',
      'a standalone `Because...` clause lacking an independent result clause is a fragment.',
      'an `-ing` participial phrase paired with a `while` clause lacks a main finite verb.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'moderate',
    'Choose the correct verb tense to maintain consistency: "By the time the fire marshal arrived for the noon inspection, the maintenance crew ____ all emergency exit batteries."',
    'had replaced',
    [
      'replaces',
      'will replace',
      'is replacing',
    ],
    'Past perfect (`had replaced`) marks an action completed *before* another past-tense milestone (`By the time the fire marshal arrived`).',
    [
      'habitual present `replaces` clashes with the completed past-tense event `arrived`.',
      'future `will replace` contradicts `By the time ... arrived` in the past.',
      'present progressive `is replacing` shifts tense illogically mid-sentence.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'moderate',
    'Which revision corrects the illogical comparison: "Unlike last year\'s paper directory, residents can search the new municipal portal by zip code"?',
    'Unlike last year\'s paper directory, the new municipal portal lets residents search by zip code.',
    [
      'Unlike last year\'s paper directory, zip codes are searchable by town residents.',
      'Compared with last year\'s paper directory, residents searching by zip code is faster.',
      'Unlike residents using paper directories, the new municipal portal searches zip codes.',
    ],
    '`Unlike last year\'s paper directory` must compare two parallel **information tools** (`directory` vs `the new municipal portal`), not a `directory` vs `residents`!',
    [
      'comparing a `paper directory` to `zip codes` remains an illogical mismatch.',
      'comparing a `directory` to `residents searching` still mismatches tool and people.',
      'comparing `residents` to `the new municipal portal` reverses the same category mismatch.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'foundational',
    'Select the sentence with correct comma placement around nonrestrictive vs restrictive clauses:',
    'Solar panels that face due south generate peak output; our array, which opened in 2021, feeds power. (no commas on that; paired commas on which)',
    [
      'Solar panels, that face due south, generate peak output; our array which opened in 2021 feeds power. (commas on that; no commas on which)',
      'Solar panels that face due south, generate peak output; our array, which opened in 2021 feeds power. (unpaired single commas)',
      'Solar panels, that face due south generate peak output; our array which opened in 2021, feeds power. (misplaced boundary commas)',
    ],
    'Essential restrictive `that face due south` takes NO commas, whereas nonessential `which opened in 2021` requires a matching pair of commas on BOTH sides.',
    [
      'restrictive `that` clauses never take commas, while nonrestrictive `which` clauses require commas.',
      'placing a single comma between subject (`panels...`) and verb (`generate`) or dropping the closing comma on `2021` is incorrect.',
      'unpaired single commas disrupt subject-verb flow in both clauses.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'challenging',
    'Choose the most concise revision that eliminates wordiness without losing meaning: "Due to the fact that quarterly copper prices rose in an upward direction by 12%, the electrical contractor submitted a revised bid estimate."',
    'Because quarterly copper prices rose 12%, the electrical contractor submitted a revised bid.',
    [
      'Owing to the reason that copper prices ascended upward 12%, a revised bid estimate was submitted.',
      'Because of the fact that quarterly copper prices rose up 12%, the contractor re-estimated a bid.',
      'Quarterly copper prices having risen in an upward manner by 12%, a bid revision occurred.',
    ],
    'Replacing `Due to the fact that` with `Because`, trimming redundant `in an upward direction` (`rose` already means upward!), and tightening `bid estimate` to `bid` yields crisp workplace prose.',
    [
      '`Owing to the reason that`, `ascended upward`, and passive voice retain heavy redundancy.',
      '`Because of the fact that` and `rose up` remain unnecessarily wordy.',
      'awkward participial phrasing and `in an upward manner` weaken clarity.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'moderate',
    'Select the correct pronoun case and agreement: "Neither the shift supervisor nor the two lab technicians had entered ____ passcode into the sterilizer log."',
    'their',
    [
      'his',
      'its',
      'theirs',
    ],
    'Under the `neither ... nor` proximity rule, the pronoun agrees with the nearer antecedent (`the two lab technicians`, plural), requiring possessive determiner `their` before `passcode`.',
    [
      'singular `his` ignores the nearer plural antecedent `the two lab technicians`.',
      '`its` refers to inanimate objects rather than human supervisors and technicians.',
      'standalone `theirs` cannot precede a noun (`theirs passcode` is ungrammatical).',
    ]),

  mk(1, 'GED1.4', 'GS2', 'foundational',
    'Which sentence uses a colon accurately under Standard English conventions?',
    'Applicants must bring three documents to Tuesday orientation: a photo ID, a voided check, and a signed safety pledge.',
    [
      'Applicants must bring: a photo ID, a voided check, and a signed safety pledge to orientation.',
      'Because applicants must bring: a photo ID, a voided check, and a signed safety pledge.',
      'Applicants bringing three documents such as: a photo ID, a voided check, and a safety pledge.',
    ],
    'A colon introducing a list MUST follow a **complete independent clause** (`Applicants must bring three documents to Tuesday orientation`).',
    [
      'placing a colon right after a transitive verb (`bring:`) splits the verb from its direct objects.',
      'a dependent `Because...` fragment cannot precede a colon or stand as a sentence.',
      'never place a colon immediately after `such as`, `including`, or a preposition.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'challenging',
    'Choose the revision that corrects correlative conjunction parallelism: "The apprenticeship program teaches trainees not only how to read architectural blueprints, ____ how to estimate structural steel loads."',
    'but also',
    [
      'and furthermore it teaches',
      'as well as teaching them',
      'yet in addition',
    ],
    'The correlative pair **`not only ... but also`** requires matching `how to <verb>` infinitive clauses (`not only how to read..., but also how to estimate...`).',
    [
      '`not only ... and furthermore` breaks idiomatic correlative pairing and adds a redundant clause.',
      '`as well as teaching` shifts from an infinitive phrase (`how to read`) to a gerund.',
      '`yet in addition` is unidiomatic after `not only`.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'moderate',
    'Which sentence places modifiers accurately so the intended meaning is unmistakable?',
    'The pharmacist counseled almost every patient who picked up an antibiotic prescription before closing.',
    [
      'The pharmacist almost counseled every patient who picked up an antibiotic prescription before closing.',
      'Picking up an antibiotic prescription before closing, almost every patient\'s chart was counseled.',
      'The pharmacist counseled every patient who picked up an almost antibiotic prescription.',
    ],
    'Placing `almost` directly before `every patient` means she counseled nearly 100% of those patients—whereas `almost counseled` means she nearly spoke to them but ended up counseling nobody!',
    [
      '`almost counseled` implies the pharmacist stopped short of counseling anyone at all.',
      'a patient chart cannot pick up an antibiotic prescription (`dangling modifier`).',
      '`an almost antibiotic prescription` makes comical nonsense of `almost`.',
    ]),

  mk(1, 'GED1.4', 'GS2', 'moderate',
    'Select the option with correct capitalization and punctuation for an embedded workplace title:',
    'Please ask Safety Director Morales whether the west loading bay reopens before noon. (capitalized title, period)',
    [
      'Please ask safety director Morales, whether the West loading bay reopens before Noon? (lowercase title, question mark)',
      'Please ask our Safety Director, Morales whether the west loading bay reopens before noon. (unpaired appositive comma)',
      'Please ask safety Director Morales whether the west loading bay reopens before noon? (split capitals, question mark)',
    ],
    'Capitalize an official job title (`Safety Director`) immediately preceding a personal name, use lowercase for compass direction `west` and `noon`, and end an indirect `whether` request with a period.',
    [
      'indirect questions (`ask ... whether`) take a period—not a question mark—and `Noon` is not capitalized.',
      'an appositive comma before `Morales` without a matching closing comma is incorrect.',
      'splitting capitalization (`safety Director`) and ending an indirect question with `?` violate conventions.',
    ]),

  // --- GED1.5 Extended-Response Dual-Passage Comparison, Thesis & Transitions (16) ---
  mk(1, 'GED1.5', 'GS2', 'foundational',
    'Two articles debate mandatory high-school financial literacy courses. Article 1 cites five-state credit-bureau data tracking 40,000 graduates over six years; Article 2 shares the writer personal memory of balancing a checkbook in 1994. Which opening thesis best fits a GED Extended Response?',
    'Article 1 builds a stronger case than Article 2 by citing six-year graduate data rather than one dated anecdote.',
    [
      'I strongly believe teenagers need financial classes because my older cousin accumulated credit-card debt in college.',
      'Both Article 1 and Article 2 make interesting points about money management that deserve equal praise.',
      'High schools should replace algebra and biology with personal-finance courses starting in ninth grade.',
    ],
    'GED Extended Response Trait 1 rewards an objective comparative thesis declaring *which passage is better supported* and *why* (40,000-graduate longitudinal data vs one 1994 anecdote).',
    [
      'relying on a personal cousin story ignores both source texts and writes an opinion essay.',
      'declaring both passages equally strong fails the prompt mandate to evaluate which case is better supported.',
      'proposing to eliminate algebra and biology strays entirely outside both source arguments.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'foundational',
    'Draft Paragraph: "(1) Passage B claims remote customer-service teams always lose productivity. (2) ____, Passage A cites a two-year peer-reviewed audit of 1,800 agents showing ticket resolution rose 9% under hybrid scheduling." Which transition best fills the blank in Sentence 2?',
    'In contrast',
    [
      'Similarly',
      'Consequently',
      'For instance',
    ],
    'Sentence 2 presents empirical data directly contradicting Passage B sweeping claim in Sentence 1, requiring an adversative contrast transition (`In contrast`).',
    [
      '`Similarly` falsely signals agreement between two opposing claims.',
      '`Consequently` implies Passage B claim *caused* Passage A audit.',
      '`For instance` treats Passage A contradictory data as an example of Passage B claim.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'moderate',
    'While drafting a GED Extended Response, a test-taker copies four consecutive sentences verbatim from Passage 1 without quotation marks or explanation. How do GED scoring rubrics treat this approach?',
    'Copied strings are discounted as non-original text and weaken both Argument and Organization scores',
    [
      'Copying full source paragraphs verbatim earns automatic full credit for textual accuracy',
      'Trait 3 Conventions awards bonus points whenever source sentences are pasted unchanged',
      'Only personal opinions with zero references to Passage 1 or Passage 2 earn top scores',
    ],
    'GED scoring excludes lifted unattributed blocks; high-scoring writers paraphrase in their own analytical voice or embed brief quoted phrases paired with explanation.',
    [
      'verbatim copying demonstrates zero analytical reasoning and penalizes Trait 1 and Trait 2.',
      'Trait 3 evaluates the test-taker own writing command, not copied stimulus text.',
      'ignoring the source passages entirely also scores poorly on Trait 1 evidence use.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'moderate',
    'Passage X supports municipal rainwater-harvesting rebates using ten-year reservoir engineering models and acknowledges upfront barrel costs. Passage Y opposes rebates by calling conservation planners "out-of-touch bureaucrats." Why does analyzing Passage X concession strengthen your GED Extended Response?',
    'Weighing real cost trade-offs proves credible reasoning over Passage Y name-calling',
    [
      'Admitting upfront barrel costs proves Passage X argument has collapsed completely',
      'Mentioning Passage Y name-calling endorses ad hominem attacks as strong evidence',
      'GED essays must discuss strictly ONE passage and ignore the rival passage entirely',
    ],
    'Highlighting that Passage X anticipates and weighs counterarguments (while Passage Y resorts to *ad hominem* attacks) directly demonstrates high-level Trait 1 argument evaluation.',
    [
      'acknowledging and addressing practical trade-offs strengthens—never collapses—a credible policy case.',
      'naming an *ad hominem* fallacy exposes Passage Y weakness rather than endorsing it.',
      'top-scoring Extended Responses analyze BOTH passages to prove comparative superiority.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'foundational',
    'Which sentence order creates the most logical body paragraph evaluating Passage A evidence in a GED Extended Response?\n1. Specifically, the hospital six-month barcode-scanning audit cut medication dispensing errors from 2.4% to 0.3%.\n2. Passage A establishes its central claim through verifiable clinical outcome records.\n3. Because this reduction spans 90,000 tracked doses rather than isolated anecdotes, the evidence directly validates hospital-wide adoption.',
    '2 -> 1 -> 3',
    [
      '1 -> 3 -> 2',
      '3 -> 2 -> 1',
      '3 -> 1 -> 2',
    ],
    'Standard analytical paragraphing moves from **Topic Claim (`2`)** -> **Specific Cited Evidence (`1`)** -> **Warrant / Analytical Commentary (`3`)** explaining why the sample size proves the claim.',
    [
      'opening with `Specifically` (`1`) before stating what claim is being illustrated (`2`) lacks a topic anchor.',
      '`this reduction` in Sentence `3` has no referent if placed first before the `2.4% to 0.3%` audit.',
      'starting with `this reduction` (`3`) leaves the pronoun dangling before introducing the statistic.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'moderate',
    'A student drafts this conclusion: "In summary, Passage 2 cites federal crash-test physics and insurance claim databases, while Passage 1 offers unverified rumors—Wait, I also think electric scooters are fun on weekends." How should this conclusion be revised?',
    'Delete the casual personal remark at the end and close formally on why empirical evidence outweighs rumor',
    [
      'Delete the summary of Passage 2 crash-test data and expand the weekend scooter story',
      'Replace formal diction throughout the essay with conversational text-message slang',
      'Reverse the thesis in the final sentence to say Passage 1 actually won the debate',
    ],
    'Deleting the off-topic conversational aside preserves formal academic register (Trait 3) and unified argument focus (Trait 2).',
    [
      'replacing textual evidence analysis with a casual hobby story wrecks Trait 1 and Trait 2.',
      'slang violates GED Trait 3 expectations for formal workplace/academic prose.',
      'contradicting your own thesis in the final sentence destroys organizational coherence.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'moderate',
    'How should a test-taker divide the 45-minute GED Extended Response clock to maximize scores across all three traits?',
    'About 10 minutes reading and outlining both texts, 28 minutes drafting 4–5 paragraphs, and 7 minutes proofreading',
    [
      'Spend 42 minutes copying quotes onto scratch paper and 3 minutes typing one paragraph',
      'Start typing immediately at minute zero without reading Passage 2 first',
      'Spend 35 minutes writing the introduction and leave body paragraphs as bullet fragments',
    ],
    'Allocating ~10 minutes to audit both passages and map paragraphs, ~28 minutes to draft developed prose, and ~7 minutes to edit grammar balances Traits 1, 2, and 3.',
    [
      'three minutes of typing leaves an unfinished fragment incapable of scoring well.',
      'typing before reading Passage 2 makes an accurate comparative thesis impossible.',
      'bullet fragments violate Trait 2 paragraphing and Trait 3 sentence conventions.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'challenging',
    'Draft Sentence: "Author Lin cites a 2024 Bureau of Labor Statistics survey covering 14,000 apprentices, ____ Author Vance quotes an undated blog post whose sample size is never disclosed." Which conjunction pair best sharpens this comparative sentence?',
    'whereas',
    [
      'because',
      'therefore',
      'for example',
    ],
    '`whereas` cleanly contrasts the methodological rigor of Lin 14,000-apprentice federal survey against Vance undated, unverified blog citation within a single balanced sentence.',
    [
      '`because` falsely asserts that Vance undated blog *caused* Lin federal survey.',
      '`therefore` creates a comma splice and an illogical cause-and-effect link.',
      '`for example` mislabels Vance weak source as an illustration of Lin rigorous survey.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'moderate',
    'In a GED Extended Response, both passages cite the EXACT same statistic—"downtown storefront vacancies reached 14% in May"—yet Passage A blames parking meters while Passage B blames expired commercial leases and cites landlord survey data. How should you analyze this shared statistic?',
    'Explain that while both note the 14% vacancy rate, only Passage B links it to causal lease evidence',
    [
      'Accuse both authors of fabricating the 14% vacancy statistic out of thin air',
      'Claim that sharing a statistic means both arguments are identically well-supported',
      'Ignore the 14% vacancy rate completely so you do not have to compare causal reasoning',
    ],
    'Distinguishing a shared descriptive fact (`14%` vacancies) from *causal proof* (Passage B landlord lease survey vs Passage A bare assertion) earns top marks for nuanced analysis.',
    [
      'nothing suggests the shared 14% municipal figure is fabricated.',
      'sharing one starting fact does not make bare assertion equal to survey-backed causal proof.',
      'evaluating how rival authors interpret shared data is a hallmark of strong GED essays.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'foundational',
    'Which revision elevates informal diction into appropriate GED Extended Response register?\nOriginal: "Author B totally messes up his point when he brings up two random guys at a diner."',
    'Author B weakens his claim by citing two unrepresentative diner interviews.',
    [
      'Author B totally flops big-time by chatting with two random dudes eating pie.',
      'It is super obvious to literally everyone that diner guys prove zero stuff.',
      'Author B point is messed up and bogus due to random diner talk.',
    ],
    'Replacing slang (`totally messes up`, `random guys`) with precise analytical vocabulary (`weakens his claim`, `unrepresentative interviews`, `systematic data`) satisfies Trait 3 clarity.',
    [
      '`flops big-time` and `random dudes` intensify informal slang.',
      '`super obvious`, `literally everyone`, and `zero stuff` remain colloquial and imprecise.',
      '`messed up and bogus` lacks formal objective tone.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'challenging',
    'Paragraph 2 of a student essay analyzes why Editorial 1 energy-grid statistics are strong. Paragraph 3 opens: "Furthermore, Editorial 2 overlooks peak winter heating demand and relies on a false dilemma." Why is "Furthermore" an imprecise transition here, and what improves it?',
    '"Turning to the opposing argument," signals the pivot from Editorial 1 to Editorial 2',
    [
      '"In conclusion," should open Paragraph 3 even when two more paragraphs follow',
      '"For instance," should open Paragraph 3 because Editorial 2 proves Editorial 1 wrong',
      'Transitions should be deleted from every paragraph opening so readers infer shifts',
    ],
    'Explicitly signaling the pivot from the stronger text to the rival text (`Turning to the opposing argument,` or `Conversely, Editorial 2...`) guides the reader cleanly across paragraphs.',
    [
      '`In conclusion` misleads readers when placed halfway through the body of an essay.',
      'Editorial 2 flaws do not prove Editorial 1 wrong; they reinforce why Editorial 1 wins.',
      'clear inter-paragraph transitions are a core requirement of GED Trait 2 Organization.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'moderate',
    'Suppose you personally oppose year-round school calendars, yet on your GED test Passage 1 (pro year-round) cites multi-district longitudinal attendance and retention studies while Passage 2 (anti year-round) uses emotional hyperbole and zero data. Which stance should your Extended Response defend?',
    'Defend Passage 1 as the better-supported argument based strictly on its superior evidence',
    [
      'Defend Passage 2 anyway using your own family summer vacation memories as evidence',
      'Refuse to pick either passage and write a letter protesting year-round schooling',
      'Invent imaginary statistics for Passage 2 so it appears stronger than Passage 1',
    ],
    'GED graders never score personal beliefs; defending the passage with objectively stronger textual evidence (`Passage 1`) aligns 100% with the prompt and Trait 1 rubric.',
    [
      'substituting personal vacation anecdotes for textual evidence scores poorly on Trait 1.',
      'protesting the topic instead of evaluating argument support misses the prompt task.',
      'fabricating nonexistent source data violates evidence-fidelity rules.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'moderate',
    'Which sentence most effectively integrates a brief quotation with analytical warrant?',
    'Claiming rebates "reward only mansion owners" ignores the 65% middle-income cap in text.',
    [
      '"Reward only mansion owners." That quote is in paragraph 4 of Author R article.',
      'Author R says "reward only mansion owners," and I think mansions have big roofs.',
      'In paragraph 4, "reward only mansion owners" is four words written by Author R.',
    ],
    'Weaving a four-word quoted phrase syntactically into a sentence that immediately contrasts it against hard eligibility data (`65%` cap) models seamless evidence integration.',
    [
      'dropping a standalone quote ("dropped quotation") without analysis provides zero warrant.',
      'pivoting to a casual remark about roof sizes fails to critique the logical distortion.',
      'counting words in a quote offers zero argument evaluation.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'foundational',
    'What are the three official scoring traits evaluated on the GED RLA Extended Response?',
    'Argument Creation & Evidence; Idea Development & Organization; Standard Conventions',
    [
      'Handwriting Penmanship; Personal Life Storytelling; Rhyming Poetic Meter',
      'Typing Speed per Minute; Vocabulary Word Length; APA Footnote Formatting',
      'Political Party Alignment; Creative Fiction Dialogue; Alphabetical Glossary Order',
    ],
    'Every GED Extended Response is scored `0–2` across those exact three analytical writing dimensions: Argument/Evidence, Development/Organization, and Standard English Conventions.',
    [
      'the computer-typed GED essay never scores penmanship, personal stories, or poetry.',
      'raw WPM typing speed and formal academic footnote styles are never required.',
      'scoring is strictly viewpoint-neutral and evaluates analytical nonfiction, not fiction.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'challenging',
    'Student Draft Sentence: "Passage A uses data. Its data is good. The study had 5,000 nurses. That proves Passage A is better." Which revision best combines these choppy sentences with mature syntactic variety and precision?',
    'Anchoring its claim in a 5,000-nurse clinical study gives Passage A stronger empirical warrant.',
    [
      'Passage A has data, its data is good, the study had 5,000 nurses, that proves Passage A wins.',
      'Having 5,000 nurses in a good data study, Passage A proving itself better than the other one.',
      'Data is used by Passage A and 5,000 nurses were in it so it is good and better.',
    ],
    'Subordinating and condensing four repetitive short sentences into one cohesive, specific analytical claim elevates both Trait 2 fluency and Trait 3 sentence control.',
    [
      'chaining four independent clauses with bare commas creates multiple comma splices.',
      'dropping the main finite verb (`Passage A proving...`) turns the sentence into a fragment.',
      'passive voice and vague words (`good and better`, `in it`) remain repetitive and weak.',
    ]),

  mk(1, 'GED1.5', 'GS2', 'moderate',
    'During your final 7-minute proofread of a GED Extended Response, which edit yields the highest immediate improvement to Trait 3 Conventions?',
    'Repairing run-on comma splices, subject-verb mismatches, and unclear pronoun references',
    [
      'Replacing clear everyday words like "demonstrates" with obscure archaic synonyms',
      'Adding exclamation marks at the end of every topic sentence for dramatic emphasis',
      'Deleting your comparative thesis statement from the introductory paragraph',
    ],
    'Fixing sentence boundaries, subject-verb agreement, and pronoun clarity directly protects reader comprehension and Trait 3 command of Standard English.',
    [
      'forced archaic vocabulary often introduces misuse errors that hurt clarity.',
      'exclamation marks undermine objective analytical tone in formal source essays.',
      'deleting your comparative thesis damages both Trait 1 and Trait 2 severely.',
    ]),

  // =========================================================================
  // SUBJECT 2: MATHEMATICAL REASONING (85 items: 17 per topic, ALL verified!)
  // =========================================================================

  // --- GED2.1 Fractions, Ratios, Percents, Rates & Scientific Notation (17) ---
  mk(2, 'GED2.1', 'GS3', 'foundational',
    '(No Calculator) Evaluate the expression `(-4)^2 - 3 * (-5) + 12 / 4`.',
    '34',
    [
      '4 obtained by squaring -4 as -16 before adding 15 and 3',
      '-2 obtained by multiplying -3 and -5 as -15 instead of +15',
      '11 obtained by adding -4 and 2 instead of squaring -4',
    ],
    'Follow order of operations (PEMDAS) step by step: `(-4)^2 = +16`, `-3 * (-5) = +15`, and `12 / 4 = 3`; summing `16 + 15 + 3` yields `34`.',
    [
      'squaring negative four inside parentheses gives `+16`, not `-16`.',
      'multiplying two negatives (`-3 * -5`) produces `+15`, not `-15`.',
      'an exponent squares the base (`(-4) * (-4) = 16`) rather than adding.',
    ],
    () => ((-4) ** 2) - 3 * (-5) + 12 / 4 === 34),

  mk(2, 'GED2.1', 'GS3', 'foundational',
    '(No Calculator) A carpenter cuts three trim pieces measuring `2 3/4 ft`, `1 1/2 ft`, and `3 5/8 ft` from a `10-foot` board. Ignoring saw-blade kerf, how much board length remains?',
    '2 1/8 ft',
    [
      '7 7/8 ft representing the combined length cut rather than remaining',
      '2 7/8 ft from subtracting only 7 1/8 ft from the 10-foot board',
      '1 7/8 ft from miscomputing the common-denominator fraction sum',
    ],
    'In eighths: `2 6/8 + 1 4/8 + 3 5/8 = 6 + 15/8 = 7 7/8 ft` used; subtracting from `10 ft` (`9 8/8 - 7 7/8`) leaves `2 1/8 ft`.',
    [
      '`7 7/8 ft` is the sum of the three cut pieces before subtracting from `10 ft`.',
      '`10 - 7 7/8` equals `2 1/8`, not `2 7/8`.',
      'carrying `15/8 = 1 7/8` gives `7 7/8` used, leaving `2 1/8 ft` rather than `1 7/8 ft`.',
    ],
    () => Math.abs((10 - (2.75 + 1.5 + 3.625)) - 2.125) < 1e-9),

  mk(2, 'GED2.1', 'GS3', 'foundational',
    'A community clinic monthly patient visits rose from `320` in April to `392` in May. What was the percent increase from April to May?',
    '22.5%',
    [
      '18.4% calculated by dividing the 72-visit gain by May 392',
      '72.0% confusing the raw increase of 72 visits with a percent',
      '81.6% calculated by dividing April 320 directly by May 392',
    ],
    'Percent increase divides the gain (`392 - 320 = 72`) by the original April baseline (`320`): `72 / 320 = 0.225 = 22.5%`.',
    [
      'dividing `72` by the *new* count `392` (`18.4%`) uses the wrong baseline.',
      '`72` is the raw visit difference before dividing by `320`.',
      '`320 / 392 = 81.6%` compares April to May rather than measuring percent increase.',
    ],
    () => ((392 - 320) / 320) * 100 === 22.5),

  mk(2, 'GED2.1', 'GS3', 'moderate',
    'A tool chest regularly priced at `$250` is marked down `20%` during a weekend sale, and an additional `6%` state sales tax is applied at checkout. What is the final checkout price?',
    '$212.00',
    [
      '$215.00 from subtracting a net 14% directly off the $250 tag',
      '$200.00 from applying the 20% discount while omitting sales tax',
      '$203.00 from adding $3 instead of 6% of the $200 sale price',
    ],
    'Apply sequential percentages in order: first take `20%` off `$250` (`$250 * 0.80 = $200.00`), then add `6%` sales tax on `$200.00` (`$200.00 * 1.06 = $212.00`).',
    [
      'combining `-20% + 6% = -14%` (`$215`) fails because the 6% tax applies to `$200`, not `$250`.',
      '`$200.00` is the pre-tax sale price before adding `6%` sales tax (`$12.00`).',
      '`6%` of `$200` is `$12.00`, not `$3.00`.',
    ],
    () => 250 * 0.8 * 1.06 === 212),

  mk(2, 'GED2.1', 'GS3', 'moderate',
    '(No Calculator) Express `(9.6 * 10^8) / (3.2 * 10^(-3))` in standard scientific notation.',
    '3.0 * 10^11',
    [
      '3.0 * 10^5 from adding 8 and -3 instead of subtracting -3',
      '30 * 10^10 leaving the coefficient outside the [1, 10) range',
      '6.4 * 10^11 from subtracting 3.2 from 9.6 instead of dividing',
    ],
    'In scientific notation division, divide the leading coefficients (`9.6 / 3.2 = 3.0`) and subtract the powers-of-ten exponents (`8 - (-3) = 8 + 3 = 11`), giving `3.0 * 10^11`.',
    [
      'quotient law subtracts exponents (`8 - (-3) = 11`), whereas `8 + (-3) = 5` applies product law.',
      'scientific notation requires a coefficient `1 <= |c| < 10`, not `30`.',
      'coefficients are divided (`9.6 / 3.2 = 3.0`), not subtracted.',
    ],
    () => Math.abs(((9.6e8) / (3.2e-3)) - 3.0e11) < 1),

  mk(2, 'GED2.1', 'GS3', 'foundational',
    'A bakery recipe uses `3.5 cups` of flour for every `28 muffins`. At that exact ratio, how many cups of flour are needed to bake `120 muffins`?',
    '15 cups',
    [
      '12 cups from estimating 1 cup per 10 muffins',
      '17.5 cups from multiplying 3.5 by 5 instead of 120/28',
      '14 cups from rounding the unit rate down prematurely',
    ],
    'Setting up the proportion `3.5 / 28 = x / 120`: since `3.5 / 28 = 0.125` cups/muffin (`1/8` cup), `120 * 0.125 = 15 cups`.',
    [
      'the unit rate is `1/8` cup (`0.125`), not `1/10` cup per muffin.',
      '`3.5 * 5 = 17.5` corresponds to `140` muffins, not `120`.',
      '`14` cups bakes only `112` muffins at `8` muffins per cup.',
    ],
    () => (3.5 / 28) * 120 === 15),

  mk(2, 'GED2.1', 'GS3', 'moderate',
    'Mateo deposits `$2,400` into a credit-union account earning `4.5%` annual **simple interest**. If he makes no withdrawals or extra deposits, what is the **total balance** after `18 months`?',
    '$2,562.00',
    [
      '$162.00 reporting strictly the interest earned without principal',
      '$4,344.00 from entering t = 18 years instead of 1.5 years',
      '$2,508.00 from calculating only 12 months of interest',
    ],
    'Convert `18 months` to `t = 18 / 12 = 1.5 years`: `I = 2400 * 0.045 * 1.5 = $162.00`, so total balance `A = $2,400 + $162 = $2,562.00`.',
    [
      '`$162.00` is the interest `I` alone, whereas the question asks for total balance `P + I`.',
      '`t` in `I = Prt` must be in years (`1.5`), never raw months (`18`).',
      '`$2,508` includes only `1` year (`$108`) rather than `1.5` years (`$162`).',
    ],
    () => 2400 + (2400 * 0.045 * (18 / 12)) === 2562),

  mk(2, 'GED2.1', 'GS3', 'foundational',
    '(No Calculator) On a winter thermometer, the morning low in Duluth is `-14 deg F` and the afternoon high reaches `23 deg F`. By how many degrees did the temperature rise?',
    '37 deg F',
    [
      '9 deg F from computing 23 - 14 and dropping the negative sign',
      '-37 deg F reporting a temperature rise as a negative value',
      '23 deg F counting only the degrees above zero Fahrenheit',
    ],
    'Distance and rise from `-14` to `+23` equals `23 - (-14) = 23 + 14 = 37 deg F` (`14` degrees up to zero plus `23` degrees above zero).',
    [
      'subtracting `23 - 14 = 9` ignores the `14` degrees below zero.',
      'warming from `-14` to `+23` is a positive `+37 deg F` increase.',
      '`23 deg F` omits the `14`-degree climb from `-14 deg F` up to `0 deg F`.',
    ],
    () => 23 - (-14) === 37),

  mk(2, 'GED2.1', 'GS3', 'moderate',
    'Compare Grocery Pack A (`18 oz` of almonds for `$6.48`) and Grocery Pack B (`24 oz` of almonds for `$8.16`). Which pack has the lower unit price, and by how much per ounce?',
    'Pack B is $0.02 cheaper per ounce ($0.34/oz vs $0.36/oz)',
    [
      'Pack A is $0.02 cheaper per ounce ($0.34/oz vs $0.36/oz)',
      'Pack A is $1.68 cheaper per ounce because $6.48 is under $8.16',
      'Both packs cost the exact same unit rate of $0.35 per ounce',
    ],
    'Pack A unit price `= $6.48 / 18 = $0.36/oz`; Pack B unit price `= $8.16 / 24 = $0.34/oz`, making Pack B `$0.02/oz` cheaper.',
    [
      'this swaps the two unit rates (`$6.48 / 18 = $0.36`, whereas `$8.16 / 24 = $0.34`).',
      '`$1.68` is the total package price difference, not the per-ounce unit rate.',
      'the two unit prices differ (`$0.36/oz` vs `$0.34/oz`).',
    ],
    () => Math.abs((6.48 / 18) - 0.36) < 1e-9 && Math.abs((8.16 / 24) - 0.34) < 1e-9),

  mk(2, 'GED2.1', 'GS3', 'moderate',
    '(No Calculator) Simplify `(2^5 * 2^(-2)) / 2^(-1)` to a single whole number.',
    '16',
    [
      '4 from adding -1 in the denominator instead of subtracting -1',
      '8 from dropping the denominator 2^(-1) completely',
      '128 from multiplying 2^(5 + 2 + 1) instead of signed exponents',
    ],
    'Combine numerator exponents using the product rule (`2^(5 + (-2)) = 2^3`), then apply the quotient rule when dividing by `2^(-1)`: `2^(3 - (-1)) = 2^4 = 16`.',
    [
      '`2^3 / 2^(-1) = 2^(3 - (-1)) = 2^4 = 16`, whereas `2^(3 + (-1)) = 2^2 = 4`.',
      'dividing by `2^(-1) = 1/2` doubles `8` to `16`.',
      '`2^(-2)` subtracts `2` in the numerator exponent rather than adding `2`.',
    ],
    () => ((2 ** 5) * (2 ** -2)) / (2 ** -1) === 16),

  mk(2, 'GED2.1', 'GS3', 'foundational',
    '(No Calculator) Order these four numbers from **least to greatest**: `-0.65`, `-3/4`, `5/8`, `0.6`.',
    '-3/4, -0.65, 0.6, 5/8',
    [
      '-0.65, -3/4, 0.6, 5/8',
      '-3/4, -0.65, 5/8, 0.6',
      '-0.65, -3/4, 5/8, 0.6',
    ],
    'Convert every fraction to decimal form for direct number-line comparison: `-3/4 = -0.75` (furthest left / smallest), `-0.65`, `0.60`, and `5/8 = 0.625` (largest).',
    [
      'on the negative side of zero, `-0.75` (`-3/4`) is less than `-0.65`.',
      '`5/8 = 0.625` is slightly greater than `0.600`.',
      'this reverses both the negative pair and the positive pair.',
    ],
    () => (-3 / 4) < -0.65 && -0.65 < 0.6 && 0.6 < (5 / 8)),

  mk(2, 'GED2.1', 'GS3', 'moderate',
    'An architectural floor plan uses a scale of `1/4 inch = 3 feet`. If a conference room measures `2 1/2 inches` by `1 3/4 inches` on the blueprint, what is its actual floor area in square feet?',
    '630 sq ft',
    [
      '52.5 sq ft from multiplying inches by 3 instead of 12 ft per inch',
      '315 sq ft from halving one room dimension accidentally',
      '102 sq ft from finding room perimeter instead of area',
    ],
    'Since `1/4 in = 3 ft`, each `1 inch = 12 ft`: length `= 2.5 * 12 = 30 ft`, width `= 1.75 * 12 = 21 ft`, so area `= 30 * 21 = 630 sq ft`.',
    [
      'multiply inches by `12` (`3 / 0.25 = 12 ft/in`), not `3`.',
      '`30 * 21` equals `630 sq ft`, not `315 sq ft`.',
      '`2(30 + 21) = 102 ft` is the linear perimeter, not square-foot area.',
    ],
    () => (2.5 * 12) * (1.75 * 12) === 630),

  mk(2, 'GED2.1', 'GS3', 'challenging',
    'After a `15%` early-payment discount, a landscaping invoice comes to `$1,190`. What was the **original pre-discount** invoice amount?',
    '$1,400',
    [
      '$1,368.50 from adding 15% of $1,190 instead of dividing by 0.85',
      '$1,011.50 from subtracting another 15% off $1,190',
      '$1,340.00 from adding a flat $150 estimate to $1,190',
    ],
    'Let original invoice `= x`: `0.85x = 1,190 -> x = 1,190 / 0.85 = $1,400` (check: `15%` of `$1,400` is `$210`, and `$1,400 - $210 = $1,190`).',
    [
      'taking `1.15 * 1,190 = $1,368.50` applies 15% to the *reduced* amount instead of the original `x`.',
      '`$1,190` is already discounted, so the original total must exceed `$1,190`.',
      '`15%` of `$1,340` is `$201`, which would leave `$1,139`, not `$1,190`.',
    ],
    () => 1190 / 0.85 === 1400),

  mk(2, 'GED2.1', 'GS3', 'foundational',
    '(No Calculator) Between which two consecutive whole numbers does `sqrt(70)` lie, and which one is it closer to?',
    'Between 8 and 9, closer to 8',
    [
      'Between 8 and 9, closer to 9',
      'Between 7 and 8, closer to 8',
      'Between 34 and 36, closer to 35',
    ],
    'Since `8^2 = 64` and `9^2 = 81`, `sqrt(70)` sits between `8` and `9`; because `70 - 64 = 6` is smaller than `81 - 70 = 11`, it is closer to `8` (`~8.37`).',
    [
      '`70` is `6` units above `64` vs `11` units below `81`, so it sits closer to `8`.',
      '`7^2 = 49` and `8^2 = 64`, both strictly less than `70`.',
      'dividing `70 / 2 = 35` confuses halving with taking the square root.',
    ],
    () => Math.sqrt(70) > 8 && Math.sqrt(70) < 8.5),

  mk(2, 'GED2.1', 'GS3', 'moderate',
    'A hospital pharmacy mixes saline and dextrose in a `5 : 3` volume ratio. How many milliliters of saline are inside a `640 mL` IV bag of this mixture?',
    '400 mL',
    [
      '240 mL representing the dextrose portion rather than saline',
      '384 mL from computing 3/5 of 640 instead of 5/8 of 640',
      '128 mL from dividing 640 by 5 instead of by 8 total parts',
    ],
    'A `5 : 3` ratio has `5 + 3 = 8` total parts; each part equals `640 / 8 = 80 mL`, so `5` parts saline `= 5 * 80 = 400 mL`.',
    [
      '`3 * 80 = 240 mL` is the `3`-part dextrose volume, not the `5`-part saline.',
      'saline is `5` out of `8` total parts (`5/8`), not `3/5` (`60%`).',
      'total parts equal `5 + 3 = 8`, not `5`.',
    ],
    () => (5 / (5 + 3)) * 640 === 400),

  mk(2, 'GED2.1', 'GS3', 'challenging',
    'Pump A fills a retention tank in `6 hours` alone, while Pump B fills the same tank in `12 hours` alone. Working together simultaneously, how many hours do both pumps need to fill one empty tank?',
    '4 hours',
    [
      '9 hours from averaging 6 and 12 instead of summing hourly rates',
      '18 hours from adding the two individual times together',
      '3 hours from halving Pump A 6-hour time as if both matched',
    ],
    'Combined hourly rate `= 1/6 + 1/12 = 2/12 + 1/12 = 3/12 = 1/4` tank per hour, so filling `1` full tank takes `4 hours`.',
    [
      'working together must be faster than Pump A alone (`< 6 hours`), never `9 hours`!',
      'two inflow pumps speed up filling rather than adding `6 + 12 = 18` hours.',
      '`3 hours` would require two `6-hour` pumps, whereas Pump B takes `12 hours`.',
    ],
    () => 1 / (1 / 6 + 1 / 12) === 4),

  mk(2, 'GED2.1', 'GS3', 'moderate',
    'An electrician earns `$32/hour` for the first `40 hours` in a week and `1.5x` overtime pay (`$48/hour`) for every hour over `40`. If she works `46.5 hours` this week, what is her gross pay?',
    '$1,592.00',
    [
      '$1,488.00 from paying straight $32/hour across all 46.5 hours',
      '$2,232.00 from applying the $48 overtime rate to all 46.5 hours',
      '$1,568.00 from counting only 6 overtime hours instead of 6.5',
    ],
    'Regular pay `= 40 * $32 = $1,280.00`; overtime pay for `6.5` hours `= 6.5 * $48 = $312.00`; total gross `= $1,280 + $312 = $1,592.00`.',
    [
      '`46.5 * $32 = $1,488` omits the time-and-a-half premium on the `6.5` overtime hours.',
      'time-and-a-half applies strictly to hours *above* `40`, not the first `40` hours.',
      '`6.5 * $48 = $312`, whereas `6 * $48 = $288` drops half an hour (`$24`).',
    ],
    () => (40 * 32) + (6.5 * 48) === 1592),

  // --- GED2.2 Mean, Median, Mode, Weighted Averages, Counting & Probability (17) ---
  mk(2, 'GED2.2', 'GS3', 'foundational',
    'Across four weekly delivery logs, a courier drove `184, 210, 196, and 222` miles. How many miles must she drive in Week 5 so her five-week **mean** equals `205` miles?',
    '213 miles',
    [
      '203 miles representing the four-week mean before Week 5',
      '205 miles assuming Week 5 simply matches the target average',
      '197 miles from subtracting 8 instead of adding 8 to 205',
    ],
    'Five-week target sum `= 5 * 205 = 1,025` miles; known four-week sum `= 184 + 210 + 196 + 222 = 812` miles, so Week 5 needs `1,025 - 812 = 213` miles.',
    [
      '`812 / 4 = 203` is the current four-week mean, which falls short of raising the average to `205`.',
      'driving `205` miles gives `1,017 / 5 = 203.4` miles.',
      'since the first four weeks sit `8` miles below `4 * 205 = 820`, Week 5 needs `205 + 8 = 213`.',
    ],
    () => (5 * 205) - (184 + 210 + 196 + 222) === 213),

  mk(2, 'GED2.2', 'GS3', 'foundational',
    'Find the **median** and **range** of these eight hourly call counts: `19, 12, 27, 15, 31, 14, 23, 19`.',
    'Median = 19, Range = 19',
    [
      'Median = 21, Range = 19 from averaging the unsorted middle pair 15 and 31',
      'Median = 20, Range = 12 from computing the mean instead of median',
      'Median = 19, Range = 31 from reporting the maximum instead of Max - Min',
    ],
    'Sorted ascending: `[12, 14, 15, 19, 19, 23, 27, 31]`; the 4th and 5th middle values are `(19 + 19) / 2 = 19`, and range `= 31 - 12 = 19`.',
    [
      'you must sort the dataset ascending before averaging the 4th and 5th values.',
      '`160 / 8 = 20` is the mean, and `12` is the minimum rather than range.',
      'range equals `Maximum - Minimum` (`31 - 12 = 19`), not the maximum `31` alone.',
    ],
    () => {
      const s = [19, 12, 27, 15, 31, 14, 23, 19].sort((a, b) => a - b);
      return (s[3] + s[4]) / 2 === 19 && (s[7] - s[0]) === 19;
    }),

  mk(2, 'GED2.2', 'GS3', 'moderate',
    'Seven homes on Cedar Lane sold for `$210k, $225k, $230k, $240k, $245k, $250k`, and `$1,190k` (a lakefront estate). Which measure of center best represents a typical sale on Cedar Lane, and why?',
    'Median ($240k), because the $1,190k outlier pulls the mean ($370k) far above 6 of the 7 homes',
    [
      'Mean ($370k), because including every dollar gives the typical middle home price',
      'Mode, because all seven home sale prices are identical on Cedar Lane',
      'Range ($980k), because spread always equals the center of skewed housing data',
    ],
    'Six of seven homes sold between `$210k` and `$250k`; the extreme `$1,190k` outlier inflates the mean to `$370k`, leaving the median (`$240k`) far more representative.',
    [
      '`$370k` exceeds six out of seven sales by `$120k+`, misrepresenting a typical house on the block.',
      'every sale price is unique, so no mode exists.',
      'range measures total spread (`Max - Min`), never central tendency.',
    ],
    () => (210 + 225 + 230 + 240 + 245 + 250 + 1190) / 7 === 370),

  mk(2, 'GED2.2', 'GS3', 'moderate',
    'In a nursing prerequisites course, `3` exams worth `20%` each average `82`, homework worth `15%` is `94`, and the final exam worth `25%` is `88`. What is the weighted course grade?',
    '85.3',
    [
      '88.0 from taking the unweighted average of 82, 94, and 88',
      '84.5 from weighting all five components equally at 20% each',
      '81.2 from omitting half of the homework weight',
    ],
    'Multiply each category score by its decimal course weight (`3 * 20% = 60%` for exams): `(0.60 * 82) + (0.15 * 94) + (0.25 * 88) = 49.2 + 14.1 + 22.0 = 85.3`.',
    [
      '`(82 + 94 + 88) / 3 = 88.0` ignores that the three exams carry `60%` of the course weight.',
      'homework (`15%`) and the final (`25%`) do not carry `20%` each.',
      'summing `49.2 + 14.1 + 22.0` gives `85.3`, not `81.2`.',
    ],
    () => Math.abs((0.60 * 82 + 0.15 * 94 + 0.25 * 88) - 85.3) < 1e-9),

  mk(2, 'GED2.2', 'GS3', 'foundational',
    'A security badge PIN consists of `2 uppercase letters` (`A–Z`, repeats allowed) followed by `3 digits` (`0–9`, repeats allowed). How many distinct badge PINs are possible?',
    '676,000',
    [
      '468,000 from forbidding repeated letters and digits (`26*25*10*9*8`)',
      '52,000 from computing `(26 + 26) * 1,000` instead of `26 * 26`',
      '82 from adding `26 + 26 + 10 + 10 + 10` instead of multiplying',
    ],
    'Because both letters and digits may repeat independently across all five slots, multiply slot options via the Fundamental Counting Principle: `26 * 26 * 10 * 10 * 10 = 676,000`.',
    [
      '`26 * 25 * 10 * 9 * 8 = 468,000` applies only when repeats are prohibited.',
      'two independent letter slots multiply (`26 * 26 = 676`), not add (`52`).',
      'independent slot choices multiply rather than sum.',
    ],
    () => 26 * 26 * 10 * 10 * 10 === 676000),

  mk(2, 'GED2.2', 'GS3', 'moderate',
    'From `9` qualified volunteers, a neighborhood food pantry needs to choose a **3-person** Saturday greeting team (all three share identical duties). How many different 3-person teams can be formed?',
    '84',
    [
      '504 from using ordered permutations `9 * 8 * 7` when roles are identical',
      '27 from multiplying `9 * 3` instead of evaluating combinations',
      '729 from raising `9^3` with replacement',
    ],
    'Because all three team members hold identical duties (order does NOT matter), compute combination `C(9, 3) = (9 * 8 * 7) / (3 * 2 * 1) = 504 / 6 = 84`.',
    [
      '`504` (`P(9,3)`) counts different orderings of the same 3 people (`6x` overcount) as distinct teams.',
      '`9 * 3 = 27` is not a valid combinatorial formula.',
      'the same volunteer cannot fill all three team spots simultaneously.',
    ],
    () => (9 * 8 * 7) / (3 * 2 * 1) === 84),

  mk(2, 'GED2.2', 'GS3', 'moderate',
    'Ten sprinters compete in a heat where **1st place wins Gold, 2nd wins Silver, and 3rd wins Bronze**. Assuming no ties, how many distinct medal podium outcomes exist?',
    '720',
    [
      '120 from dividing by `3! = 6` as if Gold, Silver, and Bronze were identical',
      '30 from multiplying `10` sprinters by `3` medals',
      '1,000 from computing `10^3` allowing one runner to win all three medals',
    ],
    'Because Gold, Silver, and Bronze are distinct ranked titles (**order matters**), use permutation `P(10, 3) = 10 * 9 * 8 = 720`.',
    [
      '`120` (`C(10,3)`) treats `Ava-Gold / Ben-Silver` as identical to `Ben-Gold / Ava-Silver`.',
      '`10 * 3 = 30` severely undercounts three-slot ordered arrangements.',
      'one sprinter cannot simultaneously finish 1st, 2nd, and 3rd.',
    ],
    () => 10 * 9 * 8 === 720),

  mk(2, 'GED2.2', 'GS3', 'moderate',
    'A parts bin holds `5` brass fittings, `4` copper fittings, and `3` steel fittings (`12` total). If a plumber grabs `2` fittings at random **without replacement**, what is the probability both are brass?',
    '5/33',
    [
      '25/144 from computing `(5/12) * (5/12)` as if the first fitting were replaced',
      '10/24 from adding `5/12 + 5/12` instead of multiplying',
      '1/6 from dividing `2` chosen fittings by `12` total fittings',
    ],
    'First draw `P(B1) = 5/12`; without replacement, `4` brass remain among `11` fittings (`P(B2|B1) = 4/11`), giving `(5/12) * (4/11) = 20/132 = 5/33`.',
    [
      '`25/144` applies only *with* replacement.',
      'joint "both A and B" probabilities multiply, never add.',
      '`2/12 = 1/6` ignores that only `5` of the `12` fittings are brass.',
    ],
    () => Math.abs((5 / 12) * (4 / 11) - (5 / 33)) < 1e-12),

  mk(2, 'GED2.2', 'GS3', 'foundational',
    'A fair six-sided die (`1–6`) is rolled once and a fair coin (`Heads / Tails`) is flipped once. What is the probability of rolling a number **greater than 4** AND flipping **Heads**?',
    '1/6',
    [
      '1/4 from counting `{4, 5, 6}` as greater than 4 (`3/6 * 1/2`)',
      '5/6 from adding `2/6 + 1/2` instead of multiplying independent events',
      '1/12 from counting only `6` as greater than 4 (`1/6 * 1/2`)',
    ],
    'Numbers strictly greater than `4` on `1–6` are `{5, 6}` (`2/6 = 1/3`); multiplying independent `P(>4) * P(Heads) = (1/3) * (1/2) = 1/6`.',
    [
      '"greater than 4" excludes `4`, leaving `{5, 6}` (`2/6`), not `{4, 5, 6}` (`3/6`).',
      '`AND` for two independent trials multiplies `(1/3) * (1/2)`, never adds.',
      'both `5` and `6` (`2` outcomes, not `1`) are greater than `4`.',
    ],
    () => (2 / 6) * (1 / 2) === 1 / 6),

  mk(2, 'GED2.2', 'GS3', 'challenging',
    'Among `200` surveyed adult learners, `110` study in the evening, `85` study on weekends, and `35` study during **both** evenings and weekends. If one learner is selected at random, what is the probability they study in the evening **OR** on weekends?',
    '80% (4/5)',
    [
      '97.5% from adding `110 + 85 = 195` without subtracting the 35 overlap',
      '62.5% from subtracting `35` twice (`110 + 85 - 70 = 125`)',
      '17.5% reporting only the `35` learners who study during both windows',
    ],
    'By Inclusion-Exclusion: `n(E or W) = 110 + 85 - 35 = 160` learners; dividing `160 / 200 = 0.80 = 80%` (`4/5`).',
    [
      '`110 + 85 = 195` double-counts the `35` learners who belong to both groups.',
      'subtracting `35` once removes the duplicate count; subtracting twice excludes the `both` group completely!',
      '`35 / 200 = 17.5%` is `P(Evening AND Weekend)`, not `OR`.',
    ],
    () => (110 + 85 - 35) / 200 === 0.8),

  mk(2, 'GED2.2', 'GS3', 'foundational',
    'A frequency table of shoe sizes sold today shows: Size 8 (`3` pairs), Size 9 (`7` pairs), Size 10 (`7` pairs), Size 11 (`5` pairs), Size 12 (`2` pairs). What is the **mode** of the shoe sizes sold?',
    'Bimodal: Size 9 and Size 10',
    [
      'Size 7 because the highest frequency count equals 7',
      'Size 9.5 from averaging the two tied modes together',
      'No mode exists whenever two categories tie for highest count',
    ],
    'Both Size `9` and Size `10` tie for the highest frequency (`7` pairs each), making the distribution **bimodal** (`Size 9 and Size 10`).',
    [
      '`7` is the *frequency count* of pairs sold, not a shoe size in the table!',
      'modes report actual values occurring most often (`9` and `10`), unlike medians.',
      'a two-way tie above lower frequencies (`3, 5, 2`) is bimodal rather than having no mode.',
    ],
    () => Math.max(3, 7, 7, 5, 2) === 7),

  mk(2, 'GED2.2', 'GS3', 'moderate',
    'On a box plot of daily clinic wait times, the minimum is `6 min`, `Q1 = 12 min`, `median = 18 min`, `Q3 = 29 min`, and maximum is `47 min`. What is the **interquartile range (IQR)**?',
    '17 min',
    [
      '41 min representing the overall range `47 - 6` rather than IQR',
      '18 min reporting the median (Q2) instead of `Q3 - Q1`',
      '20.5 min from averaging `Q1` and `Q3` instead of subtracting',
    ],
    'The interquartile range (`IQR`) measures the spread of the middle 50% of the distribution by subtracting the first quartile from the third quartile: `Q3 - Q1 = 29 - 12 = 17 minutes`.',
    [
      '`47 - 6 = 41` is the total range (`Max - Min`), not the middle-50% `IQR`.',
      '`18` is the median (`Q2`), not `Q3 - Q1`.',
      '`IQR` measures spread (`Q3 - Q1 = 17`), not the midpoint `(12 + 29) / 2`.',
    ],
    () => 29 - 12 === 17),

  mk(2, 'GED2.2', 'GS3', 'moderate',
    'Two-Way Table of `150` Transit Riders:\n• Bus Pass: `54` Commuters, `26` Students (`80` total)\n• Pay-Per-Ride: `36` Commuters, `34` Students (`70` total)\nGiven that a randomly selected rider is a **Student**, what is the conditional probability they use a **Bus Pass**?',
    '13/30 (~43.3%)',
    [
      '13/75 (~17.3%) dividing 26 by all 150 riders instead of the 60 students',
      '13/40 (32.5%) dividing 26 by the 80 Bus Pass holders',
      '2/5 (40.0%) dividing the 60 students by all 150 riders',
    ],
    '"Given that the rider is a Student" restricts the denominator to total Students (`26 + 34 = 60`), giving `26 / 60 = 13 / 30`.',
    [
      '`26 / 150` is the joint probability `P(Student AND Bus Pass)` across everyone, not `P(Bus Pass | Student)`.',
      '`26 / 80` flips the condition (`P(Student | Bus Pass)` instead of `P(Bus Pass | Student)`).',
      '`60 / 150` is overall `P(Student)`.',
    ],
    () => Math.abs((26 / (26 + 34)) - (13 / 30)) < 1e-12),

  mk(2, 'GED2.2', 'GS3', 'foundational',
    'A pie chart of a `$4,000` monthly household budget allocates `32%` to rent, `18%` to groceries, `14%` to utilities/transit, `21%` to childcare, and the remainder to savings. How many dollars go into savings each month?',
    '$600',
    [
      '$850 from miscalculating the four listed percentages as 78.75%',
      '$150 from confusing 15% savings with $150 directly',
      '$3,400 representing total monthly expenses rather than savings',
    ],
    'Listed expenses sum to `32% + 18% + 14% + 21% = 85%`, leaving `100% - 85% = 15%` for savings: `0.15 * $4,000 = $600`.',
    [
      '`32 + 18 + 14 + 21` equals `85%` (`15%` left), not `78.75%`.',
      '`15%` of `$4,000` is `$600`, whereas `$150` is `15%` of `$1,000`.',
      '`0.85 * $4,000 = $3,400` is the non-savings spending total.',
    ],
    () => ((100 - (32 + 18 + 14 + 21)) / 100) * 4000 === 600),

  mk(2, 'GED2.2', 'GS3', 'challenging',
    'Morning Shift (`12` technicians) completed a mean of `15` repairs per person; Evening Shift (`8` technicians) completed a mean of `20` repairs per person. What was the combined mean repairs per technician across all `20` staff?',
    '17.0 repairs',
    [
      '17.5 repairs from taking the unweighted average of 15 and 20',
      '18.0 repairs from swapping the shift sizes of 12 and 8',
      '35.0 repairs from adding the two shift means together',
    ],
    'Total repairs `= (12 * 15) + (8 * 20) = 180 + 160 = 340` across `12 + 8 = 20` technicians, giving `340 / 20 = 17.0` repairs per technician.',
    [
      '`(15 + 20) / 2 = 17.5` ignores that more technicians (`12` vs `8`) worked the Morning Shift.',
      'swapping weights `(8 * 15 + 12 * 20) / 20 = 18.0` reverses the shift headcounts.',
      'combining shifts averages per-person output (`17.0`) rather than summing `15 + 20`.',
    ],
    () => (12 * 15 + 8 * 20) / (12 + 8) === 17),

  mk(2, 'GED2.2', 'GS3', 'moderate',
    'A quality inspector notes the probability a single circuit board has a solder flaw is `0.04` (`4%`). Assuming boards are independent, what is the probability that **two** randomly inspected boards BOTH pass with **zero** solder flaws?',
    '0.9216 (92.16%)',
    [
      '0.9200 (92.00%) from subtracting `2 * 0.04` linearly instead of squaring `0.96`',
      '0.0016 (0.16%) representing the probability BOTH boards fail (`0.04^2`)',
      '0.9600 (96.00%) representing the pass rate for strictly one board',
    ],
    'Single-board pass probability `= 1 - 0.04 = 0.96`; for two independent boards both passing, `0.96 * 0.96 = 0.9216` (`92.16%`).',
    [
      '`1 - 2(0.04) = 0.92` omits the `+0.0016` overlap in `1 - P(A or B)`.',
      '`0.04 * 0.04 = 0.0016` is the probability both boards *have flaws*.',
      'two consecutive independent boards require `0.96^2`, not `0.96^1`.',
    ],
    () => Math.abs(0.96 * 0.96 - 0.9216) < 1e-12),

  mk(2, 'GED2.2', 'GS3', 'moderate',
    'Line Graph Summary: Quarterly recycling tonnage in Riverdale was Q1 = `420 tons`, Q2 = `465 tons`, Q3 = `450 tons`, and Q4 = `525 tons`. Between which two consecutive quarters did the sharpest rate of increase occur, and by how many tons?',
    'Q3 to Q4 (+75 tons)',
    [
      'Q1 to Q2 (+45 tons)',
      'Q1 to Q4 (+105 tons across three quarters, not consecutive)',
      'Q2 to Q3 (-15 tons decrease)',
    ],
    'Consecutive changes: `Q1->Q2 = +45`, `Q2->Q3 = -15`, and `Q3->Q4 = 525 - 450 = +75 tons` (steepest single-quarter climb).',
    [
      '`+45 tons` (`Q1->Q2`) is smaller than `+75 tons` (`Q3->Q4`).',
      '`Q1` and `Q4` are three quarters apart (`+35/quarter` average), not consecutive quarters.',
      'tonnage dipped by `15 tons` between Q2 and Q3.',
    ],
    () => (525 - 450) === 75 && 75 > (465 - 420)),

  // --- GED2.3 Algebraic Expressions, Linear Equations, Inequalities & Systems (17) ---
  mk(2, 'GED2.3', 'GS4', 'foundational',
    '(No Calculator) A cabinetmaker combines two drawer-trim formulas into `6(3w - 2) - 4(5w - 9)`, where `w` is drawer width in inches. Which expression is equivalent after simplifying completely?',
    '-2w + 24',
    [
      '-2w - 48 from multiplying -4 by -9 as -36 instead of +36',
      '38w + 24 from adding 18w and 20w instead of subtracting 20w',
      '-2w - 11 from failing to distribute 6 and -4 onto constants',
    ],
    'Distribute both factors carefully across parentheses: `6(3w - 2) = 18w - 12` and `-4(5w - 9) = -20w + 36`; combining like terms gives `(18w - 20w) + (-12 + 36) = -2w + 24`.',
    [
      '`-4 * (-9)` equals `+36` (`-12 + 36 = +24`), never `-36`.',
      'distributing `-4` onto `+5w` gives `-20w`, so `18w - 20w = -2w`.',
      'both `6` and `-4` must multiply both terms inside their parentheses.',
    ],
    () => {
      const w = 7;
      return 6 * (3 * w - 2) - 4 * (5 * w - 9) === -2 * w + 24;
    }),

  mk(2, 'GED2.3', 'GS4', 'foundational',
    'Which algebraic equation accurately translates: "Nine less than four times a number `n` is equal to twice the sum of `n` and five"?',
    '4n - 9 = 2(n + 5)',
    [
      '9 - 4n = 2n + 5',
      '4(n - 9) = 2(n + 5)',
      '4n - 9 = 2n + 5',
    ],
    '"Nine less than four times `n`" subtracts `9` from `4n` (`4n - 9`), and "twice the sum of `n` and five" doubles the entire parenthesized sum `2(n + 5)` (`n = 9.5`).',
    [
      '`9 - 4n` reverses `"9 less than 4n"`, and `2n + 5` fails to double `5`.',
      '`4(n - 9)` represents four times the difference of `n` and `9`.',
      'omitting parentheses around `(n + 5)` doubles only `n` instead of the sum.',
    ],
    () => {
      const n = 9.5;
      return (4 * n - 9) === 2 * (n + 5);
    }),

  mk(2, 'GED2.3', 'GS4', 'foundational',
    'Solve for `x`: `3(2x + 5) - 4 = 2x + 35`.',
    'x = 6',
    [
      'x = 8 from adding 11 to 35 instead of subtracting 11',
      'x = 3 from dividing 24 by 8 instead of 4',
      'x = 7.25 from forgetting to multiply 3 by 5',
    ],
    'Distribute `3` across `(2x + 5)` and simplify the left side (`6x + 15 - 4 = 6x + 11`); subtracting `2x` and `11` from both sides gives `4x = 24`, so `x = 6`.',
    [
      'subtracting `11` from `35` gives `24` (`24 / 4 = 6`), whereas `35 + 11 = 46`.',
      '`6x - 2x = 4x` (`24 / 4 = 6`), whereas `6x + 2x = 8x` adds across equals.',
      '`3(2x + 5)` distributes `3` to `5` (`+15`), not `+5`.',
    ],
    () => 3 * (2 * 6 + 5) - 4 === 2 * 6 + 35),

  mk(2, 'GED2.3', 'GS4', 'moderate',
    'Solve the multi-step inequality `14 - 3(x - 2) > 29` and identify its solution set.',
    'x < -3',
    [
      'x > -3 from forgetting to flip > when dividing by -3',
      'x < -5.67 from distributing -3(x - 2) as -3x - 6',
      'x < 3 from dropping the negative sign on -9 / -3',
    ],
    'Expand: `14 - 3x + 6 > 29 -> 20 - 3x > 29 -> -3x > 9`; dividing both sides by `-3` **flips `>` to `<`**, giving `x < -3`.',
    [
      'dividing an inequality by negative `-3` reverses `>` to `<` (test `x = 0`: `20 > 29` is false!).',
      '`-3 * (-2) = +6` (`14 + 6 = 20`), not `-6`.',
      '`9 / (-3)` equals `-3`, not `+3`.',
    ],
    () => (14 - 3 * (-4 - 2) > 29) && !(14 - 3 * (-2 - 2) > 29)),

  mk(2, 'GED2.3', 'GS4', 'moderate',
    'While balancing two branch drain lines at a municipal water plant, an apprentice solves `(2y + 4) / 3 + y / 4 = 5` for valve setting `y`. What value of `y` satisfies the equation?',
    'y = 4',
    [
      'y = 3 from clearing denominators on the left without multiplying 5 by 12',
      'y = 56/11 from writing 4(2y + 4) as 8y + 4 instead of 8y + 16',
      'y = 6 from adding denominators 3 + 4 = 7 directly',
    ],
    'Multiply every term on both sides by the least common denominator `12` to clear fractions: `4(2y + 4) + 3y = 60`, which expands to `8y + 16 + 3y = 60 -> 11y = 44 -> y = 4`.',
    [
      'every term on BOTH sides must be multiplied by the LCD `12`.',
      'distributing `4` across `(2y + 4)` multiplies both `2y` and `+4`.',
      'fractions with unlike denominators `3` and `4` combine via LCD `12`, never `3 + 4`.',
    ],
    () => (2 * 4 + 4) / 3 + 4 / 4 === 5),

  mk(2, 'GED2.3', 'GS4', 'moderate',
    'A community theater sold `140` tickets to Friday performance. Adult tickets cost `$14` and senior/student tickets cost `$9`, generating `$1,660` in total box-office revenue. How many **adult** tickets were sold?',
    '80 adult tickets',
    [
      '60 adult tickets representing the senior/student count instead',
      '70 adult tickets assuming an equal 50-50 ticket split',
      '92 adult tickets from dividing $1,660 by $18',
    ],
    'Let `a` = adult and `140 - a` = senior/student: `14a + 9(140 - a) = 1,660 -> 14a + 1,260 - 9a = 1,660 -> 5a = 400 -> a = 80`.',
    [
      '`140 - 80 = 60` is the count of `$9` senior/student tickets (`80 * 14 + 60 * 9 = 1,660`).',
      '`70` of each would yield `$980 + $630 = $1,610`, which is `$50` short.',
      'dividing by `$18` ignores the two distinct ticket prices.',
    ],
    () => 80 + 60 === 140 && 14 * 80 + 9 * 60 === 1660),

  mk(2, 'GED2.3', 'GS4', 'moderate',
    'Solve the system of linear equations:\n`3x + 2y = 19`\n`5x - 2y = 13`',
    '(4, 3.5)',
    [
      '(4, -3.5) from dropping the sign on 2y = 7',
      '(3, 5) from subtracting 13 from 19 instead of adding to eliminate y',
      '(8, -2.5) from dividing 32 by 4 instead of 8',
    ],
    'Adding the two equations eliminates `y` immediately: `8x = 32 -> x = 4`; substituting `x = 4` into `3(4) + 2y = 19` gives `2y = 7 -> y = 3.5`.',
    [
      '`12 + 2(-3.5) = 5 != 19`; `y` is positive `+3.5`.',
      'since `+2y` and `-2y` have opposite signs, **adding** the equations (`19 + 13 = 32`) eliminates `y`.',
      '`3x + 5x = 8x`, so `x = 32 / 8 = 4`, not `8`.',
    ],
    () => 3 * 4 + 2 * 3.5 === 19 && 5 * 4 - 2 * 3.5 === 13),

  mk(2, 'GED2.3', 'GS4', 'foundational',
    'Rearrange the standard electrical power formula `P = I^2 * R` to solve for resistance `R` (assuming `I > 0`).',
    'R = P / I^2',
    [
      'R = P * I^2 from multiplying by I^2 instead of dividing',
      'R = sqrt(P / I) from taking a square root of P instead of dividing by I^2',
      'R = P - I^2 from subtracting I^2 instead of undoing multiplication',
    ],
    'To isolate resistance `R` in the literal formula `P = I^2 * R`, undo multiplication by `I^2` by dividing both sides of the equation by `I^2`, yielding `R = P / I^2`.',
    [
      'multiplying both sides by `I^2` gives `P * I^2 = I^4 * R`.',
      'you only take a square root when solving for `I = sqrt(P / R)`, not `R`.',
      '`I^2` is a multiplicative factor on `R`, not an added term.',
    ],
    () => {
      const I = 3, R = 8, P = (I ** 2) * R;
      return P / (I ** 2) === R;
    }),

  mk(2, 'GED2.3', 'GS4', 'moderate',
    'Cargo Elevator Limit: An elevator has a maximum load capacity of `2,500 lb`. A technician weighing `190 lb` loads identical `65-lb` server crates onto the elevator. Which inequality models the maximum whole number of crates `c` she can ride with safely, and what is that maximum?',
    '190 + 65c <= 2500; maximum 35 crates',
    [
      '190 + 65c <= 2500; maximum 36 crates from rounding 35.53 up past the cap',
      '190c + 65 <= 2500; maximum 12 crates from swapping the technician and crate weights',
      '65c - 190 <= 2500; maximum 41 crates from subtracting the technician weight',
    ],
    '`190 + 65c <= 2500 -> 65c <= 2310 -> c <= 35.538...`; because `36` crates (`2,530 lb`) exceeds the safety cap, round **down** to `35` crates (`2,465 lb`).',
    [
      '`36` crates puts `190 + 2,340 = 2,530 lb` on the elevator, violating the `2,500-lb` limit!',
      '`65` multiplies each crate `c`, while `190` is the single technician fixed weight.',
      'the technician rides *inside* the cab, adding `+190 lb` to the load rather than subtracting.',
    ],
    () => (190 + 65 * 35 <= 2500) && (190 + 65 * 36 > 2500)),

  mk(2, 'GED2.3', 'GS4', 'challenging',
    'How many solutions `(x, y)` exist for the linear system below?\n`4x - 6y = 10`\n`-2x + 3y = -5`',
    'Infinitely many solutions (both equations graph the exact same line)',
    [
      'Zero solutions (parallel lines with different y-intercepts)',
      'Exactly one solution at (2.5, 0)',
      'Exactly two solutions at (2.5, 0) and (0, -5/3)',
    ],
    'Multiplying the second equation `-2x + 3y = -5` by `-2` produces `4x - 6y = 10`—identical to Equation 1 (`0 = 0`), meaning every point on the line satisfies both!',
    [
      'zero solutions occur only when left sides match while constants conflict (`0 = k != 0`).',
      '`(2.5, 0)` is one point on the line, but infinitely many other points `(4, 1)`, `(1, -1)` also work.',
      'two linear equations can have `0`, `1`, or `infinitely many` solutions—never exactly `2`.',
    ],
    () => (-2 * -2 === 4) && (3 * -2 === -6) && (-5 * -2 === 10)),

  mk(2, 'GED2.3', 'GS4', 'moderate',
    'Multiply and simplify the binomial product `(3x - 4)(2x + 5)`.',
    '6x^2 + 7x - 20',
    [
      '6x^2 - 20 from omitting the outer and inner cross-products',
      '6x^2 - 7x - 20 from subtracting 15x from 8x instead of 15x - 8x',
      '5x^2 + 7x + 1 from adding coefficients instead of multiplying',
    ],
    'By FOIL: `First = 6x^2`, `Outer = +15x`, `Inner = -8x`, `Last = -20`; combining `+15x - 8x` gives `6x^2 + 7x - 20`.',
    [
      'dropping `Outer + Inner` (`+15x - 8x = +7x`) works only on conjugate pairs `(a - b)(a + b)`.',
      '`+15x + (-8x)` equals `+7x`, not `-7x`.',
      '`3x * 2x = 6x^2` and `-4 * 5 = -20` multiply rather than add.',
    ],
    () => {
      const x = 5;
      return (3 * x - 4) * (2 * x + 5) === 6 * (x ** 2) + 7 * x - 20;
    }),

  mk(2, 'GED2.3', 'GS4', 'foundational',
    'Evaluate the algebraic expression `(3a^2 - 2ab) / (b - a)` when `a = -2` and `b = 4`.',
    '14/3 (or 4 2/3)',
    [
      '-2/3 from evaluating (-2)^2 as -4 and -2(-2)(4) as +16',
      '-2 from computing 3(-4) - 2(-8) = 4 over 4 - 2 = 2',
      '14 from dividing 28 by 4 - 2 = 2 instead of 4 - (-2) = 6',
    ],
    'Numerator: `3(-2)^2 - 2(-2)(4) = 3(4) - (-16) = 12 + 16 = 28`; denominator: `4 - (-2) = 6`; reducing `28 / 6` gives `14/3` (`4 2/3`).',
    [
      '`(-2)^2 = +4` (`3 * 4 = 12`), so numerator is `12 + 16 = 28`, not `-4`.',
      'both `(-2)^2 = +4` and `4 - (-2) = +6` were mis-signed.',
      'denominator `b - a = 4 - (-2) = 6` (`28 / 6 = 14/3`), whereas `4 - 2 = 2` gives `14`.',
    ],
    () => {
      const a = -2, b = 4;
      return Math.abs(((3 * (a ** 2) - 2 * a * b) / (b - a)) - (14 / 3)) < 1e-12;
    }),

  mk(2, 'GED2.3', 'GS4', 'challenging',
    'Lab Chemist Mixture: How many liters of a `30%` saline solution must be mixed with `12 liters` of a `10%` saline solution to produce a `18%` saline mixture?',
    '8 liters',
    [
      '12 liters assuming equal volumes always yield 18% from 30% and 10%',
      '6 liters from setting the final mixture volume to 12 instead of 12 + x',
      '9.6 liters from multiplying 12 by 0.80 directly',
    ],
    'Pure salt balance: `0.30x + 0.10(12) = 0.18(x + 12) -> 0.30x + 1.20 = 0.18x + 2.16 -> 0.12x = 0.96 -> x = 8 liters`.',
    [
      'equal `12 L` + `12 L` averages `(30% + 10%) / 2 = 20%`, which is too concentrated.',
      'final solution volume grows to `12 + x` (`20 L`), not `12 L`.',
      '`0.96 / 0.12` equals `8` liters (`(2.4 + 1.2) / 20 = 3.6 / 20 = 18%`).',
    ],
    () => (0.30 * 8 + 0.10 * 12) / (8 + 12) === 0.18),

  mk(2, 'GED2.3', 'GS4', 'moderate',
    'A grocery cold-storage sensor triggers an alarm unless temperature drift `x` satisfies the compound inequality `-7 <= 2x - 3 < 9`. Which interval gives all acceptable values of `x`?',
    '-2 <= x < 6',
    [
      '-5 <= x < 3 from subtracting 3 instead of adding 3 across all parts',
      '-2 <= x < 4.5 from adding 3 only to -7 while leaving 9 unchanged',
      '-4 <= x < 12 from adding 3 without dividing all three parts by 2',
    ],
    'Apply inverse operations equally across all three parts of the compound inequality: first add `3` everywhere (`-4 <= 2x < 12`), then divide all three parts by `+2` to isolate `-2 <= x < 6`.',
    [
      'undoing `-3` requires **adding** `3` (`-7 + 3 = -4` and `9 + 3 = 12`).',
      'any operation on a three-part inequality must be applied to ALL three parts, including `9`.',
      'you must still divide `-4 <= 2x < 12` by `2` to isolate `1x`.',
    ],
    () => (-7 <= 2 * (-2) - 3) && (2 * 5.99 - 3 < 9) && !(2 * 6 - 3 < 9)),

  mk(2, 'GED2.3', 'GS4', 'foundational',
    'Rearrange the Celsius-to-Fahrenheit formula `F = (9/5)C + 32` to isolate `C`.',
    'C = (5/9)(F - 32)',
    [
      'C = (5/9)F - 32 without parentheses around F - 32',
      'C = (9/5)(F - 32) without inverting the fraction 9/5',
      'C = (5/9)(F + 32) adding 32 instead of subtracting 32',
    ],
    'Subtract `32` first (`F - 32 = (9/5)C`), then multiply the entire quantity `(F - 32)` by reciprocal `5/9`: `C = (5/9)(F - 32)`.',
    [
      'omitting parentheses multiplies only `F` by `5/9` (giving `C = -14.2` instead of `0` at `F = 32`!).',
      'undoing multiplication by `9/5` requires multiplying by reciprocal `5/9`.',
      'undoing `+32` requires subtracting `32`, not adding.',
    ],
    () => (5 / 9) * (212 - 32) === 100 && (5 / 9) * (32 - 32) === 0),

  mk(2, 'GED2.3', 'GS4', 'moderate',
    'Two delivery vans leave the same depot simultaneously traveling in **opposite** directions along Interstate 80: Van East averages `58 mph` and Van West averages `62 mph`. After how many hours will they be `390 miles` apart?',
    '3.25 hours (3 hours 15 minutes)',
    [
      '97.5 hours from subtracting `62 - 58 = 4 mph` as if traveling the same direction',
      '6.5 hours from dividing 390 by the 60 mph average of one van',
      '3.15 hours from misreading 0.25 hours as 15 decimal hundredths',
    ],
    'Traveling in opposite directions, separation speed sums `58 + 62 = 120 mph`; dividing `t = 390 / 120 = 3.25 hours` (`3 hr 15 min`).',
    [
      'relative speed subtracts (`4 mph`) only when one van chases another in the *same* direction.',
      'both vans move away from each other simultaneously at a combined `120 mph`.',
      '`390 / 120 = 3 + 30/120 = 3.25` hours (`15 min = 0.25 hr`, not `0.15 hr`).',
    ],
    () => 390 / (58 + 62) === 3.25),

  mk(2, 'GED2.3', 'GS4', 'moderate',
    'Factor the difference of squares `9x^2 - 49y^2` completely.',
    '(3x - 7y)(3x + 7y)',
    [
      '(3x - 7y)^2 squaring a single binomial, which adds a -42xy middle term',
      '(9x - 49y)(x + y) failing to take square roots of 9 and 49',
      'Prime (cannot be factored over integers)',
    ],
    'Recognize `9x^2 - 49y^2` as a difference of two perfect squares `(3x)^2 - (7y)^2`, which factors via `A^2 - B^2 = (A - B)(A + B)` into `(3x - 7y)(3x + 7y)`.',
    [
      '`(3x - 7y)^2` expands to `9x^2 - 42xy + 49y^2`, not `9x^2 - 49y^2`.',
      '`(9x - 49y)(x + y)` expands to `9x^2 - 40xy - 49y^2`.',
      'differences of two perfect squares always factor cleanly into conjugate binomials.',
    ],
    () => {
      const x = 4, y = 2;
      return (9 * x * x - 49 * y * y) === (3 * x - 7 * y) * (3 * x + 7 * y);
    }),

  // --- GED2.4 Slope, Linear Graphs, Functions, Domain/Range & Quadratics (17) ---
  mk(2, 'GED2.4', 'GS4', 'foundational',
    'On a civil-site grading blueprint (in feet), a straight storm-drain pipe runs from manhole `(-3, 7)` to catch basin `(5, -9)`. What is the coordinate **slope** of this pipe line?',
    '-2',
    [
      '-1/2 from placing change in x on top of change in y',
      '2 from subtracting 5 - (-3) as 2 or dropping the negative sign',
      '-1 from computing (-9 + 7) / (5 - 3) without signed subtraction',
    ],
    'Apply the coordinate slope formula `m = (y2 - y1) / (x2 - x1)` using `(-3, 7)` and `(5, -9)`: `m = (-9 - 7) / (5 - (-3)) = -16 / 8 = -2` units of vertical change per horizontal unit.',
    [
      'slope is `rise / run` (`delta y / delta x = -16 / 8`), never `run / rise` (`8 / -16`).',
      'as `x` increases from `-3` to `5`, `y` falls from `7` to `-9`, so slope must be negative (`-2`).',
      'numerator is `-9 - 7 = -16` and denominator is `5 - (-3) = +8`.',
    ],
    () => (-9 - 7) / (5 - (-3)) === -2),

  mk(2, 'GED2.4', 'GS4', 'foundational',
    'An appliance repair technician models total service charges with `C(h) = 55h + 75`, where `h` is hours of labor. What do `55` and `75` represent in context?',
    '$55 per hour labor rate (slope) and $75 flat trip fee (y-intercept)',
    [
      '$75 per hour labor rate (slope) and $55 flat trip fee (y-intercept)',
      '$130 flat fee regardless of how many hours the repair takes',
      '55 total technicians and 75 maximum hours worked per month',
    ],
    'In linear model `C(h) = mh + b`, coefficient `m = 55` is the hourly rate of change, and `b = C(0) = 75` is the upfront dispatch charge before labor hours accrue.',
    [
      'this swaps the variable coefficient `55h` (hourly rate) and the constant `75` (initial fee).',
      '`$130` is the cost strictly at `h = 1` hour (`55(1) + 75`), not a flat fee for all jobs.',
      '`C(h)` outputs dollars for a single repair call of `h` hours.',
    ],
    () => (55 * 0 + 75 === 75) && ((55 * 3 + 75) - (55 * 2 + 75) === 55)),

  mk(2, 'GED2.4', 'GS4', 'moderate',
    'Find the slope-intercept equation (`y = mx + b`) of the line that passes through `(4, -1)` and is **perpendicular** to `y = (2/3)x + 5`.',
    'y = -(3/2)x + 5',
    [
      'y = (2/3)x - 11/3 representing the parallel line instead of perpendicular',
      'y = (3/2)x - 7 from inverting 2/3 without negating its sign',
      'y = -(3/2)x - 1 from using y1 = -1 directly as the y-intercept b',
    ],
    'Perpendicular slope `m = -1 / (2/3) = -3/2`; plug `(4, -1)` into `-1 = (-3/2)(4) + b -> -1 = -6 + b -> b = 5`, giving `y = -(3/2)x + 5`.',
    [
      'keeping `m = 2/3` builds a *parallel* line rather than a perpendicular line.',
      'perpendicular slopes are *negative* reciprocals (`m1 * m2 = -1`), requiring `-3/2`.',
      '`(4, -1)` has `x = 4 != 0`, so you must solve `-1 = -6 + b -> b = 5`.',
    ],
    () => (2 / 3) * (-3 / 2) === -1 && (-3 / 2) * 4 + 5 === -1),

  mk(2, 'GED2.4', 'GS4', 'foundational',
    'Which set of ordered pairs `(x, y)` represents `y` as a **valid function** of `x`?',
    '{(-2, 4), (0, 4), (3, 9), (5, -1)}',
    [
      '{(1, 3), (2, 5), (1, -3), (4, 8)}',
      '{(0, 2), (3, 6), (3, 9), (6, 12)}',
      '{(-4, 1), (-4, 2), (-4, 3), (-4, 4)}',
    ],
    'Every input `x` (`-2, 0, 3, 5`) appears only once and maps to a single output `y` (sharing output `y = 4` across distinct inputs `-2` and `0` passes the Vertical Line Test!).',
    [
      'input `x = 1` maps to two different outputs (`3` and `-3`), violating function uniqueness.',
      'input `x = 3` maps to both `6` and `9`.',
      'input `x = -4` maps to four different outputs (`vertical line x = -4`).',
    ],
    () => new Set([-2, 0, 3, 5]).size === 4),

  mk(2, 'GED2.4', 'GS4', 'foundational',
    'Given quadratic function `f(x) = -2x^2 + 5x - 3`, what is the value of `f(-3)`?',
    '-36',
    [
      '0 from evaluating -2(-3)^2 as +18 instead of -18',
      '-6 from computing +5(-3) as +15 instead of -15',
      '18 from squaring (-2 * -3)^2 = 36 before adding -15 - 3',
    ],
    'Substitute `x = -3` inside parentheses so exponents precede multiplication: `f(-3) = -2(-3)^2 + 5(-3) - 3 = -2(9) - 15 - 3 = -18 - 15 - 3 = -36`.',
    [
      'exponents precede multiplication: `(-3)^2 = +9`, and `-2 * 9 = -18` (not `+18`).',
      '`+5 * (-3)` equals `-15`, not `+15`.',
      'only `x` is squared in `-2x^2`, not `(-2x)^2`.',
    ],
    () => -2 * ((-3) ** 2) + 5 * (-3) - 3 === -36),

  mk(2, 'GED2.4', 'GS4', 'moderate',
    'What are all real solutions to the quadratic equation `x^2 - 7x - 18 = 0`?',
    'x = 9 and x = -2',
    [
      'x = -9 and x = 2 from reporting factor signs without setting factors to zero',
      'x = 6 and x = 3 from factoring +18 instead of -18',
      'x = 9 and x = 2 from losing the negative product sign on -18',
    ],
    'Two numbers multiplying to `-18` and summing to `-7` are `-9` and `+2`: `(x - 9)(x + 2) = 0 -> x = 9` or `x = -2`.',
    [
      'the *factors* are `(x - 9)(x + 2)`, so setting each to zero flips signs to `+9` and `-2`.',
      '`(x - 6)(x - 3)` expands to `x^2 - 9x + 18`, not `x^2 - 7x - 18`.',
      '`9 * 2 = +18 != -18` (`2^2 - 7(2) - 18 = -28 != 0`).',
    ],
    () => (9 ** 2 - 7 * 9 - 18 === 0) && ((-2) ** 2 - 7 * (-2) - 18 === 0)),

  mk(2, 'GED2.4', 'GS4', 'moderate',
    'A flare launched upward from a `16-foot` pier follows height `h(t) = -16t^2 + 48t + 16` feet after `t` seconds. What **maximum height** does the flare reach?',
    '52 feet',
    [
      '1.5 feet confusing the time of peak height (`1.5 s`) with maximum height',
      '64 feet from omitting the `-16t^2` gravity term at `t = 1`',
      '48 feet confusing initial upward velocity with peak elevation',
    ],
    'Vertex time `t = -b / (2a) = -48 / (2 * -16) = 1.5 s`; plugging `t = 1.5` into `h(1.5) = -16(2.25) + 48(1.5) + 16 = -36 + 72 + 16 = 52 feet`.',
    [
      '`t = 1.5` seconds is *when* peak height occurs; `h(1.5) = 52 ft` is the *height*.',
      '`h(1) = -16 + 48 + 16 = 48 ft`, which is still rising toward `52 ft` at `1.5 s`.',
      '`48` is initial vertical speed (`ft/s`), while `h(1.5) = 52 ft` is maximum height.',
    ],
    () => {
      const t = -48 / (2 * -16);
      return -16 * t * t + 48 * t + 16 === 52;
    }),

  mk(2, 'GED2.4', 'GS4', 'moderate',
    'Find the **x-intercept** and **y-intercept** of the linear equation `3x - 5y = 30`.',
    'x-intercept: (10, 0); y-intercept: (0, -6)',
    [
      'x-intercept: (10, 0); y-intercept: (0, 6) from dropping the negative on -5y',
      'x-intercept: (3, 0); y-intercept: (0, -5) reading coefficients directly as intercepts',
      'x-intercept: (-6, 0); y-intercept: (0, 10) swapping the two intercepts',
    ],
    'To find the x-intercept, set `y = 0` (`3x = 30 -> x = 10`, giving `(10, 0)`); to find the y-intercept, set `x = 0` (`-5y = 30 -> y = -6`, giving `(0, -6)`).',
    [
      '`30 / (-5)` equals `-6`, not `+6`.',
      'coefficients `3` and `-5` must divide into `30` to find intercepts.',
      '`(10, 0)` lies on the x-axis and `(0, -6)` lies on the y-axis.',
    ],
    () => (3 * 10 - 5 * 0 === 30) && (3 * 0 - 5 * (-6) === 30)),

  mk(2, 'GED2.4', 'GS4', 'challenging',
    'Use the quadratic formula to solve `2x^2 - 6x + 1 = 0` in exact simplified radical form.',
    'x = (3 +/- sqrt(7)) / 2',
    [
      'x = (6 +/- sqrt(28)) / 2 from dividing by a = 2 instead of 2a = 4',
      'x = (-6 +/- sqrt(28)) / 4 from forgetting the leading negative in -b',
      'x = (3 +/- sqrt(11)) / 2 from computing b^2 + 4ac instead of b^2 - 4ac',
    ],
    'With `a = 2, b = -6, c = 1`: `x = (6 +/- sqrt((-6)^2 - 4(2)(1))) / (2*2) = (6 +/- sqrt(28)) / 4 = (6 +/- 2*sqrt(7)) / 4 = (3 +/- sqrt(7)) / 2`.',
    [
      'denominator is `2a = 4`, not `a = 2`.',
      'since `b = -6`, `-b = -(-6) = +6`.',
      'discriminant is `b^2 - 4ac = 36 - 8 = 28` (`2*sqrt(7)`), not `36 + 8 = 44`.',
    ],
    () => {
      const r1 = (3 + Math.sqrt(7)) / 2;
      return Math.abs(2 * r1 * r1 - 6 * r1 + 1) < 1e-12;
    }),

  mk(2, 'GED2.4', 'GS4', 'foundational',
    'An HVAC technician models duct airflow using the radical function `g(x) = sqrt(x - 6) + 2`, where `x` is static pressure in pascals. What is the real-number **domain** of `g(x)`?',
    'All real inputs x >= 6 (six or greater)',
    [
      'All real inputs x >= -6 (negative six or greater)',
      'All real inputs x >= 2 (matching minimum output two)',
      'All real inputs except positive six (x != 6)',
    ],
    'Even-index square roots in the real number system require a non-negative radicand inside the radical: setting `x - 6 >= 0` yields domain `x >= 6` (while `g(x) >= 2` is the output *range*).',
    [
      'at `x = -6`, `sqrt(-12)` is not a real number.',
      '`y >= 2` is the *range* of outputs, whereas domain restricts input `x >= 6`.',
      '`x = 6` is completely valid (`sqrt(0) + 2 = 2`), while `x < 6` fails.',
    ],
    () => Math.sqrt(6 - 6) + 2 === 2 && Number.isNaN(Math.sqrt(5 - 6))),

  mk(2, 'GED2.4', 'GS4', 'moderate',
    'Solve the quadratic equation `3x^2 + 10x - 8 = 0`.',
    'x = 2/3 and x = -4',
    [
      'x = -2/3 and x = 4 from forgetting to flip signs when setting factors to zero',
      'x = 2 and x = -4 from omitting the leading coefficient 3 on x',
      'x = 4/3 and x = -2 from misplacing the factor pairs of -8',
    ],
    'Factor by grouping (`ac = -24`: `+12` and `-2`): `3x^2 + 12x - 2x - 8 = 3x(x + 4) - 2(x + 4) = (3x - 2)(x + 4) = 0 -> x = 2/3` or `x = -4`.',
    [
      'setting `3x - 2 = 0` gives `+2/3` and `x + 4 = 0` gives `-4`.',
      'dropping `3` from `(3x - 2)` fails `3(2)^2 + 10(2) - 8 = 24 != 0`.',
      '`(3x - 4)(x + 2)` expands to `3x^2 + 2x - 8`, not `+10x`.',
    ],
    () => Math.abs(3 * ((2 / 3) ** 2) + 10 * (2 / 3) - 8) < 1e-12 && (3 * 16 - 40 - 8 === 0)),

  mk(2, 'GED2.4', 'GS4', 'foundational',
    'What are the slope and equation of the **horizontal** line passing through `(-5, 8)`?',
    'Slope m = 0; equation y = 8',
    [
      'Undefined slope; equation x = -5 representing a vertical line',
      'Slope m = 8; equation y = 8x - 5',
      'Slope m = 0; equation x = 8',
    ],
    'Every coordinate point on a horizontal line passing through `(-5, 8)` keeps constant vertical height `y = 8`, giving zero vertical rise (`m = 0`) and equation `y = 8`.',
    [
      '`x = -5` with undefined slope is the *vertical* line through `(-5, 8)`.',
      '`8` is the constant y-coordinate, not a steep slope of `8`.',
      '`x = 8` is a vertical line at `x = 8`.',
    ],
    () => (8 - 8) / (10 - (-5)) === 0),

  mk(2, 'GED2.4', 'GS4', 'moderate',
    'Table of linear function `f(x)`: `(2, 11)`, `(5, 23)`, `(8, 35)`. What is `f(14)`?',
    '59',
    [
      '47 corresponding to x = 11 rather than x = 14',
      '62 from using y-intercept b = 6 instead of b = 3',
      '70 from doubling f(8) = 35 as if f(x) were proportional with b = 0',
    ],
    'Rate of change `m = (23 - 11) / (5 - 2) = 12 / 3 = 4`; since `11 = 4(2) + b -> b = 3`, `f(x) = 4x + 3` and `f(14) = 4(14) + 3 = 59`.',
    [
      'stepping `+3` once from `(8, 35)` gives `(11, 47)`; stepping again to `x = 14` reaches `59`.',
      '`4(2) + 3 = 11`, so `b = 3` (`4 * 14 + 3 = 59`), not `6`.',
      'because `b = 3 != 0` (and `14` is not `2 * 8`), doubling `35` fails.',
    ],
    () => {
      const m = (23 - 11) / (5 - 2);
      const b = 11 - m * 2;
      return m * 14 + b === 59;
    }),

  mk(2, 'GED2.4', 'GS4', 'moderate',
    'A bacterial lab culture starts with `500` cells and doubles every hour according to `P(t) = 500 * 2^t`. How many cells are present after `5 hours`?',
    '16,000 cells',
    [
      '5,000 cells from multiplying `500 * (2 * 5)` linearly instead of `2^5`',
      '8,000 cells from evaluating `2^4 = 16` after only 4 hours',
      '32,000 cells from evaluating `2^6 = 64` after 6 hours',
    ],
    'Evaluate the exponential doubling model at `t = 5` hours by computing the power of two first: `2^5 = 32`, and multiplying by the initial `500` cells gives `500 * 32 = 16,000 cells`.',
    [
      '`2^5` equals `2 * 2 * 2 * 2 * 2 = 32`, not `2 * 5 = 10`.',
      '`500 * 16 = 8,000` stops one doubling short at `t = 4`.',
      '`500 * 64 = 32,000` overshoots by one hour at `t = 6`.',
    ],
    () => 500 * (2 ** 5) === 16000),

  mk(2, 'GED2.4', 'GS4', 'challenging',
    'A commercial print shop models setup units with `g(x) = x^2 + 1` and total ink charges with `f(x) = 3x - 4`. What is the composite value `f(g(-2))`?',
    '11',
    [
      '101 from evaluating g(f(-2)) in reverse order (`(-10)^2 + 1`)',
      '-13 from squaring (-2)^2 as -4 inside g(-2)',
      '5 from forgetting to add +1 inside g(-2) before applying f',
    ],
    'Evaluate composite functions from the inside out: first substitute `-2` into inner function `g(-2) = (-2)^2 + 1 = 4 + 1 = 5`, then feed `5` into outer function `f(5) = 3(5) - 4 = 15 - 4 = 11`.',
    [
      '`101` computes `g(f(-2))` (`f(-2) = -10 -> (-10)^2 + 1 = 101`) backward.',
      '`(-2)^2 = +4` (`g(-2) = 5`), not `-4` (`g(-2) = -3 -> f(-3) = -13`).',
      '`g(-2)` equals `4 + 1 = 5`, and `f(5) = 11` (`5` stopped before applying `f`).',
    ],
    () => {
      const f = (x) => 3 * x - 4;
      const g = (x) => x * x + 1;
      return f(g(-2)) === 11;
    }),

  mk(2, 'GED2.4', 'GS4', 'moderate',
    'A rectangular community garden has length `3 meters` longer than its width `w`, and its area is `108 m^2`. What are the width and length of the garden?',
    'Width = 9 m, Length = 12 m',
    [
      'Width = 6 m, Length = 18 m (area 108, but length exceeds width by 12 m)',
      'Width = 25.5 m, Length = 28.5 m from setting perimeter equal to 108 m',
      'Width = 9 m, Length = 27 m confusing "3 m longer" with "3 times as long"',
    ],
    'Set `w(w + 3) = 108 -> w^2 + 3w - 108 = 0 -> (w + 12)(w - 9) = 0`; rejecting negative `-12` gives `w = 9 m` and `w + 3 = 12 m` (`9 * 12 = 108`).',
    [
      '`6 * 18 = 108`, yet `18 - 6 = 12 m != 3 m`.',
      '`108 m^2` is square-meter *area* (`w * l`), not linear perimeter `2(w + l)`.',
      '`"3 meters longer"` adds `+3` (`9 + 3 = 12`), not `* 3`.',
    ],
    () => 9 * (9 + 3) === 108),

  mk(2, 'GED2.4', 'GS4', 'foundational',
    'Convert point-slope equation `y - 4 = -3(x + 2)` into slope-intercept form `y = mx + b`.',
    'y = -3x - 2',
    [
      'y = -3x + 6 from distributing -3(x + 2) as -3x + 2 before adding 4',
      'y = -3x + 10 from distributing -3 onto +2 as +6 instead of -6',
      'y = -3x - 10 from subtracting 4 instead of adding 4 to both sides',
    ],
    'Convert point-slope form into `y = mx + b` in two clean algebraic steps: first distribute `-3` across `(x + 2)` to get `y - 4 = -3x - 6`, then add `4` to both sides to isolate `y = -3x - 2`.',
    [
      '`-3` must multiply `+2` (`-6`), not stay `+2`.',
      '`-3 * (+2) = -6` (`-6 + 4 = -2`), not `+6`.',
      'undoing `y - 4` adds `+4` (`-6 + 4 = -2`), rather than subtracting `4`.',
    ],
    () => (-3 * (-2) - 2) === 4),

  // --- GED2.5 Polygons, Circles, Composite Area, 3D Solids & Pythagorean Theorem (17) ---
  mk(2, 'GED2.5', 'GS4', 'foundational',
    'An extension ladder `25 feet` long leans against a vertical brick wall with its base positioned `7 feet` out from the wall on level ground. How high up the wall does the top of the ladder reach?',
    '24 feet',
    [
      '25.96 feet from treating the 25-foot ladder as a leg (`sqrt(25^2 + 7^2)`)',
      '18 feet from subtracting 25 - 7 directly without squaring',
      '16 feet from misremembering the Pythagorean triple',
    ],
    'The `25-foot` diagonal ladder is hypotenuse `c`: `7^2 + h^2 = 25^2 -> 49 + h^2 = 625 -> h^2 = 576 -> h = sqrt(576) = 24 feet` (`7-24-25` triple).',
    [
      'the leaning ladder cannot reach higher (`25.96 ft`) than its own `25-ft` length!',
      'right-triangle sides obey `a^2 + b^2 = c^2`, not `c - a`.',
      '`16^2 + 7^2 = 305 != 625`, whereas `24^2 + 7^2 = 576 + 49 = 625`.',
    ],
    () => Math.sqrt(25 ** 2 - 7 ** 2) === 24),

  mk(2, 'GED2.5', 'GS4', 'foundational',
    'A circular plaza fountain has a **diameter** of `18 feet`. Using `pi ~= 3.14`, what is the area of the fountain basin to the nearest tenth of a square foot?',
    '254.3 sq ft',
    [
      '1,017.4 sq ft from plugging diameter 18 directly in as radius r',
      '56.5 sq ft from computing circumference `pi * d` instead of area',
      '113.0 sq ft from doubling circumference instead of squaring r = 9',
    ],
    'First halve diameter `18 ft -> r = 9 ft`! Then `A = pi * r^2 ~= 3.14 * 9^2 = 3.14 * 81 = 254.34 ~= 254.3 sq ft`.',
    [
      'substituting `d = 18` as `r` (`3.14 * 324`) overestimates circle area by `4x`!',
      '`3.14 * 18 = 56.52 ft` is linear circumference around the rim, not basin area.',
      '`r^2 = 9 * 9 = 81`, not `9 * 4 = 36`.',
    ],
    () => Math.round(3.14 * (9 ** 2) * 10) / 10 === 254.3),

  mk(2, 'GED2.5', 'GS4', 'moderate',
    'A trapezoidal courtyard deck has parallel bases of `14 ft` and `22 ft` and a perpendicular width (height) of `10 ft`. What is its area?',
    '180 sq ft',
    [
      '360 sq ft from forgetting the 1/2 factor in `(1/2)(b1 + b2)h`',
      '3,080 sq ft from multiplying `14 * 22 * 10` instead of averaging bases',
      '140 sq ft from using only the shorter base `14 * 10`',
    ],
    'On the GED formula sheet, trapezoid area averages the two parallel bases before multiplying by perpendicular height: `A = 0.5 * (14 + 22) * 10 = 18 * 10 = 180 sq ft`.',
    [
      '`(14 + 22) * 10 = 360` omits the `1/2` that averages the two parallel bases (`18 * 10 = 180`).',
      'bases `b1` and `b2` are averaged `(b1 + b2)/2`, never multiplied together.',
      '`14 * 10 = 140` drops the triangular extensions reaching the `22-ft` base.',
    ],
    () => 0.5 * (14 + 22) * 10 === 180),

  mk(2, 'GED2.5', 'GS4', 'moderate',
    'A cylindrical rainwater barrel has an interior **diameter** of `4 feet` and height of `5 feet`. Using `pi ~= 3.14`, what is its volume in cubic feet?',
    '62.8 cu ft',
    [
      '251.2 cu ft from using diameter 4 as radius instead of r = 2',
      '20.9 cu ft from multiplying by 1/3 as if the barrel were a cone',
      '31.4 cu ft from computing `pi * r * h` instead of `pi * r^2 * h`',
    ],
    'Halve `d = 4 ft -> r = 2 ft`; cylinder volume `V = pi * r^2 * h ~= 3.14 * (2^2) * 5 = 3.14 * 20 = 62.8 cu ft`.',
    [
      'using `d = 4` as `r` (`3.14 * 16 * 5 = 251.2`) inflates volume `4x`.',
      'the `1/3` factor belongs to cones and pyramids, not cylinders.',
      'radius `r = 2` must be squared (`2^2 = 4`), not left unsquared.',
    ],
    () => Math.abs(3.14 * (2 ** 2) * 5 - 62.8) < 1e-9),

  mk(2, 'GED2.5', 'GS4', 'moderate',
    'A highway salt-storage dome is shaped like a **right circular cone** with radius `15 feet` and height `16 feet`. What is its exact volume in terms of `pi`?',
    '1,200*pi cu ft',
    [
      '3,600*pi cu ft from omitting the 1/3 factor in the cone volume formula',
      '80*pi cu ft from failing to square the 15-foot radius',
      '4,500*pi cu ft from using `(4/3)*pi*r^3` sphere volume instead of cone',
    ],
    'Cone volume `V = (1/3) * pi * r^2 * h = (1/3) * pi * (15^2) * 16 = (1/3) * pi * 225 * 16 = 75 * 16 * pi = 1,200*pi cu ft`.',
    [
      '`3,600*pi` is a full cylinder (`pi*r^2*h`); a cone holds strictly `1/3` of that volume.',
      '`r = 15` must be squared (`225`), not left linear (`15 * 16 / 3 = 80`).',
      '`(4/3)*pi*r^3` computes a sphere, not a cone of height `16 ft`.',
    ],
    () => (1 / 3) * (15 ** 2) * 16 === 1200),

  mk(2, 'GED2.5', 'GS4', 'foundational',
    'What is the total **surface area** of a closed rectangular shipping crate measuring `5 ft` long, `3 ft` wide, and `4 ft` high?',
    '94 sq ft',
    [
      '60 sq ft representing volume `5 * 3 * 4` rather than surface area',
      '47 sq ft summing only three faces instead of all six faces',
      '79 sq ft omitting one of the `5 * 3` horizontal faces',
    ],
    'Sum all three distinct rectangular face areas (`5*3 = 15`, `5*4 = 20`, `3*4 = 12`, subtotal `47 sq ft`) and double for all six opposite faces: `SA = 2 * 47 = 94 sq ft`.',
    [
      '`5 * 3 * 4 = 60 cu ft` is interior *volume*, not exterior surface area.',
      'a closed box has **six** faces (`2` top/bottom, `2` front/back, `2` left/right), doubling `47` to `94`.',
      '`79 sq ft` leaves off the top `5 * 3 = 15 sq ft` lid.',
    ],
    () => 2 * (5 * 3 + 5 * 4 + 3 * 4) === 94),

  mk(2, 'GED2.5', 'GS4', 'moderate',
    'A spherical weather balloon is inflated to a **radius** of `3 meters`. What is its exact volume in terms of `pi`?',
    '36*pi cu m',
    [
      '12*pi cu m from squaring r^2 = 9 instead of cubing r^3 = 27',
      '27*pi cu m from omitting the 4/3 coefficient in `(4/3)*pi*r^3`',
      '108*pi cu m from multiplying `4 * pi * r^3` without dividing by 3',
    ],
    'Substitute radius `r = 3 m` into the GED sphere volume formula `V = (4/3) * pi * r^3`: cubing the radius gives `3^3 = 27`, and `(4/3) * 27 * pi` simplifies cleanly to `36*pi cu m`.',
    [
      '`4 * pi * 3^2 = 36*pi` happens to equal surface area numerically, while `(4/3)*pi*3^2 = 12*pi` fails to cube `r`.',
      'sphere volume requires the `4/3` multiplier on `pi * r^3`.',
      'omitting `/ 3` triples the true sphere volume.',
    ],
    () => (4 / 3) * (3 ** 3) === 36),

  mk(2, 'GED2.5', 'GS4', 'moderate',
    'An L-shaped office floor can be split into a `20 ft by 12 ft` main room plus an attached `8 ft by 9 ft` alcove. If commercial carpet tile costs `$3.50 per sq ft`, what is the material cost for the entire floor?',
    '$1,092.00',
    [
      '$840.00 covering only the 240 sq ft main room without the alcove',
      '$1,960.00 from bounding the outer `28 * 20 = 560 sq ft` rectangle uncut',
      '$312.00 reporting the total square footage before multiplying by $3.50',
    ],
    'Partition the L-shaped floor into two non-overlapping rectangles (`20 * 12 = 240 sq ft` plus `8 * 9 = 72 sq ft`, totaling `312 sq ft`), then multiply `312 * $3.50 = $1,092.00`.',
    [
      '`240 * $3.50 = $840` forgets the `72 sq ft` alcove.',
      'an L-shape excludes the unbuilt cutout corner.',
      '`312` is square feet of carpet before multiplying by `$3.50/sq ft`.',
    ],
    () => ((20 * 12) + (8 * 9)) * 3.5 === 1092),

  mk(2, 'GED2.5', 'GS4', 'foundational',
    'Find the straight-line distance between points `A(-2, 1)` and `B(6, 7)` on a coordinate grid.',
    '10 units',
    [
      '14 units from adding `|8| + |6|` Manhattan grid steps instead of hypotenuse',
      '100 units from forgetting to take the square root of `d^2 = 100`',
      '7.2 units from subtracting `6 - 2 = 4` instead of `6 - (-2) = 8`',
    ],
    'Horizontal leg `dx = 6 - (-2) = 8` and vertical leg `dy = 7 - 1 = 6`; by Pythagorean distance, `d = sqrt(8^2 + 6^2) = sqrt(64 + 36) = sqrt(100) = 10`.',
    [
      '`8 + 6 = 14` walks along grid axes rather than the straight diagonal shortcut.',
      '`100` is `d^2` prior to taking `sqrt(100) = 10`.',
      '`6 - (-2)` spans `8` units across the y-axis, not `4`.',
    ],
    () => Math.hypot(6 - (-2), 7 - 1) === 10),

  mk(2, 'GED2.5', 'GS4', 'moderate',
    'A rectangular concrete patio measures `18 feet` long by `12 feet` wide and will be poured **`4 inches` thick**. How many **cubic yards** of concrete are required? (`1 yard = 3 feet`, `1 foot = 12 inches`)',
    '2.67 cu yd (8/3 cu yd)',
    [
      '72.0 cu yd from leaving 4 inches unconverted as 4 feet (`18*12*4 / 27` -> 32) or dividing by 9',
      '8.0 cu yd from dividing 72 cu ft by 9 sq ft/sq yd instead of 27 cu ft/cu yd',
      '32.0 cu yd from treating 4 inches as 4 full feet (`864 / 27`)',
    ],
    'Convert `4 inches = 4/12 = 1/3 ft`: volume in cubic feet `= 18 * 12 * (1/3) = 72 cu ft`; since `1 cu yd = 3^3 = 27 cu ft`, `72 / 27 = 8/3 ~= 2.67 cu yd`.',
    [
      '`72` is the volume in *cubic feet* before converting to cubic yards.',
      '`1` cubic yard equals `3 * 3 * 3 = 27 cu ft` (`9` converts *square* feet to square yards!).',
      '`4 inches` is `1/3` foot, not `4` feet (`12x` error).',
    ],
    () => Math.abs((18 * 12 * (4 / 12)) / 27 - (8 / 3)) < 1e-12),

  mk(2, 'GED2.5', 'GS4', 'foundational',
    'Two supplementary angles form a straight line (`180 deg`). One angle measures `(3x + 15)` degrees and the other measures `(2x - 5)` degrees. What is the measure of the **larger** angle?',
    '117 degrees',
    [
      '63 degrees reporting the smaller angle `2(34) - 5` instead of the larger',
      '34 degrees stopping at `x = 34` without plugging back into `3x + 15`',
      '69 degrees from setting the sum equal to `90 deg` (complementary) instead of `180 deg`',
    ],
    'Sum supplementary angles: `(3x + 15) + (2x - 5) = 180 -> 5x + 10 = 180 -> 5x = 170 -> x = 34`; angles are `3(34) + 15 = 117 deg` and `2(34) - 5 = 63 deg` (`117 > 63`).',
    [
      '`63 deg` is the *smaller* angle (`117 + 63 = 180`).',
      '`34` is the algebraic variable `x`, not the angle degree measure.',
      '`90 deg` applies to complementary right-angle pairs, whereas supplementary lines sum to `180 deg`.',
    ],
    () => {
      const x = (180 - 10) / 5;
      return Math.max(3 * x + 15, 2 * x - 5) === 117;
    }),

  mk(2, 'GED2.5', 'GS4', 'moderate',
    'At 3:00 p.m., a `6-foot` stop sign casts a `4.5-foot` shadow at the exact same moment a nearby flagpole casts an `18-foot` shadow on level pavement. How tall is the flagpole?',
    '24 feet',
    [
      '13.5 feet from inverting the height-to-shadow ratio (`18 * 4.5 / 6`)',
      '19.5 feet from adding `18 - 4.5 = 13.5` onto `6` linearly',
      '27 feet from multiplying `6 * 4.5` instead of proportional scaling',
    ],
    'By similar right triangles: `Height / Shadow = 6 / 4.5 = H / 18 -> H = (6 * 18) / 4.5 = 108 / 4.5 = 24 feet` (shadow is `4x` longer, so height is `4 * 6 = 24 ft`).',
    [
      'since the sign is *taller* than its shadow (`6 > 4.5`), the flagpole must exceed `18 ft`.',
      'similar triangles scale proportionally (`x4`), never by adding constant differences.',
      '`6 * 4.5 = 27` multiplies sign height by sign shadow illogically.',
    ],
    () => (6 / 4.5) * 18 === 24),

  mk(2, 'GED2.5', 'GS4', 'challenging',
    'A stadium running track consists of a central `100 m by 60 m` rectangle capped at both `60 m` ends by two **semicircles**. Using `pi ~= 3.14`, what is one full lap **perimeter** around the outer edge of this shape?',
    '388.4 meters',
    [
      '508.4 meters from including the two interior 60 m dashed dividing lines in outer perimeter',
      '576.8 meters from using 60 m as radius instead of diameter on the semicircles',
      '294.2 meters from counting only one semicircle instead of two',
    ],
    'Outer perimeter includes ONLY the two `100 m` straightaways (`200 m`) plus two `60 m`-diameter semicircles (`= 1 full circle` of circumference `pi * d ~= 3.14 * 60 = 188.4 m`): `200 + 188.4 = 388.4 m`.',
    [
      'the two `60 m` ends sit *inside* the stadium turf and are NOT part of the exterior running track!',
      'each `60 m` width is the semicircle **diameter**, so `2 * pi * r = pi * d = 3.14 * 60 = 188.4 m`.',
      'two semicircles form a full `188.4 m` circle, whereas `94.2 m` counts only one end.',
    ],
    () => Math.abs(2 * 100 + 3.14 * 60 - 388.4) < 1e-9),

  mk(2, 'GED2.5', 'GS4', 'moderate',
    'A soup can is a cylinder with radius `4 cm` and height `11 cm`. What is the area of the **paper label** wrapping strictly around its curved **lateral** side (excluding the metal top and bottom lids)? (`pi ~= 3.14`)',
    '276.32 sq cm',
    [
      '376.80 sq cm from including the two `pi*r^2` circular metal lids in total SA',
      '138.16 sq cm from using `pi * r * h` instead of `2 * pi * r * h`',
      '552.64 sq cm from computing interior volume `pi * r^2 * h` instead of lateral area',
    ],
    'Unrolling the paper label forms a rectangle of width `2 * pi * r` (circumference) by height `h`: `Lateral Area = 2 * pi * r * h ~= 2 * 3.14 * 4 * 11 = 276.32 sq cm`.',
    [
      '`+ 2 * pi * r^2 = +100.48` covers the metal top and bottom lids where no paper label goes.',
      'circumference around radius `4 cm` is `2 * pi * 4 = 8*pi`, not `4*pi`.',
      '`3.14 * 16 * 11 = 552.64` is cubic-centimeter *volume*, not square-centimeter label area.',
    ],
    () => Math.abs(2 * 3.14 * 4 * 11 - 276.32) < 1e-9),

  mk(2, 'GED2.5', 'GS4', 'foundational',
    'In triangle `ABC`, angle `A = 48 deg` and angle `B = 67 deg`. What is the measure of angle `C`?',
    '65 degrees',
    [
      '245 degrees from subtracting 115 from 360 instead of 180',
      '75 degrees from arithmetic miscalculation subtracting 115 from 190',
      '115 degrees reporting the sum of A and B without subtracting from 180',
    ],
    'Because the three interior angles of any planar triangle always sum to `180 degrees`, add the two known angles (`48 + 67 = 115 deg`) and subtract from `180`: `C = 180 - 115 = 65 degrees`.',
    [
      '`360 deg` is the interior sum of a quadrilateral, whereas triangles sum to `180 deg`.',
      '`180 - 115` equals `65`, not `75`.',
      '`48 + 67 = 115` must be subtracted from `180` (`115` is actually the exterior angle at `C`).',
    ],
    () => 180 - (48 + 67) === 65),

  mk(2, 'GED2.5', 'GS4', 'challenging',
    'A square-based pyramid monument has a square base measuring `12 m` on each side and a vertical height of `8 m`. What is its **volume** AND its **slant height** `s` along the middle of a triangular face?',
    'Volume = 384 cu m; Slant height = 10 m',
    [
      'Volume = 1,152 cu m; Slant height = 10 m (omitting 1/3 on pyramid volume)',
      'Volume = 384 cu m; Slant height = 14.4 m (using full 12 m base instead of apothem 6 m)',
      'Volume = 192 cu m; Slant height = 10 m (dividing by 6 instead of 3)',
    ],
    'Pyramid `V = (1/3) * B * h = (1/3) * (12^2) * 8 = 48 * 8 = 384 cu m`; from center to midpoint of a `12 m` side is `6 m`, forming a `6-8-10` right triangle (`s = sqrt(6^2 + 8^2) = 10 m`).',
    [
      '`1,152 cu m` is a rectangular prism (`Bh`), forgetting `(1/3)` for a pyramid.',
      'the cross-section right triangle from center to edge uses *half* the base (`6 m`), not `12 m`.',
      '`(1/3) * 144 * 8` equals `384`, not `192`.',
    ],
    () => (1 / 3) * (12 ** 2) * 8 === 384 && Math.hypot(12 / 2, 8) === 10),

  mk(2, 'GED2.5', 'GS4', 'moderate',
    'If every linear dimension (length, width, and height) of a storage box is **tripled** (`x3`), by what factor does its **surface area** increase, and by what factor does its **volume** increase?',
    'Surface area increases 9x; Volume increases 27x',
    [
      'Surface area increases 3x; Volume increases 3x',
      'Surface area increases 6x; Volume increases 9x',
      'Surface area increases 27x; Volume increases 9x',
    ],
    'When every linear edge of a 3D solid scales by factor `k = 3`, two-dimensional surface area scales by `k^2 = 3^2 = 9x`, while three-dimensional volume scales by `k^3 = 3^3 = 27x`.',
    [
      'only 1D lengths/perimeters scale by `k = 3`.',
      'exponents (`3^2 = 9`, `3^3 = 27`) govern scaling, not `3 * 2 = 6` and `3 * 3 = 9`.',
      'this swaps 2D area scaling (`k^2 = 9`) and 3D volume scaling (`k^3 = 27`).',
    ],
    () => (3 ** 2 === 9) && (3 ** 3 === 27)),
];

module.exports = { GED_ITEMS_RLA_MATH };
