'use strict';

// 70 Original GMAT Focus Edition Verbal Reasoning Items (Critical Reasoning & Reading Comprehension ONLY;
// ZERO deprecated Sentence Correction items).
// Unit 2: 2.1 (12), 2.2 (12), 2.3 (12), 2.4 (11), 2.5 (12), 2.6 (11) = 70 items.

function mk(topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons) {
  return {
    unit: 2,
    topicId,
    practiceId,
    difficulty,
    cognitiveProcess,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
  };
}

const GMAT_ITEMS_VERBAL = [
  // --- Topic 2.1: Critical Reasoning — Necessary & Sufficient Assumptions (12) ---
  mk('2.1', 'G3', 'foundational', 'analyze',
    'A regional supermarket replaced cashiers with self-checkout kiosks in 12 stores and observed a 14% drop in front-end payroll. Management concluded that deploying kiosks chain-wide will increase company-wide net profit. Which assumption is NECESSARY for this conclusion?',
    'Inventory shrinkage and kiosk upkeep will not increase enough to offset the payroll savings',
    [
      'Every grocery customer prefers scanning items manually rather than speaking with a cashier',
      'Competing supermarket chains have not yet installed automated checkout lanes in their stores',
      'Front-end payroll represents the single largest operating expense across all twelve stores',
    ],
    'Payroll is only one component of net profit; negating this assumption (shrinkage or upkeep exceeds payroll savings) immediately shatters the conclusion that net profit will rise.',
    [
      'requiring universal customer preference is far too extreme and is not required for net profit to increase',
      'competitor kiosk adoption does not determine whether internal cost savings exceed internal offsetting expenses',
      'payroll does not need to be the single largest expense for a 14% payroll drop to improve overall net profit',
    ]
  ),
  mk('2.1', 'G3', 'intermediate', 'analyze',
    'City planners argue that converting downtown street parking into protected bike lanes will boost local retail sales because cyclists stop at storefronts more frequently per trip than motorists do. What unstated assumption does this argument require?',
    'Lower total spending per cyclist stop will not outweigh the higher stop frequency and any lost motorist visits',
    [
      'All downtown residents currently own bicycles suitable for daily urban commuting',
      'Downtown merchants currently pay higher commercial rents than suburban shopping-mall tenants',
      'Protected bike lanes eliminate every form of bicycle-pedestrian collision downtown',
    ],
    'More frequent stops do not guarantee higher total revenue unless aggregate spending rises; if cyclists buy far less per visit or lost motorists spend far more, total retail sales drop.',
    [
      'requiring every resident to own a bicycle is an extreme universal condition unnecessary for retail sales growth',
      'commercial rent differences between downtown and suburbs have no bearing on whether retail sales revenue rises',
      'eliminating every collision is an exaggerated safety claim unrelated to the retail-revenue conclusion',
    ]
  ),
  mk('2.1', 'G3', 'intermediate', 'analyze',
    'An airline notes that flights departing before 7:00 AM arrive on time 92% of the time, compared with 76% for afternoon flights. An analyst concludes that shifting more routes to pre-7:00 AM slots will raise overall on-time performance. Which assumption must hold?',
    'Adding significantly more pre-7:00 AM flights will not congest early airspace enough to erase the on-time advantage',
    [
      'Business travelers strongly prefer departing before sunrise over flying in the late afternoon',
      'Afternoon weather thunderstorms occur exclusively during summer holiday months',
      'Fuel prices are substantially lower for aircraft fueled prior to 7:00 AM daily',
    ],
    'Scaling up early departures changes airport load; if early congestion degrades the 92% rate down to or below the overall average, shifting flights will fail to improve on-time performance.',
    [
      'traveler scheduling preference affects ticket demand rather than whether aircraft arrive on schedule',
      'restricting afternoon storms to summer does not determine whether crowded morning slots stay punctual',
      'early-morning fuel pricing affects operating cost rather than flight arrival punctuality',
    ]
  ),
  mk('2.1', 'G3', 'foundational', 'analyze',
    'A software vendor reports that clients who completed its optional 6-hour onboarding workshop renewed their annual contracts at an 88% rate, versus 64% for other clients. The vendor concludes that making the workshop mandatory will raise renewal rates. What assumption does this rely on?',
    'Higher renewals among workshop attendees were not merely because already-committed clients chose to attend',
    [
      'Every competing software vendor already requires mandatory onboarding workshops for new buyers',
      'The optional workshop currently costs the vendor less than $100 per enrolled seat to deliver',
      'Clients who failed to renew cited pricing disputes as their sole reason for cancellation',
    ],
    'Because attendance was optional, self-selection bias could explain the 88% rate; if only enthusiastic clients attended, forcing reluctant clients to attend would not lift renewals.',
    [
      'competitor training mandates do not establish whether the vendor\'s own workshop causally raises renewals',
      'delivery cost affects profitability rather than whether mandatory workshops increase contract renewal rates',
      'citing pricing as the sole cancellation reason would actually argue against training fixing renewals',
    ]
  ),
  mk('2.1', 'G3', 'advanced', 'analyze',
    'Editorial: Strict building-energy codes in Region K cut average heating electricity per square meter by 22% over five years. Therefore, adopting identical codes in Region M will reduce Region M\'s total residential energy use. Which assumption is required?',
    'Non-heating energy loads or home-size growth will not offset Region M\'s heating-code savings',
    [
      'Region M currently experiences colder winter temperatures than Region K every calendar year',
      'Electricity utilities in Region K lowered retail kilowatt-hour rates after the codes took effect',
      'Homebuilders in Region M unanimously endorse stricter thermal insulation regulations',
    ],
    'Heating per square meter can fall while total residential energy use stays flat or rises if homes grow larger or cooling/appliance loads dominate Region M\'s energy consumption.',
    [
      'requiring colder winters every year is an overly strict condition not necessary for heating codes to save energy',
      'lower utility prices in Region K would actually encourage higher energy consumption rather than support the conclusion',
      'builder political endorsement does not determine the physical energy-reduction outcome once codes are enacted',
    ]
  ),
  mk('2.1', 'G3', 'intermediate', 'analyze',
    'A logistics startup claims its route-optimization algorithm cuts delivery fuel use by 18% because drivers in a 30-day pilot used 18% less fuel than during the prior month. Which assumption is necessary for this causal claim?',
    'Lighter package loads or milder traffic did not cause the drop during the pilot month',
    [
      'Every driver in the 30-day pilot drove an identical brand and model of hybrid cargo van',
      'Fuel prices per gallon remained completely constant across both thirty-day periods',
      'The optimization software requires zero periodic map updates after initial deployment',
    ],
    'Comparing consecutive months without a control group assumes no confounding seasonal shift in route volume, weather, or traffic caused the 18% reduction instead of the software.',
    [
      'using identical vehicle models is unnecessary so long as the same fleet ran during both comparison months',
      'fuel price per gallon affects dollar cost rather than the physical gallons of fuel consumed',
      'future map-update requirements have no effect on whether the algorithm caused the observed 30-day savings',
    ]
  ),
  mk('2.1', 'G3', 'advanced', 'analyze',
    'A pharmaceutical review notes that Hospital Group A prescribes 30% fewer antibiotics per inpatient than Hospital Group B and concludes that Group B overprescribes antibiotics. Which assumption must the review make?',
    'Group B does not treat a substantially higher share of severe bacterial infections than Group A',
    [
      'Group A and Group B purchase antibiotics from the exact same wholesale distributor',
      'Patients at Group A spend more total days in recovery wards than patients at Group B',
      'Every physician in Group A receives annual bonuses tied strictly to lowering pharmacy spend',
    ],
    'Raw prescription volume per inpatient cannot prove overprescription if Group B\'s patient mix legitimately involves more bacterial infections requiring antibiotic therapy.',
    [
      'using the same wholesale supplier has no bearing on clinical prescription appropriateness',
      'longer recovery stays at Group A would not establish whether Group B is overprescribing antibiotics',
      'physician cost bonuses would actually suggest Group A might be underprescribing rather than Group B overprescribing',
    ]
  ),
  mk('2.1', 'G3', 'foundational', 'analyze',
    'A consumer brand plans to replace plastic bottles with aluminum cans because aluminum has a higher municipal recycling rate, concluding that total lifecycle carbon emissions will fall. Which assumption is necessary?',
    'Higher aluminum smelting emissions will not outweigh carbon savings from recycling',
    [
      'Aluminum cans weigh strictly less than plastic bottles of identical liquid capacity',
      'Municipalities will double curbside recycling pickup frequency within two years',
      'Consumers are willing to pay a 15% retail premium for canned beverages',
    ],
    'Lifecycle carbon covers BOTH production and recycling; if primary aluminum smelting emits far more CO2 than recycling recovers, switching materials could raise net emissions.',
    [
      'weight alone does not determine lifecycle emissions unless production carbon intensity is also accounted for',
      'doubling curbside pickup frequency is an unstated future change unnecessary if current rates already suffice',
      'consumer willingness to pay affects profit margin rather than lifecycle carbon emissions',
    ]
  ),
  mk('2.1', 'G3', 'intermediate', 'analyze',
    'A university committee argues that eliminating standardized admission tests will raise graduation rates because test scores do not predict freshman-year stress levels. Which assumption bridges this gap?',
    'Lower freshman stress improves multi-year graduation without reducing academic readiness',
    [
      'High school grade point averages have remained completely free of grade inflation for twenty years',
      'Every applicant who submits a standardized test score suffers from severe test anxiety',
      'Universities that keep standardized tests spend twice as much on undergraduate tutoring',
    ],
    'The premise addresses only freshman stress while the conclusion predicts graduation rates; the argument assumes stress reduction improves graduation without admitting underprepared students who drop out.',
    [
      'requiring twenty years of zero grade inflation is an extreme premise absent from the stress-to-graduation chain',
      'assuming every test-taker suffers severe anxiety is an extreme exaggeration unnecessary for the argument',
      'tutoring budgets at other schools do not connect freshman stress to graduation rates at this university',
    ]
  ),
  mk('2.1', 'G3', 'advanced', 'analyze',
    'A fintech executive argues: "Our fraud-detection AI flagged 99% of confirmed fraudulent card charges last quarter; therefore, cardholders experienced virtually no disruption from fraud errors." Which assumption is needed?',
    'The AI system did not generate a high rate of false positives that blocked legitimate cardholder purchases',
    [
      'Competitor banks detected fewer than 85% of fraudulent card charges during the same quarter',
      'Cardholders routinely check their monthly billing statements within forty-eight hours',
      'Online card transactions outnumbered in-person point-of-sale purchases last quarter',
    ],
    'Catching 99% of true fraud (high recall) says nothing about false alarms; if the system mistakenly declined thousands of legitimate purchases, cardholders still faced heavy disruption.',
    [
      'competitor detection rates do not determine whether this bank\'s own cardholders experienced disruption',
      'statement-checking habits do not prevent real-time checkout disruptions caused by false-positive declines',
      'channel mix between online and in-person payments does not prove low error disruption for cardholders',
    ]
  ),
  mk('2.1', 'G3', 'intermediate', 'analyze',
    'An agricultural cooperative claims that switching from flood irrigation to drip irrigation will double regional groundwater reserves within a decade because drip uses 45% less water per acre. What assumption is necessary?',
    'Farmers will not use the water savings to expand irrigated acreage or switch to thirstier crops',
    [
      'Drip irrigation tubing lasts at least twenty years without requiring replacement',
      'Regional rainfall totals will increase by 20% over the next ten years',
      'Export crop prices will fall sharply once drip systems are installed',
    ],
    'Per-acre efficiency boosts total groundwater reserves only if total water extracted drops; expanding farmed acreage (rebound effect) would consume the saved water and prevent aquifer recovery.',
    [
      'twenty-year tubing durability governs capital cost rather than whether groundwater reserves double',
      'relying on 20% higher rainfall introduces an external weather windfall rather than a necessary link for drip savings',
      'lower export prices would hurt farm income rather than serve as a necessary condition for aquifer recovery',
    ]
  ),
  mk('2.1', 'G3', 'foundational', 'analyze',
    'A publishing house noticed that audiobooks priced at $14.99 sold twice as many copies as hardcover editions priced at $28.00 and concluded that listeners value convenience over print ownership. Which assumption does this conclusion require?',
    'The sales gap was not driven primarily by the nearly 50% lower retail price of the audiobook edition',
    [
      'Audiobook narrators receive higher royalties per unit sold than print bookbinders',
      'Hardcover books take longer to ship from regional warehouses than paperback editions',
      'Most audiobook buyers listen while commuting in personal automobiles rather than on trains',
    ],
    'Because the audiobook costs nearly half as much ($14.99 vs. $28.00), inferring a preference for convenience requires ruling out lower price as the main driver of higher unit sales.',
    [
      'narrator royalty structures affect publisher margin rather than explaining why buyers chose audiobooks',
      'shipping speed between hardcovers and paperbacks does not address the audiobook price confounder',
      'specific commuting modes do not rule out the $13 price gap explaining the doubled unit sales',
    ]
  ),

  // --- Topic 2.2: Critical Reasoning — Strengthen, Weaken & Evaluate Plans (12) ---
  mk('2.2', 'G3', 'foundational', 'evaluate',
    'A hotel group introduced digital room keys via smartphone app at 10 urban properties and saw guest satisfaction rise 12 points. Executives attributed the gain to the digital keys. Which finding MOST WEAKENS this attribution?',
    'All 10 urban properties completed full guest-room renovations during the same quarter the app launched',
    [
      'A small fraction of guests still requested physical plastic keycards at the front desk',
      'The mobile app required a one-time software licensing fee paid to an external developer',
      'Suburban properties in the same hotel group maintained steady guest satisfaction scores',
    ],
    'Simultaneous full room renovations provide a powerful rival cause for the 12-point satisfaction jump, directly undermining the claim that digital keys drove the gain.',
    [
      'a small fraction requesting plastic cards does not explain why overall satisfaction surged 12 points',
      'software licensing costs affect hotel expenses rather than explaining why guest satisfaction rose',
      'steady scores at unrenovated suburban hotels without the app would actually mildly support rather than weaken the claim',
    ]
  ),
  mk('2.2', 'G3', 'intermediate', 'evaluate',
    'To reduce emergency-room wait times, a hospital plans to open an adjacent urgent-care clinic for minor injuries. Which question would be MOST USEFUL to evaluate whether this plan will shorten ER wait times?',
    'Whether the urgent-care clinic will draw physicians and nurses away from existing ER shifts',
    [
      'Whether local pharmacies near the hospital remain open past 9:00 PM on weekdays',
      'Whether the hospital\'s cafeteria generates positive operating revenue each quarter',
      'Whether neighboring cities operate privately owned urgent-care franchises',
    ],
    'Applying the Variance Test: if staffing the clinic drains ER clinicians (Yes), ER waits may worsen; if independent staff run it (No), diverting minor cases cleanly shortens ER queues.',
    [
      'pharmacy operating hours do not directly determine whether shifting minor injuries cuts emergency-room staffing bottlenecks',
      'cafeteria profitability is completely unrelated to clinical triage speed in the emergency department',
      'private urgent-care ownership in other cities does not evaluate staffing or throughput inside this hospital\'s plan',
    ]
  ),
  mk('2.2', 'G3', 'intermediate', 'evaluate',
    'Researchers observed that office workers who take a 20-minute midday walk report 25% lower afternoon burnout than non-walkers, concluding that midday walking reduces burnout. Which finding MOST STRENGTHENS this causal conclusion?',
    'A randomized trial assigning sedentary staff to 20-minute walks cut burnout 24% vs. 2%',
    [
      'Workers who walk at lunch also tend to purchase reusable water bottles more frequently',
      'Afternoon burnout levels peak between 2:30 PM and 4:00 PM across corporate offices',
      'Employees with lighter workloads have more flexible schedules to leave their desks at noon',
    ],
    'Random assignment eliminates reverse causality (less-stressed workers having time to walk) and shows the walking intervention itself drives a 24% vs. 2% burnout drop.',
    [
      'buying reusable water bottles is an incidental lifestyle correlate that does not prove walking reduces burnout',
      'noting when burnout peaks describes timing without proving that walking causally lowers burnout',
      'lighter workloads enabling walks introduces reverse causality and actually WEAKENS the conclusion',
    ]
  ),
  mk('2.2', 'G3', 'advanced', 'evaluate',
    'A municipality plans to curb peak-hour highway congestion by raising bridge tolls 50% between 7:00 AM and 9:00 AM. Which piece of information would be MOST USEFUL in evaluating the plan\'s effectiveness?',
    'What proportion of peak-hour bridge drivers have flexible work hours or viable public transit alternatives',
    [
      'Whether the bridge\'s steel suspension cables are scheduled for repainting next autumn',
      'How much toll revenue the bridge collected during weekend nights over the prior decade',
      'Whether drivers who live outside the metropolitan area dislike paying highway tolls',
    ],
    'If most commuters have transit or flexible shifts, higher tolls shift trips out of peak hours (plan succeeds); if commuters have no alternative and rigid 8:00 AM starts, they pay the toll and congestion persists.',
    [
      'future bridge repainting schedules do not evaluate whether peak toll pricing shifts commuter demand',
      'historical weekend-night toll revenue does not measure weekday morning commuter elasticity',
      'universal dislike of tolls tells nothing about whether commuters can actually alter their travel behavior',
    ]
  ),
  mk('2.2', 'G3', 'intermediate', 'evaluate',
    'A meal-kit startup spent $2M on podcast ads in Q2 and saw new sign-ups jump 40% over Q1, leading executives to credit the podcast ads. Which finding MOST WEAKENS this conclusion?',
    'In each of the previous three years, Q2 sign-ups rose roughly 40% over Q1 even with zero podcast advertising',
    [
      'Some podcast listeners subscribed to two different competing meal-kit services simultaneously',
      'The startup updated its shipping box logo color from green to navy blue in late Q1',
      'Podcast ad rates rose 8% nationwide during the second half of the year',
    ],
    'A recurring historical 40% Q2 seasonal surge without podcast ads shows the jump would have occurred anyway, undermining causal credit given to the $2M ad spend.',
    [
      'multi-service subscriptions still count as valid new sign-ups and do not explain away a 40% company-wide jump',
      'a minor box-color tweak is far weaker than an exact 40% historical seasonal pattern explaining the entire spike',
      'subsequent nationwide ad-rate inflation affects future costs rather than whether Q2 ads drove Q2 sign-ups',
    ]
  ),
  mk('2.2', 'G3', 'foundational', 'evaluate',
    'A battery maker claims its new solid-state cell lasts 50% longer per charge than lithium-ion cells in cold climates because laboratory tests at -10 C showed 50% higher energy output. Which finding MOST STRENGTHENS the claim for real-world winter driving?',
    'Field tests across 100 delivery vans operating through sub-zero winters matched the 50% laboratory range advantage',
    [
      'Solid-state cells require fewer rare-earth minerals during cathode manufacturing than older cells',
      'The laboratory testing chambers were calibrated every six months by an independent agency',
      'Electric vehicle buyers rank winter driving range among their top three purchasing priorities',
    ],
    'Confirming that real-world sub-zero delivery vans replicate the 50% lab gain directly bridges the classic lab-to-field generalizability gap.',
    [
      'lower rare-earth usage affects supply-chain cost rather than validating real-world winter battery range',
      'chamber calibration confirms lab accuracy yet still leaves open whether real highway driving matches lab conditions',
      'buyer priorities establish market demand rather than confirming the battery\'s cold-weather performance',
    ]
  ),
  mk('2.2', 'G3', 'advanced', 'evaluate',
    'A consulting report argues that firms adopting four-day workweeks retain software engineers longer because surveyed four-day firms averaged 6% annual turnover versus 14% industry-wide. Which finding MOST WEAKENS this conclusion?',
    'The four-day firms in the survey also paid equity compensation packages 35% above the industry median',
    [
      'Engineers at four-day firms worked nine hours per day rather than eight hours per day',
      'Several traditional five-day firms recently hired external recruiters to fill open roles',
      'Surveyed four-day firms were founded an average of two years later than industry peers',
    ],
    'Above-market equity pay (+35%) provides a major confounding cause for lower turnover, weakening attribution to the four-day schedule alone.',
    [
      'working nine-hour days explains how work is compressed without explaining away the 6% vs. 14% turnover gap',
      'competitors hiring recruiters reflects high turnover at five-day firms rather than weakening the four-day claim',
      'a two-year difference in firm age does not plausibly explain an eight-percentage-point retention advantage',
    ]
  ),
  mk('2.2', 'G3', 'intermediate', 'evaluate',
    'To cut customer-support costs, an insurer plans to replace live phone intake with an automated text menu routing callers before an agent answers. Which question is MOST USEFUL to evaluate whether costs will fall?',
    'Whether frustrated callers will abandon the menu and escalate to longer, more expensive supervisor callbacks',
    [
      'Whether the insurer\'s website homepage displays its corporate mission statement prominently',
      'Whether competing insurers use blue or green accent colors inside their mobile apps',
      'Whether senior underwriting managers work remotely two days per week',
    ],
    'If automated routing triggers repeat calls and expensive supervisor escalations, total support cost could rise; if callers resolve cleanly, support costs fall as planned.',
    [
      'homepage mission statements have zero operational impact on phone-routing support expenses',
      'competitor mobile-app color schemes do not affect this insurer\'s call-center cost structure',
      'underwriting remote schedules do not govern customer-support intake cost savings',
    ]
  ),
  mk('2.2', 'G3', 'intermediate', 'evaluate',
    'A coffee roaster argues that offering compostable pods will expand market share among eco-conscious buyers. Which finding MOST STRENGTHENS this prediction?',
    'Blind surveys show eco-conscious buyers switched brands when compostable pods matched flavor',
    [
      'Conventional plastic coffee pods remain cheaper to manufacture per unit than compostable pods',
      'Global arabica coffee bean harvests reached a five-year high during the previous growing season',
      'Many consumers already own drip coffee makers alongside single-serve pod machines',
    ],
    'Direct behavioral evidence that the target buyer segment switches brands for flavor-matched compostable pods strongly validates the market-share expansion forecast.',
    [
      'cheaper conventional plastic pods highlight a margin headwind rather than strengthening market-share growth',
      'abundant global coffee harvests affect all roasters equally and do not favor compostable pods specifically',
      'owning drip makers alongside pod machines does not show buyers will switch to this roaster\'s pods',
    ]
  ),
  mk('2.2', 'G3', 'advanced', 'evaluate',
    'A warehouse manager argues that switching from weekly to daily supplier deliveries will cut total inventory cost by eliminating bulk storage leases. Which finding MOST WEAKENS this plan?',
    'Daily deliveries lose freight discounts and raise shipping fees above the lease savings',
    [
      'Warehouse staff require two hours of training to log daily digital delivery manifests',
      'Several suppliers operate distribution centers located within thirty miles of the warehouse',
      'Bulk storage lease rates in the region have remained flat over the past eighteen months',
    ],
    'Forfeiting freight discounts such that extra shipping fees exceed lease savings directly reverses the total-cost-reduction conclusion.',
    [
      'a tiny one-time two-hour training session is negligible compared to recurring annual warehouse lease costs',
      'nearby suppliers actually make daily deliveries easier and cheaper, strengthening rather than weakening the plan',
      'flat regional lease rates do not eliminate the lease savings gained by dropping bulk storage space',
    ]
  ),
  mk('2.2', 'G3', 'foundational', 'evaluate',
    'A textbook publisher claims its interactive practice modules boost exam pass rates because students who completed all modules passed at 91% versus 72% overall. Which finding MOST WEAKENS this claim?',
    'Top-quartile scorers on the pre-course diagnostic were far more likely to finish all modules',
    [
      'The interactive practice modules can be accessed on both laptop computers and tablets',
      'Some students completed the modules two weeks before the exam rather than the night before',
      'Instructors praised the clean visual layout of the digital practice dashboard',
    ],
    'High-ability students self-selecting into module completion explains the 91% pass rate via prior preparation rather than proving the modules caused the higher pass rate.',
    [
      'multi-device access is a usability feature that does not challenge the causal effect of module completion',
      'completing modules two weeks early could actually help explain how the modules worked effectively',
      'instructor praise for dashboard layout is neutral commentary that does not undermine efficacy',
    ]
  ),
  mk('2.2', 'G3', 'intermediate', 'evaluate',
    'A regional airline considers adding nonstop service between City P and City Q because 40,000 passengers flew between them via connecting hubs last year. Which question is MOST USEFUL to evaluate the route\'s profitability?',
    'What share of those travelers would pay profitable fares to switch to the nonstop route',
    [
      'Whether City P\'s airport terminal features more dining outlets than City Q\'s terminal',
      'How many total passengers flew internationally out of the connecting hubs last year',
      'Whether the airline\'s pilots prefer flying north-south routes over east-west routes',
    ],
    'Profitability depends on BOTH capture rate (passengers switching from loyalty-linked connecting hubs) and sustainable fare yield relative to direct route cost.',
    [
      'terminal restaurant counts have negligible influence on route-level airline unit economics',
      'international hub traffic unrelated to City P and City Q does not evaluate demand on this specific city pair',
      'pilot directional preferences do not determine passenger demand or fare profitability',
    ]
  ),

  // --- Topic 2.3: Critical Reasoning — Paradoxes, Logical Flaws & Boldface Roles (12) ---
  mk('2.3', 'G3', 'foundational', 'analyze',
    'Paradox: Last year, a luxury watchmaker raised retail prices 18% and sold 10% FEWER units, yet its annual net profit rose 22%. Which statement BEST resolves this discrepancy?',
    'Higher per-unit margins on the pricier watches combined with lower production costs on fewer units boosted net profit',
    [
      'Competitor watchmakers lowered prices 10% across entry-level quartz collections during the same year',
      'Watch buyers reported slightly lower brand awareness in surveys conducted outside major cities',
      'Global gold bullion prices increased 15% throughout the second half of the fiscal year',
    ],
    'When price climbs 18% on a high-margin good, revenue rises (1.18 * 0.90 = 1.062) while variable manufacturing cost drops 10%, expanding net profit sharply despite lower unit volume.',
    [
      'competitor discounts would explain fewer units sold but would not explain why this watchmaker\'s net profit surged 22%',
      'lower brand awareness outside cities deepens rather than resolves the mystery of rising net profits',
      'higher gold input costs would squeeze margins and make the 22% profit jump even harder to explain',
    ]
  ),
  mk('2.3', 'G3', 'intermediate', 'analyze',
    'Paradox: After a city installed brighter LED streetlights across all commercial districts, reported nighttime property thefts rose 19% over the next six months. Which statement BEST reconciles both facts?',
    'Brighter lighting helped witnesses and cameras detect thefts that once went unreported',
    [
      'LED streetlights consume 40% less municipal electricity than older sodium-vapor lamps',
      'Daytime shoplifting rates in suburban shopping centers remained unchanged over the same period',
      'The city spent $1.2 million purchasing and installing the new LED light fixtures',
    ],
    'Distinguishing REPORTED thefts from ACTUAL thefts reconciles both facts cleanly: better visibility raised detection and reporting rates even without actual crime rising.',
    [
      'electricity savings explain why the city adopted LEDs without explaining why reported thefts increased 19%',
      'steady daytime suburban shoplifting does not address the nighttime commercial-district surge',
      'installation capital cost has no connection to the 19% jump in reported nighttime property thefts',
    ]
  ),
  mk('2.3', 'G3', 'intermediate', 'analyze',
    'Logical Flaw: "Ninety percent of top-performing venture funds back startups led by repeat founders. Therefore, any startup led by a repeat founder has a 90% chance of delivering top-performing returns." Which flaw does this argument commit?',
    'Inverting P(repeat founder | top fund) into the reverse probability P(top returns | repeat founder)',
    [
      'Relying on an outdated historical sample drawn exclusively from manufacturing firms',
      'Attacking the personal character of first-time founders rather than evaluating their business plans',
      'Equivocating between two unrelated dictionary meanings of the word "venture"',
    ],
    'Knowing 90% of winners have trait X says nothing about what fraction of all X-holders become winners when thousands of repeat-founder startups fail.',
    [
      'the stimulus gives no indication that the sample is outdated or limited to manufacturing firms',
      'the argument makes a mathematical probability-inversion error rather than an ad hominem personal attack',
      'the word "venture" is used consistently throughout the stimulus with no lexical shift',
    ]
  ),
  mk('2.3', 'G3', 'advanced', 'analyze',
    'Boldface: "Industry commentators routinely claim that [BF1: brick-and-mortar bookstores cannot compete with online discounters]. Yet regional chain Hearth Books grew same-store revenue 14% annually for five years by hosting live author salons and curated local picks. Clearly, [BF2: physical bookstores that cultivate community curation can thrive despite online discounting]." What roles do BF1 and BF2 play?',
    'BF1 states a widespread claim the argument challenges; BF2 states the argument\'s main conclusion',
    [
      'BF1 states empirical evidence supporting the conclusion; BF2 states a rival claim the author refutes',
      'BF1 states the argument\'s main conclusion; BF2 states an intermediate concession to critics',
      'BF1 and BF2 both state uncontested background facts cited as premises for an unstated conclusion',
    ],
    'The pivot word "Yet" signals the author rejects BF1 (commentators\' claim), cites Hearth Books as empirical counter-evidence, and draws BF2 ("Clearly...") as the main conclusion.',
    [
      'assigning BF1 as supporting evidence and BF2 as a refuted claim completely inverts who owns each statement',
      'treating BF1 as the main conclusion ignores the explicit refutation signaled by "Yet" and "Clearly"',
      'calling BF2 an uncontested background premise misses the explicit conclusion marker "Clearly" concluding the argument',
    ]
  ),
  mk('2.3', 'G3', 'intermediate', 'analyze',
    'Logical Flaw: "A voluntary online poll on our airline\'s fan blog showed 84% of respondents love our new narrow seat pitch. Therefore, most air travelers favor narrower seats." What is the primary flaw?',
    'Generalizing to all air travelers from a self-selected, unrepresentative sample of loyal blog readers',
    [
      'Assuming that two events occurring in the same year must have a direct cause-and-effect link',
      'Treating a necessary condition for airline comfort as a sufficient condition for high ticket sales',
      'Ignoring that 84% of respondents represents less than a majority of total poll participants',
    ],
    'Voluntary polls on a brand\'s fan blog suffer severe self-selection bias and cannot represent the broader air-traveling public accurately.',
    [
      'the stimulus makes a sampling generalization error rather than inferring causation from mere temporal sequence',
      'no conditional necessary-versus-sufficient logic chain appears anywhere in the poll argument',
      'eighty-four percent is clearly well above a 50% majority of poll respondents—the flaw is sample bias, not math',
    ]
  ),
  mk('2.3', 'G3', 'advanced', 'analyze',
    'Paradox: Between 2020 and 2025, average salaries rose inside EVERY single job band (junior, mid-level, and senior) at TechCorp, yet TechCorp\'s company-wide average salary FELL by 6%. Which fact resolves this?',
    'TechCorp hired a huge wave of junior staff, sharply raising the junior headcount share',
    [
      'TechCorp shifted its annual employee bonus payout date from December to January',
      'Inflation across consumer goods rose faster than TechCorp\'s senior-band salary adjustments',
      'Several senior managers transferred from the East Coast office to the Midwest branch',
    ],
    'This is Simpson\'s Paradox in weighted averages: raising every subgroup average while shifting headcount weight heavily toward the lowest-paid junior band pulls the overall company mean downward.',
    [
      'changing a bonus date by one month does not alter underlying annual base salary averages across five years',
      'external inflation reduces real purchasing power without lowering nominal company-wide average dollar salaries',
      'geographic transfers within the same senior pay band leave the company-wide average unchanged',
    ]
  ),
  mk('2.3', 'G3', 'intermediate', 'analyze',
    'Boldface: "Although [BF1: rapid AI coding assistants measurably accelerate initial software prototyping], enterprise reliability audits reveal higher long-term debugging costs when code reviews are skipped. Consequently, [BF2: engineering leaders should pair coding assistants with stricter automated testing rather than reducing QA headcount]." What roles do BF1 and BF2 play?',
    'BF1 is a concession acknowledging a real benefit that does not prevent the conclusion; BF2 is the author\'s main recommendation',
    [
      'BF1 is a false premise the author disproves empirically; BF2 is background context supporting an earlier claim',
      'BF1 is the main conclusion; BF2 is supporting evidence drawn from enterprise reliability audits',
      'BF1 and BF2 represent two competing recommendations proposed by rival engineering teams',
    ],
    '"Although" marks BF1 as a genuine concession (speed benefit) whose limit is then exposed by audit data, leading via "Consequently" to BF2 as the author\'s main prescriptive conclusion.',
    [
      'calling BF1 a disproved false premise misses that "Although" concedes faster prototyping as true',
      'swapping BF1 and BF2 ignores the explicit conclusion indicator "Consequently" introducing BF2',
      'BF1 is a factual observation about prototyping speed, not a competing staffing recommendation',
    ]
  ),
  mk('2.3', 'G3', 'foundational', 'analyze',
    'Logical Flaw: "Every single component inside this laptop weighs under 200 grams; therefore, the fully assembled laptop must also weigh under 200 grams." Which classic reasoning flaw appears here?',
    'Fallacy of composition: assuming a property true of each individual part automatically holds for the combined whole',
    [
      'Circular reasoning: restating the exact premise in synonymous phrasing as the final conclusion',
      'Appeal to ignorance: concluding a claim is true merely because nobody has proved it false',
      'False dilemma: presenting only two extreme options when moderate alternatives exist',
    ],
    'Additive properties like weight sum across parts; twenty components under 200 g each easily total over 1,500 g when assembled, illustrating the fallacy of composition.',
    [
      'circular reasoning repeats a premise unchanged, whereas here the argument shifts invalidly from parts to whole',
      'appeal to ignorance invokes lack of disproof, which is completely absent from this weight argument',
      'false dilemma restricts options artificially rather than confusing part weights with total assembled weight',
    ]
  ),
  mk('2.3', 'G3', 'advanced', 'analyze',
    'Paradox: A country doubled its public spending on university engineering scholarships, and domestic engineering enrollments rose 30%, yet local tech firms still reported a severe shortage of entry-level engineers five years later. Which fact BEST resolves this?',
    'Foreign multinationals recruited over half of the new graduates with much higher salaries',
    [
      'Scholarship recipients maintained higher average grade point averages than non-scholarship peers',
      'University tuition for humanities programs rose 5% over the same five-year span',
      'Engineering laboratories upgraded their computer servers using private alumni donations',
    ],
    'Brain drain—foreign multinationals hiring away over half of the new graduates—explains cleanly how enrollments climbed 30% while local supply stayed severely short.',
    [
      'higher recipient GPAs suggest stronger graduate quality and deepen rather than resolve the local hiring shortage',
      'humanities tuition changes do not explain why 30% more engineering students failed to fill local tech roles',
      'upgraded university lab servers improve training without explaining why local firms cannot find graduates',
    ]
  ),
  mk('2.3', 'G3', 'intermediate', 'analyze',
    'Logical Flaw: "Whenever our flagship store runs a weekend jazz band, umbrella sales jump 40%. Clearly, live jazz music inspires customers to purchase umbrellas." What flaw undermines this conclusion?',
    'Ignoring a common third cause—such as rain driving shoppers indoors and boosting umbrella sales',
    [
      'Confusing absolute dollar revenue with percentage market share across competing retailers',
      'Drawing a universal conclusion from a single weekend observation rather than multiple weekends',
      'Misstating the numerical difference between 40% growth and a 40-unit sales increase',
    ],
    'When two events correlate repeatedly, a shared external trigger (rainy days driving shoppers inside where the band plays and making them buy umbrellas) can drive both without direct causation.',
    [
      'the stimulus makes no comparison of revenue versus market share against rival retailers',
      'the word "Whenever" signals repeated occurrences rather than a single isolated weekend',
      'the core flaw is spurious correlation from a third cause, not a percentage-versus-unit arithmetic mistake',
    ]
  ),
  mk('2.3', 'G3', 'advanced', 'analyze',
    'Boldface: "Many CFOs assume zero-inventory just-in-time logistics always minimizes total cost. However, [BF1: single-port disruptions in 2021 halted assembly lines costing ten times the annual storage fees saved]. [BF2: Maintaining strategic buffer stock on critical single-source parts is therefore cheaper over a five-year cycle], even though warehouse expenses rise slightly each quarter." What roles do BF1 and BF2 play?',
    'BF1 supplies empirical evidence undermining the CFOs\' assumption; BF2 states the author\'s main conclusion',
    [
      'BF1 states the author\'s main conclusion; BF2 states a counterexample that qualifies BF1',
      'BF1 is a concession to just-in-time advocates; BF2 is an intermediate premise supporting lower warehouse fees',
      'BF1 states a rival hypothesis the author rejects; BF2 restates the CFOs\' original assumption',
    ],
    'Introduced by "However", BF1 cites empirical disruption-cost data refuting the opening CFO assumption, and BF2 ("therefore") states the author\'s main conclusion advocating strategic buffer stock.',
    [
      'BF1 is factual historical cost evidence rather than the conclusion, and BF2 is the main conclusion rather than a counterexample',
      'BF1 attacks just-in-time logistics rather than conceding to it, and BF2 accepts slightly higher warehouse fees',
      'BF1 is the author\'s own evidence rather than a rejected hypothesis, and BF2 directly opposes the CFOs\' assumption',
    ]
  ),
  mk('2.3', 'G3', 'intermediate', 'analyze',
    'Paradox: A health insurer offered free gym memberships to all policyholders to cut cardiac claims; 40% of policyholders signed up and exercised regularly, yet total company cardiac claims barely changed over three years. Which statement resolves this?',
    'Nearly all enrollees were already paying for private gyms and exercising regularly before',
    [
      'The insurer negotiated a 15% bulk discount with participating nationwide fitness chains',
      'Regular aerobic exercise reduces long-term cardiovascular risk across most adult age brackets',
      'Policyholders under age 35 enrolled in the gym benefit at slightly higher rates than expected',
    ],
    'If the subsidy merely reimbursed already-active members rather than converting sedentary members into exercisers, population exercise habits—and thus cardiac claims—remain unchanged.',
    [
      'bulk membership discounts cut program expense without explaining why cardiac medical claims stayed flat',
      'confirming that exercise cuts cardiac risk deepens the paradox rather than explaining why claims did not fall',
      'younger enrollment alone does not explain flat claims nearly as completely as zero net new exercisers',
    ]
  ),

  // --- Topic 2.4: Critical Reasoning — Must-Be-True Inferences & Method of Reasoning (11) ---
  mk('2.4', 'G3', 'foundational', 'analyze',
    'Inference: Every division at Apex Corp that exceeded its annual revenue target received an R&D expansion grant. However, no division in the European subsidiary received an R&D expansion grant this year. Which statement MUST be true?',
    'No division in the European subsidiary exceeded its annual revenue target this year',
    [
      'Every North American division at Apex Corp exceeded its annual revenue target this year',
      'All divisions that received an R&D expansion grant exceeded their annual revenue targets',
      'The European subsidiary recorded a net operating loss across all product lines this year',
    ],
    'By the contrapositive of "Exceeded target -> Received grant," receiving no grant guarantees not exceeding the annual revenue target across every European division.',
    [
      'nothing in the stimulus provides any information about North American divisions\' revenue performance',
      'claiming all grant recipients exceeded targets commits the converse error (grants could also be awarded for other reasons)',
      'missing a revenue target does not logically force a net operating loss',
    ]
  ),
  mk('2.4', 'G3', 'intermediate', 'analyze',
    'Inference: At Meridian Bank, 70% of commercial loans go to healthcare clinics, and 60% of all commercial loans carry floating interest rates. Which conclusion MUST be true?',
    'At least some commercial loans to healthcare clinics carry floating interest rates',
    [
      'Exactly 42% of Meridian Bank\'s commercial loans are floating-rate healthcare loans',
      'More than half of all floating-rate loans at Meridian Bank go to non-healthcare borrowers',
      'Every fixed-rate commercial loan at Meridian Bank goes to a non-healthcare borrower',
    ],
    'Because 70% + 60% = 130% > 100%, the two groups MUST overlap by at least 30% of all commercial loans, guaranteeing that at least some healthcare loans carry floating rates.',
    [
      'forty-two percent assumes statistical independence (0.70 * 0.60), which is never stated; overlap can range from 30% to 60%',
      'non-healthcare borrowers hold at most 30% of all loans, so they can never exceed half of the 60% floating-rate pool',
      'up to 40% of commercial loans are fixed-rate and all 40% could easily sit inside the 70% healthcare group',
    ]
  ),
  mk('2.4', 'G3', 'intermediate', 'analyze',
    'Complete the Passage: Solar panel manufacturing costs fell 65% over the past decade, yet total residential rooftop installation prices fell only 25%. This divergence indicates that non-panel "soft costs" such as permitting, labor, and financing ________.',
    'now account for a substantially larger share of total residential installation price than they did a decade ago',
    [
      'have declined by more than 65% in lockstep with global silicon wafer efficiencies',
      'are regulated exclusively by federal aviation authorities across residential neighborhoods',
      'prevent utility-scale solar farms from generating electricity at competitive wholesale rates',
    ],
    'When one component drops 65% while total price drops only 25%, the remaining non-panel components fell far less (or rose), mathematically increasing their share of the total bill.',
    [
      'if soft costs had dropped more than 65%, total installation price would have fallen by MORE than 65%, not just 25%',
      'federal aviation authorities are an absurd out-of-scope entity never mentioned in the stimulus',
      'utility-scale solar farms lie outside the residential rooftop pricing evidence provided',
    ]
  ),
  mk('2.4', 'G3', 'advanced', 'analyze',
    'Method of Reasoning: Manager A says, "We should abolish remote work because two remote engineers missed a Q1 deadline." Manager B replies, "Five in-office engineers also missed Q1 deadlines during the same sprint; should we abolish offices too?" How does Manager B respond?',
    'By applying Manager A\'s reasoning principle to a parallel case that yields an absurd conclusion',
    [
      'By questioning the factual accuracy of whether the two remote engineers actually missed the deadline',
      'By conceding that remote work lowers engineering productivity across all corporate departments',
      'By appealing to an external academic study on commercial real-estate leasing costs',
    ],
    'Manager B accepts the facts and mirrors Manager A\'s hasty-generalization rule ("missed deadlines -> abolish that workspace") onto offices, exposing the rule\'s absurdity (reductio ad absurdum).',
    [
      'manager B never denies that the two remote engineers missed their Q1 deadline',
      'manager B challenges rather than concedes the claim that remote work lowers productivity',
      'no external academic study or real-estate leasing argument appears in Manager B\'s response',
    ]
  ),
  mk('2.4', 'G3', 'intermediate', 'analyze',
    'Inference: In 2024, Firm X captured 40% of a $500M market. In 2025, Firm X\'s market share rose to 45%, while total market size shrank to $400M. Which statement MUST be true?',
    'Firm X\'s total revenue declined from $200M in 2024 to $180M in 2025 despite higher market share',
    [
      'Firm X\'s net profit increased in 2025 because its market share expanded by five percentage points',
      'Every competitor of Firm X suffered a steeper percentage revenue decline than Firm X did',
      'Firm X raised unit prices in 2025 to offset declining industry-wide unit demand',
    ],
    'Computing directly: 2024 revenue = 0.40 * $500M = $200M; 2025 revenue = 0.45 * $400M = $180M—a $20M drop despite gaining 5 points of market share.',
    [
      'net profit cannot be deduced without cost data, and top-line revenue actually fell $20 million',
      'while competitors\' COMBINED share fell, an individual small rival could still have grown revenue',
      'nothing in the stimulus mentions unit prices versus unit volume changes',
    ]
  ),
  mk('2.4', 'G3', 'foundational', 'analyze',
    'Inference: All certified cloud architects in Division T passed Exam C. Some analysts in Division T are certified cloud architects. None of the summer interns in Division T passed Exam C. Which statement MUST be true?',
    'Some analysts passed Exam C, and zero interns are certified cloud architects',
    [
      'All analysts in Division T are certified cloud architects who passed Exam C',
      'Most summer interns in Division T plan to take Exam C before graduation',
      'Zero certified cloud architects in Division T work as analysts',
    ],
    'Combining the first two statements forces "some analysts passed Exam C," and combining the first and third via contrapositive forces "zero summer interns are certified cloud architects."',
    [
      'only SOME analysts—not all—are stated to be certified cloud architects',
      'the stimulus gives zero information about interns\' future exam plans',
      'the second sentence explicitly states that some analysts ARE certified cloud architects, contradicting zero',
    ]
  ),
  mk('2.4', 'G3', 'advanced', 'analyze',
    'Inference: Only packaging suppliers meeting ISO-14001 environmental standards may bid on City Hall contracts. Supplier V holds ISO-14001 certification, while Supplier W does not. Which conclusion is strictly warranted?',
    'Supplier W is ineligible to bid on City Hall contracts, whereas Supplier V meets that specific prerequisite',
    [
      'Supplier V is guaranteed to win at least one City Hall packaging contract this year',
      'Supplier V is guaranteed to be eligible to bid on City Hall contracts with no other criteria',
      'Supplier W fails to meet basic municipal safety and pricing standards',
    ],
    '"Only if ISO-14001" makes certification a NECESSARY condition: lacking it disqualifies W automatically, while holding it satisfies only that necessary requirement without guaranteeing V meets all other bid rules or wins.',
    [
      'meeting a necessary prerequisite never guarantees winning a competitive contract',
      'necessary conditions do not rule out additional eligibility requirements (such as bonding or local licensing)',
      'lacking ISO-14001 environmental certification does not logically imply failing separate safety or pricing rules',
    ]
  ),
  mk('2.4', 'G3', 'intermediate', 'analyze',
    'Method of Reasoning: Economists once blamed slow productivity growth solely on weak broadband access in rural counties. Dr. Lin counters that two rural counties given fiber broadband in 2021 still lagged urban peers until local vocational colleges opened in 2023. How does Dr. Lin proceed?',
    'By citing a natural counterexample showing broadband alone was insufficient without workforce training',
    [
      'By proving mathematically that fiber broadband has zero positive impact on rural businesses',
      'By redefining "productivity growth" to exclude manufacturing and agricultural output',
      'By demonstrating that urban counties have lower fiber-broadband adoption than rural counties',
    ],
    'Dr. Lin uses two fiber-equipped counties that still lagged until 2023 vocational training arrived to show broadband alone was insufficient to close the productivity gap.',
    [
      'saying broadband alone was insufficient does not claim broadband has zero positive impact',
      'dr. Lin accepts standard productivity measures rather than redefining the metric',
      'dr. Lin makes no claim that urban counties have lower fiber adoption than rural counties',
    ]
  ),
  mk('2.4', 'G3', 'intermediate', 'analyze',
    'Complete the Passage: Battery recycling plants recover 95% of cobalt from spent EV packs, yet retired EV batteries will remain scarce for another eight years because modern packs last 12–15 years. Therefore, near-term cobalt demand for new EVs ________.',
    'cannot yet be met primarily through recycled EV batteries and must still rely largely on mined supply',
    [
      'will drop to zero within three years as recycling plants expand to full capacity',
      'proves that 95% cobalt recovery rates are technologically impossible in commercial plants',
      'will eliminate all consumer interest in electric vehicles lasting more than ten years',
    ],
    'High recovery efficiency (95%) cannot meet near-term demand when the feedstock of retired packs remains scarce for eight years—forcing near-term reliance on primary mining.',
    [
      'near-term demand cannot drop to zero when EV production continues and retired feedstock stays scarce',
      'the stimulus explicitly accepts 95% recovery efficiency as fact rather than questioning its feasibility',
      'longer battery lifespans are a consumer benefit rather than something eliminating EV interest',
    ]
  ),
  mk('2.4', 'G3', 'advanced', 'analyze',
    'Inference: Every product in Store K priced above $50 carries a 2-year warranty. Store K also sells several $30 kitchen gadgets carrying a 2-year warranty. Which statement MUST be true?',
    'A product at Store K carrying a 2-year warranty is not necessarily priced above $50',
    [
      'Every $30 item sold at Store K carries a 2-year warranty automatically',
      'No product at Store K priced under $50 lacks a 2-year warranty',
      'Most products at Store K carrying a 2-year warranty cost strictly under $50',
    ],
    'The existence of $30 gadgets with a 2-year warranty proves by direct counterexample that holding a 2-year warranty does not force a price above $50.',
    [
      'only "several" $30 kitchen gadgets—not every $30 item in Store K—are stated to carry the warranty',
      'some items under $50 can still lack a 2-year warranty without contradicting either stated fact',
      'the stimulus gives zero counts to establish whether "most" warranted items sit below or above $50',
    ]
  ),
  mk('2.4', 'G3', 'foundational', 'analyze',
    'Inference: Between 2018 and 2024, City H\'s subway ridership rose 12%, while total metropolitan commuter trips across all modes rose 28%. Which statement MUST be true?',
    'Subway trips accounted for a smaller share of total metropolitan commuter trips in 2024 than in 2018',
    [
      'Fewer individual commuters rode City H\'s subway system in 2024 than in 2018',
      'Subway ticket fares increased faster than regional gasoline prices between 2018 and 2024',
      'Bus ridership in City H grew by exactly 16% during the six-year period',
    ],
    'Because the numerator (subway trips, *1.12) grew slower than the denominator (total commuter trips, *1.28), the ratio Subway / Total necessarily decreased.',
    [
      'subway ridership ROSE 12% in absolute terms rather than falling in absolute rider count',
      'no fare or gasoline price data appears anywhere in the stimulus',
      'non-subway growth could come from cars, cycling, rail, or buses; exact bus growth cannot be deduced',
    ]
  ),

  // --- Topic 2.5: Reading Comprehension — Main Idea, Structure & Authorial Attitude (12) ---
  mk('2.5', 'G3', 'foundational', 'analyze',
    'Passage A: Supply-Chain Diversification.\n(P1) In the 1990s, business schools held up single-source "lean" purchasing as a model of efficiency. By concentrating orders with one supplier per component and holding minimal inventory, manufacturers trimmed unit costs by 8–12%, and the practice spread quickly through the automotive and electronics industries.\n(P2) The savings rested on an assumption that disruptions would be rare and brief. Between 2020 and 2023, port bottlenecks and component shortages left lean automakers with idle factory lines that cost them billions of dollars, losses that the unit-cost models used to justify single sourcing had never priced in.\n(P3) The lesson is not that efficiency should be abandoned. One industry analysis estimates that dual-sourcing with regional safety buffers raises normal-year costs by just 1.5% while cutting the risk of catastrophic downtime by 70%. For most manufacturers, the author contends, that modest premium is a sensible price for resilience.\n\nQuestion: What is the primary purpose of Passage A?',
    'To advocate a balanced dual-sourcing strategy that addresses hidden fragility in ultra-lean supply chains',
    [
      'To prove that 1990s business-school professors deliberately falsified unit-cost reduction figures',
      'To argue that manufacturers should abandon all cost-efficiency metrics permanently',
      'To chronicle the engineering design history of container-ship port cranes since 1990',
    ],
    'Passage A traces the classic three-step GMAT arc: old lean consensus (P1) -> empirical fragility under disruption (P2) -> moderated dual-sourcing synthesis (P3).',
    [
      'nothing in the passage accuses professors of falsifying data; P1 accepts the 8–12% normal-year cost savings',
      'recommending a 1.5% cost buffer does not call for abandoning all cost efficiency permanently',
      'container-ship crane engineering is an invented detail completely absent from the three paragraphs',
    ]
  ),
  mk('2.5', 'G3', 'intermediate', 'analyze',
    'Passage A: Supply-Chain Diversification.\n(P1) In the 1990s, business schools held up single-source "lean" purchasing as a model of efficiency. By concentrating orders with one supplier per component and holding minimal inventory, manufacturers trimmed unit costs by 8–12%, and the practice spread quickly through the automotive and electronics industries.\n(P2) The savings rested on an assumption that disruptions would be rare and brief. Between 2020 and 2023, port bottlenecks and component shortages left lean automakers with idle factory lines that cost them billions of dollars, losses that the unit-cost models used to justify single sourcing had never priced in.\n(P3) The lesson is not that efficiency should be abandoned. One industry analysis estimates that dual-sourcing with regional safety buffers raises normal-year costs by just 1.5% while cutting the risk of catastrophic downtime by 70%. For most manufacturers, the author contends, that modest premium is a sensible price for resilience.\n\nQuestion: Why does the author cite the 2020–2023 automaker factory shutdowns in Paragraph 2?',
    'To illustrate the severe disruption tail risk omitted by pure single-source lean models',
    [
      'To argue that automakers operate more poorly managed factories than electronics manufacturers',
      'To suggest that global maritime ports should be privatized immediately',
      'To demonstrate that single-source lean supply chains never achieved any unit-cost savings',
    ],
    'In the P1 -> P2 -> P3 progression, P2\'s automaker shutdowns serve as real-world counter-evidence demonstrating why single-source cost savings alone misprice disruption tail risk.',
    [
      'the passage makes no comparison ranking automaker management below electronics manufacturers',
      'port privatization is never mentioned or implied anywhere in the passage',
      'P1 explicitly acknowledges 8–12% normal-year unit-cost savings rather than claiming zero savings',
    ]
  ),
  mk('2.5', 'G3', 'intermediate', 'analyze',
    'Passage B: Dynamic Pricing in Live Events.\n(P1) When concert promoters began letting algorithms raise ticket prices in response to demand, many fans reacted angrily, accusing artists and ticketing companies of gouging as face values for popular shows climbed into the hundreds of dollars.\n(P2) Yet the older system was hardly fan-friendly. When tickets were sold at fixed, below-market face values, demand outstripped supply, and resellers bought up seats to resell at market prices. By one estimate, secondary scalpers captured about 60% of the spread between face value and the market-clearing price, none of which reached the artists who drew the crowds.\n(P3) Transparent dynamic pricing with ceilings capped by the artists is imperfect; some fans will still be priced out. But it aligns incentives better than rigid low face values, which in practice subsidize brokers rather than fans.\n\nQuestion: Which phrase best describes the author’s attitude toward capped dynamic pricing?',
    'Qualified and pragmatic endorsement',
    [
      'Unconditional and enthusiastic celebration',
      'Hostile and categorical condemnation',
      'Detached indifference with zero policy preference',
    ],
    'Calling capped dynamic pricing "imperfect" yet better aligned than broker-subsidizing rigid prices exemplifies GMAT\'s signature qualified, pragmatic endorsement.',
    [
      'unconditional celebration contradicts the author\'s explicit acknowledgment that the mechanism remains imperfect',
      'hostile condemnation reverses the author\'s conclusion favoring capped dynamic pricing over scalper-captured spreads',
      'detached indifference misses the author\'s clear evaluative conclusion in Paragraph 3',
    ]
  ),
  mk('2.5', 'G3', 'foundational', 'analyze',
    'Passage B: Dynamic Pricing in Live Events.\n(P1) When concert promoters began letting algorithms raise ticket prices in response to demand, many fans reacted angrily, accusing artists and ticketing companies of gouging as face values for popular shows climbed into the hundreds of dollars.\n(P2) Yet the older system was hardly fan-friendly. When tickets were sold at fixed, below-market face values, demand outstripped supply, and resellers bought up seats to resell at market prices. By one estimate, secondary scalpers captured about 60% of the spread between face value and the market-clearing price, none of which reached the artists who drew the crowds.\n(P3) Transparent dynamic pricing with ceilings capped by the artists is imperfect; some fans will still be priced out. But it aligns incentives better than rigid low face values, which in practice subsidize brokers rather than fans.\n\nQuestion: What structural role does Paragraph 2 perform in the passage?',
    'It explains why returning to rigid low face values enriches scalpers rather than fans',
    [
      'It summarizes legal statutes banning secondary ticket resale across European arenas',
      'It proves that concert attendees are indifferent to paying higher ticket prices',
      'It refutes Paragraph 1 by denying that consumer backlash against dynamic pricing occurred',
    ],
    'Paragraph 2 counters the naive alternative ("just freeze low prices") by showing rigid pricing merely transfers surplus to third-party scalpers rather than fans or artists.',
    [
      'European legal statutes banning resale are never mentioned in the passage',
      'P1 explicitly recognizes consumer backlash rather than claiming fans are indifferent to high prices',
      'P2 contextualizes the tradeoff without denying that consumer backlash exists',
    ]
  ),
  mk('2.5', 'G3', 'advanced', 'analyze',
    'Passage C: Urban Microgrids.\n(P1) For most of the twentieth century, electricity systems were built around large, centralized coal and nuclear plants, often far from the cities they served, with power carried over long-distance transmission lines.\n(P2) That design is showing its vulnerabilities. Long lines that cross forests and open country are increasingly exposed to wildfires and severe storms, and the costs of outages, and of the shutoffs utilities now order to prevent fires, have been rising.\n(P3) Microgrids offer one alternative. Campuses and hospitals that generate and store their own power can "island" from the main grid during a blackout and keep critical services running. For households, however, the high upfront cost of battery storage currently limits adoption to wealthy districts, and the author argues that this will change only if utility tariffs are reformed to reward the services such batteries provide to the wider grid.\n\nQuestion: How is Passage C organized?',
    'Historical baseline -> Emerging vulnerability -> Evaluation of an alternative along with its current economic barriers',
    [
      'Competing scientific theories -> Decisive laboratory experiment -> Dismissal of both theories',
      'Chronological biography of grid inventors -> Legal dispute -> Prediction of imminent grid collapse',
      'Policy recommendation -> Unqualified praise of residential batteries -> Attack on hospital budgets',
    ],
    'P1 establishes the legacy centralized baseline, P2 identifies climate/outage vulnerability, and P3 evaluates microgrids alongside their equity and battery-cost constraints.',
    [
      'no laboratory experiment or dismissal of competing scientific theories appears in Passage C',
      'no biographies, legal disputes, or predictions of total grid collapse appear in the text',
      'P3 explicitly flags high upfront costs and equity barriers rather than offering unqualified praise',
    ]
  ),
  mk('2.5', 'G3', 'intermediate', 'analyze',
    'Passage D: The Conglomerate Discount.\n(P1) Financial analysts have long observed that diversified conglomerates trade 10–15% below the combined value their divisions would command as standalone companies. The usual explanation is bureaucratic capital misallocation: headquarters props up weak divisions with cash generated by strong ones.\n(P2) Recent panel studies complicate that account. In emerging markets with underdeveloped bond markets, the discount shrinks sharply and sometimes flips to a premium. Where external bank credit is scarce, a conglomerate’s internal capital market can fund promising projects that standalone firms could not finance at all. The misallocation story, the author suggests, may describe mature financial systems well without holding everywhere.\n\nQuestion: What is the main point of Passage D?',
    'The valuation impact of corporate diversification depends strongly on the maturity of local external capital markets',
    [
      'Diversified conglomerates outperform focused single-industry firms in every global economy',
      'Financial analysts miscalculated conglomerate stock prices due to accounting software errors',
      'Emerging-market governments should prohibit standalone single-industry startups from issuing bonds',
    ],
    'Passage D qualifies the classic conglomerate-discount consensus (P1) using institutional context (P2), showing internal capital markets add value where external credit markets are thin.',
    [
      'claiming conglomerates outperform everywhere ignores P1\'s 10–15% discount in mature capital markets',
      'the shift reflects institutional financing differences, not accounting software errors',
      'prohibiting standalone startups from issuing bonds is an extreme policy absent from the passage',
    ]
  ),
  mk('2.5', 'G3', 'intermediate', 'analyze',
    'Passage D: The Conglomerate Discount.\n(P1) Financial analysts have long observed that diversified conglomerates trade 10–15% below the combined value their divisions would command as standalone companies. The usual explanation is bureaucratic capital misallocation: headquarters props up weak divisions with cash generated by strong ones.\n(P2) Recent panel studies complicate that account. In emerging markets with underdeveloped bond markets, the discount shrinks sharply and sometimes flips to a premium. Where external bank credit is scarce, a conglomerate’s internal capital market can fund promising projects that standalone firms could not finance at all. The misallocation story, the author suggests, may describe mature financial systems well without holding everywhere.\n\nQuestion: How does the author treat the traditional "bureaucratic capital misallocation" explanation introduced in Paragraph 1?',
    'As contextually bounded rather than universally dominant across all financial environments',
    [
      'As completely refuted across both developed and emerging economies alike',
      'As the sole valid driver of stock valuation in emerging-market bond ecosystems',
      'As an outdated rumor lacking any empirical observation in financial history',
    ],
    'By noting the discount shrinks or reverses specifically in emerging markets with thin external credit, the author bounds the traditional explanation to mature markets without claiming it is universally false.',
    [
      'nothing in P2 refutes the 10–15% discount observed inside mature developed economies',
      'P2 shows internal capital markets often ADD value in emerging markets rather than causing misallocation there',
      'P1 explicitly describes the discount as a long-observed empirical pattern, not an unverified rumor',
    ]
  ),
  mk('2.5', 'G3', 'advanced', 'analyze',
    'Passage E: Behavioral Nudges in Retirement Savings.\n(P1) Few findings in behavioral economics have been as influential as the effect of automatic enrollment in 401(k) plans. In one landmark study, switching new employees from opt-in to automatic enrollment raised participation from 48% to 86%, and many employers adopted the practice.\n(P2) Newer longitudinal payroll data suggest the gains were less complete than they appeared. Many auto-enrolled workers stayed anchored at the plan’s default 3% contribution rate, below the 6% that active choosers had historically picked, and many cashed out their balances when they switched jobs.\n(P3) The author does not conclude that automatic enrollment has failed. Instead, the author recommends pairing it with automatic escalation of contributions by 1 percentage point per year and with portable accounts that follow workers from job to job.\n\nQuestion: What is the primary purpose of Passage E?',
    'To qualify automatic enrollment\'s gains and propose fixes for observed retention gaps',
    [
      'To urge employers to abolish automatic 401(k) enrollment and return strictly to opt-in forms',
      'To prove that behavioral economics has zero measurable effect on employee savings decisions',
      'To criticize workers personally for switching employers before retirement age',
    ],
    'Passage E balances P1\'s participation triumph against P2\'s low-default/leakage evidence and resolves the tension via P3\'s concrete escalation and portability upgrades.',
    [
      'P3 explicitly keeps automatic enrollment while upgrading it with escalation and portability, rather than abolishing it',
      'P1\'s jump from 48% to 86% confirms behavioral nudges have huge effects even while needing design refinements',
      'the passage evaluates institutional plan design neutrally rather than blaming workers personally',
    ]
  ),
  mk('2.5', 'G3', 'foundational', 'analyze',
    'Passage E: Behavioral Nudges in Retirement Savings.\n(P1) Few findings in behavioral economics have been as influential as the effect of automatic enrollment in 401(k) plans. In one landmark study, switching new employees from opt-in to automatic enrollment raised participation from 48% to 86%, and many employers adopted the practice.\n(P2) Newer longitudinal payroll data suggest the gains were less complete than they appeared. Many auto-enrolled workers stayed anchored at the plan’s default 3% contribution rate, below the 6% that active choosers had historically picked, and many cashed out their balances when they switched jobs.\n(P3) The author does not conclude that automatic enrollment has failed. Instead, the author recommends pairing it with automatic escalation of contributions by 1 percentage point per year and with portable accounts that follow workers from job to job.\n\nQuestion: In Paragraph 2, why does the author highlight that active choosers historically picked a 6% savings rate?',
    'To show how a low 3% default can anchor passive enrollees below historic active savings',
    [
      'To argue that 6% is the legal federal maximum permitted for employer retirement accounts',
      'To prove that automatic enrollment lowered total participation rates below 48%',
      'To suggest that employers intentionally chose 3% to avoid paying employee salaries',
    ],
    'Comparing the 3% default anchor against the historical 6% active-chooser rate illustrates the subtle "default anchoring" downside of naive auto-enrollment.',
    [
      'no federal legal cap of 6% is mentioned anywhere in the passage',
      'P1 explicitly confirms participation jumped UP to 86%, not down below 48%',
      'the passage frames the 3% rate as a behavioral design flaw rather than malicious wage avoidance',
    ]
  ),
  mk('2.5', 'G3', 'intermediate', 'analyze',
    'Passage F: Open-Office Productivity.\n(P1) Executives championed open floor plans for two reasons: removing walls cut real-estate cost per desk, and seating colleagues within sight of one another was expected to spark spontaneous collaboration.\n(P2) Field research has challenged the second claim. When researchers fitted employees at two firms with wearable sensors before and after their cubicle walls came down, face-to-face interaction fell by about 70%, while email and messaging rose by about 50%. Exposed to constant view and noise, many workers put on headphones to guard their focus and moved their conversations online.\n(P3) Rather than a return to private offices, the author suggests "activity-based zoning": floor plans that combine quiet booths for concentrated work with shared huddle rooms for deliberate collaboration.\n\nQuestion: Which title best fits Passage F?',
    'The Collaboration Paradox of Open Offices and the Case for Activity-Based Zoning',
    [
      'Why Headphones Should Be Prohibited in All Modern Corporate Workplaces',
      'How Removing Cubicle Walls Eliminated Corporate Email Communication Forever',
      'A Complete History of Commercial Real-Estate Leasing Prices Since 1970',
    ],
    'This title captures both the ironic collapse in face-to-face talk (P1–P2) and the architectural synthesis proposed in P3 (activity-based zoning).',
    [
      'banning headphones misses the root architectural cause and contradicts P3\'s quiet-zone solution',
      'P2 explicitly reports that email and messaging SPIKED 50% rather than being eliminated',
      'commercial real-estate price history since 1970 is far outside the scope of the passage',
    ]
  ),
  mk('2.5', 'G3', 'advanced', 'analyze',
    'Passage G: Patent Thickets in Biotech.\n(P1) Patent law rests on a bargain: an inventor receives a temporary monopoly in exchange for publicly disclosing how the invention works. In pharmaceuticals, where developing a new drug is long, costly and risky, that exclusivity is widely seen as essential to attracting investment in discovery.\n(P2) The bargain can be stretched. Drug makers often file overlapping "secondary patents" on minor delivery tweaks, such as a new coating or dosage form, that extend exclusivity for years after the patent on the core molecule expires. These thickets delay generic competition and raise costs for payers.\n(P3) The author argues that the remedy lies in stricter novelty standards for secondary filings, which would curb this "evergreening" without dismantling the incentives that core discovery patents provide.\n\nQuestion: What is the author’s stance toward pharmaceutical patents?',
    'Supportive of core discovery patents while critical of weak secondary filings that unduly extend monopolies',
    [
      'Categorically opposed to granting intellectual-property protection for any medical invention',
      'Persuaded that secondary delivery patents are essential to prevent all biotech bankruptcies',
      'Convinced that patent examiners have zero legal authority to assess technical novelty',
    ],
    'The author distinguishes foundational R&D incentives (supported) from minor "evergreening" secondary patents (criticized) and calls for targeted novelty enforcement.',
    [
      'P3 explicitly preserves core discovery incentives rather than opposing all medical patents',
      'P2–P3 critique secondary evergreening filings rather than defending them as essential against bankruptcy',
      'P3\'s recommendation to tighten novelty standards presumes patent offices CAN enforce higher novelty bars',
    ]
  ),
  mk('2.5', 'G3', 'intermediate', 'analyze',
    'Passage H: Freemium Software Conversion.\n(P1) Many software-as-a-service startups offer a free tier. Free users try the product, share it with colleagues and spread it by word of mouth, lowering the cost of acquiring each paying customer.\n(P2) The model has a trap. When free features solve about 95% of a typical user’s needs, few users have a reason to pay, and conversion to paid plans can stall under 2%. Meanwhile, cloud hosting costs scale linearly with the number of free users, so growth can deepen losses.\n(P3) Top-quartile freemium firms, the author observes, avoid the trap by choosing carefully what to charge for. They keep the basic tools a single user needs free and place team-collaboration features and compliance controls, which organizations value and individuals rarely need, behind paid tiers.\n\nQuestion: What is the function of Paragraph 3?',
    'To identify the gating strategy that resolves the revenue-versus-hosting tension in P2',
    [
      'To argue that SaaS startups should eliminate free tiers and rely exclusively on television ads',
      'To contradict Paragraph 1 by claiming viral word-of-mouth never lowers acquisition costs',
      'To compute exact server depreciation schedules for global cloud providers',
    ],
    'Paragraph 3 solves P2\'s conversion trap operationally: keep solo onboarding viral (preserving P1\'s low CAC) while gating enterprise collaboration and compliance features to monetize high-value teams.',
    [
      'P3 refines freemium tier design rather than abolishing free tiers in favor of television ads',
      'P3 preserves viral solo acquisition rather than denying Paragraph 1\'s acquisition-cost advantage',
      'cloud server depreciation accounting is never discussed anywhere in the passage',
    ]
  ),

  // --- Topic 2.6: Reading Comprehension — Detail, Inference & Policy Application (11) ---
  mk('2.6', 'G3', 'foundational', 'apply',
    'Passage A: Supply-Chain Diversification.\n(P1) In the 1990s, business schools held up single-source "lean" purchasing as a model of efficiency. By concentrating orders with one supplier per component and holding minimal inventory, manufacturers trimmed unit costs by 8–12%, and the practice spread quickly through the automotive and electronics industries.\n(P2) The savings rested on an assumption that disruptions would be rare and brief. Between 2020 and 2023, port bottlenecks and component shortages left lean automakers with idle factory lines that cost them billions of dollars, losses that the unit-cost models used to justify single sourcing had never priced in.\n(P3) The lesson is not that efficiency should be abandoned. One industry analysis estimates that dual-sourcing with regional safety buffers raises normal-year costs by just 1.5% while cutting the risk of catastrophic downtime by 70%. For most manufacturers, the author contends, that modest premium is a sensible price for resilience.\n\nQuestion: Based on Passage A, which statement is directly supported by the text?',
    'Dual-sourcing with regional safety buffers trades a modest 1.5% normal-year cost increase for a 70% drop in severe downtime risk',
    [
      'Dual-sourcing with regional buffers is strictly cheaper every single year than single-source lean purchasing',
      'Automakers lost more money from port bottlenecks than electronics and apparel retailers combined',
      'Single-source suppliers guaranteed zero factory shutdowns prior to the year 2020',
    ],
    'Paragraph 3 explicitly states the 1.5% normal-year cost addition alongside the 70% reduction in catastrophic downtime risk, directly supporting this choice.',
    [
      'P3 explicitly notes dual-sourcing RAISES normal-year costs by 1.5%, contradicting "strictly cheaper every year"',
      'automakers are cited as an example with zero comparative ranking against electronics and apparel combined',
      'the text cites 2020–2023 bottlenecks without claiming zero shutdowns ever occurred before 2020',
    ]
  ),
  mk('2.6', 'G3', 'intermediate', 'analyze',
    'Passage B: Dynamic Pricing in Live Events.\n(P1) When concert promoters began letting algorithms raise ticket prices in response to demand, many fans reacted angrily, accusing artists and ticketing companies of gouging as face values for popular shows climbed into the hundreds of dollars.\n(P2) Yet the older system was hardly fan-friendly. When tickets were sold at fixed, below-market face values, demand outstripped supply, and resellers bought up seats to resell at market prices. By one estimate, secondary scalpers captured about 60% of the spread between face value and the market-clearing price, none of which reached the artists who drew the crowds.\n(P3) Transparent dynamic pricing with ceilings capped by the artists is imperfect; some fans will still be priced out. But it aligns incentives better than rigid low face values, which in practice subsidize brokers rather than fans.\n\nQuestion: Based on Passage B, what can be inferred about rigid, artificially low ticket face values?',
    'They often fail to lower final fan prices because scalpers absorb most of the market spread',
    [
      'They maximize total concert revenue retained directly by performing artists and touring crews',
      'They completely eliminate online secondary ticket-resale marketplaces within one concert season',
      'They guarantee that every fan who wants a seat can purchase one at face value without waiting',
    ],
    'Because scalpers captured 60% of the spread under rigid pricing, freezing low face values shifted surplus to brokers rather than delivering low final prices to fans or revenue to artists.',
    [
      'P2 explicitly states scalpers captured 60% of the spread without sharing revenue with artists',
      'rigid low face values FUEL secondary broker arbitrage rather than eliminating resale markets',
      'artificial price ceilings create excess demand and scalper queues rather than guaranteeing seats for everyone',
    ]
  ),
  mk('2.6', 'G4', 'advanced', 'apply',
    'Passage C: Urban Microgrids.\n(P1) For most of the twentieth century, electricity systems were built around large, centralized coal and nuclear plants, often far from the cities they served, with power carried over long-distance transmission lines.\n(P2) That design is showing its vulnerabilities. Long lines that cross forests and open country are increasingly exposed to wildfires and severe storms, and the costs of outages, and of the shutoffs utilities now order to prevent fires, have been rising.\n(P3) Microgrids offer one alternative. Campuses and hospitals that generate and store their own power can "island" from the main grid during a blackout and keep critical services running. For households, however, the high upfront cost of battery storage currently limits adoption to wealthy districts, and the author argues that this will change only if utility tariffs are reformed to reward the services such batteries provide to the wider grid.\n\nQuestion: Which municipal policy best aligns with the insight of Passage C?',
    'Reforming utility tariffs to credit shared neighborhood microgrid batteries for peak-load support so middle-income districts can finance them',
    [
      'Banning hospitals and university campuses from installing backup battery microgrids during storm seasons',
      'Requiring all residents to purchase standalone private batteries out of pocket with zero utility billing reform',
      'Replacing every local battery installation with longer high-voltage transmission lines through wildfire corridors',
    ],
    'Passage C pins residential adoption limits directly on high upfront battery costs and unreformed tariffs; shared financing backed by tariff reform addresses both barriers cleanly.',
    [
      'banning hospital microgrids destroys the very outage resilience P3 explicitly highlights as beneficial',
      'mandating out-of-pocket private batteries without tariff reform worsens the exact affordability barrier P3 warns about',
      'extending long lines through wildfire corridors amplifies the exact vulnerability documented in P2',
    ]
  ),
  mk('2.6', 'G3', 'intermediate', 'analyze',
    'Passage D: The Conglomerate Discount.\n(P1) Financial analysts have long observed that diversified conglomerates trade 10–15% below the combined value their divisions would command as standalone companies. The usual explanation is bureaucratic capital misallocation: headquarters props up weak divisions with cash generated by strong ones.\n(P2) Recent panel studies complicate that account. In emerging markets with underdeveloped bond markets, the discount shrinks sharply and sometimes flips to a premium. Where external bank credit is scarce, a conglomerate’s internal capital market can fund promising projects that standalone firms could not finance at all. The misallocation story, the author suggests, may describe mature financial systems well without holding everywhere.\n\nQuestion: Based on Passage D, in which business environment is a diversified conglomerate MOST likely to command a valuation premium?',
    'An industrializing economy with shallow bond markets and scarce private bank credit',
    [
      'A highly liquid financial hub where startups easily raise low-cost venture equity and corporate bonds',
      'An economy where regulators forbid sister divisions of a parent company from sharing cash reserves',
      'A mature market where investors penalize multi-division firms for opaque headquarters overhead',
    ],
    'Passage D explains that internal corporate capital allocation creates a premium specifically when external bond and bank credit markets are thin and underdeveloped.',
    [
      'highly liquid capital hubs mirror P1\'s mature markets where conglomerates suffer a 10–15% discount',
      'forbidding intra-company cash transfers removes the exact internal capital-market benefit P2 identifies',
      'mature markets penalizing overhead reflect the classic discount environment rather than a premium environment',
    ]
  ),
  mk('2.6', 'G4', 'intermediate', 'apply',
    'Passage E: Behavioral Nudges in Retirement Savings.\n(P1) Few findings in behavioral economics have been as influential as the effect of automatic enrollment in 401(k) plans. In one landmark study, switching new employees from opt-in to automatic enrollment raised participation from 48% to 86%, and many employers adopted the practice.\n(P2) Newer longitudinal payroll data suggest the gains were less complete than they appeared. Many auto-enrolled workers stayed anchored at the plan’s default 3% contribution rate, below the 6% that active choosers had historically picked, and many cashed out their balances when they switched jobs.\n(P3) The author does not conclude that automatic enrollment has failed. Instead, the author recommends pairing it with automatic escalation of contributions by 1 percentage point per year and with portable accounts that follow workers from job to job.\n\nQuestion: Which employee benefit redesign mirrors the recommendation of Passage E?',
    'Auto-enrolling hires at 4%, escalating 1% annually to 10%, and porting balances on job switches',
    [
      'Requiring new hires to submit notarized paper forms every January to remain enrolled at 2%',
      'Keeping automatic enrollment permanently frozen at 2% while charging fees to transfer balances between jobs',
      'Eliminating employer retirement matching entirely so workers pick stocks inside taxable brokerage accounts',
    ],
    'Pairing automatic enrollment with progressive automatic escalation (1%/cycle) and automatic job-switch portability directly operationalizes all three design pillars in Passage E.',
    [
      'notarized opt-in forms reintroduce enrollment friction that P1 showed leaves participation down near 48%',
      'freezing rates at 2% and penalizing transfers magnifies both the default-anchor and job-switch leakage flaws in P2',
      'eliminating employer plans abandons automatic enrollment entirely instead of refining its design',
    ]
  ),
  mk('2.6', 'G3', 'foundational', 'analyze',
    'Passage F: Open-Office Productivity.\n(P1) Executives championed open floor plans for two reasons: removing walls cut real-estate cost per desk, and seating colleagues within sight of one another was expected to spark spontaneous collaboration.\n(P2) Field research has challenged the second claim. When researchers fitted employees at two firms with wearable sensors before and after their cubicle walls came down, face-to-face interaction fell by about 70%, while email and messaging rose by about 50%. Exposed to constant view and noise, many workers put on headphones to guard their focus and moved their conversations online.\n(P3) Rather than a return to private offices, the author suggests "activity-based zoning": floor plans that combine quiet booths for concentrated work with shared huddle rooms for deliberate collaboration.\n\nQuestion: Based on Passage F, which inference is BEST supported?',
    'Removing visual and acoustic barriers can trigger digital withdrawal that cuts in-person talk',
    [
      'Workers in traditional enclosed offices never use email or instant messaging to coordinate projects',
      'Executives adopted open offices primarily because wearable sensors proved they boost speech volume',
      'Activity-based zoning eliminates all real-estate costs for urban corporate headquarters',
    ],
    'P2\'s wearable-sensor findings show that stripping away privacy caused workers to don headphones and retreat to email/chat—producing a 70% drop in face-to-face talk.',
    [
      'nothing in the passage claims enclosed-office workers never send email or instant messages',
      'wearable sensors disproved rather than motivated executives\' initial collaboration hopes',
      'activity-based zoning balances quiet focus and collaboration rather than eliminating real-estate costs',
    ]
  ),
  mk('2.6', 'G3', 'advanced', 'analyze',
    'Passage G: Patent Thickets in Biotech.\n(P1) Patent law rests on a bargain: an inventor receives a temporary monopoly in exchange for publicly disclosing how the invention works. In pharmaceuticals, where developing a new drug is long, costly and risky, that exclusivity is widely seen as essential to attracting investment in discovery.\n(P2) The bargain can be stretched. Drug makers often file overlapping "secondary patents" on minor delivery tweaks, such as a new coating or dosage form, that extend exclusivity for years after the patent on the core molecule expires. These thickets delay generic competition and raise costs for payers.\n(P3) The author argues that the remedy lies in stricter novelty standards for secondary filings, which would curb this "evergreening" without dismantling the incentives that core discovery patents provide.\n\nQuestion: Based on Passage G, all of the following are supported by the passage EXCEPT:',
    'Eliminating all core molecule patents would accelerate breakthrough pharmaceutical discovery',
    [
      'Foundational patent protection involves a trade-off between temporary exclusivity and public technical disclosure',
      'Overlapping secondary patents on minor delivery tweaks can delay generic competition and raise payer costs',
      'Raising novelty standards on secondary filings can curb evergreening while preserving discovery incentives',
    ],
    'Passage G explicitly endorses core discovery incentives (P1, P3) and never suggests eliminating core molecule patents would accelerate discovery—making that the exact unsupported EXCEPT choice.',
    [
      'P1 explicitly describes the temporary-monopoly-for-public-disclosure bargain in foundational patent law',
      'P2 explicitly attributes extended exclusivity and higher payer costs to overlapping secondary delivery patents',
      'P3 explicitly recommends tighter novelty bars on secondary filings while keeping core discovery incentives intact',
    ]
  ),
  mk('2.6', 'G4', 'intermediate', 'apply',
    'Passage H: Freemium Software Conversion.\n(P1) Many software-as-a-service startups offer a free tier. Free users try the product, share it with colleagues and spread it by word of mouth, lowering the cost of acquiring each paying customer.\n(P2) The model has a trap. When free features solve about 95% of a typical user’s needs, few users have a reason to pay, and conversion to paid plans can stall under 2%. Meanwhile, cloud hosting costs scale linearly with the number of free users, so growth can deepen losses.\n(P3) Top-quartile freemium firms, the author observes, avoid the trap by choosing carefully what to charge for. They keep the basic tools a single user needs free and place team-collaboration features and compliance controls, which organizations value and individuals rarely need, behind paid tiers.\n\nQuestion: Which product packaging decision best applies the principle of Passage H?',
    'Keep solo notes and sharing free while charging for team workspaces, audit logs, and SSO',
    [
      'Give away team admin controls and SOC-2 compliance logs free while charging $10/month for basic typing',
      'Lock individual sign-ups behind a $500 upfront annual invoice with no free trial or sharing links',
      'Offer unlimited enterprise cloud video storage and live phone support permanently free to every user',
    ],
    'Keeping solo creation and sharing links free fuels viral spread (low CAC), while gating team workspaces, audit logs, and SSO monetizes organizations cleanly.',
    [
      'giving away enterprise compliance free while paywalling basic typing reverses both viral acquisition and enterprise monetization',
      'locking out solo users behind a $500 paywall abandons the freemium viral-acquisition model entirely',
      'giving away expensive unlimited video storage and live support free replicates P2\'s runaway-cost failure mode',
    ]
  ),
  mk('2.6', 'G3', 'intermediate', 'analyze',
    'RC Mini-Passage I (Airline Hub-and-Spoke vs. Point-to-Point): Traditional hub airlines aggregate connecting travelers through mega-airports to fill large jets on thin routes, whereas low-cost point-to-point carriers fly smaller narrow-body jets nonstop between secondary cities, achieving 25% faster aircraft turnarounds but foregoing high-yield international transfer traffic. Which statement is best supported?',
    'Each airline network model trades rapid aircraft turnarounds against connecting international demand',
    [
      'Point-to-point airlines generate higher international transfer revenue per passenger than mega-hub carriers',
      'Mega-hub airlines turn aircraft around at airport gates 25% faster than point-to-point airlines',
      'Large wide-body jets can fly profitably nonstop between every pair of small secondary cities',
    ],
    'The passage contrasts hub connectivity (filling large jets + high-yield international transfers) directly against point-to-point speed (25% faster turnarounds without transfer yield).',
    [
      'the text explicitly states point-to-point carriers FOREGO high-yield international transfer traffic',
      'the text states point-to-point carriers—not mega-hub carriers—achieve 25% faster turnarounds',
      'hubs exist precisely because thin routes cannot fill large jets nonstop without aggregating connecting passengers',
    ]
  ),
  mk('2.6', 'G3', 'advanced', 'analyze',
    'RC Mini-Passage J (Algorithmic Credit Scoring): Advocates claim machine-learning credit models expand lending to "thin-file" borrowers lacking traditional credit cards by analyzing rent and utility payment histories. Critics counter that when models train on historical approval datasets reflecting past regional redlining, non-obvious proxy variables such as postal codes or device models can reproduce disparate loan denial rates even when race is omitted. What does Mini-Passage J imply about simply deleting race from training data?',
    'Omitting race does not stop models from reproducing disparities through correlated proxy features',
    [
      'Deleting race guarantees 100% fair loan approvals across all geographic postal codes automatically',
      'Rent and utility payment histories are strictly illegal to use in consumer credit underwriting',
      'Machine-learning credit models never approve thin-file borrowers who lack traditional credit cards',
    ],
    'Critics highlight that proxy features (postal codes, device models) correlated with historical redlining replicate disparities even when race is explicitly excluded from inputs.',
    [
      'claiming deletion guarantees fairness directly contradicts the proxy-variable warning in the second sentence',
      'nothing in the passage claims rent or utility histories are illegal; advocates specifically cite them as helpful',
      'the passage acknowledges advocates\' thin-file access gains rather than claiming zero thin-file approvals',
    ]
  ),
  mk('2.6', 'G3', 'foundational', 'analyze',
    'RC Mini-Passage K (Cold-Chain Vaccine Logistics): Conventional mRNA vials required ultra-cold -70 C freezers costing $15,000 each, limiting rural clinic distribution in tropical regions. New lyophilized (freeze-dried) formulations remain stable for six months at standard 2–8 C refrigerator temperatures, though clinics must reconstitute each vial with sterile diluent immediately before injection. Which operational challenge remains even after adopting lyophilized formulations?',
    'Clinic staff must still maintain sterile reconstitution procedures and standard 2–8 C refrigeration reliably',
    [
      'Rural clinics must continue purchasing $15,000 ultra-cold -70 C freezers for every vaccine shipment',
      'Lyophilized vaccines spoil within six hours even when stored inside standard 2–8 C refrigerators',
      'Ultra-cold freezers are cheaper to maintain than standard 2–8 C clinic refrigerators',
    ],
    'While freeze-drying eliminates the -70 C freezer bottleneck, the passage notes two continuing operational requirements: standard 2–8 C refrigeration and sterile on-site diluent reconstitution.',
    [
      'the entire breakthrough of lyophilized vials is replacing -70 C freezers with standard 2–8 C refrigerators',
      'the text explicitly states six MONTHS of stability at 2–8 C, not six hours',
      'the text notes -70 C freezers cost $15,000 and restricted rural access—never claiming they are cheaper',
    ]
  ),
];

module.exports = { GMAT_ITEMS_VERBAL };
