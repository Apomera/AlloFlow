// Unified Secondary PowerUp Track (Steps 11-16) & Calm Pure-DOM SVG World Scenes (Steps 1-16).
// Plain UMD script (window.AlloReadingPathwayPowerUp / module.exports).
// Zero AI, zero network, pure DOM SVG nodes only, American English.
// Gives AlloFlow a continuous K-12 Guided Reading Pathway (Steps 1-10 Foundational Core +
// Steps 11-16 Secondary PowerUp rotating across Word Study, Academic Syntax & Comprehension).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-reading-pathway-powerup/1';

  function hashSeed(str) {
    var s = String(str || 'pu');
    var h = 2166136261;
    for (var i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function shuffle(list, seedStr) {
    var arr = Array.isArray(list) ? list.slice() : [];
    var s = hashSeed(seedStr);
    for (var i = arr.length - 1; i > 0; i -= 1) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      var j = s % (i + 1);
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  // Each teaching example is followed by a different instance of the same skill.
  // Entries contain the prompt, new context, correct choice and a plausible alternative.
  var TRANSFER_CHECKS = {
    pu_prefix_re: ['What did the editor do?', 'The editor reread the draft.', 'Read it again', 'Read it aloud'],
    pu_prefix_dis: ['Which action does disconnect describe?', 'Disconnect the cable before moving the screen.', 'Break the connection', 'Make a stronger connection'],
    pu_complete_clause: ['Which line is a complete sentence?', 'A field report', 'The team measured the current.', 'While the team measured the current.'],
    pu_clause_boundary: ['Where would a reader pause between ideas?', 'When the bell rang the players returned.', 'When the bell rang / the players returned.', 'When the bell / rang the players returned.'],
    pu_main_idea: ['What do the details show?', 'Awnings shade windows. Trees also keep direct sunlight off the glass. Both can lower room temperatures.', 'Shade helps rooms stay cool.', 'Windows help trees grow.'],
    pu_context_vocab: ['What does scarce mean here?', 'Water was scarce, so each walker received only half a cup.', 'In short supply', 'Cold to the touch'],
    pu_root_tract: ['How does tract help explain the verb?', 'Magnets attract iron filings.', 'They pull the filings toward them.', 'They break the filings apart.'],
    pu_root_port: ['What does the root port tell you?', 'The field kit is portable.', 'It can be carried.', 'It can be repaired.'],
    pu_sva_prep: ['Choose the verb that agrees with the subject.', 'The color of these leaves ___ in autumn.', 'changes', 'change'],
    pu_transition_contrast: ['Which word signals the change in direction?', 'The climb was short. ___, it was very steep.', 'However', 'Therefore'],
    pu_evidence_match: ['Which finding supports the claim that the ramp saved time?', 'The team compared deliveries before and after installing the ramp.', 'Deliveries took four fewer minutes on average.', 'The new ramp is six feet long.'],
    pu_vocab_precise: ['Which plan is feasible?', 'The class has $20 and one afternoon.', 'A $15 activity that takes one hour', 'A $10 project that takes three days'],
    pu_greek_chron: ['What does a chronometer measure?', 'chron + meter', 'Time', 'Distance'],
    pu_greek_geo_bio: ['Which topic belongs in a biology lesson?', 'Use the meaning of bio.', 'How cells grow', 'How rocks form'],
    pu_subordinate_cause: ['Which connector introduces the cause?', 'The path closed ___ a tree blocked the trail.', 'because', 'although'],
    pu_modifier_clarity: ['Who should come right after the opening phrase?', 'Carrying two suitcases, ___', 'Luis boarded the train.', 'the train arrived for Luis.'],
    pu_inference: ['What can you infer?', 'Kai set out two bowls, opened a bag of kibble and called two names. Paws raced down the hall.', 'Kai was feeding pets.', 'Kai was washing dishes.'],
    pu_vocab_resilient: ['Which example shows resilience?', 'Two gardens experienced the same frost.', 'New shoots emerged a week later.', 'The plants never grew back.'],
    pu_suffix_tion_ity: ['What does the ending turn stable into?', 'stable becomes stability', 'A noun that names a quality', 'A verb that names an action'],
    pu_vocab_significant: ['Which change matters for the goal?', 'The clinic wanted to cut a 40-minute wait in half.', 'A decrease of 22 minutes', 'A decrease of 2 seconds'],
    pu_cohesion_concession: ['Which transition acknowledges an unexpected result?', 'The trial was brief. ___, it revealed a useful pattern.', 'Even so', 'For example'],
    pu_parallelism: ['Which ending keeps the same grammatical pattern?', 'The crew checked the ropes, packed the tools, and ___', 'secured the gate.', 'was securing the gate.'],
    pu_author_purpose: ['Why did the author write these directions?', 'Place the sensor in shade. Wait two minutes before recording the temperature.', 'To explain how to take a reading', 'To persuade readers to buy a sensor'],
    pu_vocab_interpret: ['Which statement interprets the data?', 'Daily visits went from 20 to 40 after the library opened earlier.', 'Visits doubled after the schedule changed.', 'The table lists days and visits.'],
    pu_multi_morpheme: ['What does the word mean?', 'ir + replace + able', 'Cannot be replaced', 'Has been replaced twice'],
    pu_vocab_corroborate: ['Which source corroborates the account?', 'A hiker reported a rockslide at noon.', 'A trail camera recorded falling rocks at noon.', 'A friend repeated the hiker’s story.'],
    pu_semicolon_conj_adv: ['Which join works between these complete thoughts?', 'The test ended ___ the team kept taking notes.', '; however,', ', however,'],
    pu_concise_academic: ['Which revision keeps the meaning with fewer words?', 'The samples were frozen due to the fact that heat could damage them.', 'The samples were frozen because heat could damage them.', 'The samples were frozen after heat damaged them.'],
    pu_eval_argument: ['Which comparison best tests the claim?', 'Mulch helps soil retain moisture.', 'Measure moisture in matched plots with and without mulch.', 'Ask gardeners which mulch looks best.'],
    pu_vocab_empirical: ['Which evidence comes from observation?', 'A researcher studies owl activity.', 'A log of calls recorded each night', 'A prediction about next winter'],
    pu_greek_syn: ['What does syn suggest in synchronize?', 'Two musicians synchronize their rhythms.', 'They play in time together.', 'They play one after the other.'],
    pu_vocab_implication: ['What is one likely implication?', 'The last train will leave an hour earlier.', 'Late workers may need another ride.', 'Every train will travel faster.'],
    pu_colon_elaboration: ['Which punctuation introduces the explanation?', 'The team reached one conclusion ___ the bridge needs repairs.', 'A colon', 'A comma'],
    pu_hedging_precision: ['Which claim fits the limits of this sample?', 'Eight volunteers tried a new map. Six reached the park faster.', 'The map may help some walkers.', 'The map shortens every trip.'],
    pu_cross_text: ['Which conclusion uses both sources?', 'A survey found riders wanted later buses. A budget report showed the city could fund only one extra trip.', 'One later trip could meet some demand within budget.', 'Both sources recommend ending evening service.'],
    pu_vocab_criteria: ['Which list gives criteria for judging a design?', 'A team is choosing a rain shelter.', 'Cost, capacity and wind resistance', 'Names of the three designers'],
    pu_assim_in_il: ['Why does in- become il- in illogical?', 'in- + logic + -al -> illogical', 'It matches the opening letter l of logic', 'It changes the word into a plural noun'],
    pu_assim_in_ir: ['What does the prefix ir- tell you in irreversible?', 'ir- + reverse + -ible', 'It cannot be reversed', 'It must be reversed twice'],
    pu_assim_com_col: ['What does col- signal in collect?', 'com- + lect (gather) -> collect', 'Gather together', 'Scatter apart'],
    pu_assim_sub_sup: ['What does sup- tell you in support?', 'sub- + port (carry) -> support', 'Hold up from underneath', 'Move far away'],
    pu_root_duct: ['How does duct explain what a conductor does?', 'con- (together) + duct (lead)', 'Leads people or energy along a path', 'Blocks motion along a line'],
    pu_root_spect: ['What does a spectator do at a match?', 'spect (look) + -ator', 'Watches the event', 'Builds the field'],
    pu_assim_in_im: ['Choose the word spelled with assimilated im- (not).', 'in- + possible -> _____', 'impossible', 'inpossible'],
    pu_fix_fragment: ['Which line fixes the fragment into a complete sentence?', 'Fragment: Because the tide rose quickly.', 'Because the tide rose quickly, boats moved to deeper water.', 'Because the tide rose quickly near the pier.'],
    pu_fix_runon: ['Which revision fixes the run-on cleanly?', 'Run-on: The lantern flickered rain tapped the glass.', 'The lantern flickered, and rain tapped the glass.', 'The lantern flickered, rain tapped the glass.'],
    pu_root_scrib_clause: ['Which sentence punctuates the opening time clause cleanly?', 'Clause check with inscription', 'After the museum opened, visitors read the stone inscription.', 'After the museum opened visitors, read the stone inscription.'],
    pu_root_mit_clause: ['Which compound predicate avoids an extra comma?', 'One subject with two verbs', 'Sensors log rainfall and emit a chime each hour.', 'Sensors log rainfall, and emit a chime each hour.'],
    pu_root_dict: ['What does predict mean using pre- + dict?', 'pre- (before) + dict (say)', 'Say what may happen ahead of time', 'Write down after the fact'],
    pu_main_idea_pollinator: ['What is the central idea of this short note?', 'Placing rain barrels under roof spouts captures storm runoff. Gardeners then use that stored water during dry weeks.', 'Rain barrels store runoff so gardens need less tap water.', 'Roof spouts only work during dry weeks.'],
    pu_detail_verify: ['According to the note, how do mulch layers keep soil cool?', 'Wood chips block direct noon sunlight from heating the ground and slow surface evaporation.', 'They shade the soil and reduce evaporation.', 'They add gravel beneath the pavement.'],
    pu_cause_effect_11: ['What caused the library visits to climb?', 'After the branch added Sunday afternoon hours, weekend book checkouts rose by 24 percent.', 'Opening the branch on Sunday afternoons', 'Shortening weekday hours in winter'],
    pu_summary_11: ['Which line is an objective summary?', 'Volunteers repaired 60 donated bicycles and lent them to commuters near the rail hub.', 'Volunteers fixed donated bicycles for commuters to borrow.', 'Commuters were lucky to receive wonderful free bicycles.'],
    pu_greek_geotherm: ['What does a thermometer measure using therm?', 'therm (heat) + meter (measure)', 'Temperature and heat', 'Air pressure and wind'],
    pu_greek_hydro: ['What happens when plants dehydrate?', 'de- (remove) + hydro (water)', 'They lose water', 'They gain sunlight'],
    pu_greek_demo_cracy: ['What do demographics study using demo?', 'demo (people) + graph (record)', 'Populations and groups of people', 'Weather patterns over oceans'],
    pu_greek_tele_meter: ['What does a telescope help you do?', 'tele (far) + scope (view)', 'View distant objects', 'Measure small weights'],
    pu_greek_photo_syn: ['What does photo signal in photograph?', 'photo (light) + graph (draw/record)', 'An image recorded with light', 'A map drawn by hand'],
    pu_greek_auto_micro: ['What does an autobiography mean using auto?', 'auto (self) + bio (life) + graph (write)', 'A life story written by oneself', 'A biography of a city park'],
    pu_sva_each: ['Choose the verb that agrees with Each.', 'Each of the harbor bells ___ at noon.', 'rings', 'ring'],
    pu_greek_phon_graph: ['Which sentence punctuates the opening clause cleanly?', 'When-clause with seismograph', 'When the seismograph spikes, geologists review the trace.', 'When the seismograph spikes geologists, review the trace.'],
    pu_transition_cause: ['Which transition shows a direct result?', 'The culvert cleared; ___, water drained off the road.', 'therefore', 'however'],
    pu_sva_compound_or: ['Which verb agrees with the closer subject?', 'Neither the maps nor the compass ___ missing.', 'is', 'are'],
    pu_greek_path_fluency: ['Which sentence keeps the list parallel?', 'Checking parallel -ing verbs', 'Guides welcome guests by greeting arrivals, answering questions, and sharing maps.', 'Guides welcome guests by greeting arrivals, answered questions, and to share maps.'],
    pu_greek_chron_sync: ['What does chronological order mean?', 'chron (time) + -logical', 'Arranged in order of time', 'Sorted by color and size'],
    pu_evidence_geotherm: ['Which fact best supports a claim about saving water?', 'Claim: Low-flow faucets cut school water use.', 'Monthly meter logs dropped 31 percent after installation.', 'The faucets were made of brushed steel.'],
    pu_evidence_micro: ['Which detail explains why yeast makes dough rise?', 'Claim: Yeast releases gas while digesting sugar.', 'Active yeast cells give off carbon dioxide bubbles that expand the dough.', 'Bakers warm ovens before setting timers.'],
    pu_compare_details_12: ['How do the two transit options differ?', 'Express buses skip minor stops to cross town faster, whereas local buses pause at every corner.', 'Express buses trade extra stops for speed.', 'Local buses skip every neighborhood corner.'],
    pu_vocab_mitigate: ['What does mitigate mean in this sentence?', 'Shade trees mitigate sidewalk heat by blocking direct sun.', 'Reduce the intensity of', 'Double the duration of'],
    pu_appositive_pair: ['Which sentence sets off the appositive with paired commas?', 'Renaming phrase for Maya', 'Maya, an urban planner, presented the crosswalk draft.', 'Maya, an urban planner presented the crosswalk draft.'],
    pu_relative_which_that: ['Which sentence punctuates the bonus which-clause cleanly?', 'Nonessential clause check', 'The brick depot, which dates to 1910, now houses a market.', 'The brick depot, which dates to 1910 now houses a market.'],
    pu_semicolon_vs_colon: ['Which mark joins these two complete clauses?', 'Rain filled the basin ___ snow dusted the upper ridge.', 'A semicolon (;)', 'A comma (,)'],
    pu_subordinate_provided: ['What does provided that signal here?', 'Boats may launch provided that winds stay calm.', 'A condition required for launching', 'A contrast between two boats'],
    pu_greek_cartography: ['What does a seismograph do using graph?', 'seismo (shaking) + graph (record)', 'Records ground vibrations', 'Predicts cloud shapes'],
    pu_greek_thermodyn: ['What does geology study using geo + logy?', 'geo (earth) + logy (study of)', 'Earth layers, rocks and landforms', 'Ocean tides and wind currents'],
    pu_transition_whereas: ['Choose the subordinator that sets up a contrast.', '___ ferries cross the bay, trains loop inland.', 'Whereas', 'Because'],
    pu_participial_clarity: ['Which revision avoids a dangling modifier?', 'Opening phrase: Walking through the arboretum,', 'Walking through the arboretum, visitors spotted rare oaks.', 'Walking through the arboretum, rare oaks lined the path.'],
    pu_comma_splice_fix: ['Which line repairs the comma splice cleanly?', 'Splice: The power blinked, nevertheless, the server stayed online.', 'The power blinked; nevertheless, the server stayed online.', 'The power blinked, nevertheless the server stayed online.'],
    pu_colon_list_clause: ['Which sentence introduces the list with a colon properly?', 'Complete clause before colon', 'Pack two spare parts: a fuse and a gasket.', 'Pack: a fuse and a gasket.'],
    pu_misplaced_modifier: ['Which sentence places the detail next to the right noun?', 'Clarity check for "with brass latches"', 'The curator opened a cedar chest with brass latches.', 'With brass latches, the curator opened a cedar chest.'],
    pu_transition_consequently: ['What does consequently signal here?', 'The canal froze; consequently, barges halted.', 'A direct effect of the freeze', 'An example of another canal'],
    pu_inference_architecture: ['What can you infer about the porch design?', 'Deep overhanging eaves shaded south windows in July while letting low winter sun warm the floor in January.', 'The roof overhang was sized to match seasonal sun angles.', 'The builders forgot to add windows on the south wall.'],
    pu_inference_ecology: ['What is a reasonable inference from this observation?', 'After eelgrass beds returned to the cove, counts of young herring tripled compared with sandy coves nearby.', 'Eelgrass provides shelter or food that helps young herring thrive.', 'Young herring avoid sheltered coves altogether.'],
    pu_clause_meaning_shift: ['How does switching Although to Because change meaning?', 'A: Although it rained, crews finished. B: Because it rained, crews paused.', 'Although shows contrast; Because shows cause.', 'Both words introduce a time limit.'],
    pu_inference_civic: ['What inference fits this library note?', 'After the branch added evening study rooms, high school attendance rose every Tuesday and Thursday night.', 'Students needed quiet space during evening hours.', 'The branch removed all daytime bookshelves.'],
    pu_morph_credibility: ['Which phrase reflects credible reporting?', 'cred (believe) + -ible', 'Backed by open records and named methods', 'Shared anonymously without sources'],
    pu_morph_substantiate: ['How do you substantiate a claim?', 'sub- + stant (stand)', 'Support it with verifiable facts', 'Repeat it in louder print'],
    pu_morph_rebuttal: ['What makes a rebuttal effective?', 'Responding to an opposing point', 'It answers the concern directly with evidence.', 'It ignores the opposing view completely.'],
    pu_vocab_anecdotal: ['Which example is anecdotal rather than measured data?', 'Comparing types of evidence', 'One commuter telling a story about a late train', 'Six months of on-time logs across 400 trains'],
    pu_vocab_consensus: ['What does consensus mean in a review panel?', 'con- (together) + sens (judgment)', 'Broad agreement based on shared evidence', 'A single opinion chosen at random'],
    pu_vocab_discrepancy: ['Which situation shows a discrepancy?', 'Comparing two inventory sheets', 'One ledger lists 40 tablets while the shelf holds 34.', 'Both ledgers list 40 tablets on the shelf.'],
    pu_rebuttal_transition: ['Which transition pivots to an opposing point?', 'One group favors night paving. ___, nearby residents cite noise.', 'Conversely', 'Similarly'],
    pu_counterclaim_frame: ['Which sentence pairs a concession with a rebuttal?', 'Balancing two sides in one clause', 'Although the detour adds two minutes, it keeps cyclists off the highway.', 'Although the detour adds two minutes. It keeps cyclists off the highway.'],
    pu_parallel_argument: ['Which checklist uses parallel verbs?', 'Parallel base-verb test', 'Reviewers read the claim, check the figures, and test the sample.', 'Reviewers read the claim, checking the figures, and to test the sample.'],
    pu_attribution_clarity: ['Which line attributes the finding cleanly?', 'Attribution check', 'According to the 2026 Transit Log, rail ridership grew 14 percent.', 'According to the 2026 Transit Log, growing rail ridership 14 percent.'],
    pu_concession_nonetheless: ['Which line punctuates nonetheless cleanly?', 'Joining two complete clauses', 'Fog delayed the ferry; nonetheless, every runner reached the start.', 'Fog delayed the ferry, nonetheless, every runner reached the start.'],
    pu_eval_source_cred: ['Which source is stronger for checking local rainfall totals?', 'Source reliability check', 'A public weather-station dataset listing instruments and dates', 'An undated forum post guessing last summer was wet'],
    pu_spot_logical_gap: ['Why is this reasoning flawed?', 'Sweater sales and soup orders both rose in November, so buying sweaters causes hunger for soup.', 'Colder autumn weather explains both trends.', 'November has thirty days every year.'],
    pu_hasty_gen: ['Why is this claim a hasty generalization?', 'Two runners disliked the trail map, so nobody in the club uses it.', 'Two voices are too small a sample for the whole club.', 'Trail maps always include elevation lines.'],
    pu_match_rebuttal: ['Which reply directly answers the concern?', 'Concern: Opening the gym early could raise electric bills.', 'Motion-activated LEDs kept power use flat during the pilot month.', 'Basketball courts require fresh floor varnish every summer.'],
    pu_empirical_vs_opinion: ['Which sentence states verifiable evidence?', 'Fact vs opinion check', 'Meter readings showed a 15-kilowatt drop after the retrofit.', 'The new hallway lights look far more welcoming than old fixtures.'],
    pu_morph_ambiguous: ['Which note is ambiguous?', 'ambi- (both ways)', 'Meet by the bank at noon (riverbank or credit union?).', 'Meet at the north library entrance at 12:15 p.m.'],
    pu_morph_juxtapose: ['What does juxtaposing two photos achieve?', 'juxta (beside) + pos (place)', 'Highlights differences by placing them side by side', 'Erases the caption beneath both photos'],
    pu_connotation_pair: ['Which word carries a warmer connotation?', 'Comparing curious and nosy', 'Curious sounds thoughtful, while nosy sounds intrusive.', 'Both words always express anger.'],
    pu_connotation_frugal: ['Why choose steadfast instead of stubborn?', 'Positive vs critical nuance', 'Steadfast praises steady resolve, whereas stubborn suggests rigidity.', 'Stubborn means changing plans every minute.'],
    pu_vocab_pragmatic: ['Which plan is pragmatic?', 'Greek pragma (practical deed)', 'Repairing existing buses while phasing in new models', 'Replacing the entire fleet overnight without funding'],
    pu_vocab_underscore: ['What does underscore mean in an essay?', 'The chart underscores the drop in winter leaks.', 'Emphasizes the point clearly', 'Hides the numbers from view'],
    pu_rhetorical_concession: ['Which word fits a calm, evidence-seeking tone?', 'The reviewer asked for raw tables before accepting the headline.', 'skeptical', 'mocking'],
    pu_active_analytical: ['Which sentence uses a sharp active verb?', 'Analytical revision check', 'The essay contrasts rural and coastal transit budgets.', 'A contrast is made by the essay about transit budgets.'],
    pu_semicolon_moreover: ['Which sentence punctuates moreover accurately?', 'Additive clause join', 'The bridge carries rail tracks; moreover, its deck adds a bike path.', 'The bridge carries rail tracks, moreover, its deck adds a bike path.'],
    pu_emdash_emphasis: ['Which line pairs dashes consistently?', 'Interrupting aside check', 'The lighthouse — rebuilt after the 1938 gale — still guides ferries.', 'The lighthouse — rebuilt after the 1938 gale, still guides ferries.'],
    pu_text_struct_signal: ['Which signal words point to cause and effect?', 'Structure cue check', 'Consequently, as a result, therefore, leads to', 'First, next, meanwhile, finally'],
    pu_rhetorical_appeals: ['Which line relies primarily on logos?', 'Appeal check', 'Audits across ten schools recorded a 28 percent reduction in paper waste.', 'Imagine the joy on every face when the bell rings early.'],
    pu_implied_theme_ya: ['What theme fits this brief scene?', 'After hiding her broken cello peg all week, Nora finally showed her teacher and learned how to tune it in five minutes.', 'Admitting a setback opens the door to real progress.', 'Musical instruments should never be played outdoors.'],
    pu_figurative_metaphor: ['What does this metaphor suggest?', 'The mentor served as a compass during the team’s first week.', 'The mentor offered steady direction when paths felt unclear.', 'The mentor carried hiking maps in every pocket.'],
    pu_text_struct_analysis: ['How is this brief note organized?', 'Salt runoff corrodes bridge bolts. Crews now rinse spans each spring and coat joints with sealant.', 'Problem and solution', 'Chronological biography'],
    pu_irony_understatement: ['What effect does understatement create here?', 'Standing ankle-deep in rainwater after a roof leak, Luis remarked, "Looks like we have a tiny drip."', 'Dry humor that eases tension during a mess', 'Proof that the roof never actually leaked'],
    pu_morph_interdependent: ['What makes bees and orchards interdependent?', 'inter- (between) + depend', 'Each relies on the other to thrive.', 'Neither affects the other in any season.'],
    pu_morph_counterproductive: ['Which example is counterproductive?', 'counter- (against) + productive', 'Raising parking fees to draw shoppers, causing fewer people to visit', 'Adding shade benches that invite more walkers to linger'],
    pu_morph_recalibration: ['What does recalibration mean for a scale?', 're- (again) + calibrate + -ion', 'Resetting and checking accuracy again', 'Painting the metal tray a new color'],
    pu_vocab_exacerbate: ['Which action would exacerbate a traffic jam?', 'Contrast mitigate vs exacerbate', 'Closing two lanes during peak evening commute', 'Opening a bypass route around roadwork'],
    pu_vocab_preliminary: ['When should a team call data preliminary?', 'pre- (before) + limin (threshold)', 'When only early pilot numbers have been collected', 'When ten years of final audits are complete'],
    pu_vocab_warrant: ['What does warrant ask in this sentence?', 'Does one cloudy afternoon warrant canceling the whole festival?', 'Provide enough justification for', 'Measure the exact temperature of'],
    pu_synthesis_verb: ['Which verb shows Source B adds a condition to Source A?', 'Source A reports lower bus times; Source B ___ that result by noting winter snow slows hills.', 'qualifies', 'invents'],
    pu_quote_integration: ['Which line weaves the quote smoothly into syntax?', 'Quotation integration test', 'As biologist Patel explains, wetlands "slow floodwaters before they reach town."', 'Biologist Patel explains. "Slow floodwaters before they reach town."'],
    pu_synthesis_thesis: ['Which thesis joins both sources cleanly?', 'Combining ridership and cost reports', 'Together, rider surveys and cost logs show that adding two peak buses eases crowding within budget.', 'Rider surveys exist, and cost logs also exist in town records.'],
    pu_subsequent_cohesion: ['Which revision trims repetition cleanly?', 'Draft: In the next following subsequent month, sales steadied.', 'In the subsequent month, sales steadied.', 'In the next following month after that, sales steadied.'],
    pu_parallel_synthesis: ['Which sentence keeps both halves of Whereas parallel?', 'Parallel comparison test', 'Whereas Report A tracked morning bus loads, Report B measured evening rail counts.', 'Whereas Report A tracked morning bus loads, evening rail counts were measured by Report B.'],
    pu_cross_text_conflict: ['Why might two reading studies report different outcomes?', 'Study A tested five-minute warmups; Study B tested forty-minute seminars.', 'They measured different lesson lengths and formats.', 'One study forgot to count any students.'],
    pu_cross_text_policy: ['How can two complementary remedies work together?', 'Note A: Door sweeps block drafts right away. Note B: New windows take a year to install but last decades.', 'Install door sweeps now while scheduling window upgrades.', 'Skip door sweeps and wait without heating all winter.'],
    pu_cross_text_archive: ['Which synthesis holds both ideas in view?', 'Text A: Digital scans widen access. Text B: Backups must be refreshed every decade.', 'Scanning broadens access, provided archives maintain long-term backups.', 'Once scanned, digital archives never need updates.'],
    pu_cross_text_microplastic: ['How do cleanup crews and drain screens fit together?', 'Source A removes litter along the shore; Source B catches debris at storm inlets.', 'Inlet screens prevent new litter while shore crews clear existing debris.', 'Drain screens prove shore cleanups serve no purpose.'],
    pu_cross_text_mastery: ['Which takeaway captures the decisive factor?', 'Source A: Fast note-takers write more words. Source B: Learners who restate ideas in their own words recall more a week later.', 'Restating concepts actively aids recall more than copying volume alone.', 'Writing fewer words always produces top exam results.'],
    pu_greek_meter: ['What does a speedometer measure using meter?', 'speed + meter', 'How fast a vehicle is moving', 'How brightly headlights shine'],
    pu_greek_phon: ['What does a megaphone do using Greek mega + phon?', 'mega (large) + phon (sound)', 'Makes a spoken voice sound much louder', 'Shrinks small print on a printed page'],
    pu_greek_scope: ['What does a microscope help a lab student do using scope?', 'micro (small) + scope (view)', 'Look closely at tiny cells and fibers', 'Measure the total weight of a rock sample'],
    pu_greek_path: ['Which reaction shows apathy toward a school survey?', 'a- (without) + path (feeling)', 'Ignoring the survey with zero interest either way', 'Organizing classmates to share detailed feedback'],
    pu_cause_chain_12: ['Which link completes this cause chain?', 'Warm attic air melts roof snow, and meltwater refreezes at the cold eaves, forming thick ice dams.', 'Refreezing meltwater at cold eaves creates ice dams.', 'Cold eaves warm the attic air above freezing.'],
    pu_compare_claims_13: ['How does Sentence 2 build on Sentence 1?', 'Sentence 1: Bike bells alert walkers ahead. Sentence 2: Evening handlebar lights also help drivers spot riders at intersections.', 'It adds a second visibility feature for a different situation.', 'It proves bike bells are unhelpful during daytime rides.'],
  };

  function makeMc(cfg) {
    var choices = shuffle([cfg.correct].concat(cfg.distractors.slice(0, 3)), cfg.id + ':mc');
    var gPair = shuffle([cfg.correct, cfg.distractors[0]], cfg.id + ':g');
    var check = TRANSFER_CHECKS[cfg.skillCode];
    var checkPrompt = check ? check[0] : 'Apply this rule to a new choice:';
    var checkStimulus = check ? check[1] : (cfg.targetWord ? 'Rule check: ' + cfg.targetWord : 'New example');
    var pair = check
      ? shuffle(check.slice(2), cfg.id + ':check')
      : shuffle([cfg.correct, cfg.distractors[1] || cfg.distractors[0]], cfg.id + ':check');
    var checkCorrect = check ? check[2] : cfg.correct;
    var itemObj = {
      id: cfg.id,
      source: cfg.source || 'powerup_core',
      itemType: cfg.itemType || 'mc',
      step: cfg.step,
      strand: cfg.strand,
      skillCode: cfg.skillCode,
      skillGroup: cfg.skillGroup || '',
      skillName: cfg.skillName,
      targetWord: cfg.targetWord || '',
      prompt: cfg.prompt,
      stimulus: cfg.stimulus,
      sentenceBefore: cfg.sentenceBefore || '',
      sentenceAfter: cfg.sentenceAfter || '',
      choices: choices,
      answer: choices.indexOf(cfg.correct),
      guidedChoices: gPair,
      guidedAnswer: gPair.indexOf(cfg.correct),
      visualCue: cfg.visualCue,
      guidedHint: cfg.guidedHint,
      microLesson: {
        ruleTitle: cfg.ruleTitle,
        ruleBody: cfg.ruleBody,
        workedExamples: [{ word: cfg.targetWord || cfg.correct, breakdown: cfg.workedBreakdown || cfg.visualCue, cue: cfg.guidedHint }],
        checkPrompt: checkPrompt,
        checkStimulus: checkStimulus,
        checkChoices: pair,
        checkAnswer: pair.indexOf(checkCorrect),
      },
    };
    if (cfg.powerUpStrand) itemObj.powerUpStrand = cfg.powerUpStrand;
    return itemObj;
  }

  // ==================== 1. SECONDARY POWERUP MILESTONES (STEPS 11-16) ====================
  var POWERUP_MILESTONES = [
    {
      step: 11,
      track: 'bridge',
      name: 'PowerUp Bridge I',
      worldTitle: 'Word Study & Clause Bridge',
      focus: 'High-utility prefixes/suffixes, complete sentences vs fragments, and explicit central-idea evidence.',
      diStudioHref: 'packets-morphology-teach.html',
      diStudioLabel: 'Launch 5-min Morphology DI Script',
      diCue: 'Peel prefixes (re-, dis-, pre-, un-) and verify every clause has a clear subject and verb.',
      skillBuilderWords: ['reconstruct', 'disagree', 'preview', 'unreliable', 'transport', 'predict'],
    },
    {
      step: 12,
      track: 'bridge',
      name: 'PowerUp Bridge II',
      worldTitle: 'Latin Roots & Text Evidence',
      focus: 'Latin roots (rupt, struct, tract, port), subject-verb agreement across phrases, and text evidence.',
      diStudioHref: 'packets-sentence-teach.html',
      diStudioLabel: 'Launch 5-min Academic Syntax DI Script',
      diCue: 'Match the core subject to its verb by mentally crossing out prepositional phrases between them.',
      skillBuilderWords: ['disrupt', 'structure', 'extract', 'portable', 'contract', 'export'],
    },
    {
      step: 13,
      track: 'builder',
      name: 'PowerUp Builder I',
      worldTitle: 'Greek Roots & Complex Sentences',
      focus: 'Greek combining forms (bio, geo, chron, graph), subordinating conjunctions, and inference.',
      diStudioHref: 'packets-morphology-teach.html',
      diStudioLabel: 'Launch 5-min Greek Morpheme DI Script',
      diCue: 'Link each Greek root to its meaning and check how subordinating clauses show cause or contrast.',
      skillBuilderWords: ['biography', 'geology', 'chronology', 'autograph', 'thermometer', 'microscope'],
    },
    {
      step: 14,
      track: 'builder',
      name: 'PowerUp Builder II',
      worldTitle: 'Academic Vocabulary & Author Craft',
      focus: 'Domain-general Tier-2 vocabulary, transition cohesion, and analyzing author purpose and tone.',
      diStudioHref: 'packets-vocab-teach.html',
      diStudioLabel: 'Teach academic vocabulary',
      diCue: 'Name the logical bridge a transition creates (contrast, cause, addition, concession).',
      skillBuilderWords: ['consequently', 'nevertheless', 'justify', 'interpret', 'establish', 'significant'],
    },
    {
      step: 15,
      track: 'stretch',
      name: 'PowerUp Stretch I',
      worldTitle: 'Disciplinary Morphemes & Argument',
      focus: 'Multi-morpheme academic words, parallel structure and modifiers, and evaluating claims vs evidence.',
      diStudioHref: 'packets-sentence-teach.html',
      diStudioLabel: 'Launch 5-min Argument & Syntax DI Script',
      diCue: 'Test whether a claim is backed by specific data or just restated opinion.',
      skillBuilderWords: ['substantiate', 'contradictory', 'unprecedented', 'methodology', 'empirical', 'corroborate'],
    },
    {
      step: 16,
      track: 'stretch',
      name: 'PowerUp Stretch II',
      worldTitle: 'Cross-Text Synthesis & Academic Fluency',
      focus: 'Synthesizing multiple sources, nuanced rhetorical grammar, and disciplined academic reading fluency.',
      diStudioHref: 'packets-comprehension.html',
      diStudioLabel: 'Practice reading comprehension',
      diCue: 'Compare where two sources agree, where their scope differs, and which evidence is strongest.',
      skillBuilderWords: ['synthesis', 'perspective', 'implication', 'criteria', 'hypothesis', 'distinction'],
    },
  ];

  // ==================== 2. 132 CURATED POWERUP ITEMS (22/STEP ACROSS WORD STUDY, SYNTAX, COMP) ====================
  var POWERUP_ITEMS = [
    // Step 11 (Bridge I — Latin Roots, Prefix Assimilation, Clause Architecture & Central Idea)
    makeMc({ id: 'pu11_morph_1', step: 11, strand: 'structural', skillCode: 'pu_prefix_re', skillName: 'Prefix re- + Latin root', targetWord: 'reconstruct',
      prompt: 'How do the word parts in RECONSTRUCT build its meaning?', stimulus: 're- + con- + struct',
      correct: 'build together again', distractors: ['take apart into pieces', 'move across a region', 'record in careful order'],
      visualCue: '[re = again] + [struct = build]', guidedHint: 're- means again and struct means build.', ruleTitle: 'Peel Prefixes & Roots', ruleBody: 'Prefix re- (again) + root struct (build) = build again.' }),
    makeMc({ id: 'pu11_morph_2', step: 11, strand: 'vocabulary', skillCode: 'pu_prefix_dis', skillName: 'Prefix dis- meaning', targetWord: 'disrupt',
      prompt: 'In "Heavy snow may DISRUPT morning bus routes," what does DISRUPT mean?', stimulus: 'dis- + rupt',
      correct: 'break up or interrupt steady flow', distractors: ['accelerate along cleared roads', 'restore after seasonal wear', 'track across multiple stops'],
      visualCue: '[dis = apart] + [rupt = break]', guidedHint: 'Root rupt means break, as in erupt or interrupt.', ruleTitle: 'Latin Root RUPT', ruleBody: 'Root rupt (break) with prefix dis- means break apart or interrupt.' }),
    makeMc({ id: 'pu11_gram_1', step: 11, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_complete_clause', skillName: 'Complete Sentence vs Fragment', targetWord: 'collects',
      prompt: 'Choose the verb that turns this fragment into a complete sentence.', stimulus: 'Every Tuesday morning, the harbor lab _____ water samples.',
      sentenceBefore: 'Every Tuesday morning, the harbor lab ', sentenceAfter: ' water samples.',
      correct: 'collects', distractors: ['collecting', 'to collect', 'having collected'],
      visualCue: 'Subject (lab) + finite main verb', guidedHint: 'A complete clause needs a main verb matching singular subject "lab".', ruleTitle: 'Complete Clauses Need a Main Verb', ruleBody: 'Singular subject "lab" pairs with finite verb "collects".' }),
    makeMc({ id: 'pu11_gram_2', step: 11, strand: 'fluency', skillCode: 'pu_clause_boundary', skillName: 'Academic Clause Fluency', targetWord: 'Although',
      prompt: 'Which sentence punctuates the introductory dependent clause cleanly?', stimulus: 'Clause fluency check',
      correct: 'Although the fog thickened, the ferry stayed on schedule.', distractors: ['Although the fog thickened. The ferry stayed on schedule.', 'Although, the fog thickened the ferry stayed on schedule.', 'Although the fog thickened the ferry, stayed on schedule.'],
      visualCue: '[Dependent clause], [Independent clause].', guidedHint: 'Place a comma right after an opening dependent clause.', ruleTitle: 'Comma After Opening Dependent Clauses', ruleBody: 'When a sentence starts with Although/Because/While, place a comma before the main clause.' }),
    makeMc({ id: 'pu11_comp_1', step: 11, strand: 'comprehension', skillCode: 'pu_main_idea', skillName: 'Central Idea', targetWord: 'insulation',
      prompt: 'What is the central idea of this short excerpt?', stimulus: 'Adding weather-stripping around older classroom windows cuts winter drafts in half. Schools save heating fuel while keeping desks comfortable on freezing mornings.',
      correct: 'Sealing window drafts lowers heating costs and improves classroom comfort.', distractors: ['Older schools must replace classroom window frames before every winter.', 'Weather-stripping reduces daytime glare and lowers summer cooling costs.', 'Heating bills depend primarily on how classrooms arrange student desks.'],
      visualCue: 'Combine both sentences: lower fuel + higher comfort.', guidedHint: 'Look for the idea that covers ALL sentences, not just one detail.', ruleTitle: 'Central Idea Covers the Whole Excerpt', ruleBody: 'A central idea unites the key cause and result across sentences.' }),
    makeMc({ id: 'pu11_comp_2', step: 11, strand: 'vocabulary', skillCode: 'pu_context_vocab', skillName: 'Context Clues', targetWord: 'conserve',
      prompt: 'In "Motion sensors help schools CONSERVE electricity after hours," CONSERVE means:', stimulus: 'Motion sensors switch empty hallway lights off automatically.',
      correct: 'use carefully without wasting', distractors: ['generate from rooftop arrays', 'measure across circuit meters', 'distribute to nearby buildings'],
      visualCue: 'Turning off empty lights -> saving power.', guidedHint: 'Look at what motion sensors actually do in empty hallways.', ruleTitle: 'Use Cause-Effect Context Clues', ruleBody: 'Switching off unused lights explains conserving (saving) energy.' }),
    makeMc({ id: 'pu11_morph_3', step: 11, strand: 'structural', skillCode: 'pu_assim_in_il', skillName: 'Assimilated Prefix il- (not)', targetWord: 'illegible',
      prompt: 'Why does the prefix in- change to IL- in ILLEGIBLE (not readable)?', stimulus: 'in- + leg + -ible -> illegible',
      correct: 'The prefix shifts to match the opening l of the root', distractors: ['The prefix changes to mark a plural academic noun', 'The letter l replaces a vowel to shorten the syllable', 'The root leg requires il- whenever a suffix follows'],
      visualCue: 'in- + [l]egible -> [il]legible (double l)', guidedHint: 'Say in-legible aloud: the /n/ slides into /l/ for smooth pronunciation.', ruleTitle: 'Prefix Assimilation: in- -> il- Before L', ruleBody: 'Latin prefix in- (not) assimilates to il- before roots starting with l (illegible, illogical).' }),
    makeMc({ id: 'pu11_morph_4', step: 11, strand: 'structural', skillCode: 'pu_assim_in_ir', skillName: 'Assimilated Prefix ir- (not)', targetWord: 'irregular',
      prompt: 'Using assimilated prefix IR- + root REG, an IRREGULAR coastline is one that:', stimulus: 'ir- + reg + -ular',
      correct: 'does not follow an even or predictable pattern', distractors: ['follows a straight and symmetrical boundary line', 'forms only along steep rocky ocean peninsulas', 'changes direction solely during winter tides'],
      visualCue: '[ir = not] + [reg = rule/straight]', guidedHint: 'in- turns into ir- before r, creating double r in irregular.', ruleTitle: 'Prefix Assimilation: in- -> ir- Before R', ruleBody: 'Prefix in- shifts to ir- before r-roots (irregular, irreversible) and means not.' }),
    makeMc({ id: 'pu11_morph_5', step: 11, strand: 'structural', skillCode: 'pu_assim_com_col', skillName: 'Assimilated Prefix col- (together)', targetWord: 'collaborate',
      prompt: 'How do prefix COL- and root LABOR form the meaning of COLLABORATE?', stimulus: 'com- + labor + -ate -> collaborate',
      correct: 'work together toward a shared goal', distractors: ['divide a complex task into solo shifts', 'collect background notes before starting', 'delay a group project for more review'],
      visualCue: '[col = together] + [labor = work]', guidedHint: 'com- assimilates to col- right before an l-root like labor.', ruleTitle: 'Prefix Assimilation: com- -> col- Before L', ruleBody: 'Prefix com- (with/together) changes to col- before l (collaborate, collect).' }),
    makeMc({ id: 'pu11_morph_6', step: 11, strand: 'vocabulary', skillCode: 'pu_assim_sub_sup', skillName: 'Assimilated Prefix sup- (under)', targetWord: 'suppress',
      prompt: 'In "Wet moss helped SUPPRESS sparks along the campfire ring," what does SUPPRESS mean?', stimulus: 'sub- + press -> suppress',
      correct: 'hold down or stop from spreading', distractors: ['push upward into rising air currents', 'redirect along a narrower channel', 'measure across a wider perimeter'],
      visualCue: '[sup = under] + [press = push down]', guidedHint: 'sub- assimilates to sup- before p-roots like press and port.', ruleTitle: 'Prefix Assimilation: sub- -> sup- Before P', ruleBody: 'sub- (under) becomes sup- before p (suppress, support), signaling holding under or down.' }),
    makeMc({ id: 'pu11_morph_7', step: 11, strand: 'vocabulary', skillCode: 'pu_root_duct', skillName: 'Latin Root duct (lead)', targetWord: 'aqueduct',
      prompt: 'Using AQUA + Latin root DUCT, what is an AQUEDUCT?', stimulus: 'aqua + duct',
      correct: 'a channel or bridge built to carry water to towns', distractors: ['a concrete dam built to block seasonal flooding', 'a shallow basin formed where two rivers merge', 'an underground well drilled into coastal rock'],
      visualCue: '[aqua = water] + [duct = lead]', guidedHint: 'Root duct appears in conduct (lead together) and air duct.', ruleTitle: 'Latin Root DUCT = Lead or Channel', ruleBody: 'Duct/duc (lead) builds academic words such as aqueduct, conduct, and deduct.' }),
    makeMc({ id: 'pu11_morph_8', step: 11, strand: 'vocabulary', skillCode: 'pu_root_spect', skillName: 'Latin Root spect (look)', targetWord: 'inspect',
      prompt: 'Using IN- + Latin root SPECT, when engineers INSPECT a bridge they:', stimulus: 'in- + spect',
      correct: 'look closely into its condition for wear or damage', distractors: ['estimate its lifespan from archival building plans', 'redirect commuter traffic onto alternate routes', 'reinforce its steel cables before heavy storms'],
      visualCue: '[in = into] + [spect = look]', guidedHint: 'Root spect also appears in spectacles, spectator, and perspective.', ruleTitle: 'Latin Root SPECT = Look or Examine', ruleBody: 'Root spect (look) anchors inspect, respect, prospect, and retrospective.' }),
    makeMc({ id: 'pu11_gram_3', step: 11, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_assim_in_im', skillName: 'Assimilated Prefix im- in Context', targetWord: 'immobile',
      prompt: 'Choose the word built with assimilated prefix im- (not) + root mob (move).', stimulus: 'Frozen mud kept the heavy supply wagon _____ until midday sun thawed the ruts.',
      sentenceBefore: 'Frozen mud kept the heavy supply wagon ', sentenceAfter: ' until midday sun thawed the ruts.',
      correct: 'immobile', distractors: ['inmobile', 'portable', 'retractable'],
      visualCue: 'in- before m/p/b -> double-consonant assimilated prefix + root mob (move)', guidedHint: 'Before m, p, or b, prefix in- shifts to im- (as in impossible and impatient).', ruleTitle: 'Prefix Assimilation: in- -> im- Before M, P, B', ruleBody: 'Use im- before roots beginning with m, p, or b (immobile, impatient, imbalance).' }),
    makeMc({ id: 'pu11_gram_4', step: 11, strand: 'fluency', skillCode: 'pu_fix_fragment', skillName: 'Eliminating Dependent Fragments', targetWord: 'complete',
      prompt: 'Which option fixes this fragment cleanly into one complete sentence?', stimulus: 'Fragment: While the robotics team tested the new axle gear.',
      correct: 'While the robotics team tested the new axle gear, sensors logged wheel speed.', distractors: ['While the robotics team tested the new axle gear. Sensors logged wheel speed.', 'While the robotics team, testing the new axle gear on the workshop bench.', 'Testing the new axle gear on the robotics bench during afternoon practice.'],
      visualCue: '[While dependent clause], [independent main clause].', guidedHint: 'A clause starting with While cannot stand alone — attach a main clause.', ruleTitle: 'Attach Dependent Clauses to Main Clauses', ruleBody: 'Subordinators like While or Because create dependent clauses that need a main clause.' }),
    makeMc({ id: 'pu11_gram_5', step: 11, strand: 'fluency', skillCode: 'pu_fix_runon', skillName: 'Fixing Run-On Sentences', targetWord: 'run-on',
      prompt: 'Which revision repairs this fused run-on sentence accurately?', stimulus: 'Run-on: The observatory dome opened at nine clouds drifted away within minutes.',
      correct: 'The observatory dome opened at nine, and clouds drifted away within minutes.', distractors: ['The observatory dome opened at nine, clouds drifted away within minutes.', 'The observatory dome opened at nine clouds, drifted away within minutes.', 'The observatory dome opened, at nine clouds drifted away within minutes.'],
      visualCue: '[Clause 1], and [Clause 2].', guidedHint: 'Join two complete clauses with a comma + FANBOYS conjunction (and/but/so) or a period.', ruleTitle: 'Join Two Independent Clauses Properly', ruleBody: 'Separate two complete clauses with a period, a semicolon, or a comma plus coordinating conjunction.' }),
    makeMc({ id: 'pu11_gram_6', step: 11, strand: 'fluency', skillCode: 'pu_root_scrib_clause', skillName: 'Clause Clarity with Latin Root scrib/script', targetWord: 'transcript',
      prompt: 'Which sentence uses both TRANSCRIPT (written across) and comma punctuation accurately?', stimulus: 'Clause fluency check',
      correct: 'Before the town meeting began, the clerk distributed a printed transcript of prior remarks.', distractors: ['Before the town meeting began the clerk, distributed a printed transcript of prior remarks.', 'Before, the town meeting began the clerk distributed a printed transcript of prior remarks.', 'Before the town meeting began. The clerk distributed a printed transcript of prior remarks.'],
      visualCue: '[Before opening clause], [subject + verb + object].', guidedHint: 'Place one comma right after the opening time clause.', ruleTitle: 'Punctuate Introductory Time Clauses', ruleBody: 'Put a single comma after an opening Before/After/When clause.' }),
    makeMc({ id: 'pu11_gram_7', step: 11, strand: 'fluency', skillCode: 'pu_root_mit_clause', skillName: 'Compound Predicate Fluency', targetWord: 'transmit',
      prompt: 'Which sentence joins two verbs for the same subject without an unnecessary comma?', stimulus: 'Compound predicate fluency check',
      correct: 'Weather buoys record wave height and transmit hourly readings to coastal offices.', distractors: ['Weather buoys record wave height, and transmit hourly readings to coastal offices.', 'Weather buoys, record wave height and transmit hourly readings to coastal offices.', 'Weather buoys record wave height. And transmit hourly readings to coastal offices.'],
      visualCue: 'Subject + [verb 1] and [verb 2] (no comma needed)', guidedHint: 'Do not place a comma before "and" when only one subject drives both verbs.', ruleTitle: 'No Comma Inside a Two-Verb Compound Predicate', ruleBody: 'Use comma + and between two full clauses, not between two verbs sharing one subject.' }),
    makeMc({ id: 'pu11_comp_3', step: 11, strand: 'vocabulary', skillCode: 'pu_root_dict', skillName: 'Latin Root dict (speak)', targetWord: 'contradict',
      prompt: 'Using CONTRA- + root DICT, when new findings CONTRADICT an older claim they:', stimulus: 'contra- + dict',
      correct: 'go directly against or disagree with the earlier claim', distractors: ['repeat the earlier claim using more formal wording', 'narrow the earlier claim to a smaller study sample', 'delay testing the earlier claim until more data arrives'],
      visualCue: '[contra = against] + [dict = speak]', guidedHint: 'Root dict appears in dictate, dictionary, and predict (say before).', ruleTitle: 'Latin Root DICT = Say or Declare', ruleBody: 'Contra- (against) + dict (say) means state the opposite.' }),
    makeMc({ id: 'pu11_comp_4', step: 11, strand: 'comprehension', skillCode: 'pu_main_idea_pollinator', skillName: 'Central Idea in STEM Text', targetWord: 'corridor',
      prompt: 'What is the central idea of this short ecology report?', stimulus: 'Replacing mowed highway strips with native milkweed and goldenrod creates pollinator corridors across counties. Bees and butterflies use these flowering strips to feed and travel between larger meadows.',
      correct: 'Planting native wildflowers along roadsides connects habitats that pollinators need.', distractors: ['Regular highway mowing helps native milkweed spread rapidly into nearby meadows.', 'Milkweed and goldenrod grow reliably only beside paved county highway strips.', 'Pollinating insects travel farther when large meadows are separated by open grass.'],
      visualCue: 'Roadside wildflowers -> feeding + travel links between meadows.', guidedHint: 'Pick the sentence that summarizes both the action and its ecological effect.', ruleTitle: 'Unite Action and Effect in Central Ideas', ruleBody: 'A strong central idea states both what is done and why it matters in the passage.' }),
    makeMc({ id: 'pu11_comp_5', step: 11, strand: 'comprehension', skillCode: 'pu_detail_verify', skillName: 'Explicit Text Verification', targetWord: 'permeable',
      prompt: 'According to the excerpt, how does permeable pavement help after heavy rain?', stimulus: 'Unlike solid asphalt, permeable concrete contains tiny connected pores. Rainwater drains straight through the surface into a gravel bed below, reducing muddy street puddles.',
      correct: 'Tiny pores let rainwater soak into a gravel bed instead of pooling on streets.', distractors: ['Sloped curbs channel rainwater off the concrete surface toward nearby storm grates.', 'Solid asphalt absorbs water slowly before releasing it into shallow gravel layers.', 'Dense concrete seals surface cracks so rainwater evaporates quickly after storms.'],
      visualCue: 'Connected pores -> drains into gravel bed -> fewer puddles.', guidedHint: 'Re-read the second sentence carefully to match the exact mechanism.', ruleTitle: 'Verify Exact Mechanisms in Informational Text', ruleBody: 'Return to the sentence explaining HOW the process works before picking an answer.' }),
    makeMc({ id: 'pu11_comp_6', step: 11, strand: 'comprehension', skillCode: 'pu_cause_effect_11', skillName: 'Cause and Effect in Civics', targetWord: 'schedule',
      prompt: 'What caused the drop in late morning arrivals described below?', stimulus: 'After the high school moved first period from 7:30 a.m. to 8:15 a.m., bus drivers reported smoother traffic flow and tardy slips dropped by 19 percent during fall term.',
      correct: 'Shifting first period forty-five minutes later to 8:15 a.m.', distractors: ['Adding extra express bus routes across the school district', 'Shortening morning homeroom periods during the fall term', 'Changing dismissal times to reduce afternoon traffic delays'],
      visualCue: 'After [8:15 start] -> [19% fewer tardy slips].', guidedHint: 'Notice the word "After" pointing directly to the trigger event.', ruleTitle: 'Trace Causal Signals (After, Because, As a Result)', ruleBody: 'Time-and-cause openers pinpoint what change triggered the observed result.' }),
    makeMc({ id: 'pu11_comp_7', step: 11, strand: 'comprehension', skillCode: 'pu_summary_11', skillName: 'Objective Summary Selection', targetWord: 'archive',
      prompt: 'Which sentence is the clearest objective summary of this excerpt?', stimulus: 'Student volunteers scanned 400 local newspapers from the 1920s into a searchable library catalog. Residents can now look up neighborhood history in seconds without handling fragile paper pages.',
      correct: 'Students digitized 1920s local newspapers so residents can search history while preserving originals.', distractors: ['Library staff discarded fragile 1920s newspapers after volunteers created a digital catalog.', 'Student volunteers spent seconds scanning every neighborhood history book from the 1920s.', 'Residents preferred handling original 1920s pages instead of searching the library catalog.'],
      visualCue: 'Fact-based, no personal opinion, captures both access + preservation.', guidedHint: 'Reject choices that distort the facts or add unsupported claims.', ruleTitle: 'Keep Summaries Accurate and Opinion-Free', ruleBody: 'An objective summary combines key facts accurately without adding judgments.' }),

    // Step 12 (Bridge II — Greek Combining Forms, Latin Roots, SVA & Text Evidence)
    makeMc({ id: 'pu12_morph_1', step: 12, strand: 'structural', skillCode: 'pu_root_tract', skillName: 'Latin root tract (pull)', targetWord: 'extract',
      prompt: 'Using root TRACT, what does EXTRACT mean?', stimulus: 'ex- + tract',
      correct: 'pull or draw out from a source', distractors: ['push firmly inside a container', 'stretch evenly across a surface', 'trace closely along a boundary'],
      visualCue: '[ex = out] + [tract = pull]', guidedHint: 'Think of tractor (pulls) and exit (out).', ruleTitle: 'Root TRACT = Pull or Draw', ruleBody: 'Prefix ex- (out) + tract (pull) means draw out.' }),
    makeMc({ id: 'pu12_morph_2', step: 12, strand: 'vocabulary', skillCode: 'pu_root_port', skillName: 'Latin root port (carry)', targetWord: 'export',
      prompt: 'Which word means "carry goods OUT of a region to sell elsewhere"?', stimulus: 'ex- + port',
      correct: 'export', distractors: ['import', 'support', 'report'],
      visualCue: '[ex = out] + [port = carry]', guidedHint: 'Contrast im- (into) vs ex- (out).', ruleTitle: 'Prefix Changes Root Direction', ruleBody: 'Import carries in; export carries out.' }),
    makeMc({ id: 'pu12_gram_1', step: 12, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_sva_prep', skillName: 'Subject-Verb Agreement Across Phrases', targetWord: 'shows',
      prompt: 'Choose the verb that agrees with the true subject.', stimulus: 'The stack of lab notebooks _____ three weeks of tide readings.',
      sentenceBefore: 'The stack of lab notebooks ', sentenceAfter: ' three weeks of tide readings.',
      correct: 'shows', distractors: ['show', 'were', 'have'],
      visualCue: 'True subject: [stack] (singular), NOT notebooks.', guidedHint: 'Mentally cross out "of lab notebooks" — match singular "stack".', ruleTitle: 'Ignore Prepositional Phrases Between Subject & Verb', ruleBody: 'The verb agrees with "stack" (singular), not the plural noun inside "of lab notebooks".' }),
    makeMc({ id: 'pu12_gram_2', step: 12, strand: 'fluency', skillCode: 'pu_transition_contrast', skillName: 'Contrast Transitions', targetWord: 'however',
      prompt: 'Which transition accurately signals a CONTRAST between two facts?', stimulus: 'Solar panels cost money up front; _____, they reduce electric bills for decades.',
      correct: 'however', distractors: ['therefore', 'for example', 'similarly'],
      visualCue: 'Up-front cost vs long-term savings = contrast.', guidedHint: 'Up-front cost and long-term savings pull in opposite directions.', ruleTitle: 'Match Transitions to Logic', ruleBody: 'Use however/nevertheless for contrast; therefore for cause-and-effect.' }),
    makeMc({ id: 'pu12_comp_1', step: 12, strand: 'comprehension', skillCode: 'pu_evidence_match', skillName: 'Text Evidence Selection', targetWord: 'evidence',
      prompt: 'Which detail directly supports the claim that rain gardens help city rivers?', stimulus: 'Claim: Rain gardens protect urban waterways.',
      correct: 'Native roots filter oil and grit from runoff before it enters storm drains.', distractors: ['Native plantings bloom across neighborhood parks from spring through fall.', 'City crews install steel storm grates along busy downtown intersections.', 'Local volunteers spend Saturday mornings pruning shrubs near public trails.'],
      visualCue: 'Filter runoff before storm drains -> protects rivers.', guidedHint: 'Choose the fact that proves environmental water protection, not appearance.', ruleTitle: 'Strong Evidence Directly Proves the Claim', ruleBody: 'Evidence must connect logically to the exact claim.' }),
    makeMc({ id: 'pu12_comp_2', step: 12, strand: 'vocabulary', skillCode: 'pu_vocab_precise', skillName: 'Precision Academic Vocabulary', targetWord: 'feasible',
      prompt: 'In "Engineers checked whether a bike lane was FEASIBLE on the narrow bridge," FEASIBLE means:', stimulus: 'Can it realistically be built within the space and budget?',
      correct: 'practical and possible to carry out', distractors: ['scheduled for final public review', 'required by state highway statutes', 'approved by local transit riders'],
      visualCue: 'Space + budget check -> practical/possible.', guidedHint: 'Engineers test whether a design can actually work.', ruleTitle: 'Check Word Role in Academic Sentences', ruleBody: 'Feasible means achievable and practical under real constraints.' }),
    makeMc({ id: 'pu12_morph_3', step: 12, strand: 'structural', skillCode: 'pu_greek_geotherm', skillName: 'Greek geo (earth) + therm (heat)', targetWord: 'geothermal',
      prompt: 'Using Greek GEO + THERM, how does a GEOTHERMAL system warm a school?', stimulus: 'geo + therm + -al',
      correct: 'by drawing steady heat from deep underground', distractors: ['by capturing solar heat on flat metal rooftops', 'by circulating warm air from basement boilers', 'by storing summer warmth in rooftop water tanks'],
      visualCue: '[geo = earth] + [therm = heat]', guidedHint: 'Geo appears in geology and geography; therm appears in thermometer and thermal.', ruleTitle: 'Combine Two Greek Roots to Decode STEM Terms', ruleBody: 'Greek combining forms stack cleanly: geo (earth) + therm (heat) = earth-heat.' }),
    makeMc({ id: 'pu12_morph_4', step: 12, strand: 'structural', skillCode: 'pu_greek_hydro', skillName: 'Greek hydro (water)', targetWord: 'hydroelectric',
      prompt: 'What energy source powers a HYDROELECTRIC generator?', stimulus: 'hydro + electric',
      correct: 'moving water turning turbines to make electricity', distractors: ['concentrated sunlight heating glass thermal panels', 'high-pressure steam pumped from underground vents', 'steady coastal winds spinning tall fiberglass blades'],
      visualCue: '[hydro = water] + [electric]', guidedHint: 'Hydro appears in hydrate (add water) and fire hydrant.', ruleTitle: 'Greek Combining Form HYDRO = Water', ruleBody: 'Hydro- signals water in science and engineering terms (hydrology, hydroelectric, dehydrate).' }),
    makeMc({ id: 'pu12_morph_5', step: 12, strand: 'structural', skillCode: 'pu_greek_demo_cracy', skillName: 'Greek demo (people) + cracy (rule)', targetWord: 'democracy',
      prompt: 'In civics, what do Greek DEMO + CRACY mean in DEMOCRACY?', stimulus: 'demo + cracy',
      correct: 'a system of government guided by the people', distractors: ['a system of laws written by hereditary rulers', 'a council appointed solely by regional judges', 'a treaty signed between neighboring provinces'],
      visualCue: '[demo = people] + [cracy = rule]', guidedHint: 'Demo appears in demographics (population data); -cracy means form of rule.', ruleTitle: 'Civics Greek Roots: DEMO + CRACY', ruleBody: 'Demo (people) + cracy (rule) names government guided by the people.' }),
    makeMc({ id: 'pu12_morph_6', step: 12, strand: 'vocabulary', skillCode: 'pu_greek_tele_meter', skillName: 'Greek tele (far) + meter (measure)', targetWord: 'telemetry',
      prompt: 'Using Greek TELE + METR, what does satellite TELEMETRY do?', stimulus: 'tele + metr + -y',
      correct: 'gathers readings remotely and transmits them across distances', distractors: ['magnifies distant landforms using curved optical mirrors', 'calibrates handheld gauges inside an indoor laboratory', 'predicts seasonal rainfall using archived farm journals'],
      visualCue: '[tele = far] + [metr = measure]', guidedHint: 'Tele means distant (telescope, telephone); meter means measure (barometer).', ruleTitle: 'Greek Roots TELE (Far) & METER (Measure)', ruleBody: 'Telemetry sends measurements automatically from distant sensors like weather balloons or satellites.' }),
    makeMc({ id: 'pu12_morph_7', step: 12, strand: 'vocabulary', skillCode: 'pu_greek_photo_syn', skillName: 'Greek photo (light) + graph/syn', targetWord: 'photosynthesis',
      prompt: 'Using Greek PHOTO + SYN + THESIS, what happens in PHOTOSYNTHESIS?', stimulus: 'photo + syn + thesis',
      correct: 'plants use light energy to combine water and carbon dioxide into food', distractors: ['roots absorb dissolved minerals and release stored starch overnight', 'leaves break down stored sugar to release heat during cold months', 'optical instruments combine layered lenses to record clear images'],
      visualCue: '[photo = light] + [syn = together] + [thesis = put]', guidedHint: 'Photo always signals light (photograph, photon, photosynthesis).', ruleTitle: 'Greek Combining Form PHOTO = Light', ruleBody: 'Plants put molecules together using light: photo (light) + synthesis (putting together).' }),
    makeMc({ id: 'pu12_morph_8', step: 12, strand: 'vocabulary', skillCode: 'pu_greek_auto_micro', skillName: 'Greek auto (self) + micro (small)', targetWord: 'autonomous',
      prompt: 'Using Greek AUTO + NOM, an AUTONOMOUS underwater glider:', stimulus: 'auto + nom + -ous',
      correct: 'navigates and collects ocean data on its own without a pilot', distractors: ['follows a fixed towline pulled behind a coastal research ship', 'transmits readings only when tethered to a floating pier buoy', 'requires continuous radio steering from a shoreline control desk'],
      visualCue: '[auto = self] + [nom = rule/control]', guidedHint: 'Auto means self (autobiography, autopilot, autonomous).', ruleTitle: 'Greek Combining Form AUTO = Self', ruleBody: 'Auto- signals self-directed action or operation.' }),
    makeMc({ id: 'pu12_gram_3', step: 12, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_sva_each', skillName: 'Agreement with Indefinite Pronoun Each', targetWord: 'records',
      prompt: 'Choose the verb that agrees with the singular subject "Each".', stimulus: 'Each of the hillside seismographs _____ tiny tremors before dawn.',
      sentenceBefore: 'Each of the hillside seismographs ', sentenceAfter: ' tiny tremors before dawn.',
      correct: 'records', distractors: ['record', 'have recorded', 'are recording'],
      visualCue: 'Subject: [Each] (singular) -> singular verb.', guidedHint: 'Cross out "of the hillside seismographs" — match singular "Each".', ruleTitle: 'Indefinite Pronoun EACH Takes a Singular Verb', ruleBody: 'Even when followed by a plural prepositional phrase, Each/Every stays singular.' }),
    makeMc({ id: 'pu12_gram_4', step: 12, strand: 'fluency', skillCode: 'pu_greek_phon_graph', skillName: 'Precision Clauses with Greek Roots', targetWord: 'barometer',
      prompt: 'Which sentence connects a scientific instrument (Greek baro + meter) to its effect cleanly?', stimulus: 'Clause fluency check',
      correct: 'When the barometer drops rapidly, coastal forecasters alert harbors to approaching low pressure.', distractors: ['When the barometer drops rapidly coastal forecasters, alert harbors to approaching low pressure.', 'When the barometer drops rapidly. Coastal forecasters alert harbors to approaching low pressure.', 'When, the barometer drops rapidly coastal forecasters alert harbors to approaching low pressure.'],
      visualCue: '[When barometer drops], [main clause].', guidedHint: 'Place one comma between the opening When-clause and the main subject.', ruleTitle: 'Clean Punctuation in Cause-Effect Science Clauses', ruleBody: 'A single comma separates an opening When-clause from the independent clause.' }),
    makeMc({ id: 'pu12_gram_5', step: 12, strand: 'fluency', skillCode: 'pu_transition_cause', skillName: 'Cause-Effect Transitions', targetWord: 'therefore',
      prompt: 'Which transition accurately signals a LOGICAL RESULT between these two clauses?', stimulus: 'Wetland reeds slowed the spring flood crest; _____, downtown basements stayed dry.',
      correct: 'therefore', distractors: ['however', 'otherwise', 'for instance'],
      visualCue: 'Slowed flood crest -> dry basements (cause -> effect).', guidedHint: 'Dry basements are the direct result of reeds slowing the flood.', ruleTitle: 'Use THEREFORE / CONSEQUENTLY for Results', ruleBody: 'Choose causal transitions when the second clause is the direct effect of the first.' }),
    makeMc({ id: 'pu12_gram_6', step: 12, strand: 'fluency', skillCode: 'pu_sva_compound_or', skillName: 'Agreement with Neither/Nor', targetWord: 'explains',
      prompt: 'Which sentence follows the closer-subject agreement rule cleanly?', stimulus: 'Subject-verb agreement check',
      correct: 'Neither the broken buoys nor the coastal station explains the sudden salt spike.', distractors: ['Neither the broken buoys nor the coastal station explain the sudden salt spike.', 'Neither the broken buoys nor the coastal station were explaining the sudden salt spike.', 'Neither the broken buoys nor the coastal station are explain the sudden salt spike.'],
      visualCue: 'Closer subject after nor: [coastal station] (singular) -> singular verb.', guidedHint: 'With neither...nor, match the verb to the noun closest to the verb.', ruleTitle: 'Neither/Nor Matches the Closer Subject', ruleBody: 'Look at the noun right after "nor" (station = singular -> explains).' }),
    makeMc({ id: 'pu12_gram_7', step: 12, strand: 'fluency', skillCode: 'pu_greek_path_fluency', skillName: 'Academic Fluency with Greek Root path (feeling)', targetWord: 'empathy',
      prompt: 'Which sentence uses EMPATHY (Greek em- + path = feeling with) with crisp parallel phrasing?', stimulus: 'Academic fluency check',
      correct: 'Community interviews build empathy by listening closely, documenting perspectives, and honoring local history.', distractors: ['Community interviews build empathy by listening closely, to document perspectives, and local history.', 'Community interviews build empathy by listened closely, documenting perspectives, and honored local history.', 'Community interviews build empathy, listening closely and to document perspectives and honor local history.'],
      visualCue: 'listening (-ing), documenting (-ing), honoring (-ing)', guidedHint: 'Check that all three listed actions match the same -ing form.', ruleTitle: 'Keep Series Verbs Parallel for Smooth Flow', ruleBody: 'Matching -ing verb forms keep longer academic sentences clear and effortless to read.' }),
    makeMc({ id: 'pu12_comp_3', step: 12, strand: 'vocabulary', skillCode: 'pu_greek_chron_sync', skillName: 'Greek chron (time) in Context', targetWord: 'synchronize',
      prompt: 'In "Transit engineers SYNCHRONIZE traffic lights along Main Street during rush hour," SYNCHRONIZE means:', stimulus: 'syn- + chron + -ize',
      correct: 'coordinate timing so signals change together smoothly', distractors: ['stagger intersections so drivers pause at every block', 'switch signals to flashing amber during low traffic', 'measure average vehicle speeds across busy corridors'],
      visualCue: '[syn = together] + [chron = time]', guidedHint: 'Syn- (together) + chron (time) literally means put on the same time.', ruleTitle: 'Greek SYN + CHRON = Same Time', ruleBody: 'Synchronize means align multiple actions to happen in coordinated time.' }),
    makeMc({ id: 'pu12_comp_4', step: 12, strand: 'comprehension', skillCode: 'pu_evidence_geotherm', skillName: 'Selecting Quantitative Evidence', targetWord: 'heating',
      prompt: 'Which detail best supports the claim that a school geothermal loop lowers winter fuel spending?', stimulus: 'Claim: Geothermal ground loops reduce winter heating costs for schools.',
      correct: 'Three winters of utility bills showed a 42 percent drop in natural-gas purchases.', distractors: ['Underground geothermal pipes run six feet beneath the athletic field.', 'Earth science classes toured the boiler room during an autumn unit.', 'Average winter temperatures stayed near seasonal highs across the county.'],
      visualCue: '42% drop in fuel bills across 3 winters = direct proof.', guidedHint: 'Pick the fact that directly measures winter heating costs.', ruleTitle: 'Match Evidence Directly to the Claim Variable', ruleBody: 'A cost claim requires financial or usage measurements, not background facts.' }),
    makeMc({ id: 'pu12_comp_5', step: 12, strand: 'comprehension', skillCode: 'pu_evidence_micro', skillName: 'Distinguishing Relevant Evidence', targetWord: 'microorganism',
      prompt: 'Which fact from a lab brief explains WHY compost piles grow warm inside?', stimulus: 'Claim: Living microorganisms generate heat while breaking down cafeteria food scraps.',
      correct: 'Microscopic bacteria release thermal energy as they digest plant fibers inside the pile.', distractors: ['Dark plastic compost bins absorb direct afternoon sunlight behind school kitchens.', 'Custodians turn layered leaves and food scraps twice a week with pitchforks.', 'Cafeteria staff weigh sorted fruit peels separately from paper lunch trays.'],
      visualCue: 'Bacteria digesting fibers -> thermal energy released.', guidedHint: 'Look for the sentence showing living microorganisms creating heat.', ruleTitle: 'Link Claim Mechanism to Supporting Evidence', ruleBody: 'Strong scientific evidence explains the exact cause named in the claim.' }),
    makeMc({ id: 'pu12_comp_6', step: 12, strand: 'comprehension', skillCode: 'pu_compare_details_12', skillName: 'Comparing Two Facts in Text', targetWord: 'compare',
      prompt: 'Based on the excerpt, how do tidal turbines differ from rooftop solar panels?', stimulus: 'Rooftop solar arrays peak on bright summer afternoons but pause overnight. Underwater tidal turbines produce less power at slack tide, yet astronomers can forecast tidal currents decades ahead regardless of cloud cover.',
      correct: 'Tidal output stays predictable through clouds, while solar depends on daytime sun.', distractors: ['Solar arrays operate steadily overnight, whereas tidal turbines run only at noon.', 'Tidal turbines require bright afternoon skies, while solar panels ignore clouds.', 'Both technologies generate constant power without pauses across the full day.'],
      visualCue: 'Solar = daytime sun; Tidal = predictable regardless of clouds.', guidedHint: 'Contrast what each sentence says about clouds and predictability.', ruleTitle: 'Track Contrast Signals (Yet, While, Unlike)', ruleBody: 'Words like "yet" and "but" highlight exact points of comparison between two topics.' }),
    makeMc({ id: 'pu12_comp_7', step: 12, strand: 'comprehension', skillCode: 'pu_vocab_mitigate', skillName: 'Using Evidence to Define Tier-2 Words', targetWord: 'mitigate',
      prompt: 'In "Planting willow buffers along riverbanks helps MITIGATE spring erosion," what does MITIGATE mean?', stimulus: 'Dense willow roots hold soil in place so flooding washes away far less dirt.',
      correct: 'make less severe or reduce the harm of', distractors: ['accelerate or widen the effects of', 'monitor closely from seasonal surveys', 'postpone until drier weather returns'],
      visualCue: 'Hold soil -> washes away far less dirt -> reduce harm.', guidedHint: 'Look at the result: far less dirt is washed away.', ruleTitle: 'Use Outcome Clues for Tier-2 Verbs', ruleBody: 'Mitigate means lessen the severity of a problem without claiming it disappears completely.' }),

    // Step 13 (Builder I — Complex Syntax, Clause Architecture, Academic Transitions & Greek Morphemes)
    makeMc({ id: 'pu13_morph_1', step: 13, strand: 'structural', skillCode: 'pu_greek_chron', skillName: 'Greek root chron (time)', targetWord: 'chronological',
      prompt: 'What does presenting historical events in CHRONOLOGICAL order mean?', stimulus: 'chron + log + -ical',
      correct: 'arranged in time sequence from earliest to latest', distractors: ['sorted alphabetically by primary source author', 'grouped regionally by geographic latitude', 'ranked by total length of surviving records'],
      visualCue: '[chron = time]', guidedHint: 'Chron appears in chronicle and synchronize (same time).', ruleTitle: 'Greek Root CHRON = Time', ruleBody: 'Chronological order follows time from first event to last.' }),
    makeMc({ id: 'pu13_morph_2', step: 13, strand: 'vocabulary', skillCode: 'pu_greek_geo_bio', skillName: 'Greek Combining Forms', targetWord: 'biodegradable',
      prompt: 'Using Greek BIO + DEGRADE, a BIODEGRADABLE cup:', stimulus: 'bio + degrad + -able',
      correct: 'can be broken down naturally by living organisms', distractors: ['remains intact inside landfills for centuries', 'resists corrosion during high-heat sterilizing', 'requires mechanical shredding before recycling'],
      visualCue: '[bio = life] + [degrade = break down] + [-able]', guidedHint: 'Combine life + break down + able to be.', ruleTitle: 'Decode Science Words with Greek Parts', ruleBody: 'Greek combining forms unlock dozens of STEM terms at once.' }),
    makeMc({ id: 'pu13_gram_1', step: 13, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_subordinate_cause', skillName: 'Subordinating Conjunctions', targetWord: 'Because',
      prompt: 'Choose the conjunction that shows CAUSE and EFFECT clearly.', stimulus: '_____ tidal marshes absorb wave energy, coastal roads flood less during storms.',
      sentenceBefore: '', sentenceAfter: ' tidal marshes absorb wave energy, coastal roads flood less during storms.',
      correct: 'Because', distractors: ['Unless', 'Although', 'Whereas'],
      visualCue: 'Cause (absorb energy) -> Effect (less flooding).', guidedHint: 'Marsh absorption directly causes reduced road flooding.', ruleTitle: 'Subordinating Conjunctions Signal Relationships', ruleBody: 'Because signals cause; although/whereas signal contrast.' }),
    makeMc({ id: 'pu13_gram_2', step: 13, strand: 'fluency', skillCode: 'pu_modifier_clarity', skillName: 'Clear Modifiers', targetWord: 'walking',
      prompt: 'Which revision eliminates the dangling modifier?', stimulus: 'Original: Walking past the pier, the lighthouse beacon flashed brightly.',
      correct: 'Walking past the pier, our class saw the lighthouse beacon flash brightly.', distractors: ['Walking past the pier, the bright beacon flashed steadily across the bay.', 'Past the pier walking, the tall lighthouse flashed brightly toward shore.', 'The lighthouse beacon, walking past the pier, flashed brightly at dusk.'],
      visualCue: 'The person walking MUST come right after the comma.', guidedHint: 'A lighthouse cannot walk — put "our class" right after the comma.', ruleTitle: 'Place the True Subject After an Opening Phrase', ruleBody: 'Make sure the noun right after the comma is the one performing the opening action.' }),
    makeMc({ id: 'pu13_comp_1', step: 13, strand: 'comprehension', skillCode: 'pu_inference', skillName: 'Evidence-Based Inference', targetWord: 'inference',
      prompt: 'What can a reader reasonably infer from this observation?', stimulus: 'After the library extended weekday hours until 8 p.m., evening bus ridership on Route 4 rose 28% and study-room reservations doubled.',
      correct: 'Students and residents actively used the extra evening library hours.', distractors: ['Bus Route 4 shifted all weekend trips onto weekday evening routes.', 'The library replaced print collections with quiet evening study rooms.', 'Daytime study rooms saw sharply lower attendance after the schedule shift.'],
      visualCue: 'Later hours -> +28% evening bus riders & 2x reservations.', guidedHint: 'Stick strictly to what the data directly implies.', ruleTitle: 'Ground Every Inference in Text Clues', ruleBody: 'Valid inferences bridge explicit facts without inventing unsupported claims.' }),
    makeMc({ id: 'pu13_comp_2', step: 13, strand: 'vocabulary', skillCode: 'pu_vocab_resilient', skillName: 'Tier-2 Vocabulary (Resilient)', targetWord: 'resilient',
      prompt: 'In "Native dune grass creates a RESILIENT shoreline after winter storms," RESILIENT means:', stimulus: 'Dune grass traps sand and recovers rapidly after storm surges.',
      correct: 'able to recover quickly after stress or damage', distractors: ['permanently rigid against shifting ocean tides', 'dependent on concrete walls during high waves', 'difficult to survey after seasonal wind shifts'],
      visualCue: 'Recovers rapidly after storm surges -> resilient.', guidedHint: 'Notice the phrase "recovers rapidly" in the context sentence.', ruleTitle: 'Verify Shades of Meaning in Context', ruleBody: 'Resilient emphasizes bouncing back and adapting, not being unbreakable.' }),
    makeMc({ id: 'pu13_morph_3', step: 13, strand: 'structural', skillCode: 'pu_appositive_pair', skillName: 'Nonessential Appositive Commas', targetWord: 'hydrologist',
      prompt: 'Which sentence encloses the nonessential appositive phrase cleanly with paired commas?', stimulus: 'Appositive punctuation check',
      correct: 'Dr. Rivera, a coastal hydrologist, mapped groundwater recharge across three counties.', distractors: ['Dr. Rivera, a coastal hydrologist mapped groundwater recharge across three counties.', 'Dr. Rivera a coastal hydrologist, mapped groundwater recharge across three counties.', 'Dr. Rivera a coastal, hydrologist mapped groundwater recharge across three counties.'],
      visualCue: 'Name, [extra noun description], verb...', guidedHint: 'An appositive renaming a specific person needs BOTH an opening and closing comma.', ruleTitle: 'Frame Nonessential Appositives with Two Commas', ruleBody: 'If you can lift the renaming phrase out without losing who the subject is, set it off with commas on both sides.' }),
    makeMc({ id: 'pu13_morph_4', step: 13, strand: 'structural', skillCode: 'pu_relative_which_that', skillName: 'Relative Clauses: Restrictive vs Nonrestrictive', targetWord: 'which',
      prompt: 'Which sentence punctuates a nonessential "which" relative clause accurately?', stimulus: 'Relative clause check',
      correct: 'The cedar footbridge, which opened in 1998, connects both halves of the marsh trail.', distractors: ['The cedar footbridge which opened in 1998, connects both halves of the marsh trail.', 'The cedar footbridge, which opened in 1998 connects both halves of the marsh trail.', 'The cedar footbridge, that opened in 1998, connects both halves of the marsh trail.'],
      visualCue: 'Noun, [which extra detail], verb...', guidedHint: 'Nonessential "which" clauses take commas on both ends; essential "that" clauses take no commas.', ruleTitle: 'Set Off Nonessential WHICH Clauses with Commas', ruleBody: 'Use commas around a "which" clause that adds bonus context rather than defining which item you mean.' }),
    makeMc({ id: 'pu13_morph_5', step: 13, strand: 'structural', skillCode: 'pu_semicolon_vs_colon', skillName: 'Semicolon vs Colon Architecture', targetWord: 'semicolon',
      prompt: 'Why is a SEMICOLON (not a colon) the right punctuation mark in this sentence?', stimulus: 'The northern ridge catches heavy snow; the southern valley remains green into December.',
      correct: 'It joins two closely related independent clauses of equal weight', distractors: ['It introduces a formal explanation of the northern ridge climate', 'It separates an introductory dependent clause from a main verb', 'It marks an interrupting appositive phrase inside one clause'],
      visualCue: '[Complete Clause A]; [Related Complete Clause B].', guidedHint: 'Test both sides: each half can stand as a full sentence on its own.', ruleTitle: 'Semicolons Balance Equal Independent Clauses', ruleBody: 'Use a semicolon between two independent clauses; reserve colons for introducing lists or explanations.' }),
    makeMc({ id: 'pu13_morph_6', step: 13, strand: 'vocabulary', skillCode: 'pu_subordinate_provided', skillName: 'Conditional Subordinator (Provided That)', targetWord: 'provided that',
      prompt: 'In "The robotics lab stays open until five PROVIDED THAT a faculty mentor is present," PROVIDED THAT signals:', stimulus: 'Main outcome + necessary condition',
      correct: 'a required condition that must hold for the outcome to apply', distractors: ['a historical example illustrating how the lab ran last term', 'a direct contrast between afternoon clubs and evening labs', 'a chronological step occurring after the lab closes at five'],
      visualCue: 'Outcome + [provided that = on the condition that] + requirement.', guidedHint: 'Try replacing "provided that" with "only if".', ruleTitle: 'Academic Conditionals: PROVIDED THAT', ruleBody: 'Provided that introduces an essential condition in policies, contracts, and science writing.' }),
    makeMc({ id: 'pu13_morph_7', step: 13, strand: 'vocabulary', skillCode: 'pu_greek_cartography', skillName: 'Greek graph (write/draw) in Academic Words', targetWord: 'cartography',
      prompt: 'Using Greek GRAPH, what field does CARTOGRAPHY describe?', stimulus: 'carto + graph + -y',
      correct: 'the science and craft of designing accurate maps', distractors: ['the analysis of spoken sound patterns in poetry', 'the study of historic shipping contracts and logs', 'the measurement of daily barometric wind shifts'],
      visualCue: '[carto = chart/map] + [graph = draw/write]', guidedHint: 'Root graph appears in geography, biography, seismograph, and infographic.', ruleTitle: 'Greek Root GRAPH = Write, Draw, or Record', ruleBody: 'Graph/gram unlocks academic vocabulary across geography, earth science, and media.' }),
    makeMc({ id: 'pu13_morph_8', step: 13, strand: 'vocabulary', skillCode: 'pu_greek_thermodyn', skillName: 'Greek logy / thermo in Context', targetWord: 'hydrology',
      prompt: 'Using Greek HYDRO + LOGY, what does a county HYDROLOGY report examine?', stimulus: 'hydro + logy',
      correct: 'how water moves and collects across streams and aquifers', distractors: ['how heat transfers through layered atmospheric currents', 'how coastal rock strata formed during ancient glaciation', 'how seasonal rainfall shifts plant germination schedules'],
      visualCue: '[hydro = water] + [logy = study of]', guidedHint: 'Combine hydro (water) with -logy (scientific study of).', ruleTitle: 'Greek Suffix -LOGY = Systematic Study Of', ruleBody: '-logy turns Greek roots into scientific disciplines (biology, geology, hydrology, chronology).' }),
    makeMc({ id: 'pu13_gram_3', step: 13, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_transition_whereas', skillName: 'Contrast Subordinator (Whereas)', targetWord: 'Whereas',
      prompt: 'Choose the subordinating conjunction that builds a direct side-by-side comparison.', stimulus: '_____ deciduous oaks shed leaves in autumn, eastern white pines retain green needles through winter.',
      sentenceBefore: '', sentenceAfter: ' deciduous oaks shed leaves in autumn, eastern white pines retain green needles through winter.',
      correct: 'Whereas', distractors: ['Because', 'Provided that', 'Therefore'],
      visualCue: '[Contrast subordinator + Trait A], [Contrasting Trait B].', guidedHint: 'Oaks shedding leaves vs pines keeping needles is a direct contrast — pick the subordinator for a side-by-side comparison.', ruleTitle: 'Use WHEREAS for Side-by-Side Contrasts', ruleBody: 'Whereas opens a dependent clause comparing two distinct traits cleanly.' }),
    makeMc({ id: 'pu13_gram_4', step: 13, strand: 'fluency', skillCode: 'pu_participial_clarity', skillName: 'Eliminating Dangling Participial Phrases', targetWord: 'analyzing',
      prompt: 'Which revision places the correct actor after the opening participial phrase?', stimulus: 'Original: Analyzing twenty years of buoy logs, the warming trend appeared unmistakable.',
      correct: 'Analyzing twenty years of buoy logs, oceanographers identified an unmistakable warming trend.', distractors: ['Analyzing twenty years of buoy logs, the warming trend became unmistakably clear to readers.', 'The warming trend, analyzing twenty years of buoy logs, appeared unmistakable to researchers.', 'Analyzing twenty years, of buoy logs the warming trend appeared unmistakable across stations.'],
      visualCue: 'Who was analyzing? Place the human researchers right after the comma.', guidedHint: 'A warming trend cannot analyze logs; name the human researchers right after the comma.', ruleTitle: 'Match Opening -ING Phrases to Their True Actor', ruleBody: 'Prevent dangling modifiers by putting the person or group doing the -ing action right after the comma.' }),
    makeMc({ id: 'pu13_gram_5', step: 13, strand: 'fluency', skillCode: 'pu_comma_splice_fix', skillName: 'Eliminating Comma Splices', targetWord: 'nevertheless',
      prompt: 'Which sentence eliminates the comma splice while keeping the concessive meaning?', stimulus: 'Splice: The bridge sensor lost battery power at noon, nevertheless, backup gauges recorded the afternoon tide.',
      correct: 'The bridge sensor lost battery power at noon; nevertheless, backup gauges recorded the afternoon tide.', distractors: ['The bridge sensor lost battery power at noon, nevertheless backup gauges recorded the afternoon tide.', 'The bridge sensor lost battery power at noon nevertheless, backup gauges recorded the afternoon tide.', 'The bridge sensor lost battery power, at noon; nevertheless backup gauges recorded the afternoon tide.'],
      visualCue: '[Clause 1]; nevertheless, [Clause 2].', guidedHint: 'Conjunctive adverbs like nevertheless need a semicolon (or period) before them and a comma after.', ruleTitle: 'Fix Comma Splices with Semicolon + Transition + Comma', ruleBody: 'A comma alone cannot join two independent clauses before however, therefore, or nevertheless.' }),
    makeMc({ id: 'pu13_gram_6', step: 13, strand: 'fluency', skillCode: 'pu_colon_list_clause', skillName: 'Using a Colon After a Complete Clause', targetWord: 'three',
      prompt: 'Which sentence uses a colon accurately to introduce a three-item list?', stimulus: 'Colon punctuation check',
      correct: 'The field kit holds three essentials: a compass, a waterproof notebook, and a hand lens.', distractors: ['The field kit holds: a compass, a waterproof notebook, and a hand lens.', 'The field kit holds essentials such as: a compass, a waterproof notebook, and a hand lens.', 'The field kit includes: a compass, a waterproof notebook, and a hand lens.'],
      visualCue: '[Complete clause ending in "essentials"]: list.', guidedHint: 'Stop right before the colon and test if the left side is a complete sentence.', ruleTitle: 'Complete Independent Clause Before a Colon', ruleBody: 'Never drop a colon directly after a verb like "holds" or "includes" — complete the clause first.' }),
    makeMc({ id: 'pu13_gram_7', step: 13, strand: 'fluency', skillCode: 'pu_misplaced_modifier', skillName: 'Fixing Misplaced Modifiers', targetWord: 'only',
      prompt: 'Which sentence places the modifying phrase closest to the noun it actually describes?', stimulus: 'Modifier placement check',
      correct: 'Students examined granite samples with tiny quartz crystals under the microscope.', distractors: ['Students examined granite samples under the microscope with tiny quartz crystals.', 'Under the microscope students with tiny quartz crystals examined granite samples.', 'With tiny quartz crystals, students examined granite samples under the microscope.'],
      visualCue: '[granite samples] + [with tiny quartz crystals]', guidedHint: 'The quartz crystals are inside the granite samples, not inside the students or microscope.', ruleTitle: 'Keep Modifiers Next to the Word They Describe', ruleBody: 'Placing descriptive phrases beside the wrong noun creates accidental humor or confusion.' }),
    makeMc({ id: 'pu13_comp_3', step: 13, strand: 'vocabulary', skillCode: 'pu_transition_consequently', skillName: 'Academic Transition (Consequently)', targetWord: 'consequently',
      prompt: 'In "Road salt leached into the shallow well; CONSEQUENTLY, the town switched to sand traction," CONSEQUENTLY means:', stimulus: 'Cause -> logical consequence',
      correct: 'as a direct result of the earlier fact', distractors: ['in spite of the earlier observation', 'at the same time as an unrelated trend', 'as an exception to the earlier rule'],
      visualCue: 'con- (with) + sequ (follow) -> what follows as a result.', guidedHint: 'Notice root sequ (follow), as in sequence and consequence.', ruleTitle: 'Latin Root SEQU = Follow (Consequently)', ruleBody: 'Consequently signals that the second clause follows directly as an effect of the first.' }),
    makeMc({ id: 'pu13_comp_4', step: 13, strand: 'comprehension', skillCode: 'pu_inference_architecture', skillName: 'Inferring Design Purpose', targetWord: 'ventilation',
      prompt: 'What can a reader infer about older brick schools described below?', stimulus: 'Before air conditioning existed, architects gave brick schoolhouses twelve-foot ceilings and tall transom windows above hallway doors. Warm air rose above desk level while cross-breezes pulled cooler shaded air through the rooms.',
      correct: 'Architects used building geometry to keep classrooms cooler without electric cooling.', distractors: ['Builders added twelve-foot ceilings mainly to maximize natural winter sunlight.', 'Transom windows above doors were installed primarily to reduce hallway echoes.', 'Brick walls trapped excess indoor heat and prevented shaded breezes from entering.'],
      visualCue: 'High ceilings + transoms -> rising warm air + cross-breezes.', guidedHint: 'Infer the design goal that connects every architectural detail.', ruleTitle: 'Infer Purpose from Functional Details', ruleBody: 'When multiple physical features work toward one outcome, infer the designer\'s underlying goal.' }),
    makeMc({ id: 'pu13_comp_5', step: 13, strand: 'comprehension', skillCode: 'pu_inference_ecology', skillName: 'Inferring Ecological Impact', targetWord: 'beaver',
      prompt: 'What is the most reasonable inference from this watershed study?', stimulus: 'In two dry mountain valleys where beavers rebuilt willow dams, satellite images showed green meadow strips staying moist six weeks longer into August than in neighboring dam-free valleys.',
      correct: 'Beaver dams slow runoff and retain groundwater that sustains plants in late summer.', distractors: ['Neighboring dam-free valleys received significantly less spring snowmelt overall.', 'Willow dams kept mountain streams cooler solely during winter snowstorms.', 'Satellite surveys showed green meadow strips drying faster beside rebuilt dams.'],
      visualCue: 'Rebuilt dams -> meadows moist 6 weeks longer.', guidedHint: 'Connect the presence of dams to the six extra weeks of soil moisture.', ruleTitle: 'Compare Control and Change Groups to Infer Cause', ruleBody: 'Comparing valleys with dams against dam-free valleys isolates the ecological effect.' }),
    makeMc({ id: 'pu13_comp_6', step: 13, strand: 'comprehension', skillCode: 'pu_clause_meaning_shift', skillName: 'How Syntax Shifts Meaning', targetWord: 'unless',
      prompt: 'How does changing "Because" to "Unless" alter the meaning of this sentence?', stimulus: 'A: Because the culvert stays clear, trout reach upstream pools.  B: Unless the culvert stays clear, trout cannot reach upstream pools.',
      correct: 'Sentence A states a current cause; Sentence B states a condition preventing failure.', distractors: ['Sentence A describes past trout migration; Sentence B predicts winter migration.', 'Sentence A contrasts two river habitats; Sentence B explains why culverts clog.', 'Both sentences state the same factual cause using slightly different tone.'],
      visualCue: 'Because = actual cause; Unless = if not (conditional warning).', guidedHint: 'Read "unless" as "except if / if not".', ruleTitle: 'Subordinators Control Logical Meaning', ruleBody: 'Swapping one subordinating conjunction shifts a statement from explanation to condition or contrast.' }),
    makeMc({ id: 'pu13_comp_7', step: 13, strand: 'comprehension', skillCode: 'pu_inference_civic', skillName: 'Inference from Civic Data', targetWord: 'ridership',
      prompt: 'Which inference is best supported by this transit summary?', stimulus: 'When the town added covered bike racks beside three commuter rail stops, morning bike-and-ride counts rose 64 percent even on rainy weekdays.',
      correct: 'Weather protection for parked bikes encouraged commuters to bike more consistently.', distractors: ['Commuter rail schedules added express morning trains during rainy weekdays.', 'Most downtown commuters replaced weekday rail trips with longer bicycle commutes.', 'Uncovered bike racks were removed from every neighborhood park across town.'],
      visualCue: 'Covered racks -> +64% bike commuters even on rainy days.', guidedHint: 'Pay close attention to the phrase "even on rainy weekdays".', ruleTitle: 'Use Specific Qualifiers to Pinpoint Inferences', ruleBody: 'Qualifying phrases like "even on rainy weekdays" reveal the exact factor driving a change.' }),

    // Step 14 (Builder II — Evidence, Claims, Counterarguments, Source Credibility & Informational Reasoning)
    makeMc({ id: 'pu14_morph_1', step: 14, strand: 'structural', skillCode: 'pu_suffix_tion_ity', skillName: 'Nominalization Suffixes', targetWord: 'clarification',
      prompt: 'Adding suffix -ATION to CLARIFY changes the verb into a noun meaning:', stimulus: 'clarify (verb) -> clarification (noun)',
      correct: 'the act or result of making something clearer', distractors: ['a person assigned to review technical notes', 'a past-tense verb showing completed revision', 'an adjective describing clear prose structure'],
      visualCue: 'verb + -ation -> noun (process/result)', guidedHint: 'Think of explain -> explanation and inform -> information.', ruleTitle: 'Derivational Suffixes Shift Part of Speech', ruleBody: '-ation / -tion turns action verbs into abstract academic nouns.' }),
    makeMc({ id: 'pu14_morph_2', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_significant', skillName: 'Academic Register (Significant)', targetWord: 'significant',
      prompt: 'In a science report, "a SIGNIFICANT temperature drop" specifically indicates a drop that is:', stimulus: 'Data showed a 9-degree drop in twenty minutes.',
      correct: 'large enough to matter and be meaningful', distractors: ['recorded automatically by digital gauges', 'predicted accurately before the storm hit', 'consistent with typical daily fluctuations'],
      visualCue: 'sign (mark) + -ificant -> notable / meaningful.', guidedHint: 'In academic writing, significant means notable and meaningful.', ruleTitle: 'Academic Meaning of SIGNIFICANT', ruleBody: 'In research and essays, significant means meaningful and worth noting.' }),
    makeMc({ id: 'pu14_gram_1', step: 14, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_cohesion_concession', skillName: 'Concessive Cohesion', targetWord: 'Nevertheless',
      prompt: 'Select the transition that acknowledges a challenge before stating a positive outcome.', stimulus: 'The survey took three extra weeks to translate into six languages. _____, family participation reached an all-time high.',
      sentenceBefore: 'The survey took three extra weeks to translate into six languages. ', sentenceAfter: ', family participation reached an all-time high.',
      correct: 'Nevertheless', distractors: ['Consequently', 'Specifically', 'Furthermore'],
      visualCue: 'Extra time (challenge) -> record participation (positive contrast).', guidedHint: 'Pick the concessive transition meaning "even so" or "in spite of that" to bridge a challenge and a positive result.', ruleTitle: 'Concessive Transitions Bridge Tension', ruleBody: 'Nevertheless and Nonetheless concede an obstacle while highlighting a contrasting result.' }),
    makeMc({ id: 'pu14_gram_2', step: 14, strand: 'fluency', skillCode: 'pu_parallelism', skillName: 'Parallel Academic Fluency', targetWord: 'analyzing',
      prompt: 'Which sentence uses clean parallel structure?', stimulus: 'Parallelism fluency check',
      correct: 'The lab team excels at measuring rainfall, graphing trends, and comparing sites.', distractors: ['The lab team excels at measuring rainfall, to graph trends, and site comparisons.', 'The lab team excels at measuring rainfall, graphed trends, and comparing sites.', 'The lab team excels at to measure rainfall, graphing trends, and compare sites.'],
      visualCue: 'measuring (-ing), graphing (-ing), comparing (-ing)', guidedHint: 'Match the grammatical form of every item in a list.', ruleTitle: 'Keep Series Items Parallel', ruleBody: 'Matching -ing gerunds (measuring, graphing, comparing) makes academic prose smooth.' }),
    makeMc({ id: 'pu14_comp_1', step: 14, strand: 'comprehension', skillCode: 'pu_author_purpose', skillName: 'Author Craft & Purpose', targetWord: 'objective',
      prompt: 'Why does the author cite both costs and benefits of electric school buses?', stimulus: 'While electric buses require higher initial charging infrastructure, districts report lower routine maintenance and quieter rides along residential streets.',
      correct: 'To present a balanced, evidence-based overview rather than one-sided persuasion', distractors: ['To argue that higher charging costs outweigh any long-term maintenance savings', 'To urge districts to delay electric bus adoption until infrastructure prices fall', 'To highlight quieter residential streets as the sole reason for fleet upgrades'],
      visualCue: 'Initial cost + lower maintenance = balanced analysis.', guidedHint: 'Notice how both sides are presented calmly with concrete facts.', ruleTitle: 'Analyze Author Craft & Tone', ruleBody: 'Including trade-offs alongside benefits builds credibility and balanced reasoning.' }),
    makeMc({ id: 'pu14_comp_2', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_interpret', skillName: 'Tier-2 Vocabulary (Interpret)', targetWord: 'interpret',
      prompt: 'When a prompt asks you to INTERPRET a graph, you must:', stimulus: 'Explain what the plotted numbers mean in relation to the question.',
      correct: 'explain the meaning and patterns shown by the data', distractors: ['restate every axis label and unit without commentary', 'reorganize the plotted values into alphabetical order', 'collect new field measurements to replace the chart'],
      visualCue: 'Interpret = make meaning from evidence.', guidedHint: 'Interpreting goes beyond copying numbers to explaining what they show.', ruleTitle: 'Command Verbs in Academic Prompts', ruleBody: 'Interpret means explain the significance and pattern behind evidence.' }),
    makeMc({ id: 'pu14_morph_3', step: 14, strand: 'structural', skillCode: 'pu_morph_credibility', skillName: 'Latin Root cred (believe) + -ibility', targetWord: 'credibility',
      prompt: 'Using Latin root CRED + suffix -IBILITY, what does a source\'s CREDIBILITY measure?', stimulus: 'cred + -ible + -ity',
      correct: 'how believable and well-supported by verifiable evidence it is', distractors: ['how broadly the report has been circulated across social media', 'how recently an editor updated the article headline and layout', 'how strongly the writer argues in favor of one policy position'],
      visualCue: '[cred = believe] + [-ibility = quality of being]', guidedHint: 'Root cred also appears in credible, credit, and credentials.', ruleTitle: 'Latin Root CRED = Believe (Credibility)', ruleBody: 'Evaluating credibility means checking author expertise, methods, and verifiable evidence.' }),
    makeMc({ id: 'pu14_morph_4', step: 14, strand: 'structural', skillCode: 'pu_morph_substantiate', skillName: 'Latin Root stant (stand) in Argument', targetWord: 'substantiate',
      prompt: 'In "The committee asked each speaker to SUBSTANTIATE budget claims with line-item receipts," SUBSTANTIATE means:', stimulus: 'sub- + stant + -iate',
      correct: 'back up a claim with solid supporting proof', distractors: ['condense a detailed proposal into brief points', 'restate a contested claim in stronger wording', 'postpone a budget vote for further committee review'],
      visualCue: '[sub = under] + [stant = stand] -> give solid footing.', guidedHint: 'Receipts give the budget claim firm evidence to stand on.', ruleTitle: 'Argument Verb: SUBSTANTIATE', ruleBody: 'Substantiate means support a claim with concrete, verifiable evidence.' }),
    makeMc({ id: 'pu14_morph_5', step: 14, strand: 'structural', skillCode: 'pu_morph_rebuttal', skillName: 'Word Parts in Counterarguments', targetWord: 'rebuttal',
      prompt: 'In an academic essay, what job does a REBUTTAL perform right after a counterclaim?', stimulus: 'Claim -> Counterclaim -> Rebuttal',
      correct: 'answers the opposing view directly with stronger reasoning or evidence', distractors: ['restates the opening thesis sentence without addressing the objection', 'concedes that the opposing viewpoint invalidates the main argument', 'introduces background definitions before stating the writer\'s position'],
      visualCue: 'Counterclaim (other side) -> Rebuttal (reasoned reply).', guidedHint: 'A rebuttal addresses the specific objection instead of ignoring it.', ruleTitle: 'Counterclaim and Rebuttal Structure', ruleBody: 'Strong arguments name a fair counterclaim and answer it calmly with targeted evidence.' }),
    makeMc({ id: 'pu14_morph_6', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_anecdotal', skillName: 'Empirical vs Anecdotal Evidence', targetWord: 'anecdotal',
      prompt: 'Why is a single personal story classified as ANECDOTAL evidence rather than systematic data?', stimulus: 'Anecdote = one individual account or story.',
      correct: 'It reflects one isolated experience rather than a measured sample', distractors: ['It relies on technical percentages rather than plain prose summary', 'It comes from a written interview rather than a laboratory device', 'It summarizes observations collected across several independent teams'],
      visualCue: 'Anecdotal = one story; Empirical = systematic measurement.', guidedHint: 'One person\'s story can illustrate an issue, yet it cannot prove a broad trend alone.', ruleTitle: 'Distinguish Anecdotal Stories from Systematic Data', ruleBody: 'Anecdotal evidence illustrates human experience but cannot replace measured samples for broad claims.' }),
    makeMc({ id: 'pu14_morph_7', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_consensus', skillName: 'Latin con- (together) + sens (feel/think)', targetWord: 'consensus',
      prompt: 'Using CON- + SENS, what is a scientific CONSENSUS?', stimulus: 'con- + sens',
      correct: 'broad agreement reached across independent studies and researchers', distractors: ['an initial hypothesis proposed before field trials begin', 'a formal debate held between two competing lab teams', 'a single landmark study awaiting outside replication'],
      visualCue: '[con = together] + [sens = judgment]', guidedHint: 'Consensus grows when many separate lines of evidence point the same way.', ruleTitle: 'Academic Term: CONSENSUS', ruleBody: 'Consensus reflects widespread agreement grounded in converging evidence, not unanimous guesswork.' }),
    makeMc({ id: 'pu14_morph_8', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_discrepancy', skillName: 'Tier-2 Evidence Term (Discrepancy)', targetWord: 'discrepancy',
      prompt: 'In "Auditors spotted a DISCREPANCY between the attendance sheet and cafeteria meal counts," DISCREPANCY means:', stimulus: 'Two records that ought to match do not align.',
      correct: 'an unexpected mismatch or difference between two sets of facts', distractors: ['an exact correspondence confirmed across two separate ledgers', 'a scheduled adjustment recorded at the close of each quarter', 'a shared total combining two overlapping school databases'],
      visualCue: 'dis- (apart) + crep (sound) -> out of tune / mismatch.', guidedHint: 'Look at the two records being compared: attendance vs meal counts.', ruleTitle: 'Evidence Vocabulary: DISCREPANCY', ruleBody: 'A discrepancy signals a gap or mismatch between two claims or datasets that requires checking.' }),
    makeMc({ id: 'pu14_gram_3', step: 14, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_rebuttal_transition', skillName: 'Signaling a Counterclaim Pivot', targetWord: 'Conversely',
      prompt: 'Choose the transition that pivots cleanly to an opposing piece of evidence.', stimulus: 'Supporters point out that longer bus loops reach rural cul-de-sacs. _____, commuters on the main corridor report ten-minute delays.',
      sentenceBefore: 'Supporters point out that longer bus loops reach rural cul-de-sacs. ', sentenceAfter: ', commuters on the main corridor report ten-minute delays.',
      correct: 'Conversely', distractors: ['Similarly', 'Accordingly', 'For example'],
      visualCue: 'Benefit for cul-de-sacs <-> Delay for main corridor.', guidedHint: 'Choose the transition that signals the flip side or opposite perspective rather than similarity or example.', ruleTitle: 'Use CONVERSELY to Pivot Between Opposing Evidence', ruleBody: 'Conversely introduces a contrasting perspective cleanly in formal argument writing.' }),
    makeMc({ id: 'pu14_gram_4', step: 14, strand: 'fluency', skillCode: 'pu_counterclaim_frame', skillName: 'Fluent Counterclaim Framing', targetWord: 'Although',
      prompt: 'Which sentence integrates a counterclaim and rebuttal in one balanced sentence?', stimulus: 'Counterclaim fluency check',
      correct: 'Although installing LED streetlamps requires upfront capital, municipal records show energy savings repay costs within three years.', distractors: ['Installing LED streetlamps requires upfront capital, therefore municipal records show energy savings repay costs within three years.', 'Although installing LED streetlamps requires upfront capital. Municipal records show energy savings repay costs within three years.', 'Installing LED streetlamps requires upfront capital, yet municipal records never address long-term energy savings across towns.'],
      visualCue: '[Although counterclaim], [evidence-backed rebuttal].', guidedHint: 'Look for calm tone, complete syntax, and concrete evidence answering the cost concern.', ruleTitle: 'Frame Counterclaims Respectfully with Evidence', ruleBody: 'Conceding a real concern before presenting measured evidence makes an argument stronger.' }),
    makeMc({ id: 'pu14_gram_5', step: 14, strand: 'fluency', skillCode: 'pu_parallel_argument', skillName: 'Parallel Criteria Lists', targetWord: 'verify',
      prompt: 'Which sentence lists source-evaluation steps in crisp parallel form?', stimulus: 'Parallelism fluency check',
      correct: 'Careful media readers check author credentials, verify cited data, and compare independent reports.', distractors: ['Careful media readers check author credentials, verifying cited data, and to compare independent reports.', 'Careful media readers checking author credentials, verify cited data, and independent report comparisons.', 'Careful media readers check author credentials, cited data verification, and comparing independent reports.'],
      visualCue: '[check ...], [verify ...], and [compare ...]', guidedHint: 'All three actions should start with matching base present-tense verbs.', ruleTitle: 'Match Verb Forms Across Analytical Series', ruleBody: 'Parallel base verbs (check, verify, compare) sharpen checklists and thesis statements.' }),
    makeMc({ id: 'pu14_gram_6', step: 14, strand: 'fluency', skillCode: 'pu_attribution_clarity', skillName: 'Integrating Evidence Attribution', targetWord: 'according',
      prompt: 'Which sentence attributes statistical evidence smoothly and accurately?', stimulus: 'Evidence attribution check',
      correct: 'According to the 2025 Watershed Audit, buffer plantings cut nitrogen runoff by 27 percent.', distractors: ['According to the 2025 Watershed Audit, says that buffer plantings cut nitrogen runoff by 27 percent.', 'The 2025 Watershed Audit, according to it, buffer plantings cut nitrogen runoff by 27 percent.', 'According to, the 2025 Watershed Audit buffer plantings cut nitrogen runoff by 27 percent.'],
      visualCue: '[According to Source], [Subject + Verb + Data].', guidedHint: 'Never pair "According to X" with a redundant "says that".', ruleTitle: 'Keep Evidence Attribution Clean', ruleBody: 'Follow "According to [Source]," directly with the subject and verb of the finding.' }),
    makeMc({ id: 'pu14_gram_7', step: 14, strand: 'fluency', skillCode: 'pu_concession_nonetheless', skillName: 'Concessive Transition Punctuation', targetWord: 'nonetheless',
      prompt: 'Which sentence punctuates the concessive transition NONETHELESS accurately?', stimulus: 'Transition punctuation check',
      correct: 'Wildfire smoke closed outdoor trails for a week; nonetheless, volunteers finished counting migratory hawks from indoor lookouts.', distractors: ['Wildfire smoke closed outdoor trails for a week, nonetheless, volunteers finished counting migratory hawks from indoor lookouts.', 'Wildfire smoke closed outdoor trails for a week; nonetheless volunteers finished counting migratory hawks from indoor lookouts.', 'Wildfire smoke closed outdoor trails for a week nonetheless volunteers finished counting migratory hawks from indoor lookouts.'],
      visualCue: '[Clause 1]; nonetheless, [Clause 2].', guidedHint: 'Use a semicolon before nonetheless and a comma right after it.', ruleTitle: 'Punctuate NONETHELESS Between Complete Clauses', ruleBody: 'Semicolon + nonetheless + comma joins two complete clauses cleanly.' }),
    makeMc({ id: 'pu14_comp_3', step: 14, strand: 'comprehension', skillCode: 'pu_eval_source_cred', skillName: 'Evaluating Source Credibility', targetWord: 'credibility',
      prompt: 'A student is researching municipal drinking-water lead testing. Which source has the strongest credibility?', stimulus: 'Media literacy source comparison',
      correct: 'An open-data annual water quality report published by the state laboratory with test methods attached', distractors: ['An anonymous neighborhood forum post describing how tap water tasted after a storm', 'A promotional product brief published by a company selling $400 countertop water filters', 'An undated opinion column summarizing regional water debates without citing local test logs'],
      visualCue: 'Public lab + transparent methods + zero sales conflict.', guidedHint: 'Check for direct testing methods and independence from financial sales bias.', ruleTitle: 'Check Expertise, Methods, and Bias in Sources', ruleBody: 'Transparent methodology and lack of commercial bias strengthen source credibility.' }),
    makeMc({ id: 'pu14_comp_4', step: 14, strand: 'comprehension', skillCode: 'pu_spot_logical_gap', skillName: 'Spotting Correlation vs Causation', targetWord: 'correlation',
      prompt: 'What logical gap weakens this argument?', stimulus: 'Argument: Ice-cream sales and bicycle rentals both doubled in July; therefore, eating ice cream causes people to rent bicycles.',
      correct: 'It mistakes two summer trends driven by warm weather for a direct causal link.', distractors: ['It compares retail sales figures against outdoor rental logs from the same month.', 'It omits winter months when both ice-cream sales and bicycle rentals decline.', 'It assumes July temperatures stayed constant across every neighborhood block.'],
      visualCue: 'Shared hidden cause (warm July weather) -> correlation, not causation.', guidedHint: 'Ask whether a third factor (warm weather) explains BOTH increases.', ruleTitle: 'Do Not Confuse Correlation with Causation', ruleBody: 'Two variables rising together may share a common outside cause rather than causing each other.' }),
    makeMc({ id: 'pu14_comp_5', step: 14, strand: 'comprehension', skillCode: 'pu_hasty_gen', skillName: 'Spotting Hasty Generalizations', targetWord: 'sample',
      prompt: 'Why is the conclusion below logically weak?', stimulus: 'Argument: I spoke with two neighbors on Oak Street who dislike the new bike lane, so the entire city opposes cycling paths.',
      correct: 'It draws a citywide conclusion from a tiny, unrepresentative sample of two people.', distractors: ['It relies on spoken neighborhood interviews instead of written online questionnaires.', 'It focuses on a newly installed bike lane rather than older painted road shoulders.', 'It fails to report how many blocks long the new Oak Street cycling path extends.'],
      visualCue: '2 voices on 1 block != entire city (hasty generalization).', guidedHint: 'Compare the tiny size of the evidence (2 people) with the sweeping claim ("the entire city").', ruleTitle: 'Spot Hasty Generalizations', ruleBody: 'Broad claims about whole communities require broad, representative evidence — never two interviews.' }),
    makeMc({ id: 'pu14_comp_6', step: 14, strand: 'comprehension', skillCode: 'pu_match_rebuttal', skillName: 'Matching Counterclaims and Rebuttals', targetWord: 'rebuttal',
      prompt: 'Which rebuttal directly answers the counterclaim below?', stimulus: 'Claim: Extending middle-school lunch by ten minutes reduces food waste. Counterclaim: Longer lunches might take minutes away from afternoon classes.',
      correct: 'Pilot schools gained ten lunch minutes by trimming hallway transitions, keeping class time unchanged.', distractors: ['Cafeteria surveys showed students preferred locally grown produce during autumn lunch periods.', 'Food waste logs dropped noticeably when compost stations were moved beside tray return windows.', 'Several neighboring districts extended morning advisory periods during the previous academic year.'],
      visualCue: 'Counterclaim = loses class time -> Rebuttal = shows instructional time stays unchanged.', guidedHint: 'A direct rebuttal must address class minutes, not cafeteria menus.', ruleTitle: 'Aim Rebuttals Directly at the Counterclaim', ruleBody: 'Effective rebuttals answer the exact concern raised rather than drifting off topic.' }),
    makeMc({ id: 'pu14_comp_7', step: 14, strand: 'comprehension', skillCode: 'pu_empirical_vs_opinion', skillName: 'Distinguishing Empirical Fact from Opinion', targetWord: 'opinion',
      prompt: 'Which statement about historic preservation is verifiable empirical evidence rather than opinion?', stimulus: 'History & civics reasoning check',
      correct: 'City permit logs show renovating the 1912 brick mill reused 78 percent of its masonry.', distractors: ['Historic 1912 brick mills contribute far more neighborhood character than glass office towers.', 'Town councils ought to prioritize preserving older masonry mills above new transit centers.', 'Early twentieth-century architects displayed stronger structural taste than modern builders.'],
      visualCue: 'Permit logs + 78% reused masonry = verifiable record.', guidedHint: 'Ask which sentence can be checked objectively against real public records.', ruleTitle: 'Separate Verifiable Records from Value Judgments', ruleBody: 'Empirical facts can be audited in records or measurements; opinions express personal values.' }),

    // Step 15 (Stretch I — Inference, Tone, Author's Purpose, Nuanced Text Structure & Disciplinary Argument)
    makeMc({ id: 'pu15_morph_1', step: 15, strand: 'structural', skillCode: 'pu_multi_morpheme', skillName: 'Multi-Morpheme Analysis', targetWord: 'unprecedented',
      prompt: 'Break UNPRECEDENTED into morphemes: un- + pre- + ced + -ent + -ed.', stimulus: 'un- + pre- + ced + -ent + -ed',
      correct: 'never done or known before', distractors: ['repeated across earlier eras', 'moving ahead at a steady pace', 'settled in advance by rule'],
      visualCue: '[not] + [gone before]', guidedHint: 'Pre- (before) + ced (go) = went before; un- flips it to never before.', ruleTitle: 'Stack Morphemes Left to Right', ruleBody: 'Prefix un- negates precedent (something that came before).' }),
    makeMc({ id: 'pu15_morph_2', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_corroborate', skillName: 'Disciplinary Vocabulary (Corroborate)', targetWord: 'corroborate',
      prompt: 'In "Tree-ring widths CORROBORATE the 1816 drought recorded in farm diaries," CORROBORATE means:', stimulus: 'Two independent sources point to the same conclusion.',
      correct: 'confirm or support with independent evidence', distractors: ['challenge or overturn an earlier record', 'replace an account with an updated model', 'summarize an event from a single source'],
      visualCue: 'cor- (together) + robor (strength) = strengthen together.', guidedHint: 'Tree rings and farm diaries agree on the same historical drought.', ruleTitle: 'History & Science Term: CORROBORATE', ruleBody: 'Independent lines of evidence corroborate each other when they confirm the same finding.' }),
    makeMc({ id: 'pu15_gram_1', step: 15, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_semicolon_conj_adv', skillName: 'Semicolons & Conjunctive Adverbs', targetWord: '; consequently,',
      prompt: 'Choose the punctuation that joins two independent clauses cleanly.', stimulus: 'The culvert widened tidal flow_____ marsh salinity returned to historic levels.',
      sentenceBefore: 'The culvert widened tidal flow', sentenceAfter: ' marsh salinity returned to historic levels.',
      correct: '; consequently,', distractors: [', consequently,', ' consequently ', '; consequently'],
      visualCue: 'Clause 1 ; consequently, Clause 2', guidedHint: 'A comma alone before "consequently" creates a comma splice.', ruleTitle: 'Use Semicolon + Conjunctive Adverb + Comma', ruleBody: 'Join two complete clauses with "; consequently," or start a new sentence.' }),
    makeMc({ id: 'pu15_gram_2', step: 15, strand: 'fluency', skillCode: 'pu_concise_academic', skillName: 'Concise Academic Syntax', targetWord: 'concise',
      prompt: 'Which sentence expresses the claim most concisely without losing precision?', stimulus: 'Editing for academic clarity',
      correct: 'Early phonics screening identifies reading gaps before they widen.', distractors: ['In the case of early phonics screening, reading gaps are able to be identified before widening.', 'Early phonics screening is a process that finds reading gaps before they become wider over time.', 'Screening for early phonics does identification of reading gaps prior to the time they widen.'],
      visualCue: 'Strong subject + active verb (identifies) + direct object.', guidedHint: 'Eliminate wordy fillers like "in the case of" and "is a process that".', ruleTitle: 'Active Verbs Create Fluent Academic Prose', ruleBody: 'Replace padded phrases with one clear subject and active verb.' }),
    makeMc({ id: 'pu15_comp_1', step: 15, strand: 'comprehension', skillCode: 'pu_eval_argument', skillName: 'Evaluating Evidence Quality', targetWord: 'empirical',
      prompt: 'Which piece of evidence is strongest for testing a school compost program?', stimulus: 'Goal: Measure whether cafeteria composting lowers landfill trash.',
      correct: 'Weighing cafeteria landfill bags for four weeks before and after launching compost bins.', distractors: ['Surveying lunchroom supervisors about whether students seem enthusiastic about composting.', 'Citing annual municipal recycling rates reported by a neighboring school district.', 'Counting how many new compost bins custodians installed across each cafeteria wing.'],
      visualCue: 'Before-and-after weights = direct empirical measurement.', guidedHint: 'Look for direct, measurable before/after evidence tied to landfill trash.', ruleTitle: 'Evaluate Evidence Relevance & Rigor', ruleBody: 'Direct before-and-after measurement outweighs anecdotes or unrelated facts.' }),
    makeMc({ id: 'pu15_comp_2', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_empirical', skillName: 'Disciplinary Vocabulary (Empirical)', targetWord: 'empirical',
      prompt: 'An EMPIRICAL claim is one grounded in:', stimulus: 'Direct observation, measurement, or repeatable testing.',
      correct: 'observable data and verifiable measurements', distractors: ['logical deduction without field testing', 'widely repeated editorial commentary', 'preliminary hypotheses awaiting trials'],
      visualCue: 'Empirical = tested against real observation.', guidedHint: 'Scientists and auditors rely on observable, verifiable data.', ruleTitle: 'Key Research Term: EMPIRICAL', ruleBody: 'Empirical conclusions rest on direct observation or experiment.' }),
    makeMc({ id: 'pu15_morph_3', step: 15, strand: 'structural', skillCode: 'pu_morph_ambiguous', skillName: 'Latin ambi- (both) in Text Analysis', targetWord: 'ambiguous',
      prompt: 'Using Latin AMBI-, what makes the ending of a short story AMBIGUOUS?', stimulus: 'ambi- + ag + -ous',
      correct: 'it intentionally leaves room for more than one plausible reading', distractors: ['it resolves every character conflict with an explicit explanation', 'it shifts unexpectedly to a narrator from an earlier chapter', 'it repeats the opening setting to mirror the story\'s structure'],
      visualCue: '[ambi = both ways] -> open to two readings.', guidedHint: 'Ambi- appears in ambidextrous (skilled with both hands).', ruleTitle: 'Literary & Analytical Term: AMBIGUOUS', ruleBody: 'An ambiguous passage or ending supports more than one thoughtful interpretation.' }),
    makeMc({ id: 'pu15_morph_4', step: 15, strand: 'structural', skillCode: 'pu_morph_juxtapose', skillName: 'Latin juxta (next to) + pos (place)', targetWord: 'juxtapose',
      prompt: 'Why might a documentary filmmaker JUXTAPOSE two scenes side by side?', stimulus: 'juxta + pos',
      correct: 'to highlight a striking contrast or unspoken link between them', distractors: ['to arrange historical footage in strict chronological order', 'to condense a longer interview into a single brief summary', 'to pause the narration while viewers read archival captions'],
      visualCue: '[juxta = side by side] + [pos = place]', guidedHint: 'Root pos (place/put) also appears in compose, oppose, and position.', ruleTitle: 'Author Craft Term: JUXTAPOSE', ruleBody: 'Juxtaposition places two images or ideas side by side so readers notice the contrast.' }),
    makeMc({ id: 'pu15_morph_5', step: 15, strand: 'structural', skillCode: 'pu_connotation_pair', skillName: 'Connotation vs Denotation', targetWord: 'meticulous',
      prompt: 'How do the connotations of METICULOUS and OBSESSIVE differ despite sharing a similar denotation?', stimulus: 'Denotation: paying intense attention to small details.',
      correct: 'Meticulous conveys admirable precision, whereas obsessive implies unhealthy fixation.', distractors: ['Obsessive suggests calm thoroughness, whereas meticulous implies anxious perfectionism.', 'Both words express neutral measurement without signaling the author\'s attitude.', 'Meticulous describes scientific tasks, whereas obsessive applies solely to art.'],
      visualCue: 'Meticulous (+) vs Obsessive (-) = connotation shift.', guidedHint: 'Think about how each word makes you feel toward the person described.', ruleTitle: 'Connotation Carries Author Attitude & Tone', ruleBody: 'Words with similar dictionary meanings (denotation) often carry very different emotional charges (connotation).' }),
    makeMc({ id: 'pu15_morph_6', step: 15, strand: 'vocabulary', skillCode: 'pu_connotation_frugal', skillName: 'Nuanced Connotation in Profiles', targetWord: 'frugal',
      prompt: 'Why did the biographer describe the inventor as FRUGAL rather than STINGY?', stimulus: 'She reused scrap copper wire and repaired broken switches rather than buying new kits.',
      correct: 'Frugal highlights resourceful care, while stingy carries a harsh, selfish tone.', distractors: ['Stingy implies careful budgeting, while frugal suggests wasteful overspending.', 'Both terms carry identical tone, though frugal is more common in biographies.', 'Frugal describes technical equipment, whereas stingy describes personal income.'],
      visualCue: 'Frugal = resourceful (+); Stingy = selfish (-).', guidedHint: 'Word choice reveals whether the author respects or criticizes the subject.', ruleTitle: 'Word Choice Signals Tone', ruleBody: 'Authors select positive, neutral, or critical synonyms to steer reader attitude.' }),
    makeMc({ id: 'pu15_morph_7', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_pragmatic', skillName: 'Greek pragma (practical deed)', targetWord: 'pragmatic',
      prompt: 'In "The student council chose a PRAGMATIC schedule that fit existing bus routes," PRAGMATIC means:', stimulus: 'Greek root: pragma',
      correct: 'focused on what works realistically rather than abstract theory', distractors: ['designed strictly for ideal conditions regardless of budget', 'drafted temporarily until an official audit is finished', 'modeled directly on traditional schedules from earlier years'],
      visualCue: 'Fits existing bus routes -> practical, workable.', guidedHint: 'Notice how the decision adapts to real bus routes.', ruleTitle: 'Academic Adjective: PRAGMATIC', ruleBody: 'Pragmatic describes realistic, results-oriented thinking.' }),
    makeMc({ id: 'pu15_morph_8', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_underscore', skillName: 'Analytical Verb (Underscore)', targetWord: 'underscore',
      prompt: 'In "The sudden silence in the auditorium UNDERSCORED the weight of her final line," UNDERSCORED means:', stimulus: 'under- + score',
      correct: 'emphasized and drew strong attention to', distractors: ['softened and reduced the urgency of', 'signaled an abrupt shift away from', 'foreshadowed a later counterargument to'],
      visualCue: 'Draw a line underneath -> emphasize strongly.', guidedHint: 'Think of underlining a crucial sentence in a book.', ruleTitle: 'Analytical Verb: UNDERSCORE', ruleBody: 'Underscore means highlight or emphasize the importance of an idea.' }),
    makeMc({ id: 'pu15_gram_3', step: 15, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_rhetorical_concession', skillName: 'Rhetorical Syntax in Tone Analysis', targetWord: 'skeptical',
      prompt: 'Choose the precise tone adjective that fits an author who asks tough questions and demands proof without mocking.', stimulus: 'The columnist adopts a _____ tone, requesting independent water tests before endorsing the pipeline proposal.',
      sentenceBefore: 'The columnist adopts a ', sentenceAfter: ' tone, requesting independent water tests before endorsing the pipeline proposal.',
      correct: 'skeptical', distractors: ['cynical', 'sarcastic', 'indifferent'],
      visualCue: 'Asks for independent tests = evidence-seeking doubt, not mockery or apathy.', guidedHint: 'Distinguish calm, evidence-seeking questioning from bitter distrust, mockery, or lack of interest.', ruleTitle: 'Name Tone with Precision Adjectives', ruleBody: 'Skeptical signals evidence-seeking caution; cynical or sarcastic signals hostility or mockery.' }),
    makeMc({ id: 'pu15_gram_4', step: 15, strand: 'fluency', skillCode: 'pu_active_analytical', skillName: 'Active Analytical Verbs', targetWord: 'contrasts',
      prompt: 'Which revision replaces weak passive wording with sharp analytical prose?', stimulus: 'Draft: A difference between the two narrators is shown by the author through short diary entries.',
      correct: 'The author contrasts the two narrators through terse diary entries.', distractors: ['A clear difference between the two narrators is shown through terse diary entries.', 'The two narrators are contrasted by the author through short diary entries.', 'Through short diary entries, a difference between narrators was shown by the author.'],
      visualCue: '[The author] + [contrasts] + [direct object].', guidedHint: 'Put the author in the subject slot with one strong analytical verb.', ruleTitle: 'Use Active Verbs in Literary & Rhetorical Analysis', ruleBody: 'Verbs like contrasts, illustrates, challenges, and underscores make analysis crisp and direct.' }),
    makeMc({ id: 'pu15_gram_5', step: 15, strand: 'fluency', skillCode: 'pu_semicolon_moreover', skillName: 'Additive Semicolon Fluency', targetWord: '; moreover,',
      prompt: 'Which sentence joins two reinforcing observations with clean formal punctuation?', stimulus: 'Formal cohesion check',
      correct: 'The memoir opens with spare, measured sentences; moreover, its chapter titles mirror the steady rhythm of a ship\'s log.', distractors: ['The memoir opens with spare, measured sentences, moreover, its chapter titles mirror the steady rhythm of a ship\'s log.', 'The memoir opens with spare, measured sentences; moreover its chapter titles mirror the steady rhythm of a ship\'s log.', 'The memoir opens with spare, measured sentences moreover; its chapter titles mirror the steady rhythm of a ship\'s log.'],
      visualCue: '[Clause 1]; moreover, [Clause 2].', guidedHint: 'Conjunctive adverbs (moreover, furthermore, however) take semicolon before and comma after.', ruleTitle: 'Join Reinforcing Clauses with Semicolon + MOREOVER', ruleBody: 'Use "; moreover," to add a second independent observation that strengthens your point.' }),
    makeMc({ id: 'pu15_gram_6', step: 15, strand: 'fluency', skillCode: 'pu_emdash_emphasis', skillName: 'Using Paired Dashes for Rhetorical Emphasis', targetWord: 'dashes',
      prompt: 'Which sentence uses paired em-dashes accurately to highlight a dramatic aside?', stimulus: 'Rhetorical punctuation check',
      correct: 'Only one lantern — flickering stubbornly above the stormwall — remained visible from the harbor launch.', distractors: ['Only one lantern — flickering stubbornly above the stormwall, remained visible from the harbor launch.', 'Only one lantern, flickering stubbornly above the stormwall — remained visible from the harbor launch.', 'Only one lantern — flickering stubbornly — above the stormwall remained visible from the harbor launch.'],
      visualCue: 'Subject — [vivid interrupting phrase] — verb.', guidedHint: 'Match punctuation on both ends: if you open an interruption with a dash, close it with a dash.', ruleTitle: 'Match Opening and Closing Punctuation Around Asides', ruleBody: 'Pair dashes with dashes (or commas with commas) around an interrupting phrase.' }),
    makeMc({ id: 'pu15_gram_7', step: 15, strand: 'fluency', skillCode: 'pu_text_struct_signal', skillName: 'Recognizing Text Structure Signals', targetWord: 'structure',
      prompt: 'Which transition set most clearly signals a COMPARE-AND-CONTRAST text structure?', stimulus: 'Text structure fluency check',
      correct: 'Similarly, in contrast, whereas, on the other hand', distractors: ['First, next, subsequently, finally', 'Because, consequently, as a result, therefore', 'The central dilemma, one proposed remedy, a lasting fix'],
      visualCue: 'Compare/contrast = similarities + differences.', guidedHint: 'Match the signal words to side-by-side comparison rather than time or cause.', ruleTitle: 'Signal Words Reveal Text Structure', ruleBody: 'Recognizing structure signals (compare/contrast, cause/effect, problem/solution, sequence) speeds comprehension.' }),
    makeMc({ id: 'pu15_comp_3', step: 15, strand: 'comprehension', skillCode: 'pu_rhetorical_appeals', skillName: 'Identifying Rhetorical Appeals', targetWord: 'logos',
      prompt: 'Which excerpt relies primarily on LOGOS (appeal to logic and data) rather than pathos?', stimulus: 'Rhetorical appeal analysis',
      correct: 'Replacing incandescent gym bulbs with LEDs cut annual kilowatt-hours by 51 percent, saving $14,200.', distractors: ['Imagine sitting in a dim hallway feeling forgotten while rain streaks across the window glass.', 'Every loyal graduate knows in their heart that our community gym deserves brighter evening light.', 'Nothing dampens a team\'s spirit faster than watching an aging scoreboard flicker before tip-off.'],
      visualCue: '51% drop + $14,200 saved = quantitative logic (logos).', guidedHint: 'Logos persuades through numbers, logic, and verifiable measurements; pathos appeals to emotion.', ruleTitle: 'Distinguish Logos, Ethos, and Pathos', ruleBody: 'Logos uses data and logic; ethos builds credibility; pathos evokes emotion.' }),
    makeMc({ id: 'pu15_comp_4', step: 15, strand: 'comprehension', skillCode: 'pu_implied_theme_ya', skillName: 'Inferring Implied Theme in YA Fiction', targetWord: 'theme',
      prompt: 'What implied theme emerges from this teen realistic-fiction excerpt?', stimulus: 'When Devon\'s robotics sensor failed five minutes before judging, he stopped hiding the loose wire and asked rival captain Priya to lend a crimping tool. Neither team took first place, yet both stayed after awards to debug the chassis together.',
      correct: 'Asking openly for help can build stronger partnerships than guarded rivalry.', distractors: ['Strict competition rules prevent rival captains from sharing repair tools.', 'Technical setbacks during judging matter more than shared curiosity.', 'Protecting a team\'s design secrets leads to better engineering results.'],
      visualCue: 'Stopped hiding mistake -> asked rival -> debugged together.', guidedHint: 'Notice how Devon shifts from hiding the flaw to collaborating with a rival.', ruleTitle: 'Infer Themes from Character Choices and Shifts', ruleBody: 'Track what a character risks or changes to uncover a story\'s implied theme.' }),
    makeMc({ id: 'pu15_comp_5', step: 15, strand: 'comprehension', skillCode: 'pu_figurative_metaphor', skillName: 'Interpreting Extended Metaphor', targetWord: 'metaphor',
      prompt: 'What does the author convey through the metaphor in this nonfiction essay?', stimulus: 'Public libraries act as the quiet civic living rooms of a town — places where teenagers study beside retired carpenters without anyone asking for a receipt at the door.',
      correct: 'Libraries serve as welcoming shared spaces open to everyone without cost.', distractors: ['Libraries have replaced traditional book stacks with private lounge seating.', 'Community centers require quiet study rules to serve mixed age groups.', 'Residents visit public buildings primarily when commercial shops are closed.'],
      visualCue: '"Civic living rooms" + "without a receipt" = welcoming shared public space.', guidedHint: 'Think about what a living room symbolizes: shared welcome and comfort.', ruleTitle: 'Unpack Figurative Language in Context', ruleBody: 'Connect the image ("living room") to the concrete details ("without asking for a receipt").' }),
    makeMc({ id: 'pu15_comp_6', step: 15, strand: 'comprehension', skillCode: 'pu_text_struct_analysis', skillName: 'Analyzing Cause-Effect vs Problem-Solution', targetWord: 'problem-solution',
      prompt: 'How is this short STEM passage primarily structured?', stimulus: 'Urban bird collisions spike each spring when glass office towers reflect treetops and stay brightly lit overnight. To reduce fatalities, twelve cities adopted lights-out pledges during migration weeks and added patterned window decals that birds see clearly.',
      correct: 'Problem and solution: it defines a hazard and presents remedies addressing it.', distractors: ['Chronological narrative tracing how urban office architecture evolved over decades.', 'Compare and contrast weighing two competing designs for commercial glass towers.', 'Purely descriptive profile explaining how migratory songbirds navigate by starlight.'],
      visualCue: 'Hazard (glass collisions) -> Remedies (lights-out + decals).', guidedHint: 'Sentence 1 states the problem; Sentence 2 introduces the remedies ("To reduce...").', ruleTitle: 'Identify Overall Passage Architecture', ruleBody: 'Map the role of each sentence (problem -> solution, cause -> effect, claim -> evidence).' }),
    makeMc({ id: 'pu15_comp_7', step: 15, strand: 'comprehension', skillCode: 'pu_irony_understatement', skillName: 'Recognizing Understatement & Tone', targetWord: 'understatement',
      prompt: 'What effect does the narrator\'s understatement create in this passage?', stimulus: 'After our canoe capsized in forty-degree river water and our dry lunches floated toward the Atlantic, Mateo wrung out his beanie and remarked, "Well, the brochure did mention a brisk paddle."',
      correct: 'Dry humor showing Mateo keeping calm poise during an unpleasant mishap.', distractors: ['Sharp sarcasm blaming the river outfitter for misleading trip brochures.', 'Literal confusion showing Mateo underestimated how cold the river was.', 'Solemn warning advising inexperienced paddlers to avoid coastal rivers.'],
      visualCue: 'Capsized in icy water -> calls it "a brisk paddle" (understatement).', guidedHint: 'Contrast the extreme situation with Mateo\'s mild, playful remark.', ruleTitle: 'Read Tone Between Literal Words and Situation', ruleBody: 'Understatement deliberately downplays a dramatic event to convey humor, poise, or irony.' }),

    // Step 16 (Stretch II — Cross-Text Synthesis, Academic Precision & Mastery Integration)
    makeMc({ id: 'pu16_morph_1', step: 16, strand: 'structural', skillCode: 'pu_greek_syn', skillName: 'Greek syn- (together) + thesis (put)', targetWord: 'synthesis',
      prompt: 'Using Greek SYN- + THESIS, what is a research SYNTHESIS?', stimulus: 'syn- + thesis',
      correct: 'combining insights from multiple sources into a unified explanation', distractors: ['summarizing one authoritative source in chronological section order', 'listing bibliographic references without comparing their arguments', 'isolating conflicting claims so each source stands separately'],
      visualCue: '[syn = together] + [thesis = place]', guidedHint: 'Photosynthesis puts light + water + CO2 together; reading synthesis integrates sources.', ruleTitle: 'Greek Prefix SYN- / SYM- = Together', ruleBody: 'Synthesis weaves separate findings into one coherent understanding.' }),
    makeMc({ id: 'pu16_morph_2', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_implication', skillName: 'Tier-2 Vocabulary (Implication)', targetWord: 'implication',
      prompt: 'When an analyst examines the IMPLICATIONS of a policy change, they ask:', stimulus: 'What likely downstream consequences follow from this decision?',
      correct: 'what practical consequences or conclusions follow from it', distractors: ['which original committee members drafted the policy text', 'how closely the policy phrasing matches prior town statutes', 'what historical events initially prompted the policy debate'],
      visualCue: 'Implication = what follows logically as a consequence.', guidedHint: 'Think of imply -> what something leads to or suggests.', ruleTitle: 'Nuanced Academic Term: IMPLICATION', ruleBody: 'Implications are the logical consequences or takeaways of a finding or policy.' }),
    makeMc({ id: 'pu16_gram_1', step: 16, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_colon_elaboration', skillName: 'Colons for Academic Elaboration', targetWord: 'one clear principle:',
      prompt: 'Choose the phrasing that uses a colon correctly after a complete clause.', stimulus: 'The district data policy rests on _____ student records never leave district-owned servers.',
      sentenceBefore: 'The district data policy rests on ', sentenceAfter: ' student records never leave district-owned servers.',
      correct: 'one clear principle:', distractors: ['principles such as:', 'core rules including:', 'strict privacy because:'],
      visualCue: 'Complete clause before the colon -> explanation after.', guidedHint: 'What comes BEFORE a colon must stand as a complete independent clause.', ruleTitle: 'Complete Clause Before a Colon', ruleBody: 'Never place a colon directly after "including" or "such as"; finish the clause first.' }),
    makeMc({ id: 'pu16_gram_2', step: 16, strand: 'fluency', skillCode: 'pu_hedging_precision', skillName: 'Calibrated Academic Claims', targetWord: 'suggest',
      prompt: 'Which claim uses honest, calibrated scientific wording for a single-semester pilot?', stimulus: 'Calibrated claim fluency',
      correct: 'First-semester results suggest that daily 15-minute practice improved word accuracy in participating classes.', distractors: ['First-semester results prove that daily 15-minute practice solves word-reading gaps across every school.', 'This single-semester pilot establishes beyond doubt that longer reading lessons have zero added benefit.', 'Preliminary fall logs show that every participating reader permanently mastered all academic vocabulary.'],
      visualCue: 'Calibrated verb (suggest) + clear scope (participating classes).', guidedHint: 'Strong academic writers match the strength of their claim to the scope of their evidence.', ruleTitle: 'Calibrate Claims to Scope of Evidence', ruleBody: 'Honest academic writing states exact scope and avoids sweeping overclaims.' }),
    makeMc({ id: 'pu16_comp_1', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text', skillName: 'Cross-Text Synthesis', targetWord: 'synthesis',
      prompt: 'How do Source A and Source B fit together?', stimulus: 'Source A: Coastal kelp farms absorb dissolved carbon and shelter juvenile fish. Source B: Maine kelp harvesters note that storms can damage shallow lines unless anchored in deeper coves.',
      correct: 'Source A outlines ecological benefits, while Source B identifies a siting constraint.', distractors: ['Source B refutes Source A by showing kelp cannot survive along stormy coastlines.', 'Both sources focus primarily on how shallow anchoring alters marine fish migration.', 'Source A and Source B present opposing views on whether kelp absorbs carbon.'],
      visualCue: 'Source A (benefit) + Source B (practical constraint) = complementary.', guidedHint: 'Notice Source B does not contradict the benefits — it adds a real-world engineering condition.', ruleTitle: 'Synthesize Complementary Perspectives', ruleBody: 'Identify how each source contributes a distinct angle (benefit, limit, or mechanism).' }),
    makeMc({ id: 'pu16_comp_2', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_criteria', skillName: 'Tier-2 Vocabulary (Criteria)', targetWord: 'criteria',
      prompt: 'Before selecting reading materials, a committee sets clear CRITERIA. Criteria are:', stimulus: 'Explicit standards used to judge or evaluate options fairly.',
      correct: 'specific standards used to evaluate and decide', distractors: ['informal impressions shared after a final vote', 'background summaries describing past curricula', 'mandatory timelines governing textbook delivery'],
      visualCue: 'Criterion (singular) -> criteria (plural) = standards.', guidedHint: 'Rubrics list the criteria used to evaluate quality.', ruleTitle: 'Academic Plural: CRITERION / CRITERIA', ruleBody: 'Criteria are the transparent standards used to make informed judgments.' }),
    makeMc({ id: 'pu16_morph_3', step: 16, strand: 'structural', skillCode: 'pu_morph_interdependent', skillName: 'Multi-Step Morpheme Integration', targetWord: 'interdependent',
      prompt: 'Decompose INTERDEPENDENT to explain how transit and housing interact:', stimulus: 'inter- + depend + -ent',
      correct: 'mutually reliant so changes in one affect the other', distractors: ['operationally separate with independent local budgets', 'sequentially linked so housing always precedes transit', 'temporarily aligned during seasonal planning cycles'],
      visualCue: '[inter = between/mutually] + [depend = rely]', guidedHint: 'Inter- means between or mutually (international, interact, interdependent).', ruleTitle: 'Prefix INTER- = Between or Mutually', ruleBody: 'Interdependent systems rely on each other rather than functioning in isolation.' }),
    makeMc({ id: 'pu16_morph_4', step: 16, strand: 'structural', skillCode: 'pu_morph_counterproductive', skillName: 'Multi-Morpheme Analysis (Counterproductive)', targetWord: 'counterproductive',
      prompt: 'Using COUNTER- + PRODUCT + -IVE, a COUNTERPRODUCTIVE policy:', stimulus: 'counter- + pro- + duct + -ive',
      correct: 'produces the opposite of the intended goal', distractors: ['doubles output while trimming routine costs', 'balances two competing regional priorities', 'delays measurable results until a later term'],
      visualCue: '[counter = opposite] + [productive = achieving results]', guidedHint: 'Counter- reverses direction, as in counterargument and counteract.', ruleTitle: 'Complex Prefix COUNTER- + Latin Root DUCT', ruleBody: 'Counterproductive warns that an action undermines the very result it meant to achieve.' }),
    makeMc({ id: 'pu16_morph_5', step: 16, strand: 'structural', skillCode: 'pu_morph_recalibration', skillName: 'Multi-Morpheme Nominalization', targetWord: 'recalibration',
      prompt: 'In "Field sensors require seasonal RECALIBRATION after winter freezes," what does re- + calibrat + -ion signal?', stimulus: 're- + calibrate + -ion',
      correct: 'the process of resetting and checking measurement accuracy', distractors: ['the scheduled replacement of aging weather-station enclosures', 'the permanent archiving of raw winter temperature recordings', 'the comparison of sensor readings against satellite forecasts'],
      visualCue: '[re = again] + [calibrate = tune accurately] + [-ion = process]', guidedHint: 'Peel re- (again) and -ion (process) around base verb calibrate.', ruleTitle: 'Decode Five-Syllable STEM Nouns by Morphemes', ruleBody: 'Peeling prefixes and suffixes reveals familiar root verbs inside long academic nouns.' }),
    makeMc({ id: 'pu16_morph_6', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_exacerbate', skillName: 'Precision Revision: Mitigate vs Exacerbate', targetWord: 'exacerbate',
      prompt: 'In "Paving over floodplain wetlands can EXACERBATE downstream storm surges," what does EXACERBATE mean?', stimulus: 'Paving removes water storage -> worsens downstream surges.',
      correct: 'make an existing problem noticeably worse', distractors: ['lessen the severity of a seasonal hazard', 'redirect floodwater into underground basins', 'measure peak surge levels across tributaries'],
      visualCue: 'Mitigate (lessen harm) <-> Exacerbate (worsen harm).', guidedHint: 'Removing water storage makes downstream flooding worse, not better.', ruleTitle: 'High-Utility Academic Pair: MITIGATE vs EXACERBATE', ruleBody: 'Mitigate lessens a problem; exacerbate intensifies or worsens it.' }),
    makeMc({ id: 'pu16_morph_7', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_preliminary', skillName: 'Precision Research Word (Preliminary)', targetWord: 'preliminary',
      prompt: 'Why do researchers label first-quarter pilot results as PRELIMINARY findings?', stimulus: 'pre- + limin + -ary',
      correct: 'to clarify that early patterns need larger follow-up studies', distractors: ['to confirm that the pilot design requires no further testing', 'to separate historical baselines from current-year measurements', 'to indicate that outside peer reviewers rejected the pilot data'],
      visualCue: '[pre = before] + [threshold] -> early initial stage.', guidedHint: 'Preliminary precedes final conclusions.', ruleTitle: 'Precision Research Term: PRELIMINARY', ruleBody: 'Labeling early findings as preliminary keeps academic conclusions honest and calibrated.' }),
    makeMc({ id: 'pu16_morph_8', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_warrant', skillName: 'Argument Reasoning Term (Warrant)', targetWord: 'warrant',
      prompt: 'In "Two weeks of spring rainfall do not WARRANT abandoning long-term drought planning," WARRANT means:', stimulus: 'Do two rainy weeks justify changing a ten-year plan?',
      correct: 'provide sufficient justification or logical grounds for', distractors: ['require immediate legal review before continuing with', 'contradict earlier seasonal measurements recorded for', 'delay municipal funding previously designated for'],
      visualCue: 'Evidence -> does it [warrant = justify] the conclusion?', guidedHint: 'Try substituting "justify" in the sentence to test fit.', ruleTitle: 'Academic Verb: WARRANT = Justify', ruleBody: 'In scholarly writing, warrant asks whether the evidence justifies a claim or action.' }),
    makeMc({ id: 'pu16_gram_3', step: 16, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_synthesis_verb', skillName: 'Precision Verb Choice in Synthesis Revision', targetWord: 'qualifies',
      prompt: 'Choose the verb that accurately describes a second source adding an important condition without disproving Source A.', stimulus: 'Source A documents rapid gains in rooftop solar adoption; Source B _____ that finding by noting apartment renters often lack roof access.',
      sentenceBefore: 'Source A documents rapid gains in rooftop solar adoption; Source B ', sentenceAfter: ' that finding by noting apartment renters often lack roof access.',
      correct: 'qualifies', distractors: ['refutes', 'replicates', 'paraphrases'],
      visualCue: 'Adds a limiting condition (renters) without disproving Source A.', guidedHint: 'Look for the synthesis verb that narrows or adds a boundary condition to a claim rather than disproving, repeating, or rewording it.', ruleTitle: 'Synthesis Verbs: CORROBORATE, QUALIFY, REFUTE', ruleBody: 'Corroborate confirms; qualify adds a scope limit or condition; refute disproves.' }),
    makeMc({ id: 'pu16_gram_4', step: 16, strand: 'fluency', skillCode: 'pu_quote_integration', skillName: 'Integrating Evidence Quotations Smoothly', targetWord: 'quotation',
      prompt: 'Which sentence embeds a short source quotation seamlessly into academic syntax?', stimulus: 'Quotation integration check',
      correct: 'As coastal planner Lin notes, living shorelines "absorb wave force while adapting naturally to shifting sands."', distractors: ['Coastal planner Lin wrote a report. "Absorb wave force while adapting naturally to shifting sands."', 'As coastal planner Lin notes, that "absorb wave force while adapting naturally to shifting sands."', 'Living shorelines, "absorb wave force," as coastal planner Lin notes, "while adapting."'],
      visualCue: 'Smooth grammar flows continuously into and through the quoted phrase.', guidedHint: 'Avoid dropped quotes standing alone as fragments or awkward "notes, that" splices.', ruleTitle: 'Weave Quotations Into Complete Sentence Grammar', ruleBody: 'Integrate short quoted phrases directly into your own sentence so syntax reads seamlessly.' }),
    makeMc({ id: 'pu16_gram_5', step: 16, strand: 'fluency', skillCode: 'pu_synthesis_thesis', skillName: 'Crafting a Synthesizing Thesis Sentence', targetWord: 'balancing',
      prompt: 'Which thesis sentence synthesizes both economic and ecological perspectives cleanly?', stimulus: 'Synthesis thesis fluency check',
      correct: 'Taken together, harbor logs and marine surveys show that seasonal dredging can protect eelgrass while keeping channels open.', distractors: ['Harbor logs document shipping tonnage and marine surveys map coastal eelgrass beds across several distinct regional bays.', 'Because commercial shipping channels support local port revenue, harbor logs should take priority over seasonal eelgrass surveys.', 'Harbor logs and marine surveys examine separate aspects of coastal activity and therefore cannot inform one dredging schedule.'],
      visualCue: '[Taken together, Source A + Source B] -> unified policy insight.', guidedHint: 'Look for one unified claim that integrates BOTH sources rather than listing or dismissing one.', ruleTitle: 'Build a Synthesis Thesis Across Multiple Sources', ruleBody: 'A synthesis thesis weaves distinct sources into one cohesive claim showing how they interact.' }),
    makeMc({ id: 'pu16_gram_6', step: 16, strand: 'fluency', skillCode: 'pu_subsequent_cohesion', skillName: 'Precision Revision with Sub- + Sequ', targetWord: 'subsequent',
      prompt: 'Which revision eliminates redundancy while preserving exact academic meaning?', stimulus: 'Draft: After the first initial pilot year, the next following subsequent year showed steadier attendance.',
      correct: 'Following the initial pilot year, the subsequent year showed steadier attendance.', distractors: ['After the first initial pilot year, the following subsequent year showed steadier attendance.', 'Initially first, the pilot year then the subsequent next year showed steadier attendance.', 'Steadier attendance was shown in the next following subsequent year after the initial one.'],
      visualCue: 'Trim duplicates: "first initial" -> initial; "next following subsequent" -> subsequent.', guidedHint: 'Subsequent already means "coming next after"; remove overlapping synonyms.', ruleTitle: 'Cut Redundant Modifiers in Academic Revision', ruleBody: 'One precise Latin/Greek term (initial, subsequent) replaces strings of overlapping words.' }),
    makeMc({ id: 'pu16_gram_7', step: 16, strand: 'fluency', skillCode: 'pu_parallel_synthesis', skillName: 'Balanced Rhetorical Parallelism', targetWord: 'whereas',
      prompt: 'Which sentence balances two contrasting research scopes cleanly?', stimulus: 'Cross-text balance check',
      correct: 'Whereas the clinical study measured individual word decoding in quiet rooms, the classroom field trial tracked reading stamina during busy group periods.', distractors: ['Whereas the clinical study measured individual word decoding in quiet rooms, classroom stamina was tracked in busy periods by field trials.', 'The clinical study measured individual word decoding in quiet rooms, whereas tracking reading stamina during busy periods.', 'Whereas measuring individual word decoding in quiet rooms, the classroom field trial tracked stamina.'],
      visualCue: '[Whereas Study A measured X], [Study B tracked Y].', guidedHint: 'Match parallel active subjects and verbs across both halves of a Whereas sentence.', ruleTitle: 'Mirror Grammar Across Contrasting Clauses', ruleBody: 'Parallel subject-verb structure on both sides of Whereas clarifies cross-text comparisons.' }),
    makeMc({ id: 'pu16_comp_3', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_conflict', skillName: 'Reconciling Divergent Source Findings', targetWord: 'scope',
      prompt: 'Why do Source A and Source B reach different conclusions about homework length?', stimulus: 'Source A (elementary classrooms): Nightly worksheets beyond 20 minutes showed no measurable reading gain. Source B (AP high school history): Focused 35-minute primary-source reading improved seminar essays.',
      correct: 'The two studies examined different age bands and task types rather than contradicting directly.', distractors: ['Source A evaluated reading gains over one week, whereas Source B tracked essay scores for years.', 'Source B relied on teacher impressions, whereas Source A measured standardized reading scores.', 'Both studies tested identical worksheet packets but scored student essays with different rubrics.'],
      visualCue: 'Difference in age band + task type (worksheets vs primary-source reading).', guidedHint: 'Check WHO was studied and WHAT kind of assignment was measured in each source.', ruleTitle: 'Check Scope Differences Before Calling Sources Contradictory', ruleBody: 'Apparent disagreements across texts often reflect different populations, settings, or task designs.' }),
    makeMc({ id: 'pu16_comp_4', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_policy', skillName: 'Synthesizing Policy Trade-Offs', targetWord: 'trade-off',
      prompt: 'Based on both passages, which combined approach best addresses urban heat islands?', stimulus: 'Source A: Reflective white roof coatings cut afternoon cooling loads immediately across older warehouses. Source B: Street-level tree canopies take five to ten years to mature but cool sidewalks and absorb storm runoff simultaneously.',
      correct: 'Pair reflective roofs for immediate relief with street trees for long-term shade and runoff gains.', distractors: ['Postpone warehouse roof upgrades until newly planted street tree canopies reach full maturity.', 'Focus municipal funding exclusively on reflective roofs since trees require five to ten years.', 'Prioritize street trees only around warehouses where roof coatings cannot lower indoor loads.'],
      visualCue: 'Source A (immediate) + Source B (long-term multi-benefit) -> phased combination.', guidedHint: 'Synthesize how short-term and long-term strengths complement each other.', ruleTitle: 'Synthesize Complementary Timelines into Actionable Plans', ruleBody: 'Combining an immediate intervention with a durable long-term strategy solves gaps neither covers alone.' }),
    makeMc({ id: 'pu16_comp_5', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_archive', skillName: 'Synthesizing Digital vs Physical Preservation', targetWord: 'preservation',
      prompt: 'What shared takeaway connects Source A and Source B?', stimulus: 'Source A: Digitizing local oral-history tapes lets thousands of students listen online without wearing down magnetic reels. Source B: Archivists warn that file formats become unreadable within decades unless libraries migrate digital files onto updated storage.',
      correct: 'Digitization expands access and protects originals, yet still requires ongoing format migration.', distractors: ['Magnetic reels preserve audio more reliably over decades than periodically migrated digital files.', 'Online listening platforms eliminate the need for libraries to preserve physical oral-history reels.', 'Once audio tapes are digitized onto modern servers, archives need no further technical upkeep.'],
      visualCue: 'Benefit (broad access + less reel wear) + Requirement (format migration).', guidedHint: 'Combine the upside from Source A with the stewardship duty from Source B.', ruleTitle: 'Integrate Benefits and Ongoing Maintenance in Synthesis', ruleBody: 'Complete synthesis keeps both the opportunity and the operational requirement in view.' }),
    makeMc({ id: 'pu16_comp_6', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_microplastic', skillName: 'Cross-Text Cause & Intervention Synthesis', targetWord: 'upstream',
      prompt: 'How does Source B strengthen the recommendation made in Source A?', stimulus: 'Source A: Volunteer beach cleanups collected 1,800 pounds of plastic fragments along the bay last summer. Source B: Wastewater engineers found that washing-machine microfiber filters intercept synthetic fibers before they ever enter rivers.',
      correct: 'Source B adds an upstream filter strategy that reduces new fibers alongside coastal cleanups.', distractors: ['Source B shows that coastal beach cleanups remove more synthetic fibers than appliance filters.', 'Source B argues that volunteer cleanups should pause until every home installs drain filters.', 'Source B explains why river currents deposit plastic fragments mainly during summer tides.'],
      visualCue: 'Source A (downstream cleanup) + Source B (upstream filter prevention).', guidedHint: 'Think of downstream removal vs upstream prevention working together.', ruleTitle: 'Connect Upstream Prevention and Downstream Action', ruleBody: 'Synthesizing texts often reveals how two different stages of a system reinforce each other.' }),
    makeMc({ id: 'pu16_comp_7', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_mastery', skillName: 'Evaluating Synthesized Conclusions', targetWord: 'differentiate',
      prompt: 'Which conclusion most responsibly synthesizes both studies on classroom note-taking?', stimulus: 'Source A: Students who typed verbatim transcripts recorded more total words during fast lectures. Source B: Students who summarized key concepts in their own words — whether handwritten or typed — scored higher on transfer questions one week later.',
      correct: 'Active summarizing in one\'s own words aids lasting transfer more than verbatim word volume.', distractors: ['Handwriting notes produces stronger recall than typing regardless of how learners summarize ideas.', 'Recording complete verbatim transcripts improves transfer scores whenever lectures move quickly.', 'Both studies demonstrate that note volume and active summarizing yield identical transfer scores.'],
      visualCue: 'Verbatim word count != conceptual transfer; active summarizing drives retention.', guidedHint: 'Notice Source B explicitly covers "whether handwritten or typed" — the key variable is active summarizing.', ruleTitle: 'Isolate the True Causal Variable Across Studies', ruleBody: 'Cross-text mastery means spotting the exact factor (active processing) that reconciles two studies.' }),
  ];

  // Supplemental PowerUp items exported separately so POWERUP_ITEMS remains at exact 132 frozen audio-shard entries.
  // Balances Step 13 Word Study (4 Greek roots: meter, phon, scope, path) + Steps 11-13 Comprehension (+2 items).
  var POWERUP_EXTRA_ITEMS = [
    makeMc({ id: 'pu13_morph_9', source: 'powerup_extra', step: 13, strand: 'structural', powerUpStrand: 'word_study', skillCode: 'pu_greek_meter', skillName: 'Greek root meter (measure)', targetWord: 'barometer',
      prompt: 'Using Greek BARO + METER, what does a BAROMETER do at a coastal weather station?', stimulus: 'baro + meter',
      correct: 'measures atmospheric pressure to signal approaching weather shifts', distractors: ['records spoken harbor forecasts over shortwave radio bands', 'views distant clouds through curved glass lenses', 'maps underground freshwater aquifers across valleys'],
      visualCue: '[baro = pressure/weight] + [meter = measure]', guidedHint: 'Root meter appears in perimeter, thermometer, and kilometer.', ruleTitle: 'Greek Root METER / METR = Measure', ruleBody: 'Greek combining form meter (measure) builds scientific tools such as barometer, thermometer, and odometer.' }),
    makeMc({ id: 'pu13_morph_10', source: 'powerup_extra', step: 13, strand: 'structural', powerUpStrand: 'word_study', skillCode: 'pu_greek_phon', skillName: 'Greek root phon (sound)', targetWord: 'symphony',
      prompt: 'Using Greek SYM- + PHON, what do the word parts in SYMPHONY mean literally?', stimulus: 'sym- + phon + -y',
      correct: 'many musical sounds blending together in harmony', distractors: ['a written diagram showing how instruments are built', 'a timed lighting cue flashing across a concert hall', 'a hand tool measuring air movement inside pipes'],
      visualCue: '[sym = together] + [phon = sound]', guidedHint: 'Root phon appears in microphone, phonics, and telephone.', ruleTitle: 'Greek Root PHON = Sound or Voice', ruleBody: 'Greek root phon (sound) unlocks words across music, science, and communication (symphony, megaphone, phonetic).' }),
    makeMc({ id: 'pu13_morph_11', source: 'powerup_extra', step: 13, strand: 'vocabulary', powerUpStrand: 'word_study', skillCode: 'pu_greek_scope', skillName: 'Greek root scope (look/view)', targetWord: 'periscope',
      prompt: 'Using Greek PERI- + SCOPE, how does a PERISCOPE help an observer?', stimulus: 'peri- + scope',
      correct: 'lets a viewer look around or over an obstacle using mirrors', distractors: ['measures rainfall depth inside a sealed glass cylinder', 'amplifies quiet bird calls across wide wetland marshes', 'calculates travel distance along a curved coastal route'],
      visualCue: '[peri = around] + [scope = look/view]', guidedHint: 'Root scope appears in microscope, telescope, and stethoscope.', ruleTitle: 'Greek Root SCOPE = Look or Examine', ruleBody: 'Greek combining form scope (look/view) identifies optical and viewing instruments like periscope and microscope.' }),
    makeMc({ id: 'pu13_morph_12', source: 'powerup_extra', step: 13, strand: 'vocabulary', powerUpStrand: 'word_study', skillCode: 'pu_greek_path', skillName: 'Greek root path (feeling)', targetWord: 'apathy',
      prompt: 'In "Voter APATHY faded once students organized neighborhood transit forums," what do A- + PATH mean in APATHY?', stimulus: 'a- + path + -y',
      correct: 'a lack of interest, feeling, or concern', distractors: ['deep shared concern for a neighbor\'s experience', 'rapid agreement reached during a crowded meeting', 'loud disagreement over a proposed bus timetable'],
      visualCue: '[a = without] + [path = feeling]', guidedHint: 'Prefix a- means without, and Greek root path means feeling (as in sympathy and empathy).', ruleTitle: 'Greek Root PATH = Feeling or Experience', ruleBody: 'Greek root path (feeling) anchors apathy (without feeling), sympathy (feeling with), and empathy.' }),
    makeMc({ id: 'pu12_comp_8', source: 'powerup_extra', step: 12, strand: 'comprehension', powerUpStrand: 'comprehension', skillCode: 'pu_cause_chain_12', skillName: 'Tracing Multi-Step Cause and Effect', targetWord: 'watershed',
      prompt: 'According to the watershed brief, what sequence explains why bare construction slopes cloud nearby streams?', stimulus: 'When heavy summer downpours strike bare clay slopes without grass cover, runoff carries fine silt into roadside ditches that empty directly into trout streams, turning clear water murky.',
      correct: 'Downpours wash clay silt off bare slopes into ditches that feed directly into streams.', distractors: ['Roadside ditches filter fine clay out of rainwater before it reaches trout streams.', 'Dense grass cover pushes muddy clay down slopes during light summer showers.', 'Trout stir up clear gravel beds whenever roadside ditches dry out in July.'],
      visualCue: 'Trace the chain: bare clay -> downpour runoff -> ditches -> murky stream.', guidedHint: 'Follow the exact path of the silt from slope to ditch to stream in order.', ruleTitle: 'Map Multi-Step Cause Chains in Order', ruleBody: 'In science texts, trace each link (trigger -> pathway -> outcome) to verify cause-and-effect claims.' }),
    makeMc({ id: 'pu13_comp_8', source: 'powerup_extra', step: 13, strand: 'comprehension', powerUpStrand: 'comprehension', skillCode: 'pu_compare_claims_13', skillName: 'Comparing Two Explanations in Text', targetWord: 'canopy',
      prompt: 'How does the second explanation refine the first one in this ecology excerpt?', stimulus: 'Early park notes credited cooler picnic paths solely to mature oak shade. Recent leaf-sensor readings add that oak leaves also release cool moisture vapor through transpiration throughout hot afternoons.',
      correct: 'It adds evaporative cooling from leaves alongside the shade already noted.', distractors: ['It disproves the idea that mature oak branches block afternoon sunlight.', 'It shows picnic paths cool down only after sunset when leaves stop shading.', 'It argues that gravel paths cool parks faster than oak tree canopies.'],
      visualCue: 'First note (shade) + "also" (moisture vapor release) = second mechanism added.', guidedHint: 'Notice the word "also" — does the new reading replace shade or add a second cooling factor?', ruleTitle: 'Track How New Evidence Refines an Explanation', ruleBody: 'Words like "also" and "in addition" show a passage is expanding a model rather than rejecting earlier facts.' }),
  ];

  function getPowerUpItemsForStep(step) {
    var s = Math.round(Number(step) || 11);
    if (s < 11 || s > 16) return [];
    return POWERUP_ITEMS.concat(POWERUP_EXTRA_ITEMS).filter(function (it) { return it.step === s; });
  }

  // ==================== 2B. POWERUP ADAPTIVE PLACEMENT BANK (12 ITEMS, 2/STEP FOR STEPS 11-16) ====================
  // Balanced answer slots ([3, 3, 3, 3] across 12 items; distinct answer slot within every step pair).
  var POWERUP_PLACEMENT_ITEMS = [
    { id: 'pl_11a', step: 11, strand: 'structural', prompt: 'In "Heavy rain may DISRUPT ferry routes," what does DISRUPT mean?', stimulus: 'dis- + rupt',
      choices: ['break up or interrupt steady service', 'accelerate routes along open water', 'restore service after seasonal wear', 'record schedules across harbor piers'], answer: 0 },
    { id: 'pl_11b', step: 11, strand: 'fluency', prompt: 'Which option fixes this fragment cleanly into one complete sentence?', stimulus: 'Fragment: While the tide rose rapidly along the seawall.',
      choices: ['While the tide rose rapidly. Crews tied the boats.', 'While the tide rose rapidly along the seawall, crews tied the boats.', 'While the tide, rising rapidly along the seawall toward the pier.', 'Rising rapidly along the seawall during the late afternoon storm.'], answer: 1 },
    { id: 'pl_12a', step: 12, strand: 'structural', prompt: 'Choose the verb that agrees with the true subject.', stimulus: 'The crate of ceramic tiles _____ beside the kiln.',
      choices: ['rest', 'were resting', 'rests', 'have rested'], answer: 2 },
    { id: 'pl_12b', step: 12, strand: 'vocabulary', prompt: 'Using Greek GEO + THERM, how does a GEOTHERMAL loop warm a building?', stimulus: 'geo + therm + -al',
      choices: ['by storing solar heat in rooftop glass panels', 'by circulating steam from basement coal boilers', 'by capturing wind energy on elevated ridges', 'by drawing steady heat from deep underground'], answer: 3 },
    { id: 'pl_13a', step: 13, strand: 'fluency', prompt: 'Which revision eliminates the dangling modifier cleanly?', stimulus: 'Original: Checking the tide chart, the harbor ferry departed early.',
      choices: ['Checking the tide chart, the captain departed early from the harbor.', 'Checking the tide chart, the harbor ferry left five minutes ahead.', 'The harbor ferry, checking the tide chart, departed early at noon.', 'Checking the tide chart early, the harbor departure occurred ahead.'], answer: 0 },
    { id: 'pl_13b', step: 13, strand: 'comprehension', prompt: 'What is the most reasonable inference from this transit note?', stimulus: 'After the town added sheltered bike racks at rail stops, morning bike-and-ride counts jumped 58 percent even on rainy weekdays.',
      choices: ['Rail crews added express morning trains whenever rain fell.', 'Weather protection for parked bikes encouraged consistent bike commuting.', 'Commuters abandoned afternoon rail trips in favor of riding home.', 'Uncovered bike racks were removed from public parks across town.'], answer: 1 },
    { id: 'pl_14a', step: 14, strand: 'fluency', prompt: 'Which sentence maintains clean parallel structure?', stimulus: 'Parallelism check',
      choices: ['Reviewers examine credentials, checking figures, and to compare sources.', 'Reviewers examine credentials, figures verification, and compare sources.', 'Reviewers examine credentials, verify figures, and compare sources.', 'Reviewers examining credentials, verify figures, and source comparisons.'], answer: 2 },
    { id: 'pl_14b', step: 14, strand: 'comprehension', prompt: 'What logical gap weakens this argument?', stimulus: 'Ice-cream sales and bicycle rentals both doubled in July; therefore, eating ice cream causes people to rent bicycles.',
      choices: ['It compares local retail receipts against outdoor park rental counts.', 'It omits winter months when bicycle rentals decline across towns.', 'It assumes July temperatures stayed uniform across every street.', 'It mistakes two trends driven by warm weather for direct causation.'], answer: 3 },
    { id: 'pl_15a', step: 15, strand: 'structural', prompt: 'Choose the punctuation that joins these two complete clauses accurately.', stimulus: 'The culvert widened tidal flow_____ marsh salinity returned to historic levels.',
      choices: ['; consequently,', ', consequently,', ' consequently ', '; consequently'], answer: 0 },
    { id: 'pl_15b', step: 15, strand: 'vocabulary', prompt: 'Why did the profile describe the engineer as FRUGAL rather than STINGY?', stimulus: 'She repaired salvaged switches instead of ordering new lab kits.',
      choices: ['Stingy implies careful planning, while frugal implies wasteful habits.', 'Frugal conveys resourceful care, while stingy carries a selfish tone.', 'Both words share identical tone in technical engineering profiles.', 'Frugal refers only to materials, while stingy refers only to time.'], answer: 1 },
    { id: 'pl_16a', step: 16, strand: 'fluency', prompt: 'Which claim uses calibrated scientific wording for a one-semester pilot?', stimulus: 'Calibrated claim check',
      choices: ['Fall logs prove daily drills eliminate reading gaps across every school.', 'This short pilot demonstrates that longer lessons offer zero added value.', 'First-semester logs suggest daily drills improved accuracy in pilot classes.', 'Pilot data establishes permanent vocabulary mastery for every reader.'], answer: 2 },
    { id: 'pl_16b', step: 16, strand: 'comprehension', prompt: 'How do Source A and Source B fit together?', stimulus: 'Source A: Reflective roof coatings cut warehouse cooling loads right away. Source B: Street trees take years to mature but cool sidewalks and slow storm runoff.',
      choices: ['Source B refutes Source A by showing reflective roofs worsen runoff.', 'Source A proves towns should postpone planting street trees indefinitely.', 'Both sources examine indoor cooling loads inside older warehouses.', 'Together they support pairing immediate roof relief with long-term tree planting.'], answer: 3 },
  ];

  function getPlacementItemsForStep(step) {
    var s = Math.round(Number(step) || 11);
    return POWERUP_PLACEMENT_ITEMS.filter(function (it) { return it.step === s; });
  }

  // These short classroom stories are fictional. Each form pairs an
  // interpretation with a separate request to locate supporting evidence.
  function story(step, form, title, sentences, question, choices, evidence, index) {
    return {
      step: step, form: form, title: title, sentences: sentences, passage: sentences.join(' '),
      questions: [
        { kind: 'mc', prompt: question, choices: choices, answer: 0 },
        { kind: 'evidence_click', prompt: evidence, evidenceIndex: index }
      ]
    };
  }

  var POWERUP_CAPSTONES = {
    11: story(11, 'A', 'Rebuilding the Urban Tree Canopy', [
      'At Pine Street School, Jae compared two sections of sidewalk at noon.',
      'Pavement under the oaks felt cool, and puddles near the tree beds drained faster after a shower.',
      'The class planted three more trees and took turns watering them during the dry summer.'
    ], 'Which two observations explain the class’s decision to plant more trees?',
    ['Cooler pavement and quicker drainage', 'More shade and a longer summer', 'Larger puddles and cooler rain'],
    'Choose the sentence that describes how students cared for the new trees.', 2),
    12: story(12, 'A', 'A Trap That Can Open', [
      'In her model lobster trap, Inez cut an opening wide enough for small lobsters to crawl out.',
      'A cotton thread held a second panel shut until the thread broke down in water.',
      'If a trap was lost at sea, the panel could eventually swing open and release the remaining catch.'
    ], 'What problem was the cotton thread meant to solve?',
    ['A lost trap could keep animals inside.', 'Small lobsters needed a larger entrance.', 'A loose panel might close before the trap filled.'],
    'Choose the sentence that explains how small lobsters could escape right away.', 0),
    13: story(13, 'A', 'Reading History Inside Ice Cores', [
      'Each year of snowfall added a layer above the older snow in the class model of an ice core.',
      'Lena drew a stripe of dark ash midway up the model and placed a recent storm near the top.',
      'A separate lake sediment record showed ash from the same eruption, giving her team a second way to date that layer.'
    ], 'Why did Lena place the recent storm near the top?',
    ['Newer layers accumulated above earlier ones.', 'The ash floated to the top after each storm.', 'The lake record listed recent events first.'],
    'Choose the sentence that describes a second source of evidence.', 2),
    14: story(14, 'A', 'Listening Across Languages', [
      'When our class recorded a bilingual radio play, we disagreed about how two names sounded.',
      'We asked each speaker to say their own name slowly, then at the pace they used in conversation.',
      'Comparing those recordings helped the cast hear differences that a spelling guide alone had missed.'
    ], 'What does the narrator want readers to learn?',
    ['Recordings of speakers can clarify sounds that print leaves unclear.', 'A spelling guide is enough to settle every pronunciation.', 'Everyone should use the same pace in a radio play.'],
    'Choose the sentence that explains how the cast collected its examples.', 1),
    15: story(15, 'A', 'Evaluating School Solar Microgrids', [
      'A student team studied electricity bills before and after its school installed solar panels.',
      'The first annual bill fell by twelve percent, but the building had also closed for six weeks of renovations.',
      'The team requested bills from a year with a comparable number of school days before estimating the savings from solar power.'
    ], 'Which claim can the team defend with its current records?',
    ['The bill fell, but the records do not isolate the effect of the panels.', 'The panels reduced the bill by exactly twelve percent.', 'The renovations accounted for the entire reduction.'],
    'Choose the sentence that proposes a fairer comparison.', 2),
    16: story(16, 'A', 'Two Views of a Transit Change', [
      'Riverton’s bus logs showed that more riders boarded at the market after a new crossing opened.',
      'In interviews, several riders said the crossing made the stop easier to reach, while others cited a new evening route.',
      'The transit board had introduced the evening service during the same week as the crossing.'
    ], 'What conclusion takes account of both the logs and the interviews?',
    ['Ridership rose, and two changes may have contributed.', 'The crossing alone accounts for the increase in riders.', 'The interviews establish which change attracted more riders.'],
    'Choose the sentence that establishes the timing of the two changes.', 2)
  };

  var MORE_STORIES = {
    11: [
      story(11, 'B', 'The Cart with One Bad Wheel', [
        'Every time the library cart turned, its back wheel squeaked and jammed.',
        'Dev turned the cart over and unwound a long piece of yarn from the axle.',
        'On the next trip the full cart rolled around the corner without a sound.'
      ], 'What probably caused the problem with the wheel?',
      ['Yarn was wrapped around the axle.', 'The cart turned too slowly.', 'Dev carried too few books.'],
      'Choose the sentence that shows the repair worked.', 2),
      story(11, 'C', 'Practice After Dark', [
        'When the field lights failed, our coach moved practice to the gym.',
        'The gym floor was too small for a full game, so we practiced short passes in pairs.',
        'On Saturday, I spotted a teammate close by and passed just before a defender reached me.'
      ], 'Which detail connects the practice session to Saturday’s game?',
      ['The player used a short pass under pressure.', 'The defender switched on the field lights.', 'The whole team played a full game in the gym.'],
      'Choose the sentence that explains why the team changed locations.', 0)
    ],
    12: [
      story(12, 'B', 'A Window for the Stage Crew', [
        'Behind the curtain, Ana could hear the music but could not see the dancers.',
        'She cut a small viewing slot in a spare panel and covered it with dark mesh.',
        'During rehearsal, she watched the final jump through the slot and lowered the backdrop on cue.'
      ], 'What did the new panel allow Ana to do?',
      ['Time a scene change by watching the dancers', 'Make the music louder for the audience', 'Replace the moving backdrop with a curtain'],
      'Choose the sentence that describes the original obstacle.', 0),
      story(12, 'C', 'A Second Life for Banners', [
        'A shop gave our sewing club a stack of old street banners.',
        'To test the fabric, we made two bags and filled both with heavy library books.',
        'Only the bag with an extra row of stitches held together, so we reinforced every seam on the next batch.'
      ], 'What does “reinforced” mean in this report?',
      ['Made stronger', 'Took apart', 'Measured again'],
      'Choose the sentence that describes what the club did to compare the bags.', 1)
    ],
    13: [
      story(13, 'B', 'The Photograph in the Clock Shop', [
        'An undated photograph showed a clock shop with a newly painted sign.',
        'An invoice placed the sign’s installation in May, and a July newspaper described the shop’s demolition.',
        'Both documents came from the same year, although neither mentioned the photograph.'
      ], 'What can a historian infer from the two records?',
      ['The photograph was likely taken between installation and demolition.', 'The shop had already been demolished before May.', 'The newspaper printed the photograph on the day it was taken.'],
      'Choose the sentence that sets both limits on the date.', 1),
      story(13, 'C', 'Finding the Lost Stream', [
        'An old map traced a stream through a field that is now a parking lot.',
        'Residents recalled a footbridge, but they disagreed about its location.',
        'A road crew then uncovered a stone channel along the route shown on the map.'
      ], 'How does the crew’s discovery affect the map’s credibility?',
      ['It supplies physical evidence for the mapped route.', 'It proves each resident remembered the exact same spot.', 'It dates the construction of the footbridge.'],
      'Choose the sentence that explains why interviews alone left a question open.', 1)
    ],
    14: [
      story(14, 'B', 'Whose Name Goes on the Map?', [
        'The editor wanted to print only the official name of each city park.',
        'Our neighborhood library files included another name for the riverside park, one the rowing club had used for decades.',
        'We printed both names and added a short note about where each one came from.'
      ], 'Which editorial principle does the narrator’s decision illustrate?',
      ['Readers benefit from context about different local names.', 'Official records should always be discarded.', 'Every private nickname belongs on a public map.'],
      'Choose the sentence that gives evidence for the alternative name.', 1),
      story(14, 'C', 'One More Empty Chair', [
        'At each rehearsal, the director left an empty chair in the front row.',
        '“That is for someone who has never heard the story,” she reminded us whenever our jokes depended on private memories.',
        'By opening night, even my little brother could explain why the missing key mattered.'
      ], 'What does the empty chair represent?',
      ['A reminder to consider a newcomer’s point of view', 'A seat saved for a particular member of the cast', 'A warning that ticket sales were slow'],
      'Choose the sentence that suggests the revisions helped a new listener.', 2)
    ],
    15: [
      story(15, 'B', 'Who Answered the Survey?', [
        'To decide whether the library should open earlier, the council surveyed people waiting outside before opening time.',
        'Ninety of the hundred respondents favored the change.',
        'The student newspaper proposed collecting responses at midday and in the evening as well.'
      ], 'Why should the council be cautious about applying the result to all visitors?',
      ['The sample favored people already arriving early.', 'The number of supporters was lower than the number opposed.', 'The newspaper had already surveyed every evening visitor.'],
      'Choose the sentence that identifies how the sample was selected.', 0),
      story(15, 'C', 'The Jacket Trial', [
        'The outdoor club compared two jacket fabrics by pouring equal amounts of water over each sample.',
        'One fabric remained dry underneath, but the team had tested only a single piece of each material.',
        'Before placing a large order, the club repeated the trial with samples from four different batches.'
      ], 'What did testing several batches help the club evaluate?',
      ['Whether the first result was consistent across samples', 'Which company charged the lowest price', 'Whether the jackets were comfortable on a long hike'],
      'Choose the sentence that describes the controlled amount in the first trial.', 0)
    ],
    16: [
      story(16, 'B', 'An Apparent Contradiction', [
        'The ticket office reported twice as many museum visits this spring as last spring.',
        'The membership desk reported almost no change in the number of different visitors.',
        'A spring pass introduced in March allowed each holder to enter again without buying a new ticket.'
      ], 'How could both reports be accurate?',
      ['Many of the same people may have returned more often.', 'Both offices counted only first-time visitors.', 'The membership desk must have left out half the visitors.'],
      'Choose the sentence that identifies the measure the membership desk used.', 1),
      story(16, 'C', 'The View from the Back Row', [
        'Our sound meter recorded nearly identical volume levels at the front and back of the auditorium.',
        'In the audience survey, however, people near the rear doors reported missing parts of the dialogue.',
        'A rehearsal log noted that a passing train had rattled those doors during two quiet scenes.'
      ], 'Which conclusion respects the limits of all three sources?',
      ['Similar volume readings can coexist with brief interruptions that affect understanding.', 'The sound meter proves the audience heard every line.', 'The survey establishes that trains caused every missed word.'],
      'Choose the sentence that offers a possible explanation for the survey responses.', 2)
    ]
  };

  // Form B Alternate PowerUp Capstones (Steps 11-16) for semester-long non-repetitive story checks
  var POWERUP_ALT_CAPSTONES = {
    11: {
      step: 11, form: 'B', title: 'Restoring Historic Stone Aqueducts',
      sentences: [
        'Centuries before electric pumps existed, Roman and Andean engineers constructed sloped stone aqueducts to conduct fresh mountain water into dry valleys.',
        'Because even an irregular drop in slope could disrupt steady flow, builders collaborated closely with surveyors using water-filled levels.',
        'When modern historians inspect surviving stone arches, they uncover practical structural techniques that still inform sustainable irrigation.',
        'Today, students studying these channels see how careful planning conserves both water and energy across generations.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Why did ancient builders collaborate closely with surveyors on aqueduct slopes?', choices: ['An uneven drop in slope could interrupt steady water flow.', 'Surveyors painted bright signs onto every stone arch.', 'Electric pumps ran faster on steep mountain trails.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence explaining why modern historians still inspect surviving aqueduct arches.', evidenceIndex: 2 },
        { kind: 'mc', prompt: 'Using root DUCT (lead), what role does an aqueduct play in the passage?', choices: ['It leads mountain water steadily into dry valleys.', 'It blocks rain from entering stone basements.', 'It stores grain inside mountain caves.'], answer: 0 },
      ],
    },
    12: {
      step: 12, form: 'B', title: 'How Coastal Barometers & Telemetry Aid Fishers',
      sentences: [
        'Along the North Atlantic shelf, a network of autonomous weather buoys gathers hourly wind, wave, and barometric pressure readings.',
        'Each of the floating stations transmits telemetry back to shore before distant storms cross the horizon.',
        'Harbor crews compare those live readings against historic tide charts; therefore, working boats can return to port well ahead of steep swells.',
        'Whereas older fleets relied solely on shoreline lookouts, modern oceanographic sensors give coastal towns valuable preparation time.',
      ],
      questions: [
        { kind: 'mc', prompt: 'How does buoy telemetry help working harbor crews?', choices: ['It transmits live storm measurements early enough for boats to reach port.', 'It stops winter winds from blowing across the North Atlantic.', 'It replaces wooden piers with steel bridges.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that contrasts modern ocean sensors with older coastal lookouts.', evidenceIndex: 3 },
        { kind: 'mc', prompt: 'Using Greek AUTO (self), what does "autonomous weather buoys" mean here?', choices: ['Buoys that measure and transmit readings on their own without an onboard crew', 'Buoys steered by tugboats every afternoon', 'Buoys kept indoors inside harbor offices'], answer: 0 },
      ],
    },
    13: {
      step: 13, form: 'B', title: 'Mapping Ancient Shorelines with Cartography & Hydrology',
      sentences: [
        'Comparing nineteenth-century harbor maps with modern satellite cartography, coastal researchers noticed how barrier islands migrate slowly after major storms.',
        'Dr. Lin, a senior watershed hydrologist, tracks how shifting sandbars reshape tidal channels across decades.',
        'Because shallow marsh inlets filter sediment naturally, preserving undeveloped dunes protects inland roads more effectively than rigid concrete seawalls.',
        'Provided that coastal towns keep buffer zones open, migrating barrier beaches continue absorbing storm surge without costly yearly dredging.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What did comparing old harbor maps with satellite cartography reveal?', choices: ['Barrier islands gradually shift position following major storms.', 'Concrete seawalls grow taller by themselves each decade.', 'Nineteenth-century maps showed zero tidal channels.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence stating the condition required for barrier beaches to keep absorbing storm surge.', evidenceIndex: 3 },
        { kind: 'mc', prompt: 'Which phrase in sentence 2 acts as a nonessential appositive renaming Dr. Lin?', choices: ['a senior watershed hydrologist', 'across decades', 'shifting sandbars'], answer: 0 },
      ],
    },
    14: {
      step: 14, form: 'B', title: 'Evaluating School Compost Claims with Real Data',
      sentences: [
        'When a district proposed cafeteria composting, one editorial questioned whether middle school students would sort lunch trays consistently.',
        'Rather than relying on anecdotal guesses, student environmental clubs weighed landfill and compost bins across four schools for six weeks.',
        'Audit logs substantiated a 48 percent drop in cafeteria landfill weight; nonetheless, sorting accuracy slipped whenever picture signs fell off the walls.',
        'By laminating clear bilingual icon signs above every bin, schools kept contamination low while lowering annual hauling fees.',
      ],
      questions: [
        { kind: 'mc', prompt: 'How did student clubs answer the editorial\'s counterclaim?', choices: ['They weighed bins for six weeks across four schools and fixed sign durability.', 'They argued that nobody should ever read local editorials.', 'They stopped serving lunches during the six-week audit.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that reports both the empirical gain and the operational hiccup found in the audit.', evidenceIndex: 2 },
        { kind: 'mc', prompt: 'Why did the clubs reject "anecdotal guesses" in sentence 2?', choices: ['Systematic bin weights provide verifiable data rather than isolated impressions.', 'Anecdotal guesses required laminated bilingual signs.', 'Weighing bins took less than thirty seconds once a year.'], answer: 0 },
      ],
    },
    15: {
      step: 15, form: 'B', title: 'Quiet Craft in a Community Repair Cafe',
      sentences: [
        'Every third Saturday, the neighborhood library basement turns into a bustling repair workshop — part engineering bench, part living room.',
        'Teen volunteers sit beside retired electricians, juxtaposing fresh coding skills with decades of practical mechanical know-how.',
        'When a frayed toaster cord or jammed bicycle brake hums back to life, owners leave with more than a fixed appliance; moreover, tons of usable metal stay out of county landfills.',
        'The organizers adopt a pragmatic motto: teaching neighbors to diagnose small repairs builds lasting confidence long after the Saturday tables fold away.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What implied theme runs through this nonfiction profile?', choices: ['Sharing practical repair skills across generations reduces waste and strengthens community confidence.', 'Libraries should replace all books with broken toasters.', 'Teenagers prefer working completely alone on mechanical projects.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that illustrates intergenerational skill sharing using juxtaposition.', evidenceIndex: 1 },
        { kind: 'mc', prompt: 'Why does the author use the metaphor "part engineering bench, part living room"?', choices: ['To convey both technical problem-solving and warm neighborhood welcome', 'To explain that the basement has no chairs or lamps', 'To argue that workshops belong only inside private homes'], answer: 0 },
      ],
    },
    16: {
      step: 16, form: 'B', title: 'Synthesizing Dark-Sky Lighting Studies',
      sentences: [
        'Source A, a municipal engineering audit, showed that shielding outdoor streetlamps downward cut wasted glare by 60 percent while keeping sidewalks brightly lit for evening walkers.',
        'Source B, a regional ornithology report, found that nocturnal songbirds stayed on migratory routes more reliably across towns using warm shielded fixtures.',
        'Taken together, both studies qualify the assumption that dimmer skies require darker sidewalks: well-aimed optics serve pedestrians and wildlife simultaneously.',
        'Preliminary municipal budgets also suggest that shielded LED retrofits lower electricity bills, giving towns transparent criteria for phased streetlamp upgrades.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What unified insight emerges from synthesizing Source A and Source B?', choices: ['Downward-shielded warm lighting illuminates sidewalks well while reducing glare that disrupts migrating birds.', 'Sidewalks must stay pitch black to help nocturnal songbirds migrate.', 'Ornithologists and municipal engineers disagree about whether electricity costs money.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that synthesizes both sources to qualify a common assumption.', evidenceIndex: 2 },
        { kind: 'mc', prompt: 'Why does sentence 4 describe municipal budget estimates as "preliminary"?', choices: ['To keep the financial claim honest and calibrated while phased upgrades continue', 'To prove that no town has ever tested LED streetlamps', 'To imply that sidewalk lighting cannot be measured'], answer: 0 },
      ],
    },
  };

  Object.keys(POWERUP_ALT_CAPSTONES).forEach(function (k) {
    POWERUP_ALT_CAPSTONES[k].passage = POWERUP_ALT_CAPSTONES[k].sentences.join(' ');
  });

  // ==================== 4. LIVE POWERUP MULTI-BANK ADAPTER (STEPS 11-16) ====================
  function generatePowerUpItemsForStep(step, options) {
    var s = Math.round(Number(step) || 11);
    if (s < 11 || s > 16) return [];
    var opts = options || {};
    var out = getPowerUpItemsForStep(s);
    var deep = root && root.AlloReadingPathwayDeepBanks;
    var gen = root && root.AlloReadingPathwayGenerators;
    if (!deep && typeof require === 'function') { try { deep = require('./packets_pathway_deep_banks.js'); } catch (_) {} }
    if (!gen && typeof require === 'function') { try { gen = require('./packets_pathway_generators.js'); } catch (_) {} }
    if (deep && deep.getReadingPairs) out = out.concat(deep.getReadingPairs(s));
    if (deep && typeof deep.getInteractiveNonMcForStep === 'function') {
      out = out.concat(deep.getInteractiveNonMcForStep(s));
    }

    // Map Steps 11-12 -> bridge/hilo, 13-14 -> builder/ms, 15-16 -> advanced/hs across secondary Grammar, Morphology & Comp banks
    var morphZone = s <= 12 ? 'bridge' : (s <= 14 ? 'builder' : 'advanced');
    var gramZone = s <= 12 ? 'bridge' : (s <= 14 ? 'builder' : ['advanced', 'stretch']);
    var compZone = s <= 12 ? 'hilo' : (s <= 14 ? 'ms' : 'hs');

    if (gen && opts.morphBank) {
      gen.generateFromMorphologyBank(opts.morphBank, 10, { seed: String(opts.seed || 'pu') + ':s' + s, limit: 12, zone: morphZone }).forEach(function (it) {
        out.push(Object.assign({}, it, { id: 'pu_s' + s + '_' + it.id, step: s }));
      });
    }
    if (deep && opts.grammarBank) {
      deep.generateFromGrammarBank(opts.grammarBank, s, { seed: String(opts.seed || 'pu') + ':g' + s, limit: 12, zone: gramZone }).forEach(function (it) {
        out.push(Object.assign({}, it, { id: 'pu_s' + s + '_' + it.id, step: s }));
      });
    }
    if (deep && opts.compBank) {
      deep.generateFromCompBank(opts.compBank, s, { seed: String(opts.seed || 'pu') + ':c' + s, limit: 10, zone: compZone }).forEach(function (it) {
        out.push(Object.assign({}, it, { id: 'pu_s' + s + '_' + it.id, step: s }));
      });
    }
    return out;
  }

  // ==================== 5. CALM PURE-DOM SVG STORYBOOK WORLD SCENES (STEPS 1-16) ====================
  var WORLD_PALETTES = {
    1: { title: 'Listening Meadow', sky: '#e0f2fe', hill1: '#86efac', hill2: '#22c55e', accent: '#f59e0b' },
    2: { title: 'Sound Brook', sky: '#dbeafe', hill1: '#6ee7b7', hill2: '#059669', accent: '#0284c7' },
    3: { title: 'Short-Vowel Cottage', sky: '#fef3c7', hill1: '#a7f3d0', hill2: '#16a34a', accent: '#ea580c' },
    4: { title: 'Digraph Lanterns', sky: '#e0e7ff', hill1: '#99f6e4', hill2: '#0f766e', accent: '#f59e0b' },
    5: { title: 'Blend Pine Trail', sky: '#dcfce7', hill1: '#6ee7b7', hill2: '#15803d', accent: '#0369a1' },
    6: { title: 'Silent-e Lake', sky: '#cffafe', hill1: '#93c5fd', hill2: '#1d4ed8', accent: '#f59e0b' },
    7: { title: 'Vowel-Team Harbor', sky: '#e0f2fe', hill1: '#7dd3fc', hill2: '#0369a1', accent: '#ea580c' },
    8: { title: 'Pattern Lighthouse', sky: '#ede9fe', hill1: '#c4b5fd', hill2: '#4338ca', accent: '#f59e0b' },
    9: { title: 'Syllable Observatory', sky: '#e0e7ff', hill1: '#a5b4fc', hill2: '#3730a3', accent: '#10b981' },
    10: { title: 'Word-Parts Summit', sky: '#fef9c3', hill1: '#86efac', hill2: '#0f766e', accent: '#4338ca' },
  };

  function buildWorldSceneSvg(doc, step, unitsDone, totalUnits, isCardsSkin) {
    if (!doc || typeof doc.createElementNS !== 'function') return null;
    var s = Math.max(1, Math.min(16, Math.round(Number(step) || 1)));
    var done = Math.max(0, Math.min(totalUnits || 5, Number(unitsDone) || 0));
    var total = Math.max(1, Number(totalUnits) || 5);
    var ns = 'http://www.w3.org/2000/svg';
    var mk = function (tag, attrs, text) {
      var n = doc.createElementNS(ns, tag);
      if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      if (text != null) n.textContent = String(text);
      return n;
    };

    // Mature PowerUp / Cards skin academic milestone progress bar (Steps 11-16 or Cards skin)
    if (s >= 11 || isCardsSkin) {
      var msInfo = getPowerUpMilestone(s);
      var headerLabel = msInfo ? ('Step ' + s + ' · ' + msInfo.name) : ('Step ' + s + ' · Milestone Units');
      var svgC = mk('svg', { viewBox: '0 0 560 84', class: 'pw-world-svg pw-world-svg-academic', role: 'img', 'aria-label': headerLabel + ' — ' + done + ' of ' + total + ' milestone units complete' });
      svgC.appendChild(mk('rect', { x: 0, y: 0, width: 560, height: 84, rx: 12, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 1.5 }));
      svgC.appendChild(mk('text', { x: 20, y: 21, 'font-size': 11, 'font-weight': 'bold', fill: '#334155' }, headerLabel));
      svgC.appendChild(mk('text', { x: 540, y: 21, 'text-anchor': 'end', 'font-size': 11, fill: '#475569' }, done + ' / ' + total + ' units'));
      svgC.appendChild(mk('line', { x1: 56, y1: 52, x2: 504, y2: 52, stroke: '#cbd5e1', 'stroke-width': 3 }));
      if (done > 1 && total > 1) {
        var fillEnd = 56 + Math.round((448 / (total - 1)) * Math.min(total - 1, done - 1));
        svgC.appendChild(mk('line', { x1: 56, y1: 52, x2: fillEnd, y2: 52, stroke: '#3730a3', 'stroke-width': 3 }));
      }
      // Render clean academic milestone nodes with zero lantern/storybook motifs
      for (var i = 0; i < total; i += 1) {
        var cx = 56 + Math.round((448 / Math.max(1, total - 1)) * i);
        var completed = i < done;
        var active = i === done && done < total;
        if (active) {
          svgC.appendChild(mk('circle', { cx: cx, cy: 52, r: 19, fill: '#e0e7ff', opacity: 0.9 }));
        }
        svgC.appendChild(mk('circle', { cx: cx, cy: 52, r: 14, fill: completed ? '#3730a3' : '#ffffff', stroke: completed || active ? '#3730a3' : '#94a3b8', 'stroke-width': active ? 3 : 2 }));
        svgC.appendChild(mk('text', { x: cx, y: 57, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: completed ? '#ffffff' : (active ? '#3730a3' : '#475569') }, completed ? '✓' : ('U' + (i + 1))));
      }
      return svgC;
    }

    // Warm Illustrated Storybook Nature World with Story Trail-inspired animated sky & lanterns (Steps 1-10 in Cottage skin)
    var pal = WORLD_PALETTES[s] || WORLD_PALETTES[1];
    var svg = mk('svg', { viewBox: '0 0 560 116', class: 'pw-world-svg pw-world-svg-k5', role: 'img', 'aria-label': pal.title + ' — ' + done + ' of ' + total + ' unit lanterns lit' });
    svg.appendChild(mk('rect', { x: 0, y: 0, width: 560, height: 116, rx: 14, fill: pal.sky }));
    // Calm drifting clouds (CSS animation disabled under prefers-reduced-motion: reduce)
    var cloudG = mk('g', { class: 'pw-scene-cloud', opacity: 0.78 });
    cloudG.appendChild(mk('ellipse', { cx: 210, cy: 24, rx: 28, ry: 9, fill: '#ffffff' }));
    cloudG.appendChild(mk('ellipse', { cx: 228, cy: 20, rx: 18, ry: 8, fill: '#ffffff' }));
    cloudG.appendChild(mk('ellipse', { cx: 378, cy: 30, rx: 22, ry: 7, fill: '#ffffff' }));
    svg.appendChild(cloudG);
    // Warm glowing sun / moon medallion
    svg.appendChild(mk('circle', { cx: 496, cy: 28, r: 22, fill: '#fef08a', opacity: 0.5, class: 'pw-scene-glow' }));
    svg.appendChild(mk('circle', { cx: 496, cy: 28, r: 14, fill: '#f59e0b', opacity: 0.9 }));
    // Rolling meadow hills & Story Trail landmark cottage silhouette
    svg.appendChild(mk('ellipse', { cx: 160, cy: 116, rx: 225, ry: 54, fill: pal.hill1 }));
    svg.appendChild(mk('ellipse', { cx: 420, cy: 122, rx: 235, ry: 56, fill: pal.hill2 }));
    var cottageG = mk('g', { opacity: 0.85 });
    cottageG.appendChild(mk('rect', { x: 498, y: 76, width: 28, height: 20, rx: 2, fill: '#fef3c7', stroke: '#92400e', 'stroke-width': 1.4 }));
    cottageG.appendChild(mk('polygon', { points: '494,77 512,63 530,77', fill: '#b45309' }));
    cottageG.appendChild(mk('rect', { x: 508, y: 84, width: 8, height: 12, rx: 1, fill: '#f59e0b' }));
    svg.appendChild(cottageG);
    // Dotted footpath with stepping trail
    svg.appendChild(mk('path', { d: 'M 46 74 Q 260 56 486 74', fill: 'none', stroke: '#0f766e', opacity: 0.5, 'stroke-width': 3, 'stroke-dasharray': '7 5' }));
    for (var u = 0; u < total; u += 1) {
      var lx = 68 + Math.round((396 / Math.max(1, total - 1)) * u);
      var ly = 66 - (u % 2 === 0 ? 4 : -4);
      var isLit = u < done;
      var isActive = u === done && done < total;
      if (isLit || isActive) {
        svg.appendChild(mk('circle', { cx: lx, cy: ly, r: 21, fill: isLit ? '#fef08a' : '#ffffff', opacity: isLit ? 0.72 : 0.65, class: isActive ? 'pw-scene-glow' : '' }));
      }
      svg.appendChild(mk('circle', { cx: lx, cy: ly, r: 13, fill: isLit ? pal.accent : '#ffffff', stroke: isLit ? '#92400e' : (isActive ? '#3730a3' : '#475569'), 'stroke-width': isActive ? 3 : 2 }));
      svg.appendChild(mk('text', { x: lx, y: ly + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: isLit ? '#ffffff' : (isActive ? '#3730a3' : '#334155') }, isLit ? '★' : String(u + 1)));
    }
    svg.appendChild(mk('text', { x: 16, y: 24, 'font-size': 13, 'font-weight': 'bold', fill: '#0f172a' }, 'Step ' + s + ' · ' + pal.title));
    return svg;
  }

  function buildCelebrationVignetteSvg(doc, step, kind, isCardsSkin) {
    if (!doc || typeof doc.createElementNS !== 'function') return null;
    var s = Math.max(1, Math.min(16, Math.round(Number(step) || 1)));
    if (s >= 11 || isCardsSkin) return null;
    var pal = WORLD_PALETTES[s] || WORLD_PALETTES[1];
    var ns = 'http://www.w3.org/2000/svg';
    var mk = function (tag, attrs, text) {
      var n = doc.createElementNS(ns, tag);
      if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      if (text != null) n.textContent = String(text);
      return n;
    };
    var svg = mk('svg', {
      viewBox: '0 0 132 104',
      class: 'pw-celebration-vignette',
      role: 'img',
      'aria-label': (kind === 'step' ? 'Milestone lantern celebration for ' : 'Unit lantern celebration for ') + pal.title
    });
    svg.appendChild(mk('rect', { x: 2, y: 2, width: 128, height: 100, rx: 16, fill: pal.sky, stroke: '#cbd5e1', 'stroke-width': 1.5 }));
    svg.appendChild(mk('ellipse', { cx: 66, cy: 104, rx: 72, ry: 28, fill: pal.hill1 }));
    svg.appendChild(mk('path', { d: 'M 24 84 Q 66 16 108 84', fill: 'none', stroke: '#0f766e', 'stroke-width': 2.5, 'stroke-dasharray': '5 4', opacity: 0.6 }));
    // Glowing Story Trail lantern medallion
    svg.appendChild(mk('circle', { cx: 66, cy: 52, r: 26, fill: '#fef08a', opacity: 0.72, class: 'pw-scene-glow' }));
    svg.appendChild(mk('rect', { x: 52, y: 34, width: 28, height: 34, rx: 8, fill: '#f59e0b', stroke: '#92400e', 'stroke-width': 2 }));
    svg.appendChild(mk('rect', { x: 57, y: 40, width: 18, height: 22, rx: 4, fill: '#fef9c3' }));
    svg.appendChild(mk('text', { x: 66, y: 56, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 'bold', fill: '#92400e' }, kind === 'step' ? '★' : '✓'));
    // Gentle floating sparkles (reduced-motion safe)
    [[26, 28], [104, 30], [34, 62], [98, 60]].forEach(function (pt, idx) {
      svg.appendChild(mk('circle', {
        cx: pt[0], cy: pt[1], r: idx % 2 === 0 ? 3.5 : 2.5,
        fill: '#f59e0b', class: 'pw-cel-sparkle'
      }));
    });
    return svg;
  }

  function getPowerUpMilestone(step) {
    var s = Math.round(Number(step) || 11);
    for (var i = 0; i < POWERUP_MILESTONES.length; i += 1) {
      if (POWERUP_MILESTONES[i].step === s) return POWERUP_MILESTONES[i];
    }
    return null;
  }

  function balanceCapstoneChoices(cap, formOffset) {
    if (!cap || typeof cap !== 'object' || !Array.isArray(cap.questions)) return cap;
    var stepOffset = Math.abs((Number(cap.step) || 11) - 11);
    var offset = Number(formOffset) || 0;
    var mcIdx = 0;
    var questions = cap.questions.map(function (q, qi) {
      if (!q || q.kind === 'evidence_click' || !Array.isArray(q.choices) || q.choices.length < 2 ||
          !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) {
        return q ? Object.assign({}, q) : q;
      }
      var len = q.choices.length;
      var target = (stepOffset + offset + mcIdx) % len;
      mcIdx += 1;
      var correct = q.choices[q.answer];
      var distractors = [];
      for (var i = 0; i < len; i += 1) {
        if (i !== q.answer) distractors.push(q.choices[i]);
      }
      var mixed = shuffle(distractors, 'pu-cap:' + cap.step + ':' + (cap.form || '') + ':' + (cap.title || '') + ':' + qi);
      var ordered = [];
      var dPtr = 0;
      for (var p = 0; p < len; p += 1) {
        ordered.push(p === target ? correct : mixed[dPtr++]);
      }
      return Object.assign({}, q, { choices: ordered, answer: target });
    });
    return Object.assign({}, cap, {
      sentences: Array.isArray(cap.sentences) ? cap.sentences.slice() : cap.sentences,
      questions: questions,
    });
  }

  function getPowerUpCapstone(step, formIndex) {
    var s = Math.round(Number(step) || 11);
    var list = getPowerUpCapstonesForStep(s);
    if (!list.length) return null;
    if (formIndex == null) return list[0];
    var idx = Math.max(0, Math.round(Number(formIndex) || 0)) % list.length;
    return list[idx];
  }

  function getPowerUpCapstonesForStep(step) {
    var s = Math.round(Number(step) || 11);
    var out = [];
    if (POWERUP_CAPSTONES[s]) out.push(balanceCapstoneChoices(POWERUP_CAPSTONES[s], 0));
    if (POWERUP_ALT_CAPSTONES[s]) out.push(balanceCapstoneChoices(POWERUP_ALT_CAPSTONES[s], 1));
    return out;
  }

  function getPowerUpCapstones(step, options) {
    var first = getPowerUpCapstone(step);
    if (!first) return [];
    var more = (MORE_STORIES[first.step] || []).map(function (c, idx) {
      return balanceCapstoneChoices(c, idx + 1);
    });
    var list = [first].concat(more);
    if (options && options.includeAlt && POWERUP_ALT_CAPSTONES[first.step]) {
      var alt = balanceCapstoneChoices(POWERUP_ALT_CAPSTONES[first.step], 1);
      var dup = list.some(function (c) { return c && c.title === alt.title; });
      if (!dup) list.push(Object.assign({}, alt, { form: 'D' }));
    }
    return list;
  }

  var api = {
    VERSION: VERSION,
    POWERUP_MILESTONES: POWERUP_MILESTONES,
    POWERUP_ITEMS: POWERUP_ITEMS,
    POWERUP_EXTRA_ITEMS: POWERUP_EXTRA_ITEMS,
    POWERUP_PLACEMENT_ITEMS: POWERUP_PLACEMENT_ITEMS,
    POWERUP_CAPSTONES: POWERUP_CAPSTONES,
    POWERUP_ALT_CAPSTONES: POWERUP_ALT_CAPSTONES,
    WORLD_PALETTES: WORLD_PALETTES,
    getPowerUpMilestone: getPowerUpMilestone,
    getPowerUpItemsForStep: getPowerUpItemsForStep,
    getPlacementItemsForStep: getPlacementItemsForStep,
    getPowerUpCapstone: getPowerUpCapstone,
    getPowerUpCapstones: getPowerUpCapstones,
    getPowerUpCapstonesForStep: getPowerUpCapstonesForStep,
    generatePowerUpItemsForStep: generatePowerUpItemsForStep,
    buildWorldSceneSvg: buildWorldSceneSvg,
    buildCelebrationVignetteSvg: buildCelebrationVignetteSvg,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayPowerUp = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
