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
    return {
      id: cfg.id,
      source: cfg.source || 'powerup_core',
      itemType: cfg.itemType || 'mc',
      step: cfg.step,
      strand: cfg.strand,
      skillCode: cfg.skillCode,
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
        workedExamples: [{ word: cfg.targetWord || cfg.correct, breakdown: cfg.visualCue, cue: cfg.guidedHint }],
        checkPrompt: checkPrompt,
        checkStimulus: checkStimulus,
        checkChoices: pair,
        checkAnswer: pair.indexOf(checkCorrect),
      },
    };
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
      correct: 'build together again', distractors: ['tear apart once', 'carry far away', 'write down quickly'],
      visualCue: '[re = again] + [struct = build]', guidedHint: 're- means again and struct means build.', ruleTitle: 'Peel Prefixes & Roots', ruleBody: 'Prefix re- (again) + root struct (build) = build again.' }),
    makeMc({ id: 'pu11_morph_2', step: 11, strand: 'vocabulary', skillCode: 'pu_prefix_dis', skillName: 'Prefix dis- meaning', targetWord: 'disrupt',
      prompt: 'In "Heavy snow may DISRUPT morning bus routes," what does DISRUPT mean?', stimulus: 'dis- (apart) + rupt (break)',
      correct: 'break up or interrupt normal flow', distractors: ['speed up smoothly', 'repair completely', 'measure carefully'],
      visualCue: '[dis = apart] + [rupt = break]', guidedHint: 'Root rupt means break, as in erupt or interrupt.', ruleTitle: 'Latin Root RUPT', ruleBody: 'Root rupt (break) with prefix dis- means break apart or interrupt.' }),
    makeMc({ id: 'pu11_gram_1', step: 11, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_complete_clause', skillName: 'Complete Sentence vs Fragment', targetWord: 'collects',
      prompt: 'Choose the verb that turns this fragment into a complete sentence.', stimulus: 'Every Tuesday morning, the harbor lab _____ water samples.',
      sentenceBefore: 'Every Tuesday morning, the harbor lab ', sentenceAfter: ' water samples.',
      correct: 'collects', distractors: ['collecting', 'to collect', 'collected by'],
      visualCue: 'Subject (lab) + finite verb (collects)', guidedHint: 'A complete clause needs a main verb matching singular subject "lab".', ruleTitle: 'Complete Clauses Need a Main Verb', ruleBody: 'Singular subject "lab" pairs with finite verb "collects".' }),
    makeMc({ id: 'pu11_gram_2', step: 11, strand: 'fluency', skillCode: 'pu_clause_boundary', skillName: 'Academic Clause Fluency', targetWord: 'Although',
      prompt: 'Which sentence punctuates the introductory dependent clause cleanly?', stimulus: 'Clause fluency check',
      correct: 'Although the fog thickened, the ferry stayed on schedule.', distractors: ['Although the fog thickened. The ferry stayed on schedule.', 'Although, the fog thickened the ferry stayed on schedule.', 'Although the fog thickened the ferry, stayed on schedule.'],
      visualCue: '[Dependent clause], [Independent clause].', guidedHint: 'Place a comma right after an opening dependent clause.', ruleTitle: 'Comma After Opening Dependent Clauses', ruleBody: 'When a sentence starts with Although/Because/While, place a comma before the main clause.' }),
    makeMc({ id: 'pu11_comp_1', step: 11, strand: 'comprehension', skillCode: 'pu_main_idea', skillName: 'Central Idea', targetWord: 'insulation',
      prompt: 'What is the central idea of this short excerpt?', stimulus: 'Adding weather-stripping around older classroom windows cuts winter drafts in half. Schools save heating fuel while keeping desks comfortable on freezing mornings.',
      correct: 'Sealing window drafts lowers heating costs and improves classroom comfort.', distractors: ['Older schools should replace every desk each winter.', 'Weather-stripping only works during summer heat waves.', 'Heating fuel is measured in classroom windows.'],
      visualCue: 'Combine both sentences: lower fuel + higher comfort.', guidedHint: 'Look for the idea that covers ALL sentences, not just one detail.', ruleTitle: 'Central Idea Covers the Whole Excerpt', ruleBody: 'A central idea unites the key cause and result across sentences.' }),
    makeMc({ id: 'pu11_comp_2', step: 11, strand: 'vocabulary', skillCode: 'pu_context_vocab', skillName: 'Context Clues', targetWord: 'conserve',
      prompt: 'In "Motion sensors help schools CONSERVE electricity after hours," CONSERVE means:', stimulus: 'Motion sensors switch empty hallway lights off automatically.',
      correct: 'use carefully without wasting', distractors: ['generate with wind turbines', 'measure in volts', 'sell to neighbors'],
      visualCue: 'Turning off empty lights -> saving power.', guidedHint: 'Look at what motion sensors actually do in empty hallways.', ruleTitle: 'Use Cause-Effect Context Clues', ruleBody: 'Switching off unused lights explains conserving (saving) energy.' }),
    makeMc({ id: 'pu11_morph_3', step: 11, strand: 'structural', skillCode: 'pu_assim_in_il', skillName: 'Assimilated Prefix il- (not)', targetWord: 'illegible',
      prompt: 'Why does the prefix in- change to IL- in ILLEGIBLE (not readable)?', stimulus: 'in- + leg (read) + -ible -> illegible',
      correct: 'The prefix blends to match the starting letter l of the root leg', distractors: ['The prefix means inside a library', 'The letter l replaces the vowel i', 'The root leg means fast writing'],
      visualCue: 'in- + [l]egible -> [il]legible (double l)', guidedHint: 'Say in-legible aloud: the /n/ slides into /l/ for smooth pronunciation.', ruleTitle: 'Prefix Assimilation: in- -> il- Before L', ruleBody: 'Latin prefix in- (not) assimilates to il- before roots starting with l (illegible, illogical).' }),
    makeMc({ id: 'pu11_morph_4', step: 11, strand: 'structural', skillCode: 'pu_assim_in_ir', skillName: 'Assimilated Prefix ir- (not)', targetWord: 'irregular',
      prompt: 'Using assimilated prefix IR- (not) + root REG (rule), an IRREGULAR coastline is one that:', stimulus: 'ir- (not) + reg (rule/straight) + -ular',
      correct: 'does not follow an even or predictable pattern', distractors: ['runs in a straight geometric line', 'was mapped during winter storms', 'has zero rocky coves'],
      visualCue: '[ir = not] + [reg = rule/straight]', guidedHint: 'in- turns into ir- before r, creating double r in irregular.', ruleTitle: 'Prefix Assimilation: in- -> ir- Before R', ruleBody: 'Prefix in- shifts to ir- before r-roots (irregular, irreversible) and means not.' }),
    makeMc({ id: 'pu11_morph_5', step: 11, strand: 'structural', skillCode: 'pu_assim_com_col', skillName: 'Assimilated Prefix col- (together)', targetWord: 'collaborate',
      prompt: 'How do prefix COL- and root LABOR form the meaning of COLLABORATE?', stimulus: 'com- (together) + labor (work) + -ate -> collaborate',
      correct: 'work together toward a shared goal', distractors: ['work alone in silence', 'collect old wooden tools', 'abandon a project early'],
      visualCue: '[col = together] + [labor = work]', guidedHint: 'com- assimilates to col- right before an l-root like labor.', ruleTitle: 'Prefix Assimilation: com- -> col- Before L', ruleBody: 'Prefix com- (with/together) changes to col- before l (collaborate, collect).' }),
    makeMc({ id: 'pu11_morph_6', step: 11, strand: 'vocabulary', skillCode: 'pu_assim_sub_sup', skillName: 'Assimilated Prefix sup- (under)', targetWord: 'suppress',
      prompt: 'In "Wet moss helped SUPPRESS sparks along the campfire ring," what does SUPPRESS mean?', stimulus: 'sub- (under) + press (push) -> suppress',
      correct: 'hold down or stop from spreading', distractors: ['lift high into the air', 'measure with a scale', 'paint with bright chalk'],
      visualCue: '[sup = under] + [press = push down]', guidedHint: 'sub- assimilates to sup- before p-roots like press and port.', ruleTitle: 'Prefix Assimilation: sub- -> sup- Before P', ruleBody: 'sub- (under) becomes sup- before p (suppress, support), signaling holding under or down.' }),
    makeMc({ id: 'pu11_morph_7', step: 11, strand: 'vocabulary', skillCode: 'pu_root_duct', skillName: 'Latin Root duct (lead)', targetWord: 'aqueduct',
      prompt: 'Using aqua (water) + Latin root DUCT (lead), what is an AQUEDUCT?', stimulus: 'aqua (water) + duct (lead/channel)',
      correct: 'a channel or bridge built to carry water to towns', distractors: ['a diving suit made of rubber', 'a small pond without outlets', 'a list of local fish species'],
      visualCue: '[aqua = water] + [duct = lead]', guidedHint: 'Root duct appears in conduct (lead together) and air duct.', ruleTitle: 'Latin Root DUCT = Lead or Channel', ruleBody: 'Duct/duc (lead) builds academic words such as aqueduct, conduct, and deduct.' }),
    makeMc({ id: 'pu11_morph_8', step: 11, strand: 'vocabulary', skillCode: 'pu_root_spect', skillName: 'Latin Root spect (look)', targetWord: 'inspect',
      prompt: 'Using in- (into) + Latin root SPECT (look), when engineers INSPECT a bridge they:', stimulus: 'in- (into) + spect (look)',
      correct: 'look closely into its condition for wear or damage', distractors: ['close the bridge for a parade', 'guess its age from a postcard', 'repaint only the road signs'],
      visualCue: '[in = into] + [spect = look]', guidedHint: 'Root spect also appears in spectacles, spectator, and perspective.', ruleTitle: 'Latin Root SPECT = Look or Examine', ruleBody: 'Root spect (look) anchors inspect, respect, prospect, and retrospective.' }),
    makeMc({ id: 'pu11_gram_3', step: 11, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_assim_in_im', skillName: 'Assimilated Prefix im- in Context', targetWord: 'immobile',
      prompt: 'Choose the word built with assimilated prefix im- (not) + root mob (move).', stimulus: 'Frozen mud kept the heavy supply wagon _____ until midday sun thawed the ruts.',
      sentenceBefore: 'Frozen mud kept the heavy supply wagon ', sentenceAfter: ' until midday sun thawed the ruts.',
      correct: 'immobile', distractors: ['inmobile', 'portable', 'retractable'],
      visualCue: 'in- + [m]obile -> [im]mobile (double m)', guidedHint: 'Before m, p, or b, prefix in- shifts to im- (immobile, impossible).', ruleTitle: 'Prefix Assimilation: in- -> im- Before M, P, B', ruleBody: 'Use im- before roots beginning with m, p, or b (immobile, impatient, imbalance).' }),
    makeMc({ id: 'pu11_gram_4', step: 11, strand: 'fluency', skillCode: 'pu_fix_fragment', skillName: 'Eliminating Dependent Fragments', targetWord: 'complete',
      prompt: 'Which option fixes this fragment cleanly into one complete sentence?', stimulus: 'Fragment: While the robotics team tested the new axle gear.',
      correct: 'While the robotics team tested the new axle gear, sensors logged wheel speed.', distractors: ['While the robotics team. Tested the new axle gear.', 'Testing the new axle gear on the robotics table.', 'While the robotics team, testing the new axle gear.'],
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
      prompt: 'Using contra- (against) + root DICT (speak), when new findings CONTRADICT an older claim they:', stimulus: 'contra- (against) + dict (speak/say)',
      correct: 'go directly against or disagree with the earlier claim', distractors: ['repeat the earlier claim word for word', 'translate the claim into maps', 'postpone the meeting until spring'],
      visualCue: '[contra = against] + [dict = speak]', guidedHint: 'Root dict appears in dictate, dictionary, and predict (say before).', ruleTitle: 'Latin Root DICT = Say or Declare', ruleBody: 'Contra- (against) + dict (say) means state the opposite.' }),
    makeMc({ id: 'pu11_comp_4', step: 11, strand: 'comprehension', skillCode: 'pu_main_idea_pollinator', skillName: 'Central Idea in STEM Text', targetWord: 'corridor',
      prompt: 'What is the central idea of this short ecology report?', stimulus: 'Replacing mowed highway strips with native milkweed and goldenrod creates pollinator corridors across counties. Bees and butterflies use these flowering strips to feed and travel between larger meadows.',
      correct: 'Planting native wildflowers along roadsides connects habitats that pollinators need.', distractors: ['Mowing grass every morning helps butterflies fly faster.', 'Goldenrod only grows beside busy airports.', 'Counties should pave meadows to widen highways.'],
      visualCue: 'Roadside wildflowers -> feeding + travel links between meadows.', guidedHint: 'Pick the sentence that summarizes both the action and its ecological effect.', ruleTitle: 'Unite Action and Effect in Central Ideas', ruleBody: 'A strong central idea states both what is done and why it matters in the passage.' }),
    makeMc({ id: 'pu11_comp_5', step: 11, strand: 'comprehension', skillCode: 'pu_detail_verify', skillName: 'Explicit Text Verification', targetWord: 'permeable',
      prompt: 'According to the excerpt, how does permeable pavement help after heavy rain?', stimulus: 'Unlike solid asphalt, permeable concrete contains tiny connected pores. Rainwater drains straight through the surface into a gravel bed below, reducing muddy street puddles.',
      correct: 'Tiny pores let rainwater soak down into a gravel bed instead of pooling on streets.', distractors: ['Solid asphalt absorbs twice as much water as gravel.', 'Permeable concrete freezes rain into solid ice blocks.', 'Street puddles evaporate faster on painted asphalt.'],
      visualCue: 'Connected pores -> drains into gravel bed -> fewer puddles.', guidedHint: 'Re-read the second sentence carefully to match the exact mechanism.', ruleTitle: 'Verify Exact Mechanisms in Informational Text', ruleBody: 'Return to the sentence explaining HOW the process works before picking an answer.' }),
    makeMc({ id: 'pu11_comp_6', step: 11, strand: 'comprehension', skillCode: 'pu_cause_effect_11', skillName: 'Cause and Effect in Civics', targetWord: 'schedule',
      prompt: 'What caused the drop in late morning arrivals described below?', stimulus: 'After the high school moved first period from 7:30 a.m. to 8:15 a.m., bus drivers reported smoother traffic flow and tardy slips dropped by 19 percent during fall term.',
      correct: 'Shifting first period forty-five minutes later to 8:15 a.m.', distractors: ['Canceling all morning buses during fall term', 'Shortening class periods to ten minutes each', 'Adding extra homework assignments at midnight'],
      visualCue: 'After [8:15 start] -> [19% fewer tardy slips].', guidedHint: 'Notice the word "After" pointing directly to the trigger event.', ruleTitle: 'Trace Causal Signals (After, Because, As a Result)', ruleBody: 'Time-and-cause openers pinpoint what change triggered the observed result.' }),
    makeMc({ id: 'pu11_comp_7', step: 11, strand: 'comprehension', skillCode: 'pu_summary_11', skillName: 'Objective Summary Selection', targetWord: 'archive',
      prompt: 'Which sentence is the clearest objective summary of this excerpt?', stimulus: 'Student volunteers scanned 400 local newspapers from the 1920s into a searchable library catalog. Residents can now look up neighborhood history in seconds without handling fragile paper pages.',
      correct: 'Students digitized 1920s local newspapers so residents can search history while preserving fragile originals.', distractors: ['Old newspapers from the 1920s were boring until volunteers threw them away.', 'Libraries should stop keeping any paper books on wooden shelves.', 'Scanning 400 newspapers took less than five seconds total.'],
      visualCue: 'Fact-based, no personal opinion, captures both access + preservation.', guidedHint: 'Reject choices with opinions ("boring") or distorted facts.', ruleTitle: 'Keep Summaries Accurate and Opinion-Free', ruleBody: 'An objective summary combines key facts accurately without adding judgments.' }),

    // Step 12 (Bridge II — Greek Combining Forms, Latin Roots, SVA & Text Evidence)
    makeMc({ id: 'pu12_morph_1', step: 12, strand: 'structural', skillCode: 'pu_root_tract', skillName: 'Latin root tract (pull)', targetWord: 'extract',
      prompt: 'Using root TRACT (pull/draw), what does EXTRACT mean?', stimulus: 'ex- (out) + tract (pull)',
      correct: 'pull or draw out from a source', distractors: ['push deeply inside', 'build into a tower', 'listen quietly'],
      visualCue: '[ex = out] + [tract = pull]', guidedHint: 'Think of tractor (pulls) and exit (out).', ruleTitle: 'Root TRACT = Pull or Draw', ruleBody: 'Prefix ex- (out) + tract (pull) means draw out.' }),
    makeMc({ id: 'pu12_morph_2', step: 12, strand: 'vocabulary', skillCode: 'pu_root_port', skillName: 'Latin root port (carry)', targetWord: 'export',
      prompt: 'Which word means "carry goods OUT of a region to sell elsewhere"?', stimulus: 'ex- (out) + port (carry)',
      correct: 'export', distractors: ['import', 'support', 'report'],
      visualCue: '[ex = out] + [port = carry]', guidedHint: 'Contrast im- (into) vs ex- (out).', ruleTitle: 'Prefix Changes Root Direction', ruleBody: 'Import carries in; export carries out.' }),
    makeMc({ id: 'pu12_gram_1', step: 12, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_sva_prep', skillName: 'Subject-Verb Agreement Across Phrases', targetWord: 'shows',
      prompt: 'Choose the verb that agrees with the true subject.', stimulus: 'The stack of lab notebooks _____ three weeks of tide readings.',
      sentenceBefore: 'The stack of lab notebooks ', sentenceAfter: ' three weeks of tide readings.',
      correct: 'shows', distractors: ['show', 'are showing', 'were showing'],
      visualCue: 'True subject: [stack] (singular), NOT notebooks.', guidedHint: 'Mentally cross out "of lab notebooks" — "The stack shows".', ruleTitle: 'Ignore Prepositional Phrases Between Subject & Verb', ruleBody: 'The verb agrees with "stack" (singular), not the plural noun inside "of lab notebooks".' }),
    makeMc({ id: 'pu12_gram_2', step: 12, strand: 'fluency', skillCode: 'pu_transition_contrast', skillName: 'Contrast Transitions', targetWord: 'however',
      prompt: 'Which transition accurately signals a CONTRAST between two facts?', stimulus: 'Solar panels cost money up front; _____, they reduce electric bills for decades.',
      correct: 'however', distractors: ['therefore', 'for example', 'similarly'],
      visualCue: 'Up-front cost vs long-term savings = contrast.', guidedHint: 'Up-front cost and long-term savings pull in opposite directions.', ruleTitle: 'Match Transitions to Logic', ruleBody: 'Use however/nevertheless for contrast; therefore for cause-and-effect.' }),
    makeMc({ id: 'pu12_comp_1', step: 12, strand: 'comprehension', skillCode: 'pu_evidence_match', skillName: 'Text Evidence Selection', targetWord: 'evidence',
      prompt: 'Which detail directly supports the claim that rain gardens help city rivers?', stimulus: 'Claim: Rain gardens protect urban waterways.',
      correct: 'Native roots filter oil and grit from storm runoff before it enters storm drains.', distractors: ['Rain gardens look bright in neighborhood parks.', 'Many students enjoy sketching flowers during art class.', 'Storm drains are made of heavy iron grates.'],
      visualCue: 'Filter runoff before storm drains -> protects rivers.', guidedHint: 'Choose the fact that proves environmental water protection, not appearance.', ruleTitle: 'Strong Evidence Directly Proves the Claim', ruleBody: 'Evidence must connect logically to the exact claim.' }),
    makeMc({ id: 'pu12_comp_2', step: 12, strand: 'vocabulary', skillCode: 'pu_vocab_precise', skillName: 'Precision Academic Vocabulary', targetWord: 'feasible',
      prompt: 'In "Engineers checked whether a bike lane was FEASIBLE on the narrow bridge," FEASIBLE means:', stimulus: 'Can it realistically be built within the space and budget?',
      correct: 'practical and possible to carry out', distractors: ['painted bright yellow', 'completed last century', 'too dangerous to discuss'],
      visualCue: 'Space + budget check -> practical/possible.', guidedHint: 'Engineers test whether a design can actually work.', ruleTitle: 'Check Word Role in Academic Sentences', ruleBody: 'Feasible means achievable and practical under real constraints.' }),
    makeMc({ id: 'pu12_morph_3', step: 12, strand: 'structural', skillCode: 'pu_greek_geotherm', skillName: 'Greek geo (earth) + therm (heat)', targetWord: 'geothermal',
      prompt: 'Using Greek GEO (earth) + THERM (heat), how does a GEOTHERMAL system warm a school?', stimulus: 'geo (earth) + therm (heat) + -al',
      correct: 'by drawing steady heat from deep underground', distractors: ['by burning coal in basement furnaces', 'by catching wind on metal roofs', 'by freezing pond water in winter'],
      visualCue: '[geo = earth] + [therm = heat]', guidedHint: 'Geo appears in geology and geography; therm appears in thermometer and thermal.', ruleTitle: 'Combine Two Greek Roots to Decode STEM Terms', ruleBody: 'Greek combining forms stack cleanly: geo (earth) + therm (heat) = earth-heat.' }),
    makeMc({ id: 'pu12_morph_4', step: 12, strand: 'structural', skillCode: 'pu_greek_hydro', skillName: 'Greek hydro (water)', targetWord: 'hydroelectric',
      prompt: 'What energy source powers a HYDROELECTRIC generator?', stimulus: 'hydro (water) + electric',
      correct: 'moving water turning turbines to make electricity', distractors: ['sunlight hitting glass mirrors', 'steam rising from dry desert sand', 'magnets spinning inside empty tubes'],
      visualCue: '[hydro = water] + [electric]', guidedHint: 'Hydro appears in hydrate (add water) and fire hydrant.', ruleTitle: 'Greek Combining Form HYDRO = Water', ruleBody: 'Hydro- signals water in science and engineering terms (hydrology, hydroelectric, dehydrate).' }),
    makeMc({ id: 'pu12_morph_5', step: 12, strand: 'structural', skillCode: 'pu_greek_demo_cracy', skillName: 'Greek demo (people) + cracy (rule)', targetWord: 'democracy',
      prompt: 'In civics, what do Greek DEMO (people) + CRACY (rule/power) mean in DEMOCRACY?', stimulus: 'demo (people) + cracy (rule)',
      correct: 'a system of government in which people hold governing power', distractors: ['a rule written by a single monarch', 'a map of mountain elevations', 'a machine that counts rainfall'],
      visualCue: '[demo = people] + [cracy = rule]', guidedHint: 'Demo appears in demographics (population data); -cracy means form of rule.', ruleTitle: 'Civics Greek Roots: DEMO + CRACY', ruleBody: 'Demo (people) + cracy (rule) names government guided by the people.' }),
    makeMc({ id: 'pu12_morph_6', step: 12, strand: 'vocabulary', skillCode: 'pu_greek_tele_meter', skillName: 'Greek tele (far) + meter (measure)', targetWord: 'telemetry',
      prompt: 'Using Greek TELE (far) + METER (measure), what does satellite TELEMETRY do?', stimulus: 'tele (far/distant) + metr (measure) + -y',
      correct: 'collects measurements remotely and sends them back across distances', distractors: ['measures only objects held in one hand', 'paints distant stars onto a ceiling', 'records music in a quiet theater'],
      visualCue: '[tele = far] + [metr = measure]', guidedHint: 'Tele means distant (telescope, telephone); meter means measure (barometer).', ruleTitle: 'Greek Roots TELE (Far) & METER (Measure)', ruleBody: 'Telemetry sends measurements automatically from distant sensors like weather balloons or satellites.' }),
    makeMc({ id: 'pu12_morph_7', step: 12, strand: 'vocabulary', skillCode: 'pu_greek_photo_syn', skillName: 'Greek photo (light) + graph/syn', targetWord: 'photosynthesis',
      prompt: 'Using Greek PHOTO (light) + SYN (together) + THESIS (put), what happens in PHOTOSYNTHESIS?', stimulus: 'photo (light) + syn (together) + thesis (put)',
      correct: 'plants use light energy to combine water and carbon dioxide into food', distractors: ['cameras store glass lenses in dark boxes', 'rocks split apart under freezing snow', 'animals hibernate inside underground burrows'],
      visualCue: '[photo = light] + [syn = together] + [thesis = put]', guidedHint: 'Photo always signals light (photograph, photon, photosynthesis).', ruleTitle: 'Greek Combining Form PHOTO = Light', ruleBody: 'Plants put molecules together using light: photo (light) + synthesis (putting together).' }),
    makeMc({ id: 'pu12_morph_8', step: 12, strand: 'vocabulary', skillCode: 'pu_greek_auto_micro', skillName: 'Greek auto (self) + micro (small)', targetWord: 'autonomous',
      prompt: 'Using Greek AUTO (self) + NOM (law/control), an AUTONOMOUS underwater glider:', stimulus: 'auto (self) + nom (control/rule) + -ous',
      correct: 'navigates and collects ocean data on its own without a pilot onboard', distractors: ['must be pulled along by a tugboat rope', 'can only operate inside dry gyms', 'is powered by wooden oars'],
      visualCue: '[auto = self] + [nom = rule/control]', guidedHint: 'Auto means self (autobiography, autopilot, autonomous).', ruleTitle: 'Greek Combining Form AUTO = Self', ruleBody: 'Auto- signals self-directed action or operation.' }),
    makeMc({ id: 'pu12_gram_3', step: 12, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_sva_each', skillName: 'Agreement with Indefinite Pronoun Each', targetWord: 'records',
      prompt: 'Choose the verb that agrees with the singular subject "Each".', stimulus: 'Each of the hillside seismographs _____ tiny tremors before dawn.',
      sentenceBefore: 'Each of the hillside seismographs ', sentenceAfter: ' tiny tremors before dawn.',
      correct: 'records', distractors: ['record', 'are recording', 'have recorded'],
      visualCue: 'Subject: [Each] (singular) -> records.', guidedHint: 'Cross out "of the hillside seismographs" — "Each records".', ruleTitle: 'Indefinite Pronoun EACH Takes a Singular Verb', ruleBody: 'Even when followed by a plural prepositional phrase, Each/Every stays singular.' }),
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
      visualCue: 'Closer subject after nor: [coastal station] (singular) -> explains.', guidedHint: 'With neither...nor, match the verb to the noun closest to the verb.', ruleTitle: 'Neither/Nor Matches the Closer Subject', ruleBody: 'Look at the noun right after "nor" (station = singular -> explains).' }),
    makeMc({ id: 'pu12_gram_7', step: 12, strand: 'fluency', skillCode: 'pu_greek_path_fluency', skillName: 'Academic Fluency with Greek Root path (feeling)', targetWord: 'empathy',
      prompt: 'Which sentence uses EMPATHY (Greek em- + path = feeling with) with crisp parallel phrasing?', stimulus: 'Academic fluency check',
      correct: 'Community interviews build empathy by listening closely, documenting perspectives, and honoring local history.', distractors: ['Community interviews build empathy by listening closely, to document perspectives, and local history.', 'Community interviews build empathy by listened closely, documenting perspectives, and honored local history.', 'Community interviews build empathy, listening closely and to document perspectives and honor local history.'],
      visualCue: 'listening (-ing), documenting (-ing), honoring (-ing)', guidedHint: 'Check that all three listed actions match the same -ing form.', ruleTitle: 'Keep Series Verbs Parallel for Smooth Flow', ruleBody: 'Matching -ing verb forms keep longer academic sentences clear and effortless to read.' }),
    makeMc({ id: 'pu12_comp_3', step: 12, strand: 'vocabulary', skillCode: 'pu_greek_chron_sync', skillName: 'Greek chron (time) in Context', targetWord: 'synchronize',
      prompt: 'In "Transit engineers SYNCHRONIZE traffic lights along Main Street during rush hour," SYNCHRONIZE means:', stimulus: 'syn- (together) + chron (time) + -ize',
      correct: 'coordinate timing so signals change together smoothly', distractors: ['switch off all traffic lights at noon', 'repaint crosswalk stripes every Tuesday', 'replace metal poles with wooden posts'],
      visualCue: '[syn = together] + [chron = time]', guidedHint: 'Syn- (together) + chron (time) literally means put on the same time.', ruleTitle: 'Greek SYN + CHRON = Same Time', ruleBody: 'Synchronize means align multiple actions to happen in coordinated time.' }),
    makeMc({ id: 'pu12_comp_4', step: 12, strand: 'comprehension', skillCode: 'pu_evidence_geotherm', skillName: 'Selecting Quantitative Evidence', targetWord: 'heating',
      prompt: 'Which detail best supports the claim that a school geothermal loop lowers winter fuel spending?', stimulus: 'Claim: Geothermal ground loops reduce winter heating costs for schools.',
      correct: 'Three winters of district utility bills showed a 42 percent drop in natural-gas purchases after installation.', distractors: ['The underground pipes are buried beneath the soccer field.', 'Many students learned about rocks in earth science class.', 'Winter snowfall arrived two weeks later than last autumn.'],
      visualCue: '42% drop in fuel bills across 3 winters = direct proof.', guidedHint: 'Pick the fact that directly measures winter heating costs.', ruleTitle: 'Match Evidence Directly to the Claim Variable', ruleBody: 'A cost claim requires financial or usage measurements, not background facts.' }),
    makeMc({ id: 'pu12_comp_5', step: 12, strand: 'comprehension', skillCode: 'pu_evidence_micro', skillName: 'Distinguishing Relevant Evidence', targetWord: 'microorganism',
      prompt: 'Which fact from a lab brief explains WHY compost piles grow warm inside?', stimulus: 'Claim: Living microorganisms generate heat while breaking down cafeteria food scraps.',
      correct: 'Billions of microscopic bacteria release thermal energy as they digest plant fibers inside the pile.', distractors: ['Compost bins are usually placed behind school kitchens.', 'Metal shovels last longer than thin plastic scoops.', 'Students sorted apple cores from paper napkins at lunch.'],
      visualCue: 'Bacteria digesting fibers -> thermal energy released.', guidedHint: 'Look for the sentence showing living microorganisms creating heat.', ruleTitle: 'Link Claim Mechanism to Supporting Evidence', ruleBody: 'Strong scientific evidence explains the exact cause named in the claim.' }),
    makeMc({ id: 'pu12_comp_6', step: 12, strand: 'comprehension', skillCode: 'pu_compare_details_12', skillName: 'Comparing Two Facts in Text', targetWord: 'compare',
      prompt: 'Based on the excerpt, how do tidal turbines differ from rooftop solar panels?', stimulus: 'Rooftop solar arrays peak on bright summer afternoons but pause overnight. Underwater tidal turbines produce less power at slack tide, yet astronomers can forecast tidal currents decades ahead regardless of cloud cover.',
      correct: 'Tidal power stays predictable through clouds, while solar output depends on daytime sunlight.', distractors: ['Solar panels only work underwater during slack tide.', 'Tidal turbines stop generating power whenever clouds pass overhead.', 'Neither technology produces electricity during summer.'],
      visualCue: 'Solar = daytime sun; Tidal = predictable regardless of clouds.', guidedHint: 'Contrast what each sentence says about clouds and predictability.', ruleTitle: 'Track Contrast Signals (Yet, While, Unlike)', ruleBody: 'Words like "yet" and "but" highlight exact points of comparison between two topics.' }),
    makeMc({ id: 'pu12_comp_7', step: 12, strand: 'comprehension', skillCode: 'pu_vocab_mitigate', skillName: 'Using Evidence to Define Tier-2 Words', targetWord: 'mitigate',
      prompt: 'In "Planting willow buffers along riverbanks helps MITIGATE spring erosion," what does MITIGATE mean?', stimulus: 'Dense willow roots hold soil in place so flooding washes away far less dirt.',
      correct: 'make less severe or reduce the harm of', distractors: ['speed up and double the size of', 'photograph from a drone', 'ignore until autumn arrives'],
      visualCue: 'Hold soil -> washes away far less dirt -> reduce harm.', guidedHint: 'Look at the result: far less dirt is washed away.', ruleTitle: 'Use Outcome Clues for Tier-2 Verbs', ruleBody: 'Mitigate means lessen the severity of a problem without claiming it disappears completely.' }),

    // Step 13 (Builder I — Complex Syntax, Clause Architecture, Academic Transitions & Greek Morphemes)
    makeMc({ id: 'pu13_morph_1', step: 13, strand: 'structural', skillCode: 'pu_greek_chron', skillName: 'Greek root chron (time)', targetWord: 'chronological',
      prompt: 'What does presenting historical events in CHRONOLOGICAL order mean?', stimulus: 'chron (time) + log (order/study) + -ical',
      correct: 'arranged in time sequence from earliest to latest', distractors: ['sorted alphabetically by author name', 'grouped by continent on a map', 'ranked from longest to shortest chapter'],
      visualCue: '[chron = time]', guidedHint: 'Chron appears in chronicle and synchronize (same time).', ruleTitle: 'Greek Root CHRON = Time', ruleBody: 'Chronological order follows time from first event to last.' }),
    makeMc({ id: 'pu13_morph_2', step: 13, strand: 'vocabulary', skillCode: 'pu_greek_geo_bio', skillName: 'Greek Combining Forms', targetWord: 'biodegradable',
      prompt: 'Using Greek BIO (life) + DEGRADE (break down), a BIODEGRADABLE cup:', stimulus: 'bio + degrad + -able',
      correct: 'can be broken down naturally by living organisms', distractors: ['stays solid in landfills for centuries', 'is forged from stainless steel', 'glows in dark oceans'],
      visualCue: '[bio = life] + [degrade = break down] + [-able]', guidedHint: 'Combine life + break down + able to be.', ruleTitle: 'Decode Science Words with Greek Parts', ruleBody: 'Greek combining forms unlock dozens of STEM terms at once.' }),
    makeMc({ id: 'pu13_gram_1', step: 13, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_subordinate_cause', skillName: 'Subordinating Conjunctions', targetWord: 'Because',
      prompt: 'Choose the conjunction that shows CAUSE and EFFECT clearly.', stimulus: '_____ tidal marshes absorb wave energy, coastal roads flood less during storms.',
      sentenceBefore: '', sentenceAfter: ' tidal marshes absorb wave energy, coastal roads flood less during storms.',
      correct: 'Because', distractors: ['Unless', 'Although', 'Whereas'],
      visualCue: 'Cause (absorb energy) -> Effect (less flooding).', guidedHint: 'Marsh absorption directly causes reduced road flooding.', ruleTitle: 'Subordinating Conjunctions Signal Relationships', ruleBody: 'Because signals cause; although/whereas signal contrast.' }),
    makeMc({ id: 'pu13_gram_2', step: 13, strand: 'fluency', skillCode: 'pu_modifier_clarity', skillName: 'Clear Modifiers', targetWord: 'walking',
      prompt: 'Which revision eliminates the dangling modifier?', stimulus: 'Original: Walking past the pier, the lighthouse beacon flashed brightly.',
      correct: 'Walking past the pier, our class saw the lighthouse beacon flash brightly.', distractors: ['Walking past the pier, the bright beacon flashed at us.', 'Past the pier walking, the lighthouse flashed brightly.', 'The lighthouse beacon, walking past the pier, flashed brightly.'],
      visualCue: 'The person walking MUST come right after the comma.', guidedHint: 'A lighthouse cannot walk — put "our class" right after the comma.', ruleTitle: 'Place the True Subject After an Opening Phrase', ruleBody: 'Make sure the noun right after the comma is the one performing the opening action.' }),
    makeMc({ id: 'pu13_comp_1', step: 13, strand: 'comprehension', skillCode: 'pu_inference', skillName: 'Evidence-Based Inference', targetWord: 'inference',
      prompt: 'What can a reader reasonably infer from this observation?', stimulus: 'After the library extended weekday hours until 8 p.m., evening bus ridership on Route 4 rose 28% and study-room reservations doubled.',
      correct: 'Students and residents actively used the extra evening library hours.', distractors: ['Bus Route 4 stopped running on weekends.', 'The library removed all print books.', 'Daytime study rooms closed permanently.'],
      visualCue: 'Later hours -> +28% evening bus riders & 2x reservations.', guidedHint: 'Stick strictly to what the data directly implies.', ruleTitle: 'Ground Every Inference in Text Clues', ruleBody: 'Valid inferences bridge explicit facts without inventing unsupported claims.' }),
    makeMc({ id: 'pu13_comp_2', step: 13, strand: 'vocabulary', skillCode: 'pu_vocab_resilient', skillName: 'Tier-2 Vocabulary (Resilient)', targetWord: 'resilient',
      prompt: 'In "Native dune grass creates a RESILIENT shoreline after winter storms," RESILIENT means:', stimulus: 'Dune grass traps sand and recovers rapidly after storm surges.',
      correct: 'able to recover quickly after stress or damage', distractors: ['completely rigid like concrete', 'impossible to observe', 'imported from dry deserts'],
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
      correct: 'It joins two closely related independent clauses of equal weight', distractors: ['It introduces a bulleted list of grocery items', 'It separates an introductory word from a verb', 'It replaces a question mark at the end of a clause'],
      visualCue: '[Complete Clause A]; [Related Complete Clause B].', guidedHint: 'Test both sides: each half can stand as a full sentence on its own.', ruleTitle: 'Semicolons Balance Equal Independent Clauses', ruleBody: 'Use a semicolon between two independent clauses; reserve colons for introducing lists or explanations.' }),
    makeMc({ id: 'pu13_morph_6', step: 13, strand: 'vocabulary', skillCode: 'pu_subordinate_provided', skillName: 'Conditional Subordinator (Provided That)', targetWord: 'provided that',
      prompt: 'In "The robotics lab stays open until five PROVIDED THAT a faculty mentor is present," PROVIDED THAT signals:', stimulus: 'Main outcome + necessary condition',
      correct: 'a required condition that must be met for the main clause to hold', distractors: ['an example from last school year', 'a sharp contrast between two clubs', 'a sequence of unrelated hobbies'],
      visualCue: 'Outcome + [provided that = on the condition that] + requirement.', guidedHint: 'Try replacing "provided that" with "only if".', ruleTitle: 'Academic Conditionals: PROVIDED THAT', ruleBody: 'Provided that introduces an essential condition in policies, contracts, and science writing.' }),
    makeMc({ id: 'pu13_morph_7', step: 13, strand: 'vocabulary', skillCode: 'pu_greek_cartography', skillName: 'Greek graph (write/draw) in Academic Words', targetWord: 'cartography',
      prompt: 'Using Greek GRAPH (draw/record), what field does CARTOGRAPHY describe?', stimulus: 'carto (map/chart) + graph (draw) + -y',
      correct: 'the science and craft of designing accurate maps', distractors: ['the study of spoken vowel pitch', 'the repair of wooden wagon wheels', 'the measurement of daily wind speed'],
      visualCue: '[carto = chart/map] + [graph = draw/write]', guidedHint: 'Root graph appears in geography, biography, seismograph, and infographic.', ruleTitle: 'Greek Root GRAPH = Write, Draw, or Record', ruleBody: 'Graph/gram unlocks academic vocabulary across geography, earth science, and media.' }),
    makeMc({ id: 'pu13_morph_8', step: 13, strand: 'vocabulary', skillCode: 'pu_greek_thermodyn', skillName: 'Greek logy / thermo in Context', targetWord: 'hydrology',
      prompt: 'Using Greek HYDRO (water) + LOGY (study of), what does a county HYDROLOGY report examine?', stimulus: 'hydro (water) + logy (study of)',
      correct: 'how water moves, collects, and changes across local streams and aquifers', distractors: ['how old brick libraries were built', 'which novels middle schoolers checked out', 'how solar eclipses shift lunar tides'],
      visualCue: '[hydro = water] + [logy = study of]', guidedHint: 'Combine hydro (water) with -logy (scientific study of).', ruleTitle: 'Greek Suffix -LOGY = Systematic Study Of', ruleBody: '-logy turns Greek roots into scientific disciplines (biology, geology, hydrology, chronology).' }),
    makeMc({ id: 'pu13_gram_3', step: 13, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_transition_whereas', skillName: 'Contrast Subordinator (Whereas)', targetWord: 'Whereas',
      prompt: 'Choose the subordinating conjunction that builds a direct side-by-side comparison.', stimulus: '_____ deciduous oaks shed leaves in autumn, eastern white pines retain green needles through winter.',
      sentenceBefore: '', sentenceAfter: ' deciduous oaks shed leaves in autumn, eastern white pines retain green needles through winter.',
      correct: 'Whereas', distractors: ['Because', 'Provided that', 'Therefore'],
      visualCue: '[Whereas Trait A], [Contrasting Trait B].', guidedHint: 'Oaks shedding leaves vs pines keeping needles is a direct contrast.', ruleTitle: 'Use WHEREAS for Side-by-Side Contrasts', ruleBody: 'Whereas opens a dependent clause comparing two distinct traits cleanly.' }),
    makeMc({ id: 'pu13_gram_4', step: 13, strand: 'fluency', skillCode: 'pu_participial_clarity', skillName: 'Eliminating Dangling Participial Phrases', targetWord: 'analyzing',
      prompt: 'Which revision places the correct actor after the opening participial phrase?', stimulus: 'Original: Analyzing twenty years of buoy logs, the warming trend appeared unmistakable.',
      correct: 'Analyzing twenty years of buoy logs, oceanographers identified an unmistakable warming trend.', distractors: ['Analyzing twenty years of buoy logs, the warming trend became clear to see.', 'The warming trend, analyzing twenty years of buoy logs, appeared unmistakable.', 'Analyzing twenty years, of buoy logs the warming trend appeared unmistakable.'],
      visualCue: 'Who was analyzing? [oceanographers] — place right after the comma.', guidedHint: 'A warming trend cannot analyze logs; name the human researchers right after the comma.', ruleTitle: 'Match Opening -ING Phrases to Their True Actor', ruleBody: 'Prevent dangling modifiers by putting the person or group doing the -ing action right after the comma.' }),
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
      correct: 'as a direct result of the earlier fact', distractors: ['in spite of the earlier fact', 'at the exact same moment by coincidence', 'as an unrelated historical footnote'],
      visualCue: 'con- (with) + sequ (follow) -> what follows as a result.', guidedHint: 'Notice root sequ (follow), as in sequence and consequence.', ruleTitle: 'Latin Root SEQU = Follow (Consequently)', ruleBody: 'Consequently signals that the second clause follows directly as an effect of the first.' }),
    makeMc({ id: 'pu13_comp_4', step: 13, strand: 'comprehension', skillCode: 'pu_inference_architecture', skillName: 'Inferring Design Purpose', targetWord: 'ventilation',
      prompt: 'What can a reader infer about older brick schools described below?', stimulus: 'Before air conditioning existed, architects gave brick schoolhouses twelve-foot ceilings and tall transom windows above hallway doors. Warm air rose above desk level while cross-breezes pulled cooler shaded air through the rooms.',
      correct: 'Architects intentionally used building geometry to keep classrooms cooler without electric cooling.', distractors: ['Older architects disliked hallway doors and removed them in winter.', 'Twelve-foot ceilings were designed solely to hang sports banners.', 'Brick schoolhouses stayed freezing cold during July heat waves.'],
      visualCue: 'High ceilings + transoms -> rising warm air + cross-breezes.', guidedHint: 'Infer the design goal that connects every architectural detail.', ruleTitle: 'Infer Purpose from Functional Details', ruleBody: 'When multiple physical features work toward one outcome, infer the designer\'s underlying goal.' }),
    makeMc({ id: 'pu13_comp_5', step: 13, strand: 'comprehension', skillCode: 'pu_inference_ecology', skillName: 'Inferring Ecological Impact', targetWord: 'beaver',
      prompt: 'What is the most reasonable inference from this watershed study?', stimulus: 'In two dry mountain valleys where beavers rebuilt willow dams, satellite images showed green meadow strips staying moist six weeks longer into August than in neighboring dam-free valleys.',
      correct: 'Beaver dams slow runoff and store groundwater that supports valley plants during dry summer weeks.', distractors: ['Beavers only live in desert canyons with no willow trees.', 'Satellite images caused meadow grass to turn green in August.', 'Dam-free valleys received twice as much August rainfall.'],
      visualCue: 'Rebuilt dams -> meadows moist 6 weeks longer.', guidedHint: 'Connect the presence of dams to the six extra weeks of soil moisture.', ruleTitle: 'Compare Control and Change Groups to Infer Cause', ruleBody: 'Comparing valleys with dams against dam-free valleys isolates the ecological effect.' }),
    makeMc({ id: 'pu13_comp_6', step: 13, strand: 'comprehension', skillCode: 'pu_clause_meaning_shift', skillName: 'How Syntax Shifts Meaning', targetWord: 'unless',
      prompt: 'How does changing "Because" to "Unless" alter the meaning of this sentence?', stimulus: 'A: Because the culvert stays clear, trout reach upstream pools.  B: Unless the culvert stays clear, trout cannot reach upstream pools.',
      correct: 'Sentence A states a current cause; Sentence B warns of a condition required to prevent failure.', distractors: ['Both sentences mean trout never swim upstream.', 'Sentence B claims culverts clean themselves automatically.', 'Sentence A describes winter while Sentence B describes summer.'],
      visualCue: 'Because = actual cause; Unless = if not (conditional warning).', guidedHint: 'Read "unless" as "except if / if not".', ruleTitle: 'Subordinators Control Logical Meaning', ruleBody: 'Swapping one subordinating conjunction shifts a statement from explanation to condition or contrast.' }),
    makeMc({ id: 'pu13_comp_7', step: 13, strand: 'comprehension', skillCode: 'pu_inference_civic', skillName: 'Inference from Civic Data', targetWord: 'ridership',
      prompt: 'Which inference is best supported by this transit summary?', stimulus: 'When the town added covered bike racks beside three commuter rail stops, morning bike-and-ride counts rose 64 percent even on rainy weekdays.',
      correct: 'Weather protection for parked bikes encouraged commuters to bike to the station more consistently.', distractors: ['Rail trains stopped running whenever skies were clear.', 'All commuters sold their cars within one afternoon.', 'Covered racks reduced train speed along the coast.'],
      visualCue: 'Covered racks -> +64% bike commuters even on rainy days.', guidedHint: 'Pay close attention to the phrase "even on rainy weekdays".', ruleTitle: 'Use Specific Qualifiers to Pinpoint Inferences', ruleBody: 'Qualifying phrases like "even on rainy weekdays" reveal the exact factor driving a change.' }),

    // Step 14 (Builder II — Evidence, Claims, Counterarguments, Source Credibility & Informational Reasoning)
    makeMc({ id: 'pu14_morph_1', step: 14, strand: 'structural', skillCode: 'pu_suffix_tion_ity', skillName: 'Nominalization Suffixes', targetWord: 'clarification',
      prompt: 'Adding suffix -ATION to CLARIFY changes the verb into a noun meaning:', stimulus: 'clarify (verb) -> clarification (noun)',
      correct: 'the act or result of making something clearer', distractors: ['a person who refuses to explain', 'an action happening in the past', 'a way of making text longer'],
      visualCue: 'verb + -ation -> noun (process/result)', guidedHint: 'Think of explain -> explanation and inform -> information.', ruleTitle: 'Derivational Suffixes Shift Part of Speech', ruleBody: '-ation / -tion turns action verbs into abstract academic nouns.' }),
    makeMc({ id: 'pu14_morph_2', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_significant', skillName: 'Academic Register (Significant)', targetWord: 'significant',
      prompt: 'In a science report, "a SIGNIFICANT temperature drop" specifically indicates a drop that is:', stimulus: 'Data showed a 9-degree drop in twenty minutes.',
      correct: 'large enough to matter and be meaningful', distractors: ['signed by the author at the bottom', 'too small to record on a chart', 'happening only once a decade'],
      visualCue: 'sign (mark) + -ificant -> notable / meaningful.', guidedHint: 'In academic writing, significant means notable and meaningful.', ruleTitle: 'Academic Meaning of SIGNIFICANT', ruleBody: 'In research and essays, significant means meaningful and worth noting.' }),
    makeMc({ id: 'pu14_gram_1', step: 14, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_cohesion_concession', skillName: 'Concessive Cohesion', targetWord: 'Nevertheless',
      prompt: 'Select the transition that acknowledges a challenge before stating a positive outcome.', stimulus: 'The survey took three extra weeks to translate into six languages. _____, family participation reached an all-time high.',
      sentenceBefore: 'The survey took three extra weeks to translate into six languages. ', sentenceAfter: ', family participation reached an all-time high.',
      correct: 'Nevertheless', distractors: ['Consequently', 'Specifically', 'Furthermore'],
      visualCue: 'Extra time (challenge) -> record participation (positive contrast).', guidedHint: 'Nevertheless means "even so / in spite of that".', ruleTitle: 'Concessive Transitions Bridge Tension', ruleBody: 'Nevertheless and Nonetheless concede an obstacle while highlighting a contrasting result.' }),
    makeMc({ id: 'pu14_gram_2', step: 14, strand: 'fluency', skillCode: 'pu_parallelism', skillName: 'Parallel Academic Fluency', targetWord: 'analyzing',
      prompt: 'Which sentence uses clean parallel structure?', stimulus: 'Parallelism fluency check',
      correct: 'The lab team excels at measuring rainfall, graphing trends, and comparing sites.', distractors: ['The lab team excels at measuring rainfall, to graph trends, and site comparisons.', 'The lab team excels at measuring rainfall, graphed trends, and comparing sites.', 'The lab team excels at to measure rainfall, graphing trends, and compare sites.'],
      visualCue: 'measuring (-ing), graphing (-ing), comparing (-ing)', guidedHint: 'Match the grammatical form of every item in a list.', ruleTitle: 'Keep Series Items Parallel', ruleBody: 'Matching -ing gerunds (measuring, graphing, comparing) makes academic prose smooth.' }),
    makeMc({ id: 'pu14_comp_1', step: 14, strand: 'comprehension', skillCode: 'pu_author_purpose', skillName: 'Author Craft & Purpose', targetWord: 'objective',
      prompt: 'Why does the author cite both costs and benefits of electric school buses?', stimulus: 'While electric buses require higher initial charging infrastructure, districts report lower routine maintenance and quieter rides along residential streets.',
      correct: 'To present a balanced, evidence-based overview rather than one-sided persuasion', distractors: ['To confuse readers about how batteries work', 'To argue that districts should stop using buses altogether', 'To entertain readers with a fictional story'],
      visualCue: 'Initial cost + lower maintenance = balanced analysis.', guidedHint: 'Notice how both sides are presented calmly with concrete facts.', ruleTitle: 'Analyze Author Craft & Tone', ruleBody: 'Including trade-offs alongside benefits builds credibility and balanced reasoning.' }),
    makeMc({ id: 'pu14_comp_2', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_interpret', skillName: 'Tier-2 Vocabulary (Interpret)', targetWord: 'interpret',
      prompt: 'When a prompt asks you to INTERPRET a graph, you must:', stimulus: 'Explain what the plotted numbers mean in relation to the question.',
      correct: 'explain the meaning and patterns shown by the data', distractors: ['erase all axis labels', 'copy only the title word for word', 'guess numbers without looking at the bars'],
      visualCue: 'Interpret = make meaning from evidence.', guidedHint: 'Interpreting goes beyond copying numbers to explaining what they show.', ruleTitle: 'Command Verbs in Academic Prompts', ruleBody: 'Interpret means explain the significance and pattern behind evidence.' }),
    makeMc({ id: 'pu14_morph_3', step: 14, strand: 'structural', skillCode: 'pu_morph_credibility', skillName: 'Latin Root cred (believe) + -ibility', targetWord: 'credibility',
      prompt: 'Using Latin root CRED (believe) + noun suffix -IBILITY, what does a source\'s CREDIBILITY measure?', stimulus: 'cred (believe) + -ible + -ity',
      correct: 'how believable and well-supported by verifiable evidence the source is', distractors: ['how colorful the webpage banner looks', 'how many advertisements appear beside the article', 'how fast the webpage finishes scrolling'],
      visualCue: '[cred = believe] + [-ibility = quality of being]', guidedHint: 'Root cred also appears in credible, credit, and credentials.', ruleTitle: 'Latin Root CRED = Believe (Credibility)', ruleBody: 'Evaluating credibility means checking author expertise, methods, and verifiable evidence.' }),
    makeMc({ id: 'pu14_morph_4', step: 14, strand: 'structural', skillCode: 'pu_morph_substantiate', skillName: 'Latin Root stant (stand) in Argument', targetWord: 'substantiate',
      prompt: 'In "The committee asked each speaker to SUBSTANTIATE budget claims with line-item receipts," SUBSTANTIATE means:', stimulus: 'sub- (under) + stant (stand) + -iate',
      correct: 'back up a claim with solid supporting proof', distractors: ['shorten a presentation to ten words', 'repeat an opinion in louder tones', 'postpone voting until summer'],
      visualCue: '[sub = under] + [stant = stand] -> give solid footing.', guidedHint: 'Receipts give the budget claim firm evidence to stand on.', ruleTitle: 'Argument Verb: SUBSTANTIATE', ruleBody: 'Substantiate means support a claim with concrete, verifiable evidence.' }),
    makeMc({ id: 'pu14_morph_5', step: 14, strand: 'structural', skillCode: 'pu_morph_rebuttal', skillName: 'Word Parts in Counterarguments', targetWord: 'rebuttal',
      prompt: 'In an academic essay, what job does a REBUTTAL perform right after a counterclaim?', stimulus: 'Claim -> Counterclaim -> Rebuttal',
      correct: 'answers the opposing view directly with stronger reasoning or evidence', distractors: ['agrees to erase the essay\'s main thesis', 'changes the topic to an unrelated biography', 'lists vocabulary definitions in alphabetical order'],
      visualCue: 'Counterclaim (other side) -> Rebuttal (reasoned reply).', guidedHint: 'A rebuttal addresses the specific objection instead of ignoring it.', ruleTitle: 'Counterclaim and Rebuttal Structure', ruleBody: 'Strong arguments name a fair counterclaim and answer it calmly with targeted evidence.' }),
    makeMc({ id: 'pu14_morph_6', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_anecdotal', skillName: 'Empirical vs Anecdotal Evidence', targetWord: 'anecdotal',
      prompt: 'Why is a single personal story classified as ANECDOTAL evidence rather than systematic data?', stimulus: 'Anecdote = one individual account or story.',
      correct: 'It reflects one isolated experience rather than a representative measured sample', distractors: ['It was written inside a chemistry notebook', 'It contains too many decimal numbers', 'It was reviewed by twelve independent labs'],
      visualCue: 'Anecdotal = one story; Empirical = systematic measurement.', guidedHint: 'One person\'s story can illustrate an issue, yet it cannot prove a broad trend alone.', ruleTitle: 'Distinguish Anecdotal Stories from Systematic Data', ruleBody: 'Anecdotal evidence illustrates human experience but cannot replace measured samples for broad claims.' }),
    makeMc({ id: 'pu14_morph_7', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_consensus', skillName: 'Latin con- (together) + sens (feel/think)', targetWord: 'consensus',
      prompt: 'Using con- (together) + sens (think/agree), what is a scientific CONSENSUS?', stimulus: 'con- (together) + sens (sense/judgment)',
      correct: 'broad agreement reached across independent studies and researchers', distractors: ['a single blog post written overnight', 'a coin toss held before a lab test', 'a secret rule hidden from the public'],
      visualCue: '[con = together] + [sens = judgment]', guidedHint: 'Consensus grows when many separate lines of evidence point the same way.', ruleTitle: 'Academic Term: CONSENSUS', ruleBody: 'Consensus reflects widespread agreement grounded in converging evidence, not unanimous guesswork.' }),
    makeMc({ id: 'pu14_morph_8', step: 14, strand: 'vocabulary', skillCode: 'pu_vocab_discrepancy', skillName: 'Tier-2 Evidence Term (Discrepancy)', targetWord: 'discrepancy',
      prompt: 'In "Auditors spotted a DISCREPANCY between the attendance sheet and cafeteria meal counts," DISCREPANCY means:', stimulus: 'Two records that ought to match do not align.',
      correct: 'an unexpected mismatch or difference between two sets of facts', distractors: ['an exact match down to the last digit', 'a celebration honoring school cooks', 'a handwritten title on a folder'],
      visualCue: 'dis- (apart) + crep (sound) -> out of tune / mismatch.', guidedHint: 'Look at the two records being compared: attendance vs meal counts.', ruleTitle: 'Evidence Vocabulary: DISCREPANCY', ruleBody: 'A discrepancy signals a gap or mismatch between two claims or datasets that requires checking.' }),
    makeMc({ id: 'pu14_gram_3', step: 14, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_rebuttal_transition', skillName: 'Signaling a Counterclaim Pivot', targetWord: 'Conversely',
      prompt: 'Choose the transition that pivots cleanly to an opposing piece of evidence.', stimulus: 'Supporters point out that longer bus loops reach rural cul-de-sacs. _____, commuters on the main corridor report ten-minute delays.',
      sentenceBefore: 'Supporters point out that longer bus loops reach rural cul-de-sacs. ', sentenceAfter: ', commuters on the main corridor report ten-minute delays.',
      correct: 'Conversely', distractors: ['Similarly', 'Accordingly', 'For example'],
      visualCue: 'Benefit for cul-de-sacs <-> Delay for main corridor.', guidedHint: 'Conversely signals the flip side or opposite perspective.', ruleTitle: 'Use CONVERSELY to Pivot Between Opposing Evidence', ruleBody: 'Conversely introduces a contrasting perspective cleanly in formal argument writing.' }),
    makeMc({ id: 'pu14_gram_4', step: 14, strand: 'fluency', skillCode: 'pu_counterclaim_frame', skillName: 'Fluent Counterclaim Framing', targetWord: 'Although',
      prompt: 'Which sentence integrates a counterclaim and rebuttal in one balanced sentence?', stimulus: 'Counterclaim fluency check',
      correct: 'Although installing LED streetlamps requires upfront capital, municipal records show energy savings repay costs within three years.', distractors: ['Installing LED streetlamps costs money, therefore nobody ever reads municipal records anyway.', 'LED streetlamps are obviously awesome, and anyone questioning upfront capital is totally wrong.', 'Although installing LED streetlamps requires upfront capital. Municipal records show energy savings.'],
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
      correct: 'Wildfire smoke closed outdoor trails for a week; nonetheless, volunteers finished counting migratory hawks from indoor lookouts.', distractors: ['Wildfire smoke closed outdoor trails for a week, nonetheless, volunteers finished counting migratory hawks.', 'Wildfire smoke closed outdoor trails for a week; nonetheless volunteers finished counting migratory hawks.', 'Wildfire smoke closed outdoor trails for a week nonetheless volunteers finished counting migratory hawks.'],
      visualCue: '[Clause 1]; nonetheless, [Clause 2].', guidedHint: 'Use a semicolon before nonetheless and a comma right after it.', ruleTitle: 'Punctuate NONETHELESS Between Complete Clauses', ruleBody: 'Semicolon + nonetheless + comma joins two complete clauses cleanly.' }),
    makeMc({ id: 'pu14_comp_3', step: 14, strand: 'comprehension', skillCode: 'pu_eval_source_cred', skillName: 'Evaluating Source Credibility', targetWord: 'credibility',
      prompt: 'A student is researching municipal drinking-water lead testing. Which source has the strongest credibility?', stimulus: 'Media literacy source comparison',
      correct: 'An open-data annual water quality report published by the state environmental laboratory with test methods attached', distractors: ['An anonymous comment thread claiming tap water tasted odd on Tuesday', 'A promotional brochure written by a company selling $400 countertop filters', 'A fictional short story set in a mountain mining town'],
      visualCue: 'Public lab + transparent methods + zero sales conflict.', guidedHint: 'Check for direct testing methods and independence from financial sales bias.', ruleTitle: 'Check Expertise, Methods, and Bias in Sources', ruleBody: 'Transparent methodology and lack of commercial bias strengthen source credibility.' }),
    makeMc({ id: 'pu14_comp_4', step: 14, strand: 'comprehension', skillCode: 'pu_spot_logical_gap', skillName: 'Spotting Correlation vs Causation', targetWord: 'correlation',
      prompt: 'What logical gap weakens this argument?', stimulus: 'Argument: Ice-cream sales and bicycle rentals both doubled in July; therefore, eating ice cream causes people to rent bicycles.',
      correct: 'It mistakes two summer trends driven by warm weather for a direct cause-and-effect link.', distractors: ['It relies on a graph printed in black ink.', 'It forgets to name the flavors of ice cream sold.', 'It proves that nobody rides bicycles during July.'],
      visualCue: 'Shared hidden cause (warm July weather) -> correlation, not causation.', guidedHint: 'Ask whether a third factor (warm weather) explains BOTH increases.', ruleTitle: 'Do Not Confuse Correlation with Causation', ruleBody: 'Two variables rising together may share a common outside cause rather than causing each other.' }),
    makeMc({ id: 'pu14_comp_5', step: 14, strand: 'comprehension', skillCode: 'pu_hasty_gen', skillName: 'Spotting Hasty Generalizations', targetWord: 'sample',
      prompt: 'Why is the conclusion below logically weak?', stimulus: 'Argument: I spoke with two neighbors on Oak Street who dislike the new bike lane, so the entire city opposes cycling paths.',
      correct: 'It draws a citywide conclusion from a tiny, non-representative sample of two people.', distractors: ['It mentions a real street name inside the city.', 'It uses too many statistical charts from city planners.', 'It argues that bike lanes should be painted green.'],
      visualCue: '2 voices on 1 block != entire city (hasty generalization).', guidedHint: 'Compare the tiny size of the evidence (2 people) with the sweeping claim ("the entire city").', ruleTitle: 'Spot Hasty Generalizations', ruleBody: 'Broad claims about whole communities require broad, representative evidence — never two interviews.' }),
    makeMc({ id: 'pu14_comp_6', step: 14, strand: 'comprehension', skillCode: 'pu_match_rebuttal', skillName: 'Matching Counterclaims and Rebuttals', targetWord: 'rebuttal',
      prompt: 'Which rebuttal directly answers the counterclaim below?', stimulus: 'Claim: Extending middle-school lunch by ten minutes reduces food waste. Counterclaim: Longer lunches might take minutes away from afternoon classes.',
      correct: 'Pilot schools gained ten lunch minutes by trimming five-minute hallway transitions twice a day, keeping instructional minutes unchanged.', distractors: ['Cafeteria apples taste crisp when picked in October.', 'Some students prefer bringing sandwiches from home.', 'Hallway lockers come in blue or gray steel.'],
      visualCue: 'Counterclaim = loses class time -> Rebuttal = shows instructional time stays unchanged.', guidedHint: 'A direct rebuttal must address class minutes, not cafeteria menus.', ruleTitle: 'Aim Rebuttals Directly at the Counterclaim', ruleBody: 'Effective rebuttals answer the exact concern raised rather than drifting off topic.' }),
    makeMc({ id: 'pu14_comp_7', step: 14, strand: 'comprehension', skillCode: 'pu_empirical_vs_opinion', skillName: 'Distinguishing Empirical Fact from Opinion', targetWord: 'opinion',
      prompt: 'Which statement about historic preservation is verifiable empirical evidence rather than opinion?', stimulus: 'History & civics reasoning check',
      correct: 'City permit logs show that renovating the 1912 brick mill reused 78 percent of its original masonry.', distractors: ['Brick mills from 1912 are far prettier than glass office towers.', 'Every town ought to treasure old buildings above all other projects.', 'Architects a century ago had much better taste than builders today.'],
      visualCue: 'Permit logs + 78% reused masonry = verifiable record.', guidedHint: 'Ask which sentence can be checked objectively against real public records.', ruleTitle: 'Separate Verifiable Records from Value Judgments', ruleBody: 'Empirical facts can be audited in records or measurements; opinions express personal values.' }),

    // Step 15 (Stretch I — Inference, Tone, Author's Purpose, Nuanced Text Structure & Disciplinary Argument)
    makeMc({ id: 'pu15_morph_1', step: 15, strand: 'structural', skillCode: 'pu_multi_morpheme', skillName: 'Multi-Morpheme Analysis', targetWord: 'unprecedented',
      prompt: 'Break UNPRECEDENTED into morphemes: un- + pre- + ced (go) + -ent + -ed.', stimulus: 'un- (not) + pre- (before) + ced (go)',
      correct: 'never done or known before', distractors: ['repeated every single morning', 'going forward very slowly', 'agreed upon in advance'],
      visualCue: '[not] + [gone before]', guidedHint: 'Pre- (before) + ced (go) = went before; un- flips it to never before.', ruleTitle: 'Stack Morphemes Left to Right', ruleBody: 'Prefix un- negates precedent (something that came before).' }),
    makeMc({ id: 'pu15_morph_2', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_corroborate', skillName: 'Disciplinary Vocabulary (Corroborate)', targetWord: 'corroborate',
      prompt: 'In "Tree-ring widths CORROBORATE the 1816 drought recorded in farm diaries," CORROBORATE means:', stimulus: 'Two independent sources point to the same conclusion.',
      correct: 'confirm or support with additional independent evidence', distractors: ['disprove completely', 'replace with a fictional legend', 'hide from historians'],
      visualCue: 'cor- (together) + robor (strength) = strengthen together.', guidedHint: 'Tree rings and farm diaries agree on the same historical drought.', ruleTitle: 'History & Science Term: CORROBORATE', ruleBody: 'Independent lines of evidence corroborate each other when they confirm the same finding.' }),
    makeMc({ id: 'pu15_gram_1', step: 15, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_semicolon_conj_adv', skillName: 'Semicolons & Conjunctive Adverbs', targetWord: '; consequently,',
      prompt: 'Choose the punctuation that joins two independent clauses cleanly.', stimulus: 'The culvert widened tidal flow_____ marsh salinity returned to historic levels.',
      sentenceBefore: 'The culvert widened tidal flow', sentenceAfter: ' marsh salinity returned to historic levels.',
      correct: '; consequently,', distractors: [', consequently,', ' consequently ', '; consequently'],
      visualCue: 'Clause 1 ; consequently, Clause 2', guidedHint: 'A comma alone before "consequently" creates a comma splice.', ruleTitle: 'Use Semicolon + Conjunctive Adverb + Comma', ruleBody: 'Join two complete clauses with "; consequently," or start a new sentence.' }),
    makeMc({ id: 'pu15_gram_2', step: 15, strand: 'fluency', skillCode: 'pu_concise_academic', skillName: 'Concise Academic Syntax', targetWord: 'concise',
      prompt: 'Which sentence expresses the claim most concisely without losing precision?', stimulus: 'Editing for academic clarity',
      correct: 'Early phonics screening identifies reading gaps before they widen.', distractors: ['In the event of early phonics screening, it is the case that gaps in reading are able to be identified prior to widening.', 'Early phonics screening is a thing that finds reading gaps that happen before they get wider later on.', 'Screening for phonics early does identification of gaps in reading prior to the time they widen.'],
      visualCue: 'Strong subject + active verb (identifies) + direct object.', guidedHint: 'Eliminate wordy fillers like "it is the case that" and "is a thing that".', ruleTitle: 'Active Verbs Create Fluent Academic Prose', ruleBody: 'Replace padded phrases with one clear subject and active verb.' }),
    makeMc({ id: 'pu15_comp_1', step: 15, strand: 'comprehension', skillCode: 'pu_eval_argument', skillName: 'Evaluating Evidence Quality', targetWord: 'empirical',
      prompt: 'Which piece of evidence is strongest for testing a school compost program?', stimulus: 'Goal: Measure whether cafeteria composting lowers landfill trash.',
      correct: 'Weighing cafeteria landfill bags for four weeks before and four weeks after launching compost bins.', distractors: ['Asking three students if they like the color of the new green bins.', 'Noting that another city likes recycling paper.', 'Writing a poem about healthy soil.'],
      visualCue: 'Before-and-after weights = direct empirical measurement.', guidedHint: 'Look for direct, measurable before/after evidence tied to landfill trash.', ruleTitle: 'Evaluate Evidence Relevance & Rigor', ruleBody: 'Direct before-and-after measurement outweighs anecdotes or unrelated facts.' }),
    makeMc({ id: 'pu15_comp_2', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_empirical', skillName: 'Disciplinary Vocabulary (Empirical)', targetWord: 'empirical',
      prompt: 'An EMPIRICAL claim is one grounded in:', stimulus: 'Direct observation, measurement, or repeatable testing.',
      correct: 'observable data and verifiable measurements', distractors: ['personal preference alone', 'unverified rumors', 'rhyming poetry'],
      visualCue: 'Empirical = tested against real observation.', guidedHint: 'Scientists and auditors rely on observable, verifiable data.', ruleTitle: 'Key Research Term: EMPIRICAL', ruleBody: 'Empirical conclusions rest on direct observation or experiment.' }),
    makeMc({ id: 'pu15_morph_3', step: 15, strand: 'structural', skillCode: 'pu_morph_ambiguous', skillName: 'Latin ambi- (both) in Text Analysis', targetWord: 'ambiguous',
      prompt: 'Using Latin AMBI- (both/around), what makes the ending of a short story AMBIGUOUS?', stimulus: 'ambi- (both ways) + ag (drive/lead) + -ous',
      correct: 'it intentionally leaves room for more than one plausible interpretation', distractors: ['it lists every character\'s exact age in a table', 'it repeats the opening line ten times', 'it explains every motive with a clear diagram'],
      visualCue: '[ambi = both ways] -> open to two readings.', guidedHint: 'Ambi- appears in ambidextrous (skilled with both hands).', ruleTitle: 'Literary & Analytical Term: AMBIGUOUS', ruleBody: 'An ambiguous passage or ending supports more than one thoughtful interpretation.' }),
    makeMc({ id: 'pu15_morph_4', step: 15, strand: 'structural', skillCode: 'pu_morph_juxtapose', skillName: 'Latin juxta (next to) + pos (place)', targetWord: 'juxtapose',
      prompt: 'Why might a documentary filmmaker JUXTAPOSE two scenes side by side?', stimulus: 'juxta (side by side) + pos (place)',
      correct: 'to highlight a striking contrast or unspoken connection between them', distractors: ['to delete the audio track permanently', 'to list credits in alphabetical order', 'to speed up film reels during rainstorms'],
      visualCue: '[juxta = side by side] + [pos = place]', guidedHint: 'Root pos (place/put) also appears in compose, oppose, and position.', ruleTitle: 'Author Craft Term: JUXTAPOSE', ruleBody: 'Juxtaposition places two images or ideas side by side so readers notice the contrast.' }),
    makeMc({ id: 'pu15_morph_5', step: 15, strand: 'structural', skillCode: 'pu_connotation_pair', skillName: 'Connotation vs Denotation', targetWord: 'meticulous',
      prompt: 'How do the connotations of METICULOUS and OBSESSIVE differ despite sharing a similar denotation?', stimulus: 'Denotation: paying intense attention to small details.',
      correct: 'Meticulous conveys admirable precision, whereas obsessive implies unhealthy fixation.', distractors: ['Obsessive is always a compliment while meticulous means careless.', 'Both words mean forgetting small details completely.', 'Meticulous refers only to sports while obsessive refers only to weather.'],
      visualCue: 'Meticulous (+) vs Obsessive (-) = connotation shift.', guidedHint: 'Think about how each word makes you feel toward the person described.', ruleTitle: 'Connotation Carries Author Attitude & Tone', ruleBody: 'Words with similar dictionary meanings (denotation) often carry very different emotional charges (connotation).' }),
    makeMc({ id: 'pu15_morph_6', step: 15, strand: 'vocabulary', skillCode: 'pu_connotation_frugal', skillName: 'Nuanced Connotation in Profiles', targetWord: 'frugal',
      prompt: 'Why did the biographer describe the inventor as FRUGAL rather than STINGY?', stimulus: 'She reused scrap copper wire and repaired broken switches rather than buying new kits.',
      correct: 'Frugal highlights resourceful care with money, while stingy carries a harsh, selfish tone.', distractors: ['Stingy means generous while frugal means wasteful.', 'Frugal only applies to people who work in bakeries.', 'Stingy refers exclusively to electrical wiring.'],
      visualCue: 'Frugal = resourceful (+); Stingy = selfish (-).', guidedHint: 'Word choice reveals whether the author respects or criticizes the subject.', ruleTitle: 'Word Choice Signals Tone', ruleBody: 'Authors select positive, neutral, or critical synonyms to steer reader attitude.' }),
    makeMc({ id: 'pu15_morph_7', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_pragmatic', skillName: 'Greek pragma (practical deed)', targetWord: 'pragmatic',
      prompt: 'In "The student council chose a PRAGMATIC schedule that fit existing bus routes," PRAGMATIC means:', stimulus: 'Greek pragma (action/practical matter)',
      correct: 'focused on what works realistically rather than abstract theory', distractors: ['impossible to finish in one semester', 'chosen purely for decorative flair', 'copied from an ancient myth'],
      visualCue: 'Fits existing bus routes -> practical, workable.', guidedHint: 'Notice how the decision adapts to real bus routes.', ruleTitle: 'Academic Adjective: PRAGMATIC', ruleBody: 'Pragmatic describes realistic, results-oriented thinking.' }),
    makeMc({ id: 'pu15_morph_8', step: 15, strand: 'vocabulary', skillCode: 'pu_vocab_underscore', skillName: 'Analytical Verb (Underscore)', targetWord: 'underscore',
      prompt: 'In "The sudden silence in the auditorium UNDERSCORED the weight of her final line," UNDERSCORED means:', stimulus: 'under + score (draw a line beneath for emphasis)',
      correct: 'emphasized and drew strong attention to', distractors: ['erased from the printed program', 'interrupted with loud music', 'counted lower than expected'],
      visualCue: 'Draw a line underneath -> emphasize strongly.', guidedHint: 'Think of underlining a crucial sentence in a book.', ruleTitle: 'Analytical Verb: UNDERSCORE', ruleBody: 'Underscore means highlight or emphasize the importance of an idea.' }),
    makeMc({ id: 'pu15_gram_3', step: 15, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_rhetorical_concession', skillName: 'Rhetorical Syntax in Tone Analysis', targetWord: 'skeptical',
      prompt: 'Choose the precise tone adjective that fits an author who asks tough questions and demands proof without mocking.', stimulus: 'The columnist adopts a _____ tone, requesting independent water tests before endorsing the pipeline proposal.',
      sentenceBefore: 'The columnist adopts a ', sentenceAfter: ' tone, requesting independent water tests before endorsing the pipeline proposal.',
      correct: 'skeptical', distractors: ['cynical', 'sarcastic', 'indifferent'],
      visualCue: 'Asks for independent tests = thoughtful doubt (skeptical).', guidedHint: 'Contrast fair questioning (skeptical) with bitter distrust (cynical) or mockery (sarcastic).', ruleTitle: 'Name Tone with Precision Adjectives', ruleBody: 'Skeptical signals evidence-seeking caution; cynical or sarcastic signals hostility or mockery.' }),
    makeMc({ id: 'pu15_gram_4', step: 15, strand: 'fluency', skillCode: 'pu_active_analytical', skillName: 'Active Analytical Verbs', targetWord: 'contrasts',
      prompt: 'Which revision replaces weak passive wording with sharp analytical prose?', stimulus: 'Draft: A difference between the two narrators is shown by the author through short diary entries.',
      correct: 'The author contrasts the two narrators through terse diary entries.', distractors: ['It is seen that the author is showing a difference between narrators by using diary entries that are short.', 'Through short diary entries, a difference was being shown by the author about the two narrators.', 'The two narrators had a difference shown to readers by the author\'s short entries.'],
      visualCue: '[The author] + [contrasts] + [direct object].', guidedHint: 'Put the author in the subject slot with one strong analytical verb.', ruleTitle: 'Use Active Verbs in Literary & Rhetorical Analysis', ruleBody: 'Verbs like contrasts, illustrates, challenges, and underscores make analysis crisp and direct.' }),
    makeMc({ id: 'pu15_gram_5', step: 15, strand: 'fluency', skillCode: 'pu_semicolon_moreover', skillName: 'Additive Semicolon Fluency', targetWord: '; moreover,',
      prompt: 'Which sentence joins two reinforcing observations with clean formal punctuation?', stimulus: 'Formal cohesion check',
      correct: 'The memoir opens with spare, measured sentences; moreover, its chapter titles mirror the steady rhythm of a ship\'s log.', distractors: ['The memoir opens with spare, measured sentences, moreover, its chapter titles mirror a ship\'s log.', 'The memoir opens with spare, measured sentences; moreover its chapter titles mirror a ship\'s log.', 'The memoir opens with spare, measured sentences moreover; its chapter titles mirror a ship\'s log.'],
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
      correct: 'Replacing incandescent gym bulbs with LEDs cut annual kilowatt-hours by 51 percent, saving the district $14,200 per year.', distractors: ['Imagine sitting in a dim hallway feeling forgotten while rain streaks the glass.', 'Every loyal graduate knows in their heart that our beloved gym deserves brilliance.', 'Nothing breaks a coach\'s spirit faster than watching a dark scoreboard flicker out.'],
      visualCue: '51% drop + $14,200 saved = quantitative logic (logos).', guidedHint: 'Logos persuades through numbers, logic, and verifiable measurements; pathos appeals to emotion.', ruleTitle: 'Distinguish Logos, Ethos, and Pathos', ruleBody: 'Logos uses data and logic; ethos builds credibility; pathos evokes emotion.' }),
    makeMc({ id: 'pu15_comp_4', step: 15, strand: 'comprehension', skillCode: 'pu_implied_theme_ya', skillName: 'Inferring Implied Theme in YA Fiction', targetWord: 'theme',
      prompt: 'What implied theme emerges from this teen realistic-fiction excerpt?', stimulus: 'When Devon\'s robotics sensor failed five minutes before judging, he stopped hiding the loose wire and asked rival captain Priya to lend a crimping tool. Neither team took first place, yet both stayed after awards to debug the chassis together.',
      correct: 'Openly asking for help and sharing curiosity can build stronger partnerships than guarded rivalry.', distractors: ['Winning a trophy matters more than learning how circuits operate.', 'Students should never enter robotics competitions with classmates.', 'Crimping tools always break five minutes before judging begins.'],
      visualCue: 'Stopped hiding mistake -> asked rival -> debugged together.', guidedHint: 'Notice how Devon shifts from hiding the flaw to collaborating with a rival.', ruleTitle: 'Infer Themes from Character Choices and Shifts', ruleBody: 'Track what a character risks or changes to uncover a story\'s implied theme.' }),
    makeMc({ id: 'pu15_comp_5', step: 15, strand: 'comprehension', skillCode: 'pu_figurative_metaphor', skillName: 'Interpreting Extended Metaphor', targetWord: 'metaphor',
      prompt: 'What does the author convey through the metaphor in this nonfiction essay?', stimulus: 'Public libraries act as the quiet civic living rooms of a town — places where teenagers study beside retired carpenters without anyone asking for a receipt at the door.',
      correct: 'Libraries serve as welcoming shared community spaces open to everyone without cost.', distractors: ['Libraries sell living-room sofas to retired carpenters.', 'Teenagers are not allowed to speak to neighbors indoors.', 'Towns should charge admission tickets at library entrances.'],
      visualCue: '"Civic living rooms" + "without a receipt" = welcoming shared public space.', guidedHint: 'Think about what a living room symbolizes: shared welcome and comfort.', ruleTitle: 'Unpack Figurative Language in Context', ruleBody: 'Connect the image ("living room") to the concrete details ("without asking for a receipt").' }),
    makeMc({ id: 'pu15_comp_6', step: 15, strand: 'comprehension', skillCode: 'pu_text_struct_analysis', skillName: 'Analyzing Cause-Effect vs Problem-Solution', targetWord: 'problem-solution',
      prompt: 'How is this short STEM passage primarily structured?', stimulus: 'Urban bird collisions spike each spring when glass office towers reflect treetops and stay brightly lit overnight. To reduce fatalities, twelve cities adopted lights-out pledges during migration weeks and added patterned window decals that birds see clearly.',
      correct: 'Problem and solution: it defines a hazard and presents concrete measures addressing it.', distractors: ['Chronological biography of a single architect\'s childhood', 'Compare and contrast between two species of forest trees', 'Purely emotional narrative without factual measures'],
      visualCue: 'Hazard (glass collisions) -> Remedies (lights-out + decals).', guidedHint: 'Sentence 1 states the problem; Sentence 2 introduces the remedies ("To reduce...").', ruleTitle: 'Identify Overall Passage Architecture', ruleBody: 'Map the role of each sentence (problem -> solution, cause -> effect, claim -> evidence).' }),
    makeMc({ id: 'pu15_comp_7', step: 15, strand: 'comprehension', skillCode: 'pu_irony_understatement', skillName: 'Recognizing Understatement & Tone', targetWord: 'understatement',
      prompt: 'What effect does the narrator\'s understatement create in this passage?', stimulus: 'After our canoe capsized in forty-degree river water and our dry lunches floated toward the Atlantic, Mateo wrung out his beanie and remarked, "Well, the brochure did mention a brisk paddle."',
      correct: 'Dry humor that shows Mateo keeping calm resilience during an unpleasant mishap.', distractors: ['Bitter anger showing Mateo plans to sue the river guide.', 'Confusion because Mateo forgot he was sitting in a canoe.', 'Scientific explanation of Atlantic Ocean tides.'],
      visualCue: 'Capsized in icy water -> calls it "a brisk paddle" (understatement).', guidedHint: 'Contrast the extreme situation with Mateo\'s mild, playful remark.', ruleTitle: 'Read Tone Between Literal Words and Situation', ruleBody: 'Understatement deliberately downplays a dramatic event to convey humor, poise, or irony.' }),

    // Step 16 (Stretch II — Cross-Text Synthesis, Academic Precision & Mastery Integration)
    makeMc({ id: 'pu16_morph_1', step: 16, strand: 'structural', skillCode: 'pu_greek_syn', skillName: 'Greek syn- (together) + thesis (put)', targetWord: 'synthesis',
      prompt: 'Using Greek SYN- (together) + THESIS (placing), what is a research SYNTHESIS?', stimulus: 'syn- (together) + thesis (place/put)',
      correct: 'combining insights from multiple sources into a new unified explanation', distractors: ['copying one paragraph from a single source', 'listing titles without reading them', 'rejecting every source automatically'],
      visualCue: '[syn = together] + [thesis = place]', guidedHint: 'Photosynthesis puts light + water + CO2 together; reading synthesis integrates sources.', ruleTitle: 'Greek Prefix SYN- / SYM- = Together', ruleBody: 'Synthesis weaves separate findings into one coherent understanding.' }),
    makeMc({ id: 'pu16_morph_2', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_implication', skillName: 'Tier-2 Vocabulary (Implication)', targetWord: 'implication',
      prompt: 'When an analyst examines the IMPLICATIONS of a policy change, they ask:', stimulus: 'What likely downstream consequences follow from this decision?',
      correct: 'what practical consequences or conclusions follow from it', distractors: ['how many vowels appear in its title', 'what year the dictionary was printed', 'which font size looks boldest'],
      visualCue: 'Implication = what follows logically as a consequence.', guidedHint: 'Think of imply -> what something leads to or suggests.', ruleTitle: 'Nuanced Academic Term: IMPLICATION', ruleBody: 'Implications are the logical consequences or takeaways of a finding or policy.' }),
    makeMc({ id: 'pu16_gram_1', step: 16, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_colon_elaboration', skillName: 'Colons for Academic Elaboration', targetWord: 'one clear principle:',
      prompt: 'Choose the phrasing that uses a colon correctly after a complete clause.', stimulus: 'The district data policy rests on _____ student records never leave district-owned servers.',
      sentenceBefore: 'The district data policy rests on ', sentenceAfter: ' student records never leave district-owned servers.',
      correct: 'one clear principle:', distractors: ['principles such as:', 'including:', 'because:'],
      visualCue: 'Complete clause before the colon -> explanation after.', guidedHint: 'What comes BEFORE a colon must stand as a complete independent clause.', ruleTitle: 'Complete Clause Before a Colon', ruleBody: 'Never place a colon directly after "including" or "such as"; finish the clause first.' }),
    makeMc({ id: 'pu16_gram_2', step: 16, strand: 'fluency', skillCode: 'pu_hedging_precision', skillName: 'Calibrated Academic Claims', targetWord: 'suggest',
      prompt: 'Which claim uses honest, calibrated scientific wording for a single-semester pilot?', stimulus: 'Calibrated claim fluency',
      correct: 'First-semester results suggest that daily 15-minute practice improved word-reading accuracy in participating classes.', distractors: ['First-semester results promise permanent perfection for every student nationwide.', 'This tiny pilot proves beyond doubt that nothing else ever matters in schools.', 'Every single reader instantly mastered all English words forever.'],
      visualCue: 'Calibrated verb (suggest) + clear scope (participating classes).', guidedHint: 'Strong academic writers match the strength of their claim to the scope of their evidence.', ruleTitle: 'Calibrate Claims to Scope of Evidence', ruleBody: 'Honest academic writing states exact scope and avoids sweeping overclaims.' }),
    makeMc({ id: 'pu16_comp_1', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text', skillName: 'Cross-Text Synthesis', targetWord: 'synthesis',
      prompt: 'How do Source A and Source B fit together?', stimulus: 'Source A: Coastal kelp farms absorb dissolved carbon and shelter juvenile fish. Source B: Maine kelp harvesters note that storms can damage shallow lines unless anchored in deeper coves.',
      correct: 'Source A outlines ecological benefits, while Source B identifies a practical engineering constraint.', distractors: ['Source B proves kelp cannot grow in ocean water.', 'Both sources argue against anchoring fishing boats.', 'Source A and Source B discuss unrelated desert climates.'],
      visualCue: 'Source A (benefit) + Source B (practical constraint) = complementary.', guidedHint: 'Notice Source B does not contradict the benefits — it adds a real-world engineering condition.', ruleTitle: 'Synthesize Complementary Perspectives', ruleBody: 'Identify how each source contributes a distinct angle (benefit, limit, or mechanism).' }),
    makeMc({ id: 'pu16_comp_2', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_criteria', skillName: 'Tier-2 Vocabulary (Criteria)', targetWord: 'criteria',
      prompt: 'Before selecting reading materials, a committee sets clear CRITERIA. Criteria are:', stimulus: 'Explicit standards used to judge or evaluate options fairly.',
      correct: 'specific standards used to evaluate and decide', distractors: ['random guesses made after choosing', 'secret passwords for computers', 'decorations added to a cover'],
      visualCue: 'Criterion (singular) -> criteria (plural) = standards.', guidedHint: 'Rubrics list the criteria used to evaluate quality.', ruleTitle: 'Academic Plural: CRITERION / CRITERIA', ruleBody: 'Criteria are the transparent standards used to make informed judgments.' }),
    makeMc({ id: 'pu16_morph_3', step: 16, strand: 'structural', skillCode: 'pu_morph_interdependent', skillName: 'Multi-Step Morpheme Integration', targetWord: 'interdependent',
      prompt: 'Decompose INTERDEPENDENT (inter- + de- + pend + -ent) to explain how transit and housing interact:', stimulus: 'inter- (between) + depend (hang/rely on) + -ent',
      correct: 'mutually reliant on each other so changes in one affect the other', distractors: ['completely separate with zero shared effects', 'located underground beneath train tracks', 'temporary for a single weekend'],
      visualCue: '[inter = between/mutually] + [depend = rely]', guidedHint: 'Inter- means between or mutually (international, interact, interdependent).', ruleTitle: 'Prefix INTER- = Between or Mutually', ruleBody: 'Interdependent systems rely on each other rather than functioning in isolation.' }),
    makeMc({ id: 'pu16_morph_4', step: 16, strand: 'structural', skillCode: 'pu_morph_counterproductive', skillName: 'Multi-Morpheme Analysis (Counterproductive)', targetWord: 'counterproductive',
      prompt: 'Using counter- (against/opposite) + product (bring forth) + -ive, a COUNTERPRODUCTIVE policy:', stimulus: 'counter- (opposite) + pro- (forward) + duct (lead) + -ive',
      correct: 'produces the opposite of the intended goal', distractors: ['doubles the efficiency of every machine', 'counts inventory inside a kitchen', 'eliminates all planning meetings'],
      visualCue: '[counter = opposite] + [productive = achieving results]', guidedHint: 'Counter- reverses direction, as in counterargument and counteract.', ruleTitle: 'Complex Prefix COUNTER- + Latin Root DUCT', ruleBody: 'Counterproductive warns that an action undermines the very result it meant to achieve.' }),
    makeMc({ id: 'pu16_morph_5', step: 16, strand: 'structural', skillCode: 'pu_morph_recalibration', skillName: 'Multi-Morpheme Nominalization', targetWord: 'recalibration',
      prompt: 'In "Field sensors require seasonal RECALIBRATION after winter freezes," what does re- + calibrat + -ion signal?', stimulus: 're- (again) + calibrate (adjust precision) + -ion (process)',
      correct: 'the process of resetting and checking measurement accuracy again', distractors: ['throwing away frozen instruments', 'painting metal boxes bright orange', 'writing a biography about an engineer'],
      visualCue: '[re = again] + [calibrate = tune accurately] + [-ion = process]', guidedHint: 'Peel re- (again) and -ion (process) around base verb calibrate.', ruleTitle: 'Decode Five-Syllable STEM Nouns by Morphemes', ruleBody: 'Peeling prefixes and suffixes reveals familiar root verbs inside long academic nouns.' }),
    makeMc({ id: 'pu16_morph_6', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_exacerbate', skillName: 'Precision Revision: Mitigate vs Exacerbate', targetWord: 'exacerbate',
      prompt: 'In "Paving over floodplain wetlands can EXACERBATE downstream storm surges," what does EXACERBATE mean?', stimulus: 'Paving removes water storage -> worsens downstream surges.',
      correct: 'make an existing problem noticeably worse', distractors: ['resolve a problem permanently', 'measure water clarity in milliliters', 'celebrate an engineering award'],
      visualCue: 'Mitigate (lessen harm) <-> Exacerbate (worsen harm).', guidedHint: 'Removing water storage makes downstream flooding worse, not better.', ruleTitle: 'High-Utility Academic Pair: MITIGATE vs EXACERBATE', ruleBody: 'Mitigate lessens a problem; exacerbate intensifies or worsens it.' }),
    makeMc({ id: 'pu16_morph_7', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_preliminary', skillName: 'Precision Research Word (Preliminary)', targetWord: 'preliminary',
      prompt: 'Why do researchers label first-quarter pilot results as PRELIMINARY findings?', stimulus: 'pre- (before) + limin (threshold) + -ary',
      correct: 'to clarify that early patterns need larger or longer follow-up before drawing firm conclusions', distractors: ['to claim that no future study will ever be allowed', 'to hide the measurements from teachers', 'to show the study occurred fifty years ago'],
      visualCue: '[pre = before] + [threshold] -> early initial stage.', guidedHint: 'Preliminary precedes final conclusions.', ruleTitle: 'Precision Research Term: PRELIMINARY', ruleBody: 'Labeling early findings as preliminary keeps academic conclusions honest and calibrated.' }),
    makeMc({ id: 'pu16_morph_8', step: 16, strand: 'vocabulary', skillCode: 'pu_vocab_warrant', skillName: 'Argument Reasoning Term (Warrant)', targetWord: 'warrant',
      prompt: 'In "Two weeks of spring rainfall do not WARRANT abandoning long-term drought planning," WARRANT means:', stimulus: 'Do two rainy weeks justify changing a ten-year plan?',
      correct: 'provide sufficient justification or logical grounds for', distractors: ['prevent clouds from forming', 'deliver mail across state lines', 'calculate exact river width'],
      visualCue: 'Evidence -> does it [warrant = justify] the conclusion?', guidedHint: 'Try substituting "justify" in the sentence to test fit.', ruleTitle: 'Academic Verb: WARRANT = Justify', ruleBody: 'In scholarly writing, warrant asks whether the evidence justifies a claim or action.' }),
    makeMc({ id: 'pu16_gram_3', step: 16, strand: 'structural', itemType: 'sentence_cloze', skillCode: 'pu_synthesis_verb', skillName: 'Precision Verb Choice in Synthesis Revision', targetWord: 'qualifies',
      prompt: 'Choose the verb that accurately describes a second source adding an important condition without disproving Source A.', stimulus: 'Source A documents rapid gains in rooftop solar adoption; Source B _____ that finding by noting apartment renters often lack roof access.',
      sentenceBefore: 'Source A documents rapid gains in rooftop solar adoption; Source B ', sentenceAfter: ' that finding by noting apartment renters often lack roof access.',
      correct: 'qualifies', distractors: ['erases', 'fabricates', 'mimics'],
      visualCue: 'Adds a limiting condition (renters) without refuting Source A -> qualifies.', guidedHint: 'In academic synthesis, "qualifies" means adds a boundary or condition to a claim.', ruleTitle: 'Synthesis Verbs: CORROBORATE, QUALIFY, REFUTE', ruleBody: 'Corroborate confirms; qualify adds a scope limit or condition; refute disproves.' }),
    makeMc({ id: 'pu16_gram_4', step: 16, strand: 'fluency', skillCode: 'pu_quote_integration', skillName: 'Integrating Evidence Quotations Smoothly', targetWord: 'quotation',
      prompt: 'Which sentence embeds a short source quotation seamlessly into academic syntax?', stimulus: 'Quotation integration check',
      correct: 'As coastal planner Lin notes, living shorelines "absorb wave force while adapting naturally to shifting sands."', distractors: ['Coastal planner Lin wrote a report. "Absorb wave force while adapting naturally to shifting sands."', 'As coastal planner Lin notes, that "absorb wave force while adapting naturally to shifting sands."', 'Living shorelines, "absorb wave force," as coastal planner Lin notes, "while adapting."'],
      visualCue: 'Smooth grammar flows continuously into and through the quoted phrase.', guidedHint: 'Avoid dropped quotes standing alone as fragments or awkward "notes, that" splices.', ruleTitle: 'Weave Quotations Into Complete Sentence Grammar', ruleBody: 'Integrate short quoted phrases directly into your own sentence so syntax reads seamlessly.' }),
    makeMc({ id: 'pu16_gram_5', step: 16, strand: 'fluency', skillCode: 'pu_synthesis_thesis', skillName: 'Crafting a Synthesizing Thesis Sentence', targetWord: 'balancing',
      prompt: 'Which thesis sentence synthesizes both economic and ecological perspectives cleanly?', stimulus: 'Synthesis thesis fluency check',
      correct: 'Taken together, harbor logs and marine surveys indicate that seasonal dredging schedules can protect eelgrass beds while keeping commercial channels navigable.', distractors: ['Harbor logs exist, and marine surveys also exist, and both are very interesting to read about.', 'Commercial channels are important so eelgrass beds should never be mentioned in harbor logs.', 'Because eelgrass beds and harbor logs are two separate documents, they cannot be compared.'],
      visualCue: '[Taken together, Source A + Source B] -> unified policy insight.', guidedHint: 'Look for one unified claim that integrates BOTH sources rather than listing or dismissing one.', ruleTitle: 'Build a Synthesis Thesis Across Multiple Sources', ruleBody: 'A synthesis thesis weaves distinct sources into one cohesive claim showing how they interact.' }),
    makeMc({ id: 'pu16_gram_6', step: 16, strand: 'fluency', skillCode: 'pu_subsequent_cohesion', skillName: 'Precision Revision with Sub- + Sequ', targetWord: 'subsequent',
      prompt: 'Which revision eliminates redundancy while preserving exact academic meaning?', stimulus: 'Draft: After the first initial pilot year, the next following subsequent year showed steadier attendance.',
      correct: 'Following the initial pilot year, the subsequent year showed steadier attendance.', distractors: ['After the first initial pilot year, the following subsequent year next showed steadier attendance.', 'Initially first, the pilot year then the subsequent next following year showed attendance.', 'Steadier attendance was shown in the next following subsequent year after the first initial one.'],
      visualCue: 'Trim duplicates: "first initial" -> initial; "next following subsequent" -> subsequent.', guidedHint: 'Subsequent already means "coming next after"; remove overlapping synonyms.', ruleTitle: 'Cut Redundant Modifiers in Academic Revision', ruleBody: 'One precise Latin/Greek term (initial, subsequent) replaces strings of overlapping words.' }),
    makeMc({ id: 'pu16_gram_7', step: 16, strand: 'fluency', skillCode: 'pu_parallel_synthesis', skillName: 'Balanced Rhetorical Parallelism', targetWord: 'whereas',
      prompt: 'Which sentence balances two contrasting research scopes cleanly?', stimulus: 'Cross-text balance check',
      correct: 'Whereas the clinical study measured individual word decoding in quiet rooms, the classroom field trial tracked reading stamina during busy group periods.', distractors: ['Whereas the clinical study measured individual word decoding in quiet rooms, classroom stamina was tracked in busy periods by field trials.', 'The clinical study measured individual word decoding in quiet rooms, whereas tracking reading stamina during busy periods.', 'Whereas measuring individual word decoding in quiet rooms, the classroom field trial tracked stamina.'],
      visualCue: '[Whereas Study A measured X], [Study B tracked Y].', guidedHint: 'Match parallel active subjects and verbs across both halves of a Whereas sentence.', ruleTitle: 'Mirror Grammar Across Contrasting Clauses', ruleBody: 'Parallel subject-verb structure on both sides of Whereas clarifies cross-text comparisons.' }),
    makeMc({ id: 'pu16_comp_3', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_conflict', skillName: 'Reconciling Divergent Source Findings', targetWord: 'scope',
      prompt: 'Why do Source A and Source B reach different conclusions about homework length?', stimulus: 'Source A (elementary classrooms): Nightly worksheets beyond 20 minutes showed no measurable reading gain. Source B (AP high school history): Focused 35-minute primary-source reading improved seminar essays.',
      correct: 'The two studies examined different age bands and different task types rather than contradicting each other directly.', distractors: ['Source A proved high school students never read history.', 'Source B proved elementary worksheets should last three hours.', 'One of the studies must have invented all of its numbers.'],
      visualCue: 'Difference in age band + task type (worksheets vs primary-source reading).', guidedHint: 'Check WHO was studied and WHAT kind of assignment was measured in each source.', ruleTitle: 'Check Scope Differences Before Calling Sources Contradictory', ruleBody: 'Apparent disagreements across texts often reflect different populations, settings, or task designs.' }),
    makeMc({ id: 'pu16_comp_4', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_policy', skillName: 'Synthesizing Policy Trade-Offs', targetWord: 'trade-off',
      prompt: 'Based on both passages, which combined approach best addresses urban heat islands?', stimulus: 'Source A: Reflective white roof coatings cut afternoon cooling loads immediately across older warehouses. Source B: Street-level tree canopies take five to ten years to mature but cool sidewalks and absorb storm runoff simultaneously.',
      correct: 'Pair reflective roofs for immediate relief with street tree planting for long-term shade and stormwater gains.', distractors: ['Wait ten years before taking any steps to cool warehouses.', 'Cut down mature street trees so roofs reflect brighter light.', 'Use reflective roof coatings exclusively on dirt hiking trails.'],
      visualCue: 'Source A (immediate) + Source B (long-term multi-benefit) -> phased combination.', guidedHint: 'Synthesize how short-term and long-term strengths complement each other.', ruleTitle: 'Synthesize Complementary Timelines into Actionable Plans', ruleBody: 'Combining an immediate intervention with a durable long-term strategy solves gaps neither covers alone.' }),
    makeMc({ id: 'pu16_comp_5', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_archive', skillName: 'Synthesizing Digital vs Physical Preservation', targetWord: 'preservation',
      prompt: 'What shared takeaway connects Source A and Source B?', stimulus: 'Source A: Digitizing local oral-history tapes lets thousands of students listen online without wearing down magnetic reels. Source B: Archivists warn that file formats become unreadable within decades unless libraries migrate digital files onto updated storage.',
      correct: 'Digitization expands access and protects originals, yet it still requires ongoing technical stewardship to stay readable.', distractors: ['Libraries should stop recording oral histories altogether.', 'Magnetic reels never degrade even when played daily.', 'Once a file is digitized, no future maintenance is ever needed.'],
      visualCue: 'Benefit (broad access + less reel wear) + Requirement (format migration).', guidedHint: 'Combine the upside from Source A with the stewardship duty from Source B.', ruleTitle: 'Integrate Benefits and Ongoing Maintenance in Synthesis', ruleBody: 'Complete synthesis keeps both the opportunity and the operational requirement in view.' }),
    makeMc({ id: 'pu16_comp_6', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_microplastic', skillName: 'Cross-Text Cause & Intervention Synthesis', targetWord: 'upstream',
      prompt: 'How does Source B strengthen the recommendation made in Source A?', stimulus: 'Source A: Volunteer beach cleanups collected 1,800 pounds of plastic fragments along the bay last summer. Source B: Wastewater engineers found that washing-machine microfiber filters intercept synthetic fibers before they ever enter rivers.',
      correct: 'Source B adds an upstream prevention strategy that reduces new fibers entering the bay alongside cleanup efforts.', distractors: ['Source B argues volunteers should stop cleaning beaches.', 'Source A proves washing machines produce glass bottles.', 'Both sources focus solely on desert rainfall.'],
      visualCue: 'Source A (downstream cleanup) + Source B (upstream filter prevention).', guidedHint: 'Think of downstream removal vs upstream prevention working together.', ruleTitle: 'Connect Upstream Prevention and Downstream Action', ruleBody: 'Synthesizing texts often reveals how two different stages of a system reinforce each other.' }),
    makeMc({ id: 'pu16_comp_7', step: 16, strand: 'comprehension', skillCode: 'pu_cross_text_mastery', skillName: 'Evaluating Synthesized Conclusions', targetWord: 'differentiate',
      prompt: 'Which conclusion most responsibly synthesizes both studies on classroom note-taking?', stimulus: 'Source A: Students who typed verbatim transcripts recorded more total words during fast lectures. Source B: Students who summarized key concepts in their own words — whether handwritten or typed — scored higher on transfer questions one week later.',
      correct: 'Active summarizing in one\'s own words matters more for lasting understanding than simply typing every spoken word.', distractors: ['Keyboards make it impossible for anyone to understand a lecture.', 'Copying every single word ensures top recall a week later.', 'Students should stop taking any notes during lectures.'],
      visualCue: 'Verbatim word count != conceptual transfer; active summarizing drives retention.', guidedHint: 'Notice Source B explicitly covers "whether handwritten or typed" — the key variable is active summarizing.', ruleTitle: 'Isolate the True Causal Variable Across Studies', ruleBody: 'Cross-text mastery means spotting the exact factor (active processing) that reconciles two studies.' }),
  ];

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
    var out = POWERUP_ITEMS.filter(function (it) { return it.step === s; });
    var deep = root && root.AlloReadingPathwayDeepBanks;
    var gen = root && root.AlloReadingPathwayGenerators;
    if (!deep && typeof require === 'function') { try { deep = require('./packets_pathway_deep_banks.js'); } catch (_) {} }
    if (!gen && typeof require === 'function') { try { gen = require('./packets_pathway_generators.js'); } catch (_) {} }
    if (deep && deep.getReadingPairs) out = out.concat(deep.getReadingPairs(s));

    // Map Steps 11-12 -> bridge, 13-14 -> builder, 15-16 -> stretch across existing Grammar, Morphology & Comp banks
    var mappedGramStep = s <= 12 ? 8 : (s <= 14 ? 9 : 10);
    var mappedCompStep = s <= 12 ? 8 : (s <= 14 ? 9 : 10);
    var morphZone = s <= 12 ? 'bridge' : (s <= 14 ? 'builder' : 'advanced');

    if (gen && opts.morphBank) {
      gen.generateFromMorphologyBank(opts.morphBank, 10, { seed: String(opts.seed || 'pu') + ':s' + s, limit: 12, zone: morphZone }).forEach(function (it) {
        out.push(Object.assign({}, it, { id: 'pu_s' + s + '_' + it.id, step: s }));
      });
    }
    if (deep && opts.grammarBank) {
      deep.generateFromGrammarBank(opts.grammarBank, mappedGramStep, { seed: String(opts.seed || 'pu') + ':g' + s, limit: 12 }).forEach(function (it) {
        out.push(Object.assign({}, it, { id: 'pu_s' + s + '_' + it.id, step: s }));
      });
    }
    if (deep && opts.compBank) {
      deep.generateFromCompBank(opts.compBank, mappedCompStep, { seed: String(opts.seed || 'pu') + ':c' + s, limit: 10 }).forEach(function (it) {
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

    // Mature PowerUp / Cards skin constellation bar (Steps 11-16 or Cards skin)
    if (s >= 11 || isCardsSkin) {
      var svgC = mk('svg', { viewBox: '0 0 560 74', class: 'pw-world-svg', role: 'img', 'aria-label': 'Step ' + s + ' unit progress: ' + done + ' of ' + total + ' units complete' });
      svgC.appendChild(mk('rect', { x: 0, y: 0, width: 560, height: 74, rx: 12, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 1.5 }));
      svgC.appendChild(mk('line', { x1: 56, y1: 36, x2: 504, y2: 36, stroke: '#cbd5e1', 'stroke-width': 3 }));
      // Highlight current active unit ring (next unlit lantern)
      for (var i = 0; i < total; i += 1) {
        var cx = 56 + Math.round((448 / Math.max(1, total - 1)) * i);
        var lit = i < done;
        var active = i === done && done < total;
        if (active) {
          svgC.appendChild(mk('circle', { cx: cx, cy: 36, r: 20, fill: '#e0e7ff', opacity: 0.9 }));
        }
        svgC.appendChild(mk('circle', { cx: cx, cy: 36, r: 15, fill: lit ? '#3730a3' : '#ffffff', stroke: lit || active ? '#3730a3' : '#94a3b8', 'stroke-width': active ? 3 : 2.5 }));
        svgC.appendChild(mk('text', { x: cx, y: 41, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 'bold', fill: lit ? '#ffffff' : (active ? '#3730a3' : '#475569') }, lit ? '✓' : String(i + 1)));
      }
      return svgC;
    }

    // Calm Illustrated Storybook Nature World with 5 glowing lanterns (Steps 1-10 in Cottage skin)
    var pal = WORLD_PALETTES[s] || WORLD_PALETTES[1];
    var svg = mk('svg', { viewBox: '0 0 560 112', class: 'pw-world-svg', role: 'img', 'aria-label': pal.title + ' — ' + done + ' of ' + total + ' unit lanterns lit' });
    svg.appendChild(mk('rect', { x: 0, y: 0, width: 560, height: 112, rx: 14, fill: pal.sky }));
    svg.appendChild(mk('circle', { cx: 492, cy: 28, r: 16, fill: '#f59e0b', opacity: 0.85 }));
    svg.appendChild(mk('ellipse', { cx: 160, cy: 112, rx: 220, ry: 52, fill: pal.hill1 }));
    svg.appendChild(mk('ellipse', { cx: 420, cy: 118, rx: 230, ry: 54, fill: pal.hill2 }));
    svg.appendChild(mk('path', { d: 'M 46 72 Q 280 56 514 72', fill: 'none', stroke: '#0f766e', opacity: 0.45, 'stroke-width': 3, 'stroke-dasharray': '7 5' }));
    for (var u = 0; u < total; u += 1) {
      var lx = 68 + Math.round((424 / Math.max(1, total - 1)) * u);
      var ly = 64 - (u % 2 === 0 ? 4 : -4);
      var isLit = u < done;
      var isActive = u === done && done < total;
      if (isLit || isActive) {
        svg.appendChild(mk('circle', { cx: lx, cy: ly, r: 20, fill: isLit ? '#fef08a' : '#ffffff', opacity: isLit ? 0.7 : 0.65 }));
      }
      svg.appendChild(mk('circle', { cx: lx, cy: ly, r: 13, fill: isLit ? pal.accent : '#ffffff', stroke: isLit ? '#92400e' : (isActive ? '#3730a3' : '#475569'), 'stroke-width': isActive ? 3 : 2 }));
      svg.appendChild(mk('text', { x: lx, y: ly + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: isLit ? '#ffffff' : (isActive ? '#3730a3' : '#334155') }, isLit ? '★' : String(u + 1)));
    }
    svg.appendChild(mk('text', { x: 16, y: 24, 'font-size': 13, 'font-weight': 'bold', fill: '#0f172a' }, 'Step ' + s + ' · ' + pal.title));
    return svg;
  }

  function getPowerUpMilestone(step) {
    var s = Math.round(Number(step) || 11);
    for (var i = 0; i < POWERUP_MILESTONES.length; i += 1) {
      if (POWERUP_MILESTONES[i].step === s) return POWERUP_MILESTONES[i];
    }
    return null;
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
    if (POWERUP_CAPSTONES[s]) out.push(POWERUP_CAPSTONES[s]);
    if (POWERUP_ALT_CAPSTONES[s]) out.push(POWERUP_ALT_CAPSTONES[s]);
    return out;
  }

  function getPowerUpCapstones(step) {
    var first = getPowerUpCapstone(step);
    return first ? [first].concat(MORE_STORIES[first.step] || []) : [];
  }

  var api = {
    VERSION: VERSION,
    POWERUP_MILESTONES: POWERUP_MILESTONES,
    POWERUP_ITEMS: POWERUP_ITEMS,
    POWERUP_CAPSTONES: POWERUP_CAPSTONES,
    POWERUP_ALT_CAPSTONES: POWERUP_ALT_CAPSTONES,
    WORLD_PALETTES: WORLD_PALETTES,
    getPowerUpMilestone: getPowerUpMilestone,
    getPowerUpCapstone: getPowerUpCapstone,
    getPowerUpCapstones: getPowerUpCapstones,
    getPowerUpCapstonesForStep: getPowerUpCapstonesForStep,
    generatePowerUpItemsForStep: generatePowerUpItemsForStep,
    buildWorldSceneSvg: buildWorldSceneSvg,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayPowerUp = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
