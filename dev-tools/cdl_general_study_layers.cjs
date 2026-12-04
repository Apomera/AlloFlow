#!/usr/bin/env node
'use strict';

// Study Layers for CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles
// (cdl-general-foundation-pilot-learning-library):
// - 4 Quick-Reference Cards
// - 30 Glossary Terms
// - 6 Misconception Families & 6 Remediation Playbooks
// - 4 Unique Unscored CDL Pre-Trip / Air-Brake / Cargo & Bridge / HOS & Coupling Workshops
// - 20 Source-Reviewed Flashcards (all backs >= 80 chars)
// - 4 Memory Aids
// - 20 Topic Diagnostic Routes, 10 Study Sessions, 4 Spaced Plans, 4 Unit Routes, 3 Ladders, 3 Timed Forms

const { CDL_DOMAINS, CDL_SKILLS, chapterReferences } = require('./cdl_general_blueprint.cjs');

function buildQuickReferenceCards() {
  return [
    {
      id: 'cdl-quickref-01',
      domainId: 'cdl-d1-inspection-control',
      title: 'Pre-Trip Defect Thresholds, Stopping Distance, Following Rule & 0.04% BAC',
      summary: 'High-frequency 49 CFR 383/392/393/396 numbers for pre-trip inspection, space cushions, triangles, and disqualifications.',
      formulas: [
        'Tire Tread Minimums (`49 CFR 393.75`): Front Steer Axle >= `4/32"` (`0.125"`); Drive & Trailer Axles >= `2/32"` (`0.0625"`).',
        'Steering Play <= `10°` (`~2"` on a `20"` wheel); Leaf Springs >= `1/4` (`25%`) broken/missing = Out of Service!',
        'Air-Brake Stopping Distance = `Perception (~1.75s) + Reaction (~0.75s) + Air Lag (~0.5s) + Braking (scales w/ Speed^2)` -> `> 450 ft` @ `55 mph`!',
        'Following Distance: `ceil(Length_ft / 10)` sec (`< 40 mph`) + `1 extra sec` (`>= 40 mph`) — e.g., `60-ft` rig @ `55 mph` = `7 sec`!',
        'Warning Triangles (`<= 10 min`): Divided/1-Way = `10, 100, 200 ft` rear | 2-Way = `100 ft` front + `10, 100 ft` rear (`100–500 ft` blind curve).',
        'CMV Alcohol (`49 CFR 383.51`): `>0.00%–<0.04%` = `24-hr` Out of Service; `>= 0.04%` (or test refusal / personal DUI) = `1-yr` CDL loss (`3-yr` HazMat; `Lifetime` 2nd).',
      ],
      cautions: [
        'Empty/bobtail trucks require LONGER stopping distances than loaded trucks because stiff springs reduce tire-to-road normal grip!',
      ],
      references: chapterReferences(1),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'cdl-quickref-02',
      domainId: 'cdl-d2-mountain-hazard-cargo',
      title: 'Mountain Snub Braking, Blowout/Fire Survival & 49 CFR 393 Cargo Securement',
      summary: 'Downgrade 5-mph snub cycles, railroad stops, emergency reflexes, aggregate WLL, tie-down counts, and Bridge Formula.',
      formulas: [
        'Snub Braking: Downshift BEFORE crest -> at Safe Speed, brake firmly (`~3s`) to `Safe Speed - 5 mph` -> release to cool -> repeat (`Jake OFF` on ice/wet!).',
        'Mandatory Railroad Stop (`15–50 ft` from nearest rail, ZERO shifting on tracks): Buses, School Buses, & Placarded HazMat / HazMat Tankers.',
        'Steer-Tire Blowout: Grip wheel firmly + STAY OFF BRAKES until nearly stopped! Hydroplaning (`>= 30 mph`): Release gas + push clutch (`NO brakes`).',
        'Engine Fire: Shut off engine + DO NOT OPEN HOOD! Extinguisher (`>= 5 B:C` general, `>= 10 B:C` HazMat): Upwind, PASS at base (`NO water` on fuel/electrical).',
        'Cargo WLL (`49 CFR 393.106`): Aggregate Tie-Down WLL >= `50%` of total cargo weight; Re-inspect `<= 50 mi`, then every `3 hrs` OR `150 mi` (whichever first).',
        'Unblocked Tie-Downs: `1` (`<=5 ft & <=1,100 lb`), `2` (`<=5 ft & >1,100 lb` or `5–10 ft`), `2 + ceil[(L - 10)/10]` (`> 10 ft`); Bridge Formula: `W = 500[LN/(N-1) + 12N + 36]`.',
      ],
      cautions: [
        'Never ride light continuous brake pressure down a mountain grade—drums overheat and expand away from shoes (`Brake Fade`)!',
      ],
      references: chapterReferences(2),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'cdl-quickref-03',
      domainId: 'cdl-d3-air-brakes',
      title: 'Dual Air Brakes & Mandatory "L-A-B" Safety Check PSI Thresholds',
      summary: 'Governor cut-in/cut-out, S-cam stroke, leakage limits, low-air warning, spring pop-out, and winter/hot drum rules.',
      formulas: [
        'Governor: Cut-In `~100 psi` / Cut-Out `~125 psi`; Supply (`Wet`) Tank Safety Relief Valve = `150 psi`; Compressor build `85 -> 100 psi` in `<= 45 sec`.',
        'Static Air Loss (`Engine Off, Brakes Released, 1 Min`): `<= 2 psi/min` Single Vehicle | `<= 3 psi/min` Combination Vehicle.',
        'Applied Air Loss (`Chock Wheels, Engine Off/Key ON, Release Park Valves, Full Foot Brake 1 Min`): `<= 3 psi/min` Single | `<= 4 psi/min` Combo (`<= 6` Triple).',
        'Low-Air Warning (`Light + Buzzer`): MUST activate BEFORE pressure drops below `60 psi`!',
        'Spring-Brake & Tractor Protection Pop-Out: Yellow & Red dash valves MUST pop out automatically between `20 psi` and `45 psi`!',
        'Daily Maintenance: Open manual air-tank drains at the END OF EVERY DRIVING DAY (`prevents oil/water sludge & winter ice blockage`).',
      ],
      cautions: [
        'Never "fan" air brakes (bleeds air supply!), and never set parking brakes on red-hot mountain drums (cracks!) or wet freezing slush (freezes shoes!).',
      ],
      references: chapterReferences(3),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'cdl-quickref-04',
      domainId: 'cdl-d4-combination-hos-hazmat',
      title: 'Combination Coupling, Anti-Jackknife, FMCSA 49 CFR 395 HOS & Endorsements',
      summary: 'Blue/Red glad hands, fifth-wheel visual checks, 11/14/30m/60-70h clocks, Class A/B/C rules, and Tanker/HazMat awareness.',
      formulas: [
        'Glad Hands: `Blue = Service` (variable signal) | `Red = Emergency/Supply` (constant air); Trailer Hand Valve = Testing ONLY (`never parking or skids!`).',
        'Fifth-Wheel Visual Check (`after Tug Test`): `0"` plate gap + Locking Jaws closed around Kingpin SHANK + Safety Latch locked + Landing Gear `100%` UP!',
        'FMCSA Property HOS (`after 10h Off`): `<= 11h` Driving inside a NON-PAUSING `14h` Window; `30-min` break after `8h` cumulative Driving (`Line 4 counts!`).',
        'Multi-Day Cycle: `60h / 7 days` or `70h / 8 days` (`reset to 0 by >= 34 consecutive hours Off-Duty`); Sleeper Split = `7/3` or `8/2` (`>= 10h`).',
        'CDL Classes (`49 CFR 383.91`): Class A = `GCWR >= 26,001 lb` AND Towed `> 10,000 lb`; Class B = `GVWR >= 26,001 lb` (`Towed <= 10,000 lb`); Class C = `>= 16` pax or HazMat.',
        'Tank Endorsement (`N`): `>= 119 gal` single tank OR `>= 1,000 gal` aggregate; `X = N + H`; HazMat papers = Door pouch / within belted reach / on driver\'s seat.',
      ],
      cautions: [
        'If a trailer begins to jackknife, RELEASE the brakes so rolling trailer wheels regain lateral traction—NEVER pull the Trailer Hand Valve!',
      ],
      references: chapterReferences(4),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];
}

function buildGlossary(chapters) {
  const specs = [
    ['7-Step Inspection Method', 0, 'Standardized CDL pre-trip sequence: Overview, Engine Compartment, Cab Start/Gauges, Lights Off, Walkaround, Signal Lights, and Brake Check.'],
    ['Driver Vehicle Inspection Report (DVIR)', 0, 'Written post-trip report (49 CFR 396.11) documenting safety-affecting defects, which must be repaired and certified before next dispatch.'],
    ['Off-Tracking (Cheating)', 0, 'Tendency of rear wheels to follow a tighter path inside the path of front steer wheels during turns, widest on long-wheelbase trailers.'],
    ['Perception Distance', 0, 'Distance traveled (~1.75 seconds) from the moment a driver\'s eyes see a hazard until the brain recognizes it as requiring action.'],
    ['Reaction Distance', 0, 'Distance traveled (~0.75 seconds) from the brain deciding to brake until the driver\'s foot physically contacts the brake pedal.'],
    ['Implied Consent (49 CFR 383.72)', 0, 'Federal rule under which holding a CDL and driving a CMV constitutes consent to alcohol/controlled-substance testing; refusal equals a 0.04%+ DUI disqualification.'],
    ['Brake Fade', 1, 'Loss of braking power when continuous friction overheats brake drums, expanding them away from linings and chemically degrading friction material.'],
    ['Snub Braking', 1, 'Proper mountain-descent braking method: in a low gear, apply brakes firmly (~3s) to drop 5 mph below safe speed, then release to let drums cool.'],
    ['Hydroplaning', 1, 'Loss of road contact (>= 30 mph) when tires ride atop a thin film of standing water; recover by releasing throttle and pushing in clutch without braking.'],
    ['Anti-Lock Braking System (ABS)', 1, 'Electronic wheel-speed sensor and modulator system that prevents wheel lockup during hard braking so the driver retains steering control.'],
    ['Working Load Limit (WLL)', 1, 'Maximum safe load assigned by a manufacturer to a chain, strap, winch, or binder; aggregate tie-down WLL must be >= 50% of cargo weight (49 CFR 393.106).'],
    ['Headerboard (Front-End Structure)', 1, 'Reinforced bulkhead at the front of a flatbed trailer protecting the cab from forward-shifting cargo and allowing blocked-cargo tie-down counts.'],
    ['Federal Bridge Formula', 1, 'FHWA statutory formula W = 500[LN/(N-1) + 12N + 36] limiting weight across axle groups based on outer axle spacing L and axle count N.'],
    ['Air Compressor Governor', 2, 'Valve controlling when the air compressor pumps into storage tanks (~100 psi cut-in) and when it unloads (~125 psi cut-out).'],
    ['Supply (Wet) Tank', 2, 'First compressed-air reservoir receiving air from the compressor/dryer, fitted with a 150-psi safety relief valve and moisture/oil drain valve.'],
    ['S-Cam Brake', 2, 'Heavy drum foundation brake in which chamber pushrod travel rotates a slack adjuster and S-shaped camshaft to force brake shoes against the drum.'],
    ['Slack Adjuster', 2, 'Mechanical lever linking the brake-chamber pushrod to the S-cam spline, compensating for brake-lining wear automatically or manually.'],
    ['Dual Air Brake System', 2, 'Redundant pneumatic brake design combining independent Primary (rear) and Secondary (front) tanks/circuits operated by one dual foot valve.'],
    ['Spring Brakes', 2, 'Powerful mechanical coil springs inside piggyback rear/trailer brake chambers held OFF by >= 60 psi air and clamped ON automatically at 20–45 psi.'],
    ['Air-Brake Lag', 2, 'Approximately 0.5-second delay after pressing the foot valve while compressed air travels through lines to build wheel-chamber pressure (~40 ft @ 55 mph).'],
    ['Rearward Amplification (Crack-the-Whip)', 3, 'Whip-like lateral acceleration multiplying from tractor to rear trailer during abrupt lane changes, severest on double and triple combinations.'],
    ['Bobtail', 3, 'Operating a truck-tractor with no semitrailer attached; actually requires longer stopping distance due to light weight over stiff rear drive axles.'],
    ['Trailer Hand Valve (Trolley / Johnson Bar)', 3, 'Cab lever applying trailer service brakes independently for brake testing ONLY; never used for parking or correcting skids.'],
    ['Tractor Protection Valve (TPV)', 3, 'Cab-back valve that closes automatically around 20–45 psi if a trailer breaks away or leaks severely, preserving tractor air supply.'],
    ['Glad Hands', 3, 'Interlocking quick-disconnect couplers joining tractor and trailer Service (blue) and Emergency/Supply (red) flexible air hoses.'],
    ['Kingpin & Locking Jaws', 3, 'Hardened steel pin beneath the semitrailer noseplate captured around its shank by fifth-wheel locking jaws with zero upper/lower plate gap.'],
    ['14-Hour Driving Window', 3, 'Non-pausing 14-consecutive-hour period after 10 hours off-duty beyond which an interstate property CMV driver may not drive (absent sleeper split).'],
    ['Electronic Logging Device (ELD)', 3, 'Engine-synchronized recorder mandated under 49 CFR 395 that automatically logs driving time, engine hours, miles, and HOS duty status.'],
    ['Liquid Surge', 3, 'Wave-like motion of liquid cargo inside partially filled tanks during braking/turning, severest in unbaffled smooth-bore food-grade tankers.'],
    ['Outage (Ullage)', 3, 'Intentional unfilled headspace left in a liquid cargo tank when loading so thermal expansion during warming does not overpressurize or spill cargo.'],
  ];

  return specs.map(([term, chIdx, definition], i) => {
    const ch = chapters[chIdx];
    return {
      id: `cdl-glossary-${String(i + 1).padStart(2, '0')}`,
      term,
      definition,
      domainId: ch.domainId,
      chapterId: ch.id,
      sectionId: ch.sections[i % ch.sections.length].id,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'cdl-misconception-01',
      domainId: 'cdl-d1-inspection-control',
      title: 'Thinking Empty or Bobtail Trucks Stop Shorter Than Loaded 80,000-lb Trucks',
      misconception: 'Assuming lighter vehicle weight always produces a shorter stopping distance on dry or wet pavement.',
      correction: 'Commercial brakes and stiff suspension springs are engineered for maximum gross weight; unloaded/bobtail tires bounce and lock with less normal-force road grip, increasing stopping distance!',
      triggerClue: 'Prompt compares stopping distance of an empty flatbed or bobtail tractor against a fully loaded rig.',
      steps: [
        'Recall that friction traction requires downward normal force pressing tire rubber into pavement.',
        'Recognize stiff unloaded truck springs cause wheel hop and premature lockup.',
        'Allow extra following distance and gentler braking whenever running empty or bobtail.',
      ],
    },
    {
      id: 'cdl-misconception-02',
      domainId: 'cdl-d2-mountain-hazard-cargo',
      title: 'Braking Immediately on a Front Steer-Tire Blowout or Hydroplaning Event',
      misconception: 'Slamming the service brakes as an automatic reflex when a steer tire blows or tires hydroplane.',
      correction: 'Braking shifts violent weight onto a blown front rim (flipping/spinning the truck) and locks hydroplaning wheels; stay OFF the brakes, hold the wheel firmly (de-clutch on hydroplane), and brake gently only once slowed.',
      triggerClue: 'Scenario describes a loud bang + violent pull (steer blowout) or loose floating steering in heavy rain (hydroplaning).',
      steps: [
        'Keep your foot completely OFF the brake pedal during initial blowout or hydroplaning.',
        'For a blowout, grip the wheel firmly (slight stabilizing throttle OK) until coasted slow; for hydroplaning, release gas and depress clutch.',
        'Brake gently and pull clear of traffic lanes only after regaining low-speed control.',
      ],
    },
    {
      id: 'cdl-misconception-03',
      domainId: 'cdl-d2-mountain-hazard-cargo',
      title: 'Dragging Continuous Light Brake Pressure Down Steep Grades ("Riding the Brakes")',
      misconception: 'Holding light steady pedal pressure down a 5-mile mountain grade to hold a constant 40 mph.',
      correction: 'Continuous friction prevents drum heat dissipation, expanding brake drums away from linings into deadly Brake Fade; select a low gear BEFORE the crest and apply 5-mph (~3s) Snub Braking cycles!',
      triggerClue: 'Driver descending a long 6% mountain grade.',
      steps: [
        'Downshift into the proper low gear BEFORE passing the crest of the downgrade.',
        'When speed reaches safe speed, apply brakes firmly (~3s) to drop 5 mph below safe speed.',
        'Release brakes completely so airflow cools drums while speed returns to safe speed, then repeat.',
      ],
    },
    {
      id: 'cdl-misconception-04',
      domainId: 'cdl-d3-air-brakes',
      title: 'Confusing Hydraulic Pumping with Air-Brake "Fanning" & Forgetting L-A-B Setup',
      misconception: 'Pumping ("fanning") an air-brake pedal thinking it builds pressure, or testing applied air leakage with parking brakes still set.',
      correction: 'Every air-brake release vents compressed air to the atmosphere (draining tanks toward 20–45 psi spring lockup!); and L-A-B leakage testing requires chocking wheels, turning key ON (engine off), and PUSHING parking valves IN!',
      triggerClue: 'Air-brake downgrade operation or 7-step pre-trip leakage/buzzer/pop-out test.',
      steps: [
        'Chock wheels on level ground, build 120–125 psi, shut engine off, turn key ON, and push yellow/red parking valves IN.',
        'Verify <= 3 psi/min (single) or <= 4 psi/min (combo) applied loss over 1 full minute.',
        'Fan down ONLY during stationary testing to verify >= 60 psi warning and 20–45 psi pop-out—never fan on downgrades!',
      ],
    },
    {
      id: 'cdl-misconception-05',
      domainId: 'cdl-d4-combination-hos-hazmat',
      title: 'Using the Trailer Hand Valve to Park or to Straighten a Trailer Jackknife',
      misconception: 'Pulling the trolley/hand valve to stretch out a skidding trailer or hold a trailer parked on a dock.',
      correction: 'The Trailer Hand Valve is ONLY for testing trailer brakes: air leaks off if used for parking, and applying trailer brakes during a skid keeps trailer wheels locked so the swing worsens—RELEASE brakes to recover!',
      triggerClue: 'Question mentions the Trailer Hand Valve (trolley / Johnson bar) during skids or parking.',
      steps: [
        'Remember rolling tires track straight while locked tires slide sideways.',
        'If a trailer swings sideways, release all brakes immediately so trailer tires spin up and pull straight.',
        'Always use spring parking brakes (never air-held hand valves) to park.',
      ],
    },
    {
      id: 'cdl-misconception-06',
      domainId: 'cdl-d4-combination-hos-hazmat',
      title: 'Assuming Lunch/Nap Breaks Pause the FMCSA 14-Hour Window or Misclassifying Heavy Trucks Towing <= 10,000 lb',
      misconception: 'Adding a 2-hour off-duty meal break onto the end of the 14-hour shift window, or selecting Class A whenever GCWR >= 26,001 lb.',
      correction: 'Ordinary off-duty breaks NEVER pause the 14-hour window (only a paired 7/3 or 8/2 Sleeper-Berth split does!); and Class A requires BOTH GCWR >= 26,001 lb AND a towed unit > 10,000 lb GVWR (if towed <= 10,000 lb on a >=26,001-lb truck, it is Class B!).',
      triggerClue: 'HOS timeline with mid-shift breaks, or a >=26,001-lb dump/utility truck pulling an 8,000–10,000 lb trailer.',
      steps: [
        'Pin the 14-hour wall-clock deadline exactly 14 hours after the first On-Duty minute.',
        'Take min(11 - Driven, 14h_Deadline - CurrentTime, 8 - DrivenSince30mBreak, 70 - CycleUsed).',
        'On CDL Class questions, check Towed GVWR > 10,000 lb before choosing Class A.',
      ],
    },
  ];

  const misconceptionFamilies = specs.map((s, idx) => ({
    id: s.id,
    domainId: s.domainId,
    label: s.title,
    description: s.correction,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(idx * 3, idx * 3 + 6).map((it) => it.id),
    releaseEligible: false,
  }));

  const misconceptionRemediationPlaybooks = specs.map((s, idx) => ({
    id: `cdl-playbook-0${idx + 1}`,
    familyId: s.id,
    domainId: s.domainId,
    title: s.title,
    misconceptionSummary: s.misconception,
    correctedPrinciple: s.correction,
    triggerClue: s.triggerClue,
    steps: s.steps,
    practiceItemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 5).map((it) => it.id),
    references: chapterReferences((idx % 4) + 1),
    reviewStatus: 'source-reviewed-editorial-pass',
    releaseEligible: false,
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildCdlWorkshops() {
  return [
    {
      id: 'cdl-workshop-01',
      domainId: 'cdl-d1-inspection-control',
      chapterId: 'cdl-ch-01',
      title: 'CDL Scenario Lab 1: Pre-Trip Out-of-Service Audit, Stopping Physics & Roadside Triangle Layout',
      workshopType: 'CDL Pre-Trip & Space-Management Scenario Lab',
      unscored: true,
      scored: false,
      officialPrompt: false,
      officialItem: false,
      releaseEligible: false,
      estimatedMinutes: 20,
      stimulus: 'Dispatch Inspection Sheet — 60-ft Class A Tractor-Semitrailer (`Dry Van`, Undivided 2-Lane Hwy 41 Route @ `55 mph`):\n- Left front steer tire tread = `3/32"`; Right front steer tire = `6/32"`; Trailer tandem tires = `3/32"` (`rust trails visible around 3 lug nuts on Axle 3 right outer wheel`)\n- Leaf spring assembly on Axle 2 left has `2` broken leaves out of `7` total leaves (`28.6%`)\n- Cab equipment: `5 B:C` charged gauge extinguisher, `3` red reflective triangles (`en route at Mile 38, alternator fails on straight, level 2-lane undivided highway shoulder`).',
      prompt: '1. Identify EVERY federal Out-of-Service / safety defect (`49 CFR 393/396`) on the pre-trip sheet and explain why the trailer tandem `3/32"` tread differs legally from the steer `3/32"` tread.\n2. Compute minimum following distance at `55 mph` (`vs 35 mph`) for this `60-ft` rig and break down all `4` components of heavy air-brake stopping distance at `55 mph`.\n3. Specify the exact warning-triangle placement distances and deadline on the undivided 2-lane highway (`and contrast with a 4-lane divided interstate`).',
      planningFrame: [
        'Step 1 (Defect Audit): Test Steer `>= 4/32"`, Rear `>= 2/32"`, Lug Rust Trails, and Leaf Springs `< 1/4 (25%)` broken.',
        'Step 2 (Space & Stopping Math): Compute `ceil(60/10) + 1` following seconds and sum Perception + Reaction + `0.5s` Air Lag + Braking.',
        'Step 3 (49 CFR 392.22 Triangles): Map `100 ft` front + `10 ft & 100 ft` rear within `10 minutes` vs `10/100/200 ft` rear.',
      ],
      successCriteria: [
        'Flags ALL 3 pre-trip violations: (a) left steer tire `3/32" < 4/32"` minimum (whereas `3/32" >= 2/32"` on trailer tandems is legal!), (b) Axle 3 lug-nut rust trails indicating loose wheel fasteners, and (c) `2/7 = 28.6% >= 25% (1/4)` broken leaf springs = Out of Service.',
        'Computes `7 seconds` following distance at `55 mph` (`6 seconds` below `40 mph`) and includes the `~0.5-second` (`~32–40 ft`) air-brake lag component (`> 450 ft` total stop).',
        'Places warning triangles within `10 minutes` at `100 ft` ahead, `10 ft` behind, and `100 ft` behind on the 2-lane undivided road (`vs 10, 100, and 200 ft behind on a divided highway`).',
      ],
      selfCheck: [
        'Did I catch that 2 of 7 broken leaf springs (28.6%) exceeds the 1/4 (25%) Out-of-Service threshold?',
        'Did I add +1 second for >= 40 mph on the 60-ft rig (7 seconds) and include 0.5s air-brake lag?',
        'Did I place one triangle 100 ft AHEAD on the undivided two-way highway?',
      ],
      sampleOutline: [
        'I. Pre-Trip Hold Items: Replace left steer tire (< 4/32"), torque/inspect Axle 3 wheel studs (rust trails), and replace Axle 2 leaf spring pack (2/7 > 25% OOS); trailer 3/32" tread passes (>= 2/32").',
        'II. Space Cushion & Stopping: 60 ft -> 6s (<40 mph) and 7s (@ 55 mph); 55 mph air stop = ~141 ft perception + ~61 ft reaction + ~40 ft air lag + ~216 ft braking (~458 ft > football field).',
        'III. Roadside Breakdown: 4-way flashers immediately; triangles out <= 10 min at 100 ft front, 10 ft rear, 100 ft rear (divided highway uses 10, 100, 200 ft rear).',
      ],
      references: chapterReferences(1),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'cdl-workshop-02',
      domainId: 'cdl-d2-mountain-hazard-cargo',
      chapterId: 'cdl-ch-02',
      title: 'CDL Scenario Lab 2: 49 CFR 393 Flatbed Securement, Bridge Formula & Mountain Grade Plan',
      workshopType: 'CDL Cargo Securement & Mountain Operations Lab',
      unscored: true,
      scored: false,
      officialPrompt: false,
      officialItem: false,
      releaseEligible: false,
      estimatedMinutes: 22,
      stimulus: 'Flatbed Dispatch (`5-Axle` Tractor-Semitrailer, `51-ft` steer-to-rear-tandem outer spacing; Steer = `11,800 lb`, Drive Tandem = `33,400 lb`, Trailer Tandem = `33,800 lb`):\n- Cargo: One continuous **`26-foot` structural steel fabrication** weighing **`44,000 lb`**, positioned mid-deck **NOT touching a headerboard/bulkhead**\n- Available synthetic/chain assemblies rated at **`5,400 lb` WLL each**\n- Route crosses a `6-mile`, `6%` mountain downgrade (`posted safe truck speed = 35 mph`, dry in AM, freezing rain forecast at summit).',
      prompt: '1. Verify `23 CFR 658` single/tandem/gross weight compliance AND compute the exact `5-axle`, `51-ft` **Federal Bridge Formula** allowance (`W = 500[LN/(N-1) + 12N + 36]`).\n2. Compute **(a) minimum Aggregate WLL (`49 CFR 393.106`)**, **(b) minimum Tie-Down Count by length (`393.110`)**, **(c) minimum number of `5,400-lb` WLL chains needed to satisfy BOTH rules**, and **(d) mandatory cargo re-inspection milestones (`392.9`)**.\n3. Write the exact mountain descent protocol (`gear, snub speeds, and Jake brake adjustment if freezing rain starts`).',
      planningFrame: [
        'Step 1 (Axle & Bridge Math): Sum `11,800 + 33,400 + 33,800` vs `20k/34k/80k` and evaluate `W(51, 5)`.',
        'Step 2 (Dual Cargo Gate): Compare length count `2 + ceil[(26 - 10)/10]` against WLL count `ceil(22,000 / 5,400)`!',
        'Step 3 (Mountain Descent): Specify pre-crest downshift, `35 -> 30 mph` snub cycles, and disabling engine retarder on ice.',
      ],
      successCriteria: [
        'Confirms `79,000 lb <= 80,000 lb` GVW (`11.8k <= 20k`, `33.4k & 33.8k <= 34k` tandems) and Bridge Formula `500 × [(51×5)/4 + 60 + 36] = 79,875 -> 80,000 lb` legal.',
        'Calculates `50% × 44,000 = 22,000 lb` minimum Aggregate WLL; length rule needs `2 + ceil(16/10) = 4` tie-downs, YET `4 × 5,400 = 21,600 lb < 22,000 lb`—requiring **`5` chains (`5 × 5,400 = 27,000 lb >= 22,000 lb`)**! States re-checks at `<= 50 miles`, then `min(3 hours, 150 miles)`.',
        'Downshifts before summit, snubs firmly (`~3s`) from `35 mph` down to `30 mph` (`-5 mph`) and releases, and switches **Jake brake OFF** immediately if freezing rain hits.',
      ],
      selfCheck: [
        'Did I catch the classic trap where 4 chains satisfy the 26-ft length rule (4) yet fall 400 lb short of the 22,000-lb WLL rule (requiring 5 chains)?',
        'Did I state both 50 miles AND whichever comes first of 3 hours or 150 miles?',
        'Did I remember to turn the engine retarder OFF in freezing rain?',
      ],
      sampleOutline: [
        'I. Weight Audit: Total = 79,000 lb <= 80,000 lb; both tandems <= 34,000 lb; 51-ft 5-axle Bridge Formula = 80,000 lb (Legal).',
        'II. Securement & Re-Checks: Need >= 22,000 lb WLL (50%) and >= 4 tie-downs by 26-ft unblocked length; since 4 × 5,400 = 21,600 lb (< 22,000), install 5 chains (27,000 lb WLL). Re-inspect within first 50 mi, then every 3h or 150 mi.',
        'III. Grade Protocol: Low gear before crest; snub 35 -> 30 mph (~3s) & release; turn engine brake OFF on slick/freezing pavement.',
      ],
      references: chapterReferences(2),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'cdl-workshop-03',
      domainId: 'cdl-d3-air-brakes',
      chapterId: 'cdl-ch-03',
      title: 'CDL Scenario Lab 3: 7-Step "L-A-B" Air-Brake Walkthrough & Fault Diagnosis',
      workshopType: 'CDL Air-Brake Diagnostics & Pre-Trip Lab',
      unscored: true,
      scored: false,
      officialPrompt: false,
      officialItem: false,
      releaseEligible: false,
      estimatedMinutes: 20,
      stimulus: 'Recorded Pre-Trip Telemetry on a **5-Axle Class A Combination**:\n- Governor cuts in at `102 psi` and cuts out at `126 psi` (`85 -> 100 psi` build took `34 seconds` at fast idle)\n- Wheels chocked, engine turned off, key turned back to `ON`, yellow & red dash knobs pushed `IN`\n- **1-Minute Applied Foot-Brake Hold**: Primary needle drops `110 -> 105 psi` (`5 psi/min`); Secondary drops `110 -> 108 psi` (`2 psi/min`)\n- **Fanning Test**: Low-air warning light & buzzer fire at `63 psi`; Red & Yellow knobs pop out at `31 psi`\n- Drive Axle 2 Right **Automatic Slack Adjuster (`ASA`)** pushrod stroke measures `2.35 inches` (`standard Type-30 chamber limit = 2.00 inches`).',
      prompt: '1. Evaluate EVERY metric above (`PASS` vs `OUT-OF-SERVICE FAIL`) against federal CDL air-brake tolerances.\n2. Explain why chocking wheels, turning the key back to `ON`, and pushing both dash knobs `IN` were mandatory before the 1-minute applied hold.\n3. State the proper action for the `2.35-inch` Automatic Slack Adjuster (`and why manually wrenching it on the lot is dangerous`).',
      planningFrame: [
        'Step 1 (Threshold Audit): Check `100–125` governor, `<= 45s` build, `<= 4 psi/min` combo applied loss, `>= 60 psi` alarm, `20–45 psi` pop-out, & `2.00"` Type-30 stroke.',
        'Step 2 (Test Physics): Explain why set parking brakes block leakage into service lines and why `Key OFF` silences electric buzzers.',
        'Step 3 (ASA Repair): Contrast manual readjustment damage vs shop repair of worn foundation/ASA internals.',
      ],
      successCriteria: [
        'Flags **TWO Out-of-Service Failures**: (a) Primary `5 psi/min > 4 psi/min` maximum applied combination leakage limit, and (b) Drive Axle 2 `2.35" > 2.00"` Type-30 stroke limit (`while confirming 102/126 governor, 34s <= 45s build, 63 >= 60 psi alarm, and 31 in 20–45 psi pop-out all PASS`).',
        'Explains that chocking prevents rollaway once parking valves are pushed IN (releasing spring brakes and charging trailer lines so full system leakage is tested), and `Key ON` powers electric low-air gauges/buzzers.',
        'Refuses to manually wrench the out-of-stroke Automatic Slack Adjuster, routing the rig to maintenance to fix the underlying worn pawl/cam/bushing and repair the Primary air leak.',
      ],
      selfCheck: [
        'Did I catch that 5 psi/min exceeds the 4 psi/min combination applied air-loss ceiling?',
        'Did I explain both wheel chocking AND turning the ignition key back to ON?',
        'Did I warn against manually wrenching an Automatic Slack Adjuster?',
      ],
      sampleOutline: [
        'I. Pass/Fail Table: Governor (102/126 PASS), Build (34s <= 45s PASS), Applied Leakage (5 psi/min > 4 psi/min FAIL!), Low-Air Warning (63 >= 60 psi PASS), Valve Pop-Out (31 in 20–45 psi PASS), Type-30 ASA Stroke (2.35" > 2.00" FAIL!).',
        'II. Pre-Test Setup Logic: Chocks prevent rollaway; pushing yellow/red knobs IN charges trailer supply & releases springs; Key ON powers warning buzzer.',
        'III. Corrective Action: Hold truck Out of Service until shop repairs Primary circuit air leak and replaces/repairs defective ASA & foundation linkage.',
      ],
      references: chapterReferences(3),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'cdl-workshop-04',
      domainId: 'cdl-d4-combination-hos-hazmat',
      chapterId: 'cdl-ch-04',
      title: 'CDL Scenario Lab 4: FMCSA Hours-of-Service ELD Audit, Fifth-Wheel Coupling & Tanker/HazMat Dispatch',
      workshopType: 'CDL HOS, Coupling & Endorsement Compliance Lab',
      unscored: true,
      scored: false,
      officialPrompt: false,
      officialItem: false,
      releaseEligible: false,
      estimatedMinutes: 22,
      stimulus: 'Interstate Dispatch (`70-Hour / 8-Day` carrier; Driver has **`61.5 hours`** used on 8-day clock at `07:00 AM` after `10 consecutive hours` off-duty):\n- Rig: Tractor (`GVWR 32,000 lb`) coupling to a **`6,500-gallon` smooth-bore food-grade liquid sweetener tank semitrailer** (`GVWR 48,000 lb`), PLUS a `2nd` yard assignment check on a separate `1,200-lb` Class 3 Flammable Paint box van\n- Timeline: `07:00–08:30 AM` (`1.5h` On-Duty pre-trip, fifth-wheel coupling & tank loading to `96%` shell capacity) -> `08:30 AM–04:30 PM` (`8.0h` continuous Driving!).',
      prompt: '1. Determine required **CDL Class & Endorsements** for `(a)` the `80,000-lb` GCWR tanker combination AND `(b)` the separate `1,200-lb` Flammable Class 3 load (`plus cab shipping-paper locations`).\n2. Walk through the **height check, tug test, and 3-point flashlight visual check** when coupling the tank trailer, and explain why the tank was filled to `96%` (`4% outage`) and how **smooth-bore surge** affects intersection stops.\n3. Audit the ELD at **`04:30 PM`**: `(a)` Explain whether the driver may continue driving at `04:31 PM`; `(b)` Check remaining **11h Drive**, **14h Window**, and **70h Cycle** clocks to find the **exact latest minute** she must stop driving tonight!',
      planningFrame: [
        'Step 1 (Licensing & HazMat): Check Class A + `N` (`6,500 >= 119 gal`) vs `H` (`>= 1,001 lb` Class 3 Table 2 placard + TSA) & `X`, plus 3 shipping-paper spots.',
        'Step 2 (Coupling & Surge): Verify trailer slightly lower -> tug -> `0"` gap / shank jaws / latch + `100%` raised legs; explain `4%` thermal outage & smooth-bore stop surge.',
        'Step 3 (4-Clock HOS Min): Evaluate `8h` break wall at `04:30 PM`, then `min(11 - 8, 21:00 - 17:00, 70 - [61.5 + 9.5])` — watch `61.5 + 9.5 = 71.0` CAREFULLY!',
      ],
      successCriteria: [
        'Identifies **Class A + `N` (Tank)** for the `80,000-lb` (`48k > 10k` towed, `6,500 >= 119 gal`) sweetener rig, and **`H` (HazMat)** (`or X if tank`) + 4 diamond placards + `>= 10 B:C` extinguisher + shipping papers in **door pouch / within belted reach / on seat** for the `1,200-lb` (`>= 1,001 lb`) Class 3 load.',
        'Details fifth-wheel height (slightly lower so plate lifts it), tug test, 3-point flashlight check (`0"` gap, jaws around kingpin shank, latch locked), `4%` outage for thermal liquid expansion, and holding steady brake pressure at stops against unbaffled smooth-bore forward surge.',
        'Catches the **70-Hour Cycle Trap**: at `07:00 AM` she had only **`8.5 hours` (`70 - 61.5`)** left on her 70-hour clock! `1.5h` loading (`07:00–08:30`) used `1.5h` (`leaving **7.0h**`!), so driving `8.0h` straight to `04:30 PM` **VIOLATED the 70-hour limit at `03:30 PM` (`by 1.0 hour!`)** (`she MUST stop driving at 03:30 PM after 7.0h driving, and needs roll-off hours or a 34-hour restart before driving again`)!',
      ],
      selfCheck: [
        'Did I check 70 - 61.5 = 8.5 total remaining cycle hours (minus 1.5h morning Line 4 loading = 7.0h max legal driving, stopping at 03:30 PM)?',
        'Did I state all 3 cab locations for HazMat shipping papers?',
        'Did I explain both thermal outage (4%) and holding firm brakes after stopping a smooth-bore tanker?',
      ],
      sampleOutline: [
        'I. Credentials & HazMat: Sweetener rig = Class A + N (>=119 gal); 1,200-lb Class 3 = H endorsement (>=1,001 lb placarded) + papers in door pouch / belted reach / seat.',
        'II. Coupling & Tanker Physics: Trailer slightly lower -> back & tug -> flashlight verify 0" gap, jaws on kingpin shank, safety latch, legs 100% up; 4% outage prevents thermal overflow; hold brakes steady at stops against smooth-bore forward surge.',
        'III. ELD Cycle Audit: 70.0 - 61.5 = 8.5h cycle remaining at 07:00 AM; 1.5h Line 4 loading leaves 7.0h legal driving—driver MUST stop driving at 03:30 PM (driving to 04:30 PM commits a 1.0h 70-hour HOS violation!).',
      ],
      references: chapterReferences(4),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const cards = [
    ['Minimum Tread Depth: Front Steer vs Other Tires (49 CFR 393.75)', 'Front **steer-axle** tires require at least **`4/32 inch`** tread depth in every major groove; all other **drive and trailer** tires require at least **`2/32 inch`** (never mix radial and bias-ply on the same axle).', 0, 0],
    ['Backing Safety Rules & Articulated Steering Direction', 'Avoid backing when possible; **Get Out And Look (`GOAL`)**, back slowly toward the **driver\'s (`left`) sight side**, agree on `"STOP"` with any spotter, and turn the wheel **OPPOSITE** desired trailer direction first (`right` swings trailer `left`).', 0, 1],
    ['Highway Emergency Warning Triangle Placement (49 CFR 392.22)', 'Activate 4-ways immediately and place 3 triangles within **`10 minutes`**: **Divided/One-Way** = `10 ft, 100 ft, 200 ft` behind; **Undivided 2-Way** = `100 ft` ahead + `10 ft & 100 ft` behind (`100–500 ft` before blind hill/curve).', 0, 2],
    ['CDL Following-Distance Formula & Empty-Truck Stopping Paradox', 'Allow **`1 second` per `10 ft` of vehicle length below `40 mph`**, plus **`+1 extra second` at `>= 40 mph`** (`60-ft rig @ 55 mph = 7s`). **Empty/bobtail trucks require LONGER stopping distances** than loaded rigs due to stiff-spring wheel bounce!', 0, 3],
    ['Commercial Alcohol Thresholds & Disqualifications (49 CFR 383.51)', 'Any detectable alcohol (`>0.00% to <0.04%`) = **`24-hour` Out-of-Service order**; **`>= 0.04%` BAC** (or test refusal, or personal-car DUI) = **`1-year` CDL disqualification** (`3 years` if HazMat; **Lifetime** on 2nd offense).', 0, 4],
    ['Mountain Downgrade Snub Braking & Engine Retarder Rule', 'Select a low gear **BEFORE** the crest; brake firmly (`~3s`) from **Safe Speed down `5 mph` below Safe Speed**, then release to cool drums and repeat (`prevents Brake Fade`). Turn **engine retarders (`Jake`) OFF** on wet, snowy, or icy roads!', 1, 0],
    ['Mandatory Railroad Crossing Stop (49 CFR 392.10)', 'Passenger buses, school buses, and placarded HazMat vehicles/tankers MUST stop **`15 to 50 feet`** from the nearest rail, look/listen both ways, and **NEVER shift gears while crossing tracks** (`blue ENS sign` called first if stalled!).', 1, 1],
    ['Hydroplaning & ABS Braking Principles', 'If hydroplaning (`>= 30 mph`): **stay OFF the brakes**, release accelerator, and push in the clutch. **ABS** prevents wheel lockup to **preserve steering control** (`does NOT shorten dry stops`)—press firmly and **never pump ABS**!', 1, 2],
    ['Front Steer-Tire Blowout & Engine Fire Response', '**Steer Blowout**: grip wheel firmly and **STAY OFF THE BRAKES** (`slight throttle OK to stabilize`) until slowed to a crawl! **Engine Fire**: shut off engine and **KEEP THE HOOD CLOSED** (`never use water on Class B fuel or Class C electrical fires`).', 1, 3],
    ['49 CFR 393 Cargo Securement: Aggregate WLL, Length Tie-Downs & Re-Checks', 'Aggregate tie-down **WLL `>= 50%` of cargo weight**; unblocked `>10 ft` cargo needs **`2` tie-downs (`first 10 ft`) + `1` per extra `10 ft`/fraction** (`<=5ft & <=1,100 lb` = `1`). Re-inspect within **`50 miles`**, then every **`3 hours` OR `150 miles`** (whichever first).', 1, 4],
    ['Air Compressor Governor Cut-In, Cut-Out & Wet-Tank Relief', 'The **Air Compressor Governor** starts pumping around **`100 psi` (`cut-in`)** and unloads around **`125 psi` (`cut-out`)**; the Supply (`Wet`) Tank has a **`150-psi` safety relief valve** and manual drains opened **at the end of every workday**.', 2, 0],
    ['S-Cam Drum Brakes & Automatic Slack Adjusters (`ASAs`)', 'Chamber pushrod twists the **Slack Adjuster** and **S-shaped camshaft**, spreading shoes (`>= 1/4"` lining) against the drum. Check stroke with **wheels chocked & parking brakes RELEASED**; never manually wrench an out-of-stroke `ASA` (`repair mechanically!`).', 2, 1],
    ['Dual Air Circuits, One-Way Check Valves & 0.5-Second Brake Lag', 'One foot valve feeds independent **Primary (`rear`)** and **Secondary (`front`)** circuits protected by **One-Way Check Valves**. Air takes **`~0.5 seconds`** to pressurize wheel chambers, adding **`~32–44 ft`** of lag distance at highway speed!', 2, 2],
    ['Mandatory "L-A-B" Air-Brake Pre-Trip Test Numbers', 'Wheels chocked, engine off / **key ON**, parking knobs **IN**: `1-min` applied loss **`<= 3 psi` (single) / `<= 4 psi` (combo)** (`static <= 2 / <= 3`); low-air light+buzzer **`>= 60 psi`**; yellow/red spring valves pop out at **`20–45 psi`**!', 2, 3],
    ['Why "Fanning" Air Brakes & Hot/Freezing Parking Brakes Fail', '**Fanning** vents chamber air out the exhaust port faster than the compressor refills it (`triggering 20–45 psi spring lockup!`). Never set parking brakes on **red-hot mountain drums** (`cracks drums`) or **wet freezing slush** (`freezes linings`).', 2, 4],
    ['Preventing Combination Rollovers, Crack-the-Whip & Trailer Jackknifes', 'Prevent **rollovers** (`>50%` of driver deaths) by keeping cargo **low/centered** and cornering **well below car ramp signs**. If a trailer swings into a **jackknife**, **RELEASE the brakes** so rolling trailer tires track straight (`NEVER pull the hand valve!`).', 3, 0],
    ['Trailer Hand Valve, Tractor Protection Valve & Blue/Red Glad Hands', '**Trailer Hand Valve** = test trailer brakes ONLY (`never park or skid-correct!`). **Blue = Service** (`variable signal`); **Red = Constant Supply** (`controlled by Red Octagon knob; Tractor Protection Valve shuts at 20–45 psi on breakaway`).', 3, 1],
    ['Fifth-Wheel Coupling Visual Inspection & Uncoupling Safety', 'Trailer nose slightly **lower** than fifth wheel -> hook & **Tug Test** -> visually confirm **`0"` plate gap**, **locking jaws closed around kingpin SHANK**, **safety latch locked**, and **landing gear `100%` raised**!', 3, 2],
    ['FMCSA Property Hours of Service (49 CFR 395)', 'After **`10h` Off-Duty**: max **`11h` Driving** within a **non-pausing `14h` Window**; **`30-min` break** after **`8h` cumulative Driving** (`Off, Sleeper, or On-Duty Not Driving counts!`); **`60/7` or `70/8` cycle** reset by **`34h` Off-Duty** (`7/3` or `8/2` sleeper split).', 3, 3],
    ['CDL Classes (A/B/C), Tank (`N`) Surge & HazMat Shipping Papers', '**Class A**: `GCWR >= 26,001 lb` **AND** Towed `> 10,000 lb` (`if towed <= 10,000 lb on >=26,001 truck -> Class B!`). **Tank (`N`)**: `>= 119 gal` single / `>= 1,000 gal` agg (`smooth-bore` has worst surge; leave **outage**). **HazMat papers**: door pouch, belted reach, or on seat!', 3, 4],
  ];

  return cards.map(([front, back, chIdx, secIdx], idx) => {
    const ch = chapters[chIdx];
    return {
      id: `cdl-flashcard-${String(idx + 1).padStart(2, '0')}`,
      domainId: ch.domainId,
      chapterId: ch.id,
      sectionId: ch.sections[secIdx].id,
      front,
      back,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      id: 'cdl-aid-01',
      chapterIdx: 0,
      title: '4-2-10-7-04 Inspection & Safe-Driving Numbers Anchor',
      mnemonic: '4/32" Steer | 2/32" Rear | 10-Min Triangles (10-100-200 vs 100-10-100) | 1s/10ft (+1 >=40mph) | 0.04% BAC',
      content: 'Lock in the five Domain 1 numbers: `4/32"` front steer tread vs `2/32"` rear; `10 minutes` to place 3 triangles (`10/100/200` rear on divided, `100` front + `10/100` rear on 2-way); `1s per 10 ft` (`+1s >= 40 mph`); and `0.04%` commercial BAC (`1-yr` loss; `<0.04%` detectable = `24-hr` OOS).',
    },
    {
      id: 'cdl-aid-02',
      chapterIdx: 1,
      title: 'SNUB-5 + WLL-50 + 50/3/150 Mountain & Cargo Mnemonic',
      mnemonic: 'SNUB -5 mph (~3s) | Blowout = NO Brake | Hood = CLOSED | WLL >= 50% | Check <=50 mi, then 3h / 150 mi',
      content: 'Downshift before the crest and **Snub `-5 mph`**; stay **OFF brakes** on steer blowouts & hydroplaning; keep **hood closed** on engine fires; enforce **Aggregate WLL `>= 50%`** + `2 + ceil[(L-10)/10]` unblocked tie-downs; re-check cargo at `<= 50 mi` then `min(3h, 150 mi)`.',
    },
    {
      id: 'cdl-aid-03',
      chapterIdx: 2,
      title: 'L-A-B Air-Brake Pre-Trip Check ("2/3 Static, 3/4 Applied, 60 Alarm, 20–45 Buttons")',
      mnemonic: 'Chock + Key ON + Knobs IN -> Leaks (2/3 & 3/4 psi/min) -> Alarm (>= 60 psi) -> Buttons Pop (20–45 psi)',
      content: 'Never fail the CDL air-brake check: **Chock wheels, engine off, key ON, push yellow/red knobs IN** -> **L**eaks (`<= 3 psi/min` single, `<= 4 psi/min` combo held 1 full min) -> **A**larm (`>= 60 psi` light & buzzer) -> **B**uttons pop out (`20–45 psi`, after `100–125 psi` governor cycle).',
    },
    {
      id: 'cdl-aid-04',
      chapterIdx: 3,
      title: '0-SHANK-UP Coupling + 10-11-14-8/30-70/34 HOS + 26k/10k Class Split',
      mnemonic: '0" Gap + Shank Jaws + Legs UP | 10h Off -> 11h Drive / 14h Window / 30m @ 8h / 70h-8d (34h Reset) | Towed > 10k = Class A',
      content: 'Coupling: `0"` plate gap, jaws on kingpin **shank**, safety latch locked, legs **100% up** (`Blue` = Service, `Red` = Supply). Property HOS: `10h` off -> `11h` drive inside non-pausing `14h` window, `30m` break at `8h` cumulative drive, `60/7` or `70/8` (`34h` restart). `GCWR >= 26,001` needs `Towed > 10,000` for **Class A** (`else Class B`)!',
    },
  ];

  return specs.map((s) => {
    const ch = chapters[s.chapterIdx];
    return {
      id: s.id,
      domainId: ch.domainId,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      title: s.title,
      mnemonic: s.mnemonic,
      content: s.content,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  let routeCounter = 1;
  CDL_DOMAINS.forEach((dom, dIdx) => {
    const ch = chapters[dIdx];
    dom.topics.forEach((tStr, sIdx) => {
      const topicId = tStr.split(' ')[0];
      const topicTitle = tStr.slice(topicId.length + 1);
      const sec = ch.sections[sIdx];
      const topicItems = items.filter((it) => (it.topicIds || []).includes(topicId)).map((it) => it.id);
      topicDiagnosticRoutes.push({
        id: `cdl-route-${String(routeCounter++).padStart(2, '0')}`,
        topicId,
        title: `${topicId}: ${topicTitle}`,
        domainId: dom.id,
        chapterId: ch.id,
        sectionId: sec.id,
        flashcardIds: flashcards.filter((f) => f.chapterId === ch.id).slice(0, 2).map((f) => f.id),
        memoryAidIds: [memoryAids[dIdx].id],
        quickReferenceIds: [quickReference[dIdx].id],
        playbookIds: playbooks.filter((p) => p.domainId === dom.id).map((p) => p.id),
        practiceItemIds: topicItems.slice(0, 10),
        followUpAction: `Read "${sec.heading}", verify every threshold in the decision table, and complete a 5-item ${topicId} drill.`,
        releaseEligible: false,
      });
    });
  });

  const studySessionPlans = [
    ...CDL_DOMAINS.map((dom, idx) => {
      const chId = chapters[idx].id;
      const chItems = items.filter((it) => (it.chapterIds || []).includes(chId)).slice(0, 20).map((it) => it.id);
      return {
        id: `cdl-session-${String(idx + 1).padStart(2, '0')}`,
        title: `CDL Core Block ${dom.number}: ${dom.shortLabel}`,
        sessionType: 'CDL domain mastery block',
        durationMinutes: 50,
        domainId: dom.id,
        purpose: `Master "${dom.label}" across 5 FMCSR lessons, 5 flashcards, 5 inline checks, and ${chItems.length} CDL scenarios.`,
        itemIds: chItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Study domain CDL/FMCSR lessons', durationMinutes: 15, action: `Read all five sections of "${dom.shortLabel}" and review threshold tables.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 7, action: 'Answer all 5 domain flashcards aloud before flipping.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 8, action: 'Complete all 5 domain knowledge checks with zero hints.' },
          { order: 4, id: 'drill', label: 'Targeted 20-item CDL drill', durationMinutes: 20, action: `Solve ${chItems.length} linked ${dom.shortLabel} questions.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'cdl-session-05',
      title: 'Pre-Trip Defect & Stopping-Physics Lab',
      sessionType: 'CDL pre-trip & space-management lab',
      durationMinutes: 45,
      domainId: 'cdl-d1-inspection-control',
      purpose: 'Pair Workshop 1 pre-trip Out-of-Service auditing with 20 inspection, stopping-distance, triangle, and 0.04% BAC items.',
      itemIds: items.filter((it) => it.domainId === 'cdl-d1-inspection-control').slice(20, 40).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Pre-Trip & Triangles Lab', durationMinutes: 20, action: 'Complete CDL Scenario Lab 1.' },
        { order: 2, id: 'drill', label: '20-item D1 sprint', durationMinutes: 25, action: 'Solve 20 pre-trip, backing, space, and impairment scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cdl-session-06',
      title: 'Cargo Securement (`WLL` & Tie-Downs), Bridge Formula & Mountain Snub Lab',
      sessionType: 'CDL cargo & mountain emergency lab',
      durationMinutes: 50,
      domainId: 'cdl-d2-mountain-hazard-cargo',
      purpose: 'Master 50% WLL, length tie-downs, 50/3/150 re-checks, 51-ft Bridge Formula, and blowout/snub braking.',
      itemIds: items.filter((it) => it.domainId === 'cdl-d2-mountain-hazard-cargo').slice(20, 40).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Cargo & Mountain Lab', durationMinutes: 22, action: 'Complete CDL Scenario Lab 2.' },
        { order: 2, id: 'drill', label: '20-item D2 quantitative sprint', durationMinutes: 28, action: 'Solve 20 mountain, railroad, blowout, fire, and cargo items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cdl-session-07',
      title: 'Air Brakes "L-A-B" Safety Check & S-Cam Diagnostics Lab',
      sessionType: 'CDL air-brake endorsement/removal lab',
      durationMinutes: 50,
      domainId: 'cdl-d3-air-brakes',
      purpose: 'Lock in governor 100–125 psi, 2/3 & 3/4 psi/min leakage, 60 psi alarm, 20–45 psi pop-out, and 0.5s brake lag.',
      itemIds: items.filter((it) => it.domainId === 'cdl-d3-air-brakes').slice(20, 40).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Air-Brake L-A-B Lab', durationMinutes: 20, action: 'Complete CDL Scenario Lab 3.' },
        { order: 2, id: 'drill', label: '20-item Air Brakes drill', durationMinutes: 30, action: 'Solve 20 supply, S-cam, dual-circuit, and L-A-B inspection items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cdl-session-08',
      title: 'Combination Coupling, FMCSA 49 CFR 395 HOS & Tanker/HazMat Lab',
      sessionType: 'CDL Class A combination & HOS lab',
      durationMinutes: 50,
      domainId: 'cdl-d4-combination-hos-hazmat',
      purpose: 'Connect fifth-wheel coupling, Blue/Red air lines, 11/14/30m/70h ELD math, Class A/B/C rules, and tanker surge.',
      itemIds: items.filter((it) => it.domainId === 'cdl-d4-combination-hos-hazmat').slice(20, 40).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'HOS & Coupling Lab', durationMinutes: 22, action: 'Complete CDL Scenario Lab 4.' },
        { order: 2, id: 'drill', label: '20-item Combination & HOS drill', durationMinutes: 28, action: 'Solve 20 rollover, hand-valve, fifth-wheel, HOS, and endorsement items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cdl-session-09',
      title: 'Mixed CDL General + Air Brakes + Combination Retrieval Sprint',
      sessionType: 'Interleaved multi-domain retrieval',
      durationMinutes: 45,
      domainId: 'cdl-d3-air-brakes',
      purpose: 'Interleave all 4 CDL domains under exam-style switching conditions.',
      itemIds: items.filter((_, i) => i % 12 === 0).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'cards', label: 'Quick-reference review', durationMinutes: 10, action: 'Scan all 4 CDL Quick-Reference Cards.' },
        { order: 2, id: 'sprint', label: '25-item interleaved CDL set', durationMinutes: 35, action: 'Complete 25 mixed scenarios targeting >= 80% accuracy.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cdl-session-10',
      title: 'Full 100-Item CDL General + Air Brakes + Combination Dress Rehearsal',
      sessionType: 'Full-length timed CDL simulation',
      durationMinutes: 120,
      domainId: 'cdl-d4-combination-hos-hazmat',
      purpose: 'Rehearse a combined 50 General Knowledge + 25 Air Brakes + 25 Combination Vehicles (100-item, 80% passing standard) sitting.',
      itemIds: items.filter((_, i) => i % 3 === 0).slice(0, 100).map((it) => it.id),
      steps: [
        { order: 1, id: 'sim', label: 'Timed 100-item CDL simulation', durationMinutes: 95, action: 'Complete 100 mixed CDL questions without study aids.' },
        { order: 2, id: 'audit', label: 'Post-test error & playbook audit', durationMinutes: 25, action: 'Review every missed threshold against the 6 CDL remediation playbooks.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = CDL_DOMAINS.map((dom, idx) => {
    const ch = chapters[idx];
    const domItems = items.filter((it) => it.domainId === dom.id).map((it) => it.id);
    return {
      id: `cdl-spaced-0${idx + 1}`,
      domainId: dom.id,
      chapterId: ch.id,
      topicLabel: dom.shortLabel,
      title: `14-Day Spaced Retrieval: ${dom.shortLabel}`,
      stages: [
        { dayOffset: 1, label: 'Day 1 — Initial Encoding & Threshold Check', itemIds: domItems.slice(0, 5), flashcardIds: flashcards.filter((f) => f.chapterId === ch.id).slice(0, 3).map((f) => f.id) },
        { dayOffset: 3, label: 'Day 3 — Quantitative PSI / WLL / HOS Recall', itemIds: domItems.slice(15, 20), flashcardIds: flashcards.filter((f) => f.chapterId === ch.id).slice(2, 5).map((f) => f.id) },
        { dayOffset: 7, label: 'Day 7 — Trap Discrimination', itemIds: domItems.slice(35, 40), flashcardIds: [flashcards[idx * 5].id] },
        { dayOffset: 14, label: 'Day 14 — Retention Verification (>= 80% Target)', itemIds: domItems.slice(55, 60), flashcardIds: [flashcards[idx * 5 + 3].id] },
      ],
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = CDL_DOMAINS.map((dom, idx) => {
    const ch = chapters[idx];
    return {
      id: `cdl-unit-route-0${idx + 1}`,
      domainId: dom.id,
      chapterId: ch.id,
      title: `Domain ${dom.number} Review Route: ${dom.shortLabel}`,
      summary: `Consolidated pre-exam review route for "${dom.label}" (${dom.targetItems} items, ${dom.examWeightRange}).`,
      sectionIds: ch.sections.map((s) => s.id),
      diagramIds: [diagrams[idx].id],
      quickReferenceIds: [quickReference[idx].id],
      memoryAidIds: [memoryAids[idx].id],
      flashcardIds: flashcards.filter((f) => f.chapterId === ch.id).map((f) => f.id),
      itemIds: items.filter((it) => it.domainId === dom.id).slice(0, 15).map((it) => it.id),
      releaseEligible: false,
    };
  });

  const reviewLadders = [
    {
      id: 'cdl-ladder-01',
      title: 'Foundational Ladder: FMCSR Safety Thresholds, PSI Numbers & CDL Classes',
      difficulty: 'foundational',
      description: 'Build automaticity on tread depths, triangle distances, governor/L-A-B pressures, and CDL Class A/B/C cutoffs.',
      itemIds: items.filter((it) => it.difficulty === 'foundational').slice(0, 20).map((it) => it.id),
      releaseEligible: false,
    },
    {
      id: 'cdl-ladder-02',
      title: 'Moderate Ladder: Space Cushion Math, Snub Braking, Coupling & HOS Clocks',
      difficulty: 'moderate',
      description: 'Apply multi-condition operational rules across cargo WLL, air-brake checks, fifth-wheel inspection, and HOS shifts.',
      itemIds: items.filter((it) => it.difficulty === 'moderate').slice(0, 25).map((it) => it.id),
      releaseEligible: false,
    },
    {
      id: 'cdl-ladder-03',
      title: 'Challenging Ladder: Bridge Formula, Multi-Constraint ELD Audits & Emergency Diagnostics',
      difficulty: 'challenging',
      description: 'Synthesize multi-constraint WLL vs length chains, Federal Bridge Formula weights, 70-hour cycle traps, and brake/jackknife physics.',
      itemIds: items.filter((it) => it.difficulty === 'challenging').slice(0, 20).map((it) => it.id),
      releaseEligible: false,
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    CDL_DOMAINS.forEach((dom) => {
      const domPool = items.filter((it) => it.domainId === dom.id);
      formItems.push(...domPool.slice(fIdx * 25, fIdx * 25 + 25).map((it) => it.id));
    });
    return {
      id: `cdl-form-0${fIdx + 1}`,
      title: `CDL Combined Practice Form ${String.fromCharCode(65 + fIdx)} (100 Items — 50 General / 25 Air Brakes / 25 Combo & HOS)`,
      description: 'Balanced 100-question timed CDL Class A rehearsal form across all 4 domains (120 minutes, targeting >= 80% passing benchmark).',
      estimatedMinutes: 120,
      itemIds: formItems,
      unscored: true,
      officialItem: false,
      scorePrediction: false,
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildCdlWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
